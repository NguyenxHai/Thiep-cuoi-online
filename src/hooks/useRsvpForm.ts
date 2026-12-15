'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  buildFormShieldSubmission,
  initHumanInteractionTracking,
  prepareFormShield,
} from '@/security/client-human-shield';
import type { EventSide } from '@/types/common.types';
import type {
  AttendanceStatus,
  PublicWishDto,
  WishPaginationMeta,
} from '@/types/wish.types';
import {
  MAX_WISH_GUEST_NAME_LENGTH,
  MAX_WISH_MESSAGE_LENGTH,
} from '@/validators/wish.validator';
import { useRealtimeWishes } from './useRealtimeWishes';

interface UseRsvpFormOptions {
  weddingId: string;
  initialWishes: PublicWishDto[];
  initialPagination?: WishPaginationMeta;
  defaultGuestName: string;
  defaultEventSide?: EventSide;
  canSubmit: boolean;
}

const DEVICE_COOLDOWN_MS = 90 * 1000; // Mỗi thiết bị chờ 90 giây giữa 2 lần gửi liên tiếp
const SAMPLE_DEMO_WEDDING_ID = '22222222-2222-4222-8222-222222222201';

function detectDemoPreviewMode(weddingId: string): boolean {
  if (weddingId === SAMPLE_DEMO_WEDDING_ID) {
    return true;
  }
  if (typeof window === 'undefined') {
    return false;
  }
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('preview') === '1' ||
    params.get('embed') === '1' ||
    Boolean(params.get('template'))
  );
}

function getCooldownStorageKey(weddingId: string): string {
  return `wedding_rsvp_cooldown_${weddingId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

function readDeviceCooldownUntil(weddingId: string): number {
  if (typeof window === 'undefined') {
    return 0;
  }

  const key = getCooldownStorageKey(weddingId);

  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Rơi về đọc cookie nếu WebView chặn localStorage
  }

  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]+)`));
    if (match && match[1]) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Bỏ qua nếu cookie bị vô hiệu hóa
  }

  return 0;
}

function writeDeviceCooldownUntil(weddingId: string, untilMs: number): void {
  if (typeof window === 'undefined') {
    return;
  }

  const key = getCooldownStorageKey(weddingId);

  try {
    window.localStorage.setItem(key, String(untilMs));
  } catch {
    // Bỏ qua nếu WebView chặn localStorage
  }

  try {
    const maxAgeSec = Math.ceil(DEVICE_COOLDOWN_MS / 1000) + 15;
    document.cookie = `${key}=${untilMs}; max-age=${maxAgeSec}; path=/; SameSite=Lax`;
  } catch {
    // Bỏ qua nếu cookie bị vô hiệu hóa
  }
}

/**
 * Hook quản lý biểu mẫu Xác nhận tham dự (RSVP), phân trang Sổ lưu bút,
 * giới hạn tần suất trên từng thiết bị (localStorage/Cookie) và đồng bộ Realtime.
 */
