'use client';

import { useCallback, useEffect, useState } from 'react';
import { toPublicWishDto } from '@/repositories/wish.repository';
import type { PublicWishDto, WishRecord } from '@/types/wish.types';

interface UseRealtimeWishesOptions {
  weddingId: string;
  initialWishes: PublicWishDto[];
}

export type RealtimeConnectionMode = 'sse' | 'idle';

/**
 * Hook đồng bộ danh sách lời chúc công khai (DTO) theo thời gian thực thông qua kênh SSE phía máy chủ,
 * tránh mở kết nối cơ sở dữ liệu trực tiếp từ trình duyệt.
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

  useEffect(() => {
    if (!weddingId || typeof window === 'undefined' || typeof EventSource === 'undefined') {
      return undefined;
    }

    // Chế độ xem thử (?preview=1) không cần mở luồng cập nhật liên tục để tránh ngắt kết nối khi đổi tên khách
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') {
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

    const handlePageHide = () => {
      source.close();
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      source.close();
    };
  }, [weddingId, upsertWish]);

  return {
    wishes,
    connectionMode,
    upsertWish,
    appendOlderWishes,
  };
}
