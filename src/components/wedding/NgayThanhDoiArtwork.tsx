'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import Image from 'next/image';
import { SilentHoneypotField } from '@/components/shared/SilentHoneypotField';
import type { EventSide } from '@/types/common.types';
import type { AttendanceStatus, PublicWishDto } from '@/types/wish.types';
import { buildWeddingMonthCalendar, parseVietnamDateParts } from '@/utils/date-calendar';
import { CloseIcon, GiftIcon } from './ButtonIcons';

export type ZenAnimationVariant =
  | 'zoomIn'
  | 'fadeInUp'
  | 'fadeInLeft'
  | 'fadeInRight'
  | 'bounceIn';

const QUICK_SAMPLE_WISHES = [
  'Chúc hai bạn trăm năm hạnh phúc, mãi luôn yêu thương và đồng hành bên nhau!',
  'Chúc mừng ngày trọng đại! Mong tổ ấm nhỏ của hai bạn luôn tràn ngập tiếng cười.',
  'Đồng tâm đồng lòng, xây đắp tổ ấm thịnh vượng và viên mãn nhé!',
  'Chúc cô dâu và chú rể mãi giữ trọn niềm vui như ngày đầu gặp gỡ!',
];

export const DEFAULT_DEMO_FLOATING_WISHES: Array<{ guest_name: string; message: string }> = [
  { guest_name: 'Chánh', message: 'Chúc mừng hạnh phúc trăm năm!' },
  { guest_name: 'Chính', message: 'Chúc hai bạn trăm năm hạnh phúc!' },
  { guest_name: 'Linh', message: 'Đồng tâm đồng lòng, xây đắp tổ ấm thịnh vượng!' },
  { guest_name: 'Hà', message: 'Chúc mừng hạnh phúc!' },
  { guest_name: 'Huy', message: 'Chúc hai bạn trăm năm hạnh phúc!' },
];

/**
 * Nhúng các bộ keyframes chuyển động đồng nhất với bản mẫu Ngày Thành Đôi:
 * zoomIn, fadeInUp, fadeInLeft, fadeInRight, bounceIn, wobble, mrotate, giftJump, shake, heartRise.
 */
export function NgayThanhDoiKeyframesStyle() {
  return (
    <style jsx global>{`
      @keyframes zenZoomIn {
        0% {
          opacity: 0;
          transform: scale3d(0.88, 0.88, 0.88);
        }
        100% {
          opacity: 1;
          transform: scale3d(1, 1, 1);
        }
      }
      @keyframes zenFadeInUp {
        0% {
          opacity: 0;
          transform: translate3d(0, 28px, 0);
        }
        100% {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes zenFadeInLeft {
        0% {
          opacity: 0;
          transform: translate3d(-32px, 0, 0);
        }
        100% {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes zenFadeInRight {
        0% {
          opacity: 0;
          transform: translate3d(32px, 0, 0);
        }
        100% {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes zenBounceIn {
        0% {
          opacity: 0;
          transform: scale3d(0.3, 0.3, 0.3);
        }
        20% {
          transform: scale3d(1.08, 1.08, 1.08);
        }
        40% {
          transform: scale3d(0.92, 0.92, 0.92);
        }
        60% {
          opacity: 1;
          transform: scale3d(1.03, 1.03, 1.03);
        }
        80% {
          transform: scale3d(0.97, 0.97, 0.97);
        }
        100% {
          opacity: 1;
          transform: scale3d(1, 1, 1);
        }
      }
      @keyframes zenWobble {
        0%,
        100% {
          transform: scale(1) rotate(0deg);
        }
        10%,
        20% {
          transform: scale(0.92) rotate(-3deg);
        }
        30%,
        50%,
        70%,
        90% {
          transform: scale(1.08) rotate(3deg);
        }
        40%,
        60%,
        80% {
          transform: scale(1.08) rotate(-3deg);
        }
      }
      @keyframes zenMusicRotate {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
      @keyframes zenGiftJump {
        0%,
        48%,
        100% {
          transform: translate3d(0, 0, 0);
        }
        12%,
        36% {
          transform: translate3d(0, -4px, 0);
        }
        24% {
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes zenLikeShake {
        0% {
          transform: scale(1);
        }
        30% {
          transform: scale(1.3);
        }
        100% {
          transform: scale(1);
        }
      }
      @keyframes zenHeartRise {
        0% {
          opacity: 0.95;
          transform: translate3d(0, 0, 0) scale(0.7) rotate(0deg);
        }
        50% {
          opacity: 0.9;
          transform: translate3d(var(--heart-drift, 12px), -70px, 0) scale(1.15)
            rotate(var(--heart-rot, 10deg));
        }
        100% {
          opacity: 0;
          transform: translate3d(calc(var(--heart-drift, 12px) * -0.6), -145px, 0) scale(0.95)
            rotate(calc(var(--heart-rot, 10deg) * -1));
        }
      }
    `}</style>
  );
}