export function useRsvpForm({
  weddingId,
  initialWishes,
  initialPagination,
  defaultGuestName,
  defaultEventSide = 'both',
  canSubmit,
}: UseRsvpFormOptions) {
  const prefilledName =
    defaultGuestName === 'Quý khách' || defaultGuestName === 'Bạn và Gia đình'
      ? ''
      : defaultGuestName;

  const { wishes, connectionMode, upsertWish, appendOlderWishes } = useRealtimeWishes({
    weddingId,
    initialWishes,
  });

  const [pagination, setPagination] = useState<WishPaginationMeta>(
    initialPagination ?? {
      page: 1,
      limit: 20,
      total: initialWishes.length,
      total_pages: 1,
      has_more: false,
    },
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [guestName, setGuestName] = useState(prefilledName);
  const [guestPhone, setGuestPhone] = useState('');
  const [eventSide, setEventSide] = useState<EventSide>(defaultEventSide);
  const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>('attending');
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [message, setMessage] = useState('');
  const [honeypotValue, setHoneypotValue] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!canSubmit) {
      return undefined;
    }
    initHumanInteractionTracking();
    const timer = window.setTimeout(() => {
      void prepareFormShield('wish');
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [canSubmit]);

  const prepareShield = useCallback(() => {
    if (canSubmit) {
      void prepareFormShield('wish');
    }
  }, [canSubmit]);

  const handleAttendanceChange = (nextStatus: AttendanceStatus) => {
    setAttendanceStatus(nextStatus);
    if (nextStatus === 'not_attending') {
      setNumberOfGuests(0);
    } else if (numberOfGuests === 0) {
      setNumberOfGuests(1);
    }
  };

  const loadMoreWishes = async () => {
    if (!pagination.has_more || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const nextPage = pagination.page + 1;
      const response = await fetch(
        `/api/weddings/${encodeURIComponent(weddingId)}/wishes?page=${nextPage}&limit=${pagination.limit}`,
      );
      if (!response.ok) {
        return;
      }

      const body = (await response.json()) as {
        wishes?: PublicWishDto[];
        pagination?: WishPaginationMeta;
      };

      if (body.wishes) {
        appendOlderWishes(body.wishes);
      }
      if (body.pagination) {
        setPagination(body.pagination);
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isSubmitting) {
      return;
    }

    const isDemoMode = detectDemoPreviewMode(weddingId);

    // Kiểm tra thời gian chờ trên thiết bị để tránh spam ở thiệp thật mà vẫn cho phép gửi thử thoải mái ở thiệp mẫu
    if (!isDemoMode) {
      const remainingMs = readDeviceCooldownUntil(weddingId) - Date.now();
      if (remainingMs > 0) {
        const waitSeconds = Math.ceil(remainingMs / 1000);
        setFeedback({
          type: 'error',
          text: `Bạn vừa gửi phản hồi trên thiết bị này. Vui lòng chờ thêm ${waitSeconds} giây trước khi gửi tiếp.`,
        });
        return;
      }
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const shieldProof = await buildFormShieldSubmission('wish', honeypotValue);
      if (!shieldProof) {
        setFeedback({
          type: 'error',
          text: 'Chưa thể xác thực phiên thao tác trên trình duyệt. Vui lòng thử gửi lại.',
        });
        return;
      }

      const response = await fetch(`/api/weddings/${encodeURIComponent(weddingId)}/wishes`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wedding_id: weddingId,
          guest_name: guestName,
          guest_phone: guestPhone.trim() || null,
          event_side: eventSide,
          attendance_status: attendanceStatus,
          number_of_guests: attendanceStatus === 'not_attending' ? 0 : numberOfGuests,
          message: message.trim() || null,
          is_preview: isDemoMode,
          _shield: shieldProof,
        }),
      });

      const body = (await response.json()) as {
        wish?: PublicWishDto | null;
        rsvp_recorded?: boolean;
        is_demo?: boolean;
        error?: string;
      };

      if (!response.ok || (!body.wish && !body.rsvp_recorded)) {
        setFeedback({
          type: 'error',
          text: body.error ?? 'Không thể gửi phản hồi lúc này. Vui lòng thử lại.',
        });
        return;
      }

      if (body.wish) {
        upsertWish(body.wish);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
      }

      const resolvedDemo = Boolean(body.is_demo || isDemoMode);
      if (!resolvedDemo) {
        writeDeviceCooldownUntil(weddingId, Date.now() + DEVICE_COOLDOWN_MS);
      }

      setFeedback({
        type: 'success',
        text: resolvedDemo
          ? 'Đã gửi thử thành công! Trên thiệp cưới chính thức, lời chúc và xác nhận tham dự sẽ được lưu lại đầy đủ cho cô dâu chú rể.'
          : 'Cảm ơn bạn đã xác nhận tham dự và gửi lời chúc tới gia đình.',
      });
      setMessage('');
    } catch {
      setFeedback({
        type: 'error',
        text: 'Kết nối gián đoạn. Vui lòng thử gửi lại sau ít phút.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    wishes,
    pagination,
    isLoadingMore,
    loadMoreWishes,
    connectionMode,
    guestName,
    setGuestName,
    guestPhone,
    setGuestPhone,
    eventSide,
    setEventSide,
    attendanceStatus,
    handleAttendanceChange,
    numberOfGuests,
    setNumberOfGuests,
    message,
    setMessage,
    isSubmitting,
    feedback,
    handleSubmit,
    honeypotValue,
    setHoneypotValue,
    prepareShield,
    maxGuestNameLength: MAX_WISH_GUEST_NAME_LENGTH,
    maxMessageLength: MAX_WISH_MESSAGE_LENGTH,
  };
}
