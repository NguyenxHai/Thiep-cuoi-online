'use client';

import { createClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { toPublicWishDto } from '@/repositories/wish.repository';
import type { Database } from '@/types/database.types';
import type { PublicWishDto, WishRecord } from '@/types/wish.types';

interface UseRealtimeWishesOptions {
  weddingId: string;
  initialWishes: PublicWishDto[];
}

export type RealtimeConnectionMode = 'supabase' | 'sse' | 'idle';

function hasPublicSupabaseRealtimeEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (
    !url ||
    !anonKey ||
    url.includes('your-project-ref') ||
    anonKey.includes('your-supabase-anon-key')
  ) {
    return null;
  }

  return { url, anonKey };
}

/**
 * Hook đồng bộ danh sách lời chúc công khai (DTO) theo thời gian thực qua Supabase Realtime
 * hoặc kênh SSE dự phòng khi chạy chế độ xem thử cục bộ.
 */
export function useRealtimeWishes({
  weddingId,
  initialWishes,
}: UseRealtimeWishesOptions) {
  const [wishes, setWishes] = useState<PublicWishDto[]>(initialWishes);
  const [connectionMode, setConnectionMode] = useState<RealtimeConnectionMode>('idle');

  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  const upsertWish = useCallback((incoming: PublicWishDto | WishRecord) => {
    const publicDto = toPublicWishDto(incoming);
    setWishes((prev) => {
      if (!publicDto) {
        return prev.filter((item) => item.id !== incoming.id);
      }

      const exists = prev.some((item) => item.id === publicDto.id);
      if (exists) {
        return prev.map((item) => (item.id === publicDto.id ? publicDto : item));
      }

      return [publicDto, ...prev];
    });
  }, []);

  const appendOlderWishes = useCallback((olderWishes: PublicWishDto[]) => {
    if (olderWishes.length === 0) {
      return;
    }

    setWishes((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const uniqueOlder = olderWishes.filter((item) => !existingIds.has(item.id));
      return [...prev, ...uniqueOlder];
    });
  }, []);

  const removeWishById = useCallback((wishId: string) => {
    setWishes((prev) => prev.filter((item) => item.id !== wishId));
  }, []);

  useEffect(() => {
    if (!weddingId || typeof window === 'undefined') {
      return undefined;
    }

    const supabaseConfig = hasPublicSupabaseRealtimeEnv();

    if (supabaseConfig) {
      const client = createClient<Database>(supabaseConfig.url, supabaseConfig.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const channel = client
        .channel(`wishes-realtime-${weddingId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'wishes',
            filter: `wedding_id=eq.${weddingId}`,
          },
          (payload) => {
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              upsertWish(payload.new as WishRecord);
              return;
            }
            if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as { id?: string } | null)?.id;
              if (deletedId) {
                removeWishById(deletedId);
              }
            }
          },
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setConnectionMode('supabase');
          }
        });

      return () => {
        client.removeChannel(channel);
      };
    }

    // Chế độ xem thử cục bộ: lắng nghe qua luồng Server-Sent Events
    if (typeof EventSource === 'undefined') {
      return undefined;
    }

    const source = new EventSource(`/api/weddings/${encodeURIComponent(weddingId)}/wishes/stream`);

    source.addEventListener('connected', () => {
      setConnectionMode('sse');
    });

    source.addEventListener('wish', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent<string>).data) as {
          type: 'INSERT' | 'UPDATE';
          wish?: PublicWishDto;
        };
        if (parsed.wish) {
          upsertWish(parsed.wish);
        }
      } catch {
        // Bỏ qua gói tin hỏng định dạng
      }
    });

    source.onerror = () => {
      setConnectionMode('idle');
    };

    return () => {
      source.close();
    };
  }, [weddingId, upsertWish, removeWishById]);

  return {
    wishes,
    connectionMode,
    upsertWish,
    appendOlderWishes,
  };
}