const KEYFRAME_MAP: Record<ZenAnimationVariant, string> = {
  zoomIn: 'zenZoomIn',
  fadeInUp: 'zenFadeInUp',
  fadeInLeft: 'zenFadeInLeft',
  fadeInRight: 'zenFadeInRight',
  bounceIn: 'zenBounceIn',
};

/**
 * Khối kích hoạt chuyển động khi phần tử xuất hiện trên màn hình (zoomIn, fadeInUp, fadeInLeft, fadeInRight, bounceIn).
 */
export function ZenEntranceReveal({
  variant = 'fadeInUp',
  durationSec = 1.5,
  delaySec = 0.25,
  immediate = false,
  className = '',
  style,
  children,
}: {
  variant?: ZenAnimationVariant;
  durationSec?: number;
  delaySec?: number;
  immediate?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setIsVisible(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -16px 0px',
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        ...style,
        opacity: isVisible ? undefined : 0,
        animation: isVisible
          ? `${KEYFRAME_MAP[variant]} ${durationSec}s ease ${delaySec}s both`
          : 'none',
      }}
    >
      {children}
    </div>
  );
}

function resolveVietnameseLunarDayLabel(year: number, month: number, day: number): string {
  try {
    const noonUtc = new Date(Date.UTC(year, month - 1, day, 5, 0, 0));
    const parts = new Intl.DateTimeFormat('en-u-ca-chinese', {
      timeZone: 'Asia/Ho_Chi_Minh',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(noonUtc);

    const lunarDayRaw = parts.find((p) => p.type === 'day')?.value ?? '';
    const lunarMonthRaw = parts.find((p) => p.type === 'month')?.value ?? '';
    const lunarDayNum = parseInt(lunarDayRaw.replace(/\D/g, ''), 10);
    const lunarMonthNum = parseInt(lunarMonthRaw.replace(/\D/g, ''), 10);

    if (!Number.isFinite(lunarDayNum)) {
      return '';
    }
    if (lunarDayNum === 1 && Number.isFinite(lunarMonthNum)) {
      return `1/${lunarMonthNum}`;
    }
    return String(lunarDayNum);
  } catch {
    return '';
  }
}

/**
 * Bảng lịch Âm/Dương 7 cột phong cách tối giản của mẫu Ngày Thành Đôi:
 * - Chủ nhật nổi bật sắc đỏ san hô (#FF5757).
 * - Ngày cưới có họa tiết trái tim dấu vân tay đỏ làm nền dưới chữ trắng.
 */
export function ZenCalendarGrid({ solarDate }: { solarDate: string }) {
  const calendar = useMemo(() => buildWeddingMonthCalendar(solarDate), [solarDate]);
  const { year, month } = parseVietnamDateParts(solarDate);

  const enrichedCells = useMemo(
    () =>
      calendar.cells.map((cell, idx) => {
        const isSunday = idx % 7 === 6;
        const lunarText =
          cell.day !== null ? resolveVietnameseLunarDayLabel(year, month, cell.day) : '';
        return {
          ...cell,
          isSunday,
          lunarText,
        };
      }),
    [calendar.cells, month, year],
  );

  return (
    <div className="mx-auto w-full max-w-[366px] select-none px-1">
      <div className="grid grid-cols-7 text-center text-[15px] font-normal tracking-wide">
        {calendar.weekdayHeaders.map((header, idx) => (
          <div
            key={header}
            className="py-2"
            style={{ color: idx === 6 ? '#FF5757' : '#333333' }}
          >
            {header}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-2 text-center">
        {enrichedCells.map((cell, idx) => {
          if (cell.day === null) {
            return <div key={`empty-${idx}`} className="h-[48px]" />;
          }

          if (cell.isWeddingDay) {
            return (
              <div
                key={`day-${cell.day}`}
                className="relative flex h-[48px] flex-col items-center justify-center"
              >
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Image
                    src="/templates/ngay-thanh-doi/images/heart-calendar-none.png"
                    alt="Ngày trọng đại"
                    width={46}
                    height={56}
                    className="h-[52px] w-[42px] object-contain"
                  />
                </div>
                <span className="relative z-10 text-[16.5px] font-semibold leading-tight text-white">
                  {cell.day}
                </span>
                {cell.lunarText && (
                  <span className="relative z-10 text-[9.5px] leading-tight text-white/95">
                    {cell.lunarText}
                  </span>
                )}
              </div>
            );
          }

          return (
            <div
              key={`day-${cell.day}`}
              className="flex h-[48px] flex-col items-center justify-center"
            >
              <span
                className="text-[16.5px] font-normal leading-tight"
                style={{ color: cell.isSunday ? '#FF5757' : '#333333' }}
              >
                {cell.day}
              </span>
              {cell.lunarText && (
                <span
                  className="mt-0.5 text-[10px] leading-tight opacity-65"
                  style={{ color: cell.isSunday ? '#FF5757' : '#333333' }}
                >
                  {cell.lunarText}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Luồng bong bóng lời chúc tự động trôi từ dưới lên (24px/giây),
 * mượt mà mờ dần ở hai đầu vùng hiển thị mà không chặn thao tác chạm cuộn thiệp.
 */
export function ZenFloatingWishesStream({
  wishes,
  visible = true,
}: {
  wishes: Array<{ id: string; guest_name: string; message: string }>;
  visible?: boolean;
}) {
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const normalizedWishes = useMemo(() => {
    const clean = wishes
      .filter((w) => w.guest_name?.trim() && w.message?.trim())
      .map((w) => ({
        id: w.id,
        guest_name: w.guest_name.trim(),
        message: w.message.trim(),
      }));

    if (clean.length >= 5) {
      return clean;
    }

    const padded = [...clean];
    for (let i = 0; padded.length < 5; i += 1) {
      const demo = DEFAULT_DEMO_FLOATING_WISHES[i % DEFAULT_DEMO_FLOATING_WISHES.length]!;
      padded.push({
        id: `demo-wish-${i}`,
        guest_name: demo.guest_name,
        message: demo.message,
      });
    }
    return padded;
  }, [wishes]);

  useEffect(() => {
    if (!visible || normalizedWishes.length === 0) {
      return undefined;
    }

    const viewportHeight = 180;
    const itemGap = 6;
    const speedPxPerSec = 24;
    const elements = itemRefs.current.slice(0, normalizedWishes.length);

    let yOffsets: number[] = [];
    let heights: number[] = [];

    const measureAndReset = () => {
      heights = elements.map((el) => (el ? Math.max(28, el.offsetHeight) : 28));
      let cursorY = 12;
      yOffsets = heights.map((h) => {
        const current = cursorY;
        cursorY += h + itemGap;
        return current;
      });
    };

    measureAndReset();

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      let bottomMostY = Math.max(viewportHeight, ...yOffsets.map((y, idx) => y + (heights[idx] ?? 28)));

      for (let i = 0; i < elements.length; i += 1) {
        const el = elements[i];
        if (!el) continue;

        const h = heights[i] || el.offsetHeight || 28;
        heights[i] = h;
        let nextY = (yOffsets[i] ?? 0) - speedPxPerSec * dtSec;

        if (nextY + h < -4) {
          nextY = bottomMostY + itemGap;
          bottomMostY = nextY + h;
        }
        yOffsets[i] = nextY;

        let alpha = 1;
        if (nextY < 26) {
          alpha = Math.max(0, Math.min(1, (nextY + h * 0.5) / (26 + h * 0.5)));
        } else if (nextY + h > viewportHeight - 18) {
          alpha = Math.max(0, Math.min(1, (viewportHeight - nextY) / (h + 18)));
        }

        el.style.transform = `translate3d(0, ${nextY.toFixed(2)}px, 0)`;
        el.style.opacity = alpha.toFixed(3);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [normalizedWishes, visible]);

  return (
    <div
      aria-live="off"
      className={`pointer-events-none relative h-[180px] w-[285px] max-w-[74vw] overflow-hidden transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {normalizedWishes.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className="absolute left-0 top-0 max-w-full rounded-[15px] px-[10px] py-[5px] text-left text-[11px] leading-[14px] text-white will-change-transform"
          style={{
            backgroundColor: 'rgba(225, 117, 117, 0.5)',
            minHeight: '28px',
          }}
        >
          <span className="font-semibold">{item.guest_name}:</span>{' '}
          <span className="font-normal">{item.message}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Hộp thoại gửi lời chúc & xác nhận tham dự dạng trang trượt từ đáy lên (Drawer) đồng bộ thiết kế mẫu.
 */
export function ZenQuickWishModal({
  isOpen,
  onClose,
  canSubmit,
  guestName,
  onGuestNameChange,
  message,
  onMessageChange,
  attendanceStatus,
  onAttendanceChange,
  eventSide,
  onEventSideChange,
  isSubmitting,
  feedback,
  onSubmit,
  honeypotValue = '',
  onHoneypotChange,
  onFormFocus,
  wishes,
}: {
  isOpen: boolean;
  onClose: () => void;
  canSubmit: boolean;
  guestName: string;
  onGuestNameChange: (val: string) => void;
  message: string;
  onMessageChange: (val: string) => void;
  attendanceStatus: AttendanceStatus;
  onAttendanceChange: (val: AttendanceStatus) => void;
  eventSide: EventSide;
  onEventSideChange: (val: EventSide) => void;
  isSubmitting: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  onSubmit: (e: FormEvent) => void;
  honeypotValue?: string;
  onHoneypotChange?: (val: string) => void;
  onFormFocus?: () => void;
  wishes: PublicWishDto[];
}) {
  const [activeTab, setActiveTab] = useState<'write' | 'list'>('write');
  const [sampleCursor, setSampleCursor] = useState(0);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pickSampleWish = () => {
    const nextWish = QUICK_SAMPLE_WISHES[sampleCursor % QUICK_SAMPLE_WISHES.length]!;
    onMessageChange(nextWish);
    setSampleCursor((prev) => prev + 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gửi lời chúc cưới"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[500px] rounded-t-[22px] px-5 pb-6 pt-10 shadow-2xl"
        style={{
          background: 'radial-gradient(circle at 50% 0%, #FFE2E2 0%, #FFF7F7 42%, #FFFFFF 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Biểu tượng quyển sổ lời chúc nổi trên mép trên */}
        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2">
          <svg width="78" height="72" viewBox="0 0 84 76" fill="none" aria-hidden="true">
            <rect x="20" y="16" width="44" height="50" rx="10" transform="rotate(-8 20 16)" fill="#FF9AA6" />
            <rect x="22" y="14" width="42" height="48" rx="9" transform="rotate(-4 22 14)" fill="#FFC8CF" />
            <rect x="24" y="13" width="42" height="48" rx="9" fill="#FFFFFF" stroke="#FF7B93" strokeWidth="2" />
            <path d="M33 27H54" stroke="#FF94A8" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M33 37H50" stroke="#FFB8C4" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M33 47H45" stroke="#FFD3DA" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M12 31C12 28.8 14.5 27.6 16 29.2C17.5 27.6 20 28.8 20 31C20 33.4 16 36 16 36C16 36 12 33.4 12 31Z" fill="#FF4D79" />
            <path d="M67 22C67 20.4 68.8 19.6 70 20.8C71.2 19.6 73 20.4 73 22C73 23.8 70 25.8 70 25.8C70 25.8 67 23.8 67 22Z" fill="#FF6E91" />
          </svg>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng khung lời chúc"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#555555] transition hover:bg-black/10"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <h3 className="text-center text-lg font-bold uppercase tracking-[5px] text-[#222222]">
          Lời Chúc
        </h3>

        <div className="mt-3 flex justify-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`rounded-full px-3.5 py-1 font-medium transition ${
              activeTab === 'write'
                ? 'bg-[#FF4969] text-white'
                : 'bg-white/80 text-[#666666] border border-[#F2D5DA]'
            }`}
          >
            Viết lời chúc
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`rounded-full px-3.5 py-1 font-medium transition ${
              activeTab === 'list'
                ? 'bg-[#FF4969] text-white'
                : 'bg-white/80 text-[#666666] border border-[#F2D5DA]'
            }`}
          >
            Lời chúc đã gửi ({wishes.length})
          </button>
        </div>

        {activeTab === 'write' ? (
          <form onSubmit={onSubmit} onFocusCapture={onFormFocus} className="mt-4 space-y-3">
            {onHoneypotChange && (
              <SilentHoneypotField value={honeypotValue} onChange={onHoneypotChange} />
            )}
            {!canSubmit && (
              <p className="rounded-xl bg-[#FFF0F3] px-3 py-2 text-center text-xs text-[#C23B58]">
                Thiệp đang ở chế độ xem mẫu. Khi kích hoạt thiệp chính thức, lời chúc của khách sẽ được lưu tự động.
              </p>
            )}

            <input
              type="text"
              value={guestName}
              onChange={(e) => onGuestNameChange(e.target.value)}
              placeholder="Nhập tên của bạn"
              required
              disabled={!canSubmit || isSubmitting}
              className="w-full rounded-xl border border-[#F3CCD3] bg-white px-4 py-3 text-sm text-[#222222] outline-none placeholder:text-[#999999] focus:border-[#FF5B7E]"
            />

            <div className="relative">
              <textarea
                rows={3}
                value={message}
                onChange={(e) => onMessageChange(e.target.value)}
                placeholder="Nhập lời chúc cho chúng mình"
                required
                disabled={!canSubmit || isSubmitting}
                className="w-full resize-none rounded-xl border border-[#F3CCD3] bg-white px-4 py-3 pr-24 text-sm text-[#222222] outline-none placeholder:text-[#999999] focus:border-[#FF5B7E]"
              />
              <button
                type="button"
                onClick={pickSampleWish}
                disabled={!canSubmit}
                className="absolute right-2.5 top-2.5 rounded-lg bg-[#FFF0F3] px-2.5 py-1 text-[11px] font-medium text-[#E54167] transition hover:bg-[#FFE0E8] disabled:opacity-50"
              >
                Gợi ý câu chúc
              </button>
            </div>

            {/* Xác nhận tham dự & bên gia đình gọn */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex rounded-xl border border-[#F3CCD3] bg-white p-1">
                {(
                  [
                    { key: 'attending', label: 'Tham dự' },
                    { key: 'not_attending', label: 'Bận việc' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onAttendanceChange(opt.key)}
                    className={`flex-1 rounded-lg py-1.5 font-medium transition ${
                      attendanceStatus === opt.key
                        ? 'bg-[#FF4969] text-white'
                        : 'text-[#666666]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex rounded-xl border border-[#F3CCD3] bg-white p-1">
                {(
                  [
                    { key: 'groom', label: 'Nhà Trai' },
                    { key: 'bride', label: 'Nhà Gái' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onEventSideChange(opt.key)}
                    className={`flex-1 rounded-lg py-1.5 font-medium transition ${
                      eventSide === opt.key
                        ? 'bg-[#444444] text-white'
                        : 'text-[#666666]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <p
                className={`rounded-xl px-3 py-2 text-center text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white shadow-lg transition active:scale-[0.99] disabled:opacity-55"
              style={{
                background: 'linear-gradient(270deg, #FF4874, #FF9061)',
              }}
            >
              <span>{isSubmitting ? 'Đang gửi...' : 'Gửi lời chúc'}</span>
            </button>
          </form>
        ) : (
          <div className="mt-4 max-h-[270px] space-y-2.5 overflow-y-auto pr-1">
            {wishes.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#777777]">
                Chưa có lời chúc nào được gửi. Hãy là người đầu tiên gửi lời chúc tới cặp đôi.
              </p>
            ) : (
              wishes.map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl border border-[#F5DCE1] bg-white/90 px-3.5 py-2.5 text-left"
                >
                  <p className="text-xs font-semibold text-[#222222]">{w.guest_name}</p>
                  {w.message && (
                    <p className="mt-1 text-xs leading-relaxed text-[#555555]">{w.message}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Hộp phóng to ảnh Album toàn màn hình.
 */
export function ZenPhotoLightbox({
  photoUrl,
  onClose,
}: {
  photoUrl: string | null;
  onClose: () => void;
}) {
  if (!photoUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh cưới kích thước lớn"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng ảnh"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
      >
        <CloseIcon className="h-5 w-5" />
      </button>
      <div
        className="relative max-h-[88vh] w-full max-w-[460px] overflow-hidden rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={photoUrl}
          alt="Ảnh cưới"
          className="max-h-[85vh] w-full object-contain"
        />
      </div>
    </div>
  );
}

/**
 * Thanh nút tương tác cố định dưới khung thiệp gồm: Gửi lời chúc..., Hộp quà, Thả tim/Thích và nút thu gọn.
 */
export function ZenBottomToolbar({
  isToolbarOpen,
  onToggleToolbar,
  coverThumbUrl,
  onOpenWishModal,
  onOpenGiftModal,
  likeCount,
  onLikeClick,
  burstHearts,
  showRsvp = true,
  showGift = true,
}: {
  isToolbarOpen: boolean;
  onToggleToolbar: () => void;
  coverThumbUrl: string;
  onOpenWishModal: () => void;
  onOpenGiftModal: () => void;
  likeCount: number;
  onLikeClick: () => void;
  burstHearts: Array<{ id: number; drift: number; rot: number }>;
  showRsvp?: boolean;
  showGift?: boolean;
}) {
  const [isShaking, setIsShaking] = useState(false);

  const handleLikeTap = () => {
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 380);
    onLikeClick();
  };

  return (
    <div className="pointer-events-none relative h-0 overflow-visible">
      {/* Các trái tim hồng bay lên khi khách nhấn nút Thả tim */}
      <div className="pointer-events-none absolute bottom-[52px] right-4 h-36 w-12 overflow-visible">
        {burstHearts.map((heart) => (
          <span
            key={heart.id}
            className="absolute bottom-0 right-1 text-[#FF4969]"
            style={
              {
                '--heart-drift': `${heart.drift}px`,
                '--heart-rot': `${heart.rot}deg`,
                animation: 'zenHeartRise 1.3s ease-out forwards',
              } as CSSProperties
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </span>
        ))}
      </div>

      {/* Nút pill dọc thu gọn / mở lại thanh đáy kèm ảnh bìa thu nhỏ */}
      <button
        type="button"
        onClick={onToggleToolbar}
        aria-label={isToolbarOpen ? 'Thu gọn thanh lời chúc' : 'Mở lại thanh lời chúc'}
        className={`pointer-events-auto absolute right-2 flex w-[35px] flex-col items-center justify-between rounded-full p-[1px] shadow-md transition-all duration-300 ${
          isToolbarOpen ? 'bottom-[70px] h-[65px]' : 'bottom-[16px] h-[36px]'
        }`}
        style={{
          background: 'linear-gradient(#FF9AA6, #FF4969)',
        }}
      >
        <span className="relative h-[33px] w-[33px] overflow-hidden rounded-full border border-white/60">
          <Image src={coverThumbUrl} alt="" fill sizes="33px" className="object-cover" />
        </span>
        {isToolbarOpen && (
          <span className="flex flex-1 items-center justify-center text-white">
            <CloseIcon className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      {/* Thanh công cụ đáy */}
      <div
        className={`absolute bottom-0 left-0 right-0 flex h-[64px] items-center justify-between px-3 transition-all duration-300 ${
          isToolbarOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        {showRsvp ? (
          <button
            type="button"
            onClick={onOpenWishModal}
            className="flex items-center gap-2 rounded-[35px] px-3.5 py-2 text-[13px] italic leading-[1.4] text-white backdrop-blur-[2px] transition"
            style={{ backgroundColor: 'rgba(13, 13, 13, 0.45)' }}
          >
            <span>Gửi lời chúc...</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2.5">
          {showGift && (
            <button
              type="button"
              onClick={onOpenGiftModal}
              aria-label="Mở hộp mừng cưới"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#FF7B8E] shadow-sm transition hover:scale-105"
              style={{
                backgroundColor: 'rgba(13, 13, 13, 0.45)',
                animation: 'zenGiftJump 3s ease infinite',
              }}
            >
              <GiftIcon className="h-[18px] w-[18px]" />
            </button>
          )}

          <button
            type="button"
            onClick={handleLikeTap}
            aria-label="Thả tim chúc mừng"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#FF4969] shadow-sm transition hover:scale-105"
            style={{
              backgroundColor: 'rgba(13, 13, 13, 0.45)',
              animation: isShaking ? 'zenLikeShake 0.35s ease' : undefined,
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2 21h4V9H2v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L15.17 1 7.59 8.59C7.22 8.95 7 9.45 7 10v9c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
            </svg>
            <span
              className="absolute -right-[3px] -top-[6px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[9px] font-semibold text-white"
              style={{
                background: 'linear-gradient(#FF9AA6, #FF4969)',
              }}
            >
              {likeCount}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export interface NgayThanhDoiEnvelopeCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  heroPhotoUrl: string;
  threeHeartsSrc: string;
  botanicalSprigSrc: string;
  coupleLineArtSrc: string;
  happyWeddingOverlaySrc: string;
}

/**
 * Màn phong bì mở thiệp thiết kế riêng theo ngôn ngữ tối giản Hàn Quốc của mẫu Ngày Thành Đôi:
 * cành lá olive, khung thiệp ảnh đôi Happy Wedding và dấu ấn ba trái tim đỏ đặc trưng.
 */
export function NgayThanhDoiEnvelopeCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  heroPhotoUrl,
  threeHeartsSrc,
  botanicalSprigSrc,
  coupleLineArtSrc,
  happyWeddingOverlaySrc,
}: NgayThanhDoiEnvelopeCoverProps) {
  const [stage, setStage] = useState<'idle' | 'opening' | 'fading'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  if (isOpen) {
    return null;
  }

  function handleOpen() {
    if (stage !== 'idle') {
      return;
    }
    setStage('opening');
    timersRef.current.push(
      window.setTimeout(() => setStage('fading'), 880),
      window.setTimeout(() => onOpen(), 1240),
    );
  }

  const isOpeningOrLater = stage !== 'idle';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(28, 28, 28, 0.48)',
        backdropFilter: 'blur(4px)',
        fontFamily: 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
      }}
    >
      <div
        className="relative flex h-full w-full max-w-[440px] flex-col items-center justify-between overflow-hidden bg-[#FAF7F4] px-6 py-10 text-[#1C1C1C] sm:h-[92vh] sm:max-h-[820px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(255, 73, 105, 0.06) 0%, rgba(250, 247, 244, 1) 66%)',
        }}
      >
        {/* Nhánh lá tối giản & lời kính mời */}
        <div className="relative z-20 flex flex-col items-center text-center">
          <img
            src={botanicalSprigSrc}
            alt=""
            aria-hidden="true"
            className="h-auto w-[74px] object-contain opacity-85"
          />
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#7D6E65]">
            Thiệp mời cưới
          </p>
          <p className="mt-2 text-xs text-[#6B615A]">Trân trọng kính mời</p>
          <p
            className="mt-1 text-[30px] font-bold leading-tight text-[#1C1C1C]"
            style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
          >
            {guestName || 'Quý khách'}
          </p>
        </div>

        {/* Phong bì trắng kem tối giản với tấm thiệp Happy Wedding bên trong */}
        <div
          className="relative z-10 my-auto flex w-full max-w-[318px] items-end justify-center pt-14"
          style={{ perspective: '1000px' }}
        >
          <div className="relative w-full" style={{ aspectRatio: '4 / 2.85' }}>
            {/* Lòng phong bì tối giản khi nắp bật lên */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-md border border-[#E4DBD2] bg-[#ECE5DD] shadow-[0_22px_52px_-14px_rgba(28,28,28,0.2)]"
            />

            {/* Tấm thiệp ảnh cưới & chữ Happy Wedding ánh vàng nằm gọn bên trong và trồi lên khi mở */}
            <div
              className={`pointer-events-none absolute inset-x-4 bottom-2 z-10 overflow-hidden rounded-t-xl border border-white bg-[#2C2E2B] shadow-xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-1 opacity-0'
              }`}
              style={{
                height: '92%',
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <img
                src={heroPhotoUrl}
                alt={`${groomShort} và ${brideShort}`}
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
              <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-end">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 p-1.5 shadow">
                  <img
                    src={coupleLineArtSrc}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-4 bottom-4">
                <img
                  src={happyWeddingOverlaySrc}
                  alt="Happy wedding"
                  className="mx-auto h-auto w-[72%] object-contain"
                />
              </div>
            </div>

            {/* Thân túi phong bì trước hình thang chữ V hiện đại */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-md border border-[#E5DDD5]"
            >
              <svg
                viewBox="0 0 320 228"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-sm"
              >
                <defs>
                  <linearGradient id="ntdPocketSide" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FDFBF9" />
                    <stop offset="100%" stopColor="#F4EEE8" />
                  </linearGradient>
                  <linearGradient id="ntdPocketFront" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#F7F2EC" />
                  </linearGradient>
                </defs>
                {/* Hai vạt gấp bên */}
                <polygon points="0,0 164,122 0,228" fill="url(#ntdPocketSide)" stroke="#E6DDD4" strokeWidth="1" />
                <polygon points="320,0 156,122 320,228" fill="url(#ntdPocketSide)" stroke="#E6DDD4" strokeWidth="1" />
                {/* Vạt đáy hình thang chữ V */}
                <polygon points="0,228 160,104 320,228" fill="url(#ntdPocketFront)" stroke="#E3DAD1" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Nắp tam giác đóng mở 3D trên cùng */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '62%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(28,28,28,0.1)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #FFFFFF 0%, #F7F2EC 100%)',
                }}
              />
            </div>

            {/* Dấu ấn 3 trái tim đỏ đặc trưng của Ngày Thành Đôi để chạm mở */}
            <button
              type="button"
              onClick={handleOpen}
              aria-label="Chạm vào dấu tim để mở thiệp"
              className={`absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4969] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute -inset-1 rounded-full bg-[#FF4969]/25 animate-ping"
              />
              <span className="relative flex h-[70px] w-[70px] items-center justify-center rounded-full border-2 border-[#E9DFD6] bg-white shadow-[0_8px_22px_rgba(196,43,62,0.22)]">
                <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full border border-[#C42B3E]/25 bg-[#FFF7F8] p-2">
                  <img
                    src={threeHeartsSrc}
                    alt="Dấu tim mở thiệp"
                    className="h-full w-full object-contain"
                  />
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Tên cô dâu chú rể, ngày cưới & chỉ dẫn */}
        <div className="relative z-20 flex flex-col items-center text-center">
          <p
            className="text-[24px] font-bold leading-tight text-[#1C1C1C]"
            style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
          >
            {groomShort} &amp; {brideShort}
          </p>
          <p
            className="mt-1 text-xs font-bold tracking-[0.2em] text-[#6B615A]"
            style={{ fontFamily: 'var(--font-mulish), sans-serif' }}
          >
            {formattedDate}
          </p>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A7B71]">
            Chạm vào dấu tim để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}
