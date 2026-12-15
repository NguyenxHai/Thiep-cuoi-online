'use client';

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SilentHoneypotField } from '@/components/shared/SilentHoneypotField';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useRsvpForm } from '@/hooks/useRsvpForm';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { EventSide } from '@/types/common.types';
import type { TemplateStyleCategory } from '@/types/template.types';
import type {
  TimelineItem,
  WeddingBankInfo,
  WeddingEventDetail,
} from '@/types/wedding.types';
import type {
  AttendanceStatus,
  PublicWishDto,
  WishPaginationMeta,
} from '@/types/wish.types';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { JMII_DECOR_DIR, JMII_FONTS, resolveJmiiMapUrl } from './jmii-presets';

/* ============================================================================
 * 1. Nút chỉ đường Google Maps nhịp đập
 * ========================================================================== */
export function JmiiMapPinButton({
  event,
  accentColor,
  label = 'CHỈ ĐƯỜNG',
}: {
  event: WeddingEventDetail;
  accentColor: string;
  label?: string;
}) {
  const { sections } = useWeddingCustomization();
  if (!sections.map) {
    return null;
  }

  return (
    <a
      href={resolveJmiiMapUrl(event)}
      target="_blank"
      rel="noopener noreferrer"
      className="animate-jmii-pulse mt-4 inline-flex flex-col items-center gap-1 focus:outline-none focus-visible:ring-2"
      style={{ color: accentColor }}
    >
      <span
        className="flex h-8 w-8 items-center justify-center rounded-full"
        style={{ backgroundColor: `${accentColor}16` }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
        </svg>
      </span>
      <span
        className="text-[11px] font-semibold tracking-[0.18em]"
        style={{ fontFamily: JMII_FONTS.lora }}
      >
        {label}
      </span>
    </a>
  );
}

/* ============================================================================
 * 2. Đồng hồ đếm ngược 4 cột chuẩn Jmii (00 : 00 : 00 : 00)
 * ========================================================================== */
export function JmiiCountdownRow({
  solarDate,
  timeRange,
  color,
  numberFont = JMII_FONTS.britishGreen,
  labels = ['NGÀY', 'GIỜ', 'PHÚT', 'GIÂY'],
  showLabels = false,
  className = '',
}: {
  solarDate: string;
  timeRange?: string | null;
  color: string;
  numberFont?: string;
  labels?: [string, string, string, string];
  showLabels?: boolean;
  className?: string;
}) {
  const { countdown } = useCountdownTimer(solarDate, timeRange);
  const values = [countdown.days, countdown.hours, countdown.minutes, countdown.seconds];

  return (
    <div className={`flex items-center justify-center gap-2 sm:gap-3 ${className}`} style={{ color }}>
      {values.map((val, idx) => (
        <div key={labels[idx]} className="flex items-center gap-2 sm:gap-3">
          <div className="min-w-[46px] text-center">
            <p
              className="text-[28px] leading-none tracking-wide sm:text-[32px]"
              style={{ fontFamily: numberFont }}
            >
              {String(val).padStart(2, '0')}
            </p>
            {showLabels && (
              <p
                className="mt-1.5 text-[9px] uppercase tracking-[0.18em] opacity-80"
                style={{ fontFamily: JMII_FONTS.lora }}
              >
                {labels[idx]}
              </p>
            )}
          </div>
          {idx < 3 && (
            <span
              className={`text-xl font-light opacity-75 ${showLabels ? '-mt-3' : ''}`}
              style={{ fontFamily: JMII_FONTS.lora }}
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * 3. Lịch tháng (7 cột) & Lịch tuần (Mon–Sun) với dấu ấn ngày cưới
 * ========================================================================== */
function buildMonthCalendarCells(year: number, month: number): Array<number | null> {
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sun
  const offset = (firstDow + 6) % 7; // Mon = 0 .. Sun = 6
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < offset; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d);
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

export function JmiiMonthCalendar({
  solarDate,
  textColor,
  heartColor,
  heartTextColor = '#FFFFFF',
  heartStyle = 'heart',
  showWeekdayHeader = true,
  compact = false,
}: {
  solarDate: string;
  textColor: string;
  heartColor: string;
  heartTextColor?: string;
  heartStyle?: 'heart' | 'ring';
  showWeekdayHeader?: boolean;
  compact?: boolean;
}) {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const cells = buildMonthCalendarCells(year, month);
  const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <div className="mx-auto w-full max-w-[330px] select-none" style={{ color: textColor }}>
      {showWeekdayHeader && (
        <div
          className="mb-2 grid grid-cols-7 text-center text-[10px] font-semibold tracking-[0.14em] opacity-85"
          style={{ fontFamily: JMII_FONTS.lora }}
        >
          {weekdays.map((wd) => (
            <span key={wd}>{wd}</span>
          ))}
        </div>
      )}
      <div
        className={`grid grid-cols-7 text-center ${compact ? 'gap-y-1.5 text-[12px]' : 'gap-y-2.5 text-[13px]'}`}
        style={{ fontFamily: JMII_FONTS.lora }}
      >
        {cells.map((cellDay, idx) => {
          if (cellDay === null) {
            return <span key={`empty-${idx}`} className="h-8" />;
          }
          const isTarget = cellDay === day;
          if (!isTarget) {
            return (
              <span key={cellDay} className="flex h-8 items-center justify-center">
                {cellDay}
              </span>
            );
          }

          return (
            <span key={cellDay} className="relative flex h-8 items-center justify-center font-bold">
              {heartStyle === 'heart' ? (
                <svg
                  viewBox="0 0 36 32"
                  className="animate-jmii-pulse absolute h-8 w-8 drop-shadow-sm"
                  aria-hidden="true"
                >
                  <path
                    d="M18 30.2C18 30.2 3 21.4 3 10.6C3 5.5 7 1.8 11.7 1.8C14.7 1.8 16.9 3.4 18 5.4C19.1 3.4 21.3 1.8 24.3 1.8C29 1.8 33 5.5 33 10.6C33 21.4 18 30.2 18 30.2Z"
                    fill={heartColor}
                  />
                </svg>
              ) : (
                <span
                  className="animate-jmii-pulse absolute h-8 w-8 rounded-full border-2"
                  style={{ borderColor: heartColor, backgroundColor: `${heartColor}24` }}
                  aria-hidden="true"
                />
              )}
              <span
                className="relative z-10 text-[12px]"
                style={{ color: heartStyle === 'heart' ? heartTextColor : textColor }}
              >
                {cellDay}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function JmiiWeekCalendarStrip({
  solarDate,
  textColor,
  heartColor,
  heartTextColor = '#FFFFFF',
}: {
  solarDate: string;
  textColor: string;
  heartColor: string;
  heartTextColor?: string;
}) {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const centerDate = new Date(Date.UTC(year, month - 1, day));
  const dow = centerDate.getUTCDay();
  const mondayOffset = (dow + 6) % 7;
  const mondayMs = centerDate.getTime() - mondayOffset * 86400000;
  const labels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <div className="mx-auto w-full max-w-[340px]" style={{ color: textColor }}>
      <div
        className="mb-2 grid grid-cols-7 text-center text-[10px] font-semibold tracking-[0.12em] opacity-80"
        style={{ fontFamily: JMII_FONTS.lora }}
      >
        {labels.map((wd) => (
          <span key={wd}>{wd}</span>
        ))}
      </div>
      <div
        className="grid grid-cols-7 items-center text-center text-[14px]"
        style={{ fontFamily: JMII_FONTS.lora }}
      >
        {labels.map((_, idx) => {
          const d = new Date(mondayMs + idx * 86400000);
          const dateNum = d.getUTCDate();
          const isWeddingDay =
            d.getUTCFullYear() === year &&
            d.getUTCMonth() === month - 1 &&
            dateNum === day;

          return (
            <span key={idx} className="relative flex h-9 items-center justify-center">
              {isWeddingDay && (
                <svg
                  viewBox="0 0 36 32"
                  className="animate-jmii-pulse absolute h-8 w-8 drop-shadow-sm"
                  aria-hidden="true"
                >
                  <path
                    d="M18 30.2C18 30.2 3 21.4 3 10.6C3 5.5 7 1.8 11.7 1.8C14.7 1.8 16.9 3.4 18 5.4C19.1 3.4 21.3 1.8 24.3 1.8C29 1.8 33 5.5 33 10.6C33 21.4 18 30.2 18 30.2Z"
                    fill={heartColor}
                  />
                </svg>
              )}
              <span
                className={`relative z-10 ${isWeddingDay ? 'font-bold text-[12px]' : ''}`}
                style={{ color: isWeddingDay ? heartTextColor : textColor }}
              >
                {dateNum}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. Timeline & Dress Code
 * ========================================================================== */
function TimelineGlyph({ index, color }: { index: number; color: string }) {
  const kind = index % 4;
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke={color}
      strokeWidth={1.45}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === 0 && (
        <>
          <path d="M4 7h3l2-2h6l2 2h3v11H4V7z" />
          <circle cx="12" cy="12.5" r="3" />
        </>
      )}
      {kind === 1 && (
        <>
          <circle cx="9.5" cy="13.5" r="4.5" />
          <circle cx="14.5" cy="13.5" r="4.5" />
          <path d="M12 5l1.5 2-1.5 1.5L10.5 7 12 5z" />
        </>
      )}
      {kind === 2 && (
        <>
          <path d="M8 3h8l-1 6a3 3 0 01-6 0L8 3z" />
          <path d="M12 12v8M8.5 20h7" />
        </>
      )}
      {kind === 3 && (
        <>
          <path d="M9 17V6l9-2v11" />
          <circle cx="7" cy="17" r="2.2" />
          <circle cx="16" cy="15" r="2.2" />
        </>
      )}
    </svg>
  );
}

export function JmiiTimelineList({
  items,
  textColor,
  accentColor,
  mode = 'icons',
  ready = true,
}: {
  items: TimelineItem[];
  textColor: string;
  accentColor: string;
  mode?: 'icons' | 'postage-stamp' | 'pearl-rail' | 'minimal';
  ready?: boolean;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-[350px] space-y-4">
      {items.map((item, idx) => (
        <ScrollReveal
          key={`${item.time}-${idx}`}
          variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
          delayMs={idx * 90}
          ready={ready}
        >
          {mode === 'minimal' ? (
            <div className="text-center" style={{ color: textColor }}>
              <p className="text-sm font-semibold tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.lora }}>
                {item.time}
              </p>
              <p className="mt-1 text-[13px] uppercase tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.lora }}>
                {item.title}
              </p>
              {idx < items.length - 1 && (
                <div className="mx-auto mt-3 h-px w-10 opacity-30" style={{ backgroundColor: accentColor }} />
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4 text-left" style={{ color: textColor }}>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center ${
                  mode === 'postage-stamp'
                    ? 'border border-dashed bg-white shadow-sm'
                    : 'rounded-full border bg-white/75'
                }`}
                style={{ borderColor: `${accentColor}45` }}
              >
                <TimelineGlyph index={idx} color={accentColor} />
              </div>
              <div className="min-w-0 flex-1 border-b pb-3" style={{ borderColor: `${accentColor}22` }}>
                <p
                  className="text-sm font-semibold tracking-wider"
                  style={{ color: accentColor, fontFamily: JMII_FONTS.lora }}
                >
                  {item.time}
                </p>
                <p
                  className="mt-0.5 text-[13px] font-medium uppercase tracking-[0.06em]"
                  style={{ fontFamily: JMII_FONTS.lora }}
                >
                  {item.title}
                </p>
                {item.description && (
                  <p className="mt-0.5 text-xs leading-relaxed opacity-75" style={{ fontFamily: JMII_FONTS.lora }}>
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          )}
        </ScrollReveal>
      ))}
    </div>
  );
}

export type JmiiDressCodeColorInput = string | { hex: string; name?: string };

export function JmiiDressCodeSwatches({
  colors,
  shape = 'circle',
  borderColor = 'rgba(0,0,0,0.12)',
  ready = true,
}: {
  colors: JmiiDressCodeColorInput[];
  shape?: 'circle' | 'square';
  borderColor?: string;
  ready?: boolean;
}) {
  const { copy } = useWeddingCustomization();
  const customColors = copy.overrides ? copy.dresscodeColors([]) : [];
  const effectiveColors: JmiiDressCodeColorInput[] =
    customColors.length > 0 ? customColors : colors;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3.5">
      {effectiveColors.map((item, idx) => {
        const hex = typeof item === 'string' ? item : item.hex;
        const label = typeof item === 'string' ? item : item.name || item.hex;
        return (
          <ScrollReveal
            key={`${hex}-${idx}`}
            variant="scale-pop"
            delayMs={idx * 110}
            ready={ready}
          >
            <span
              className={`block h-8 w-8 border shadow-sm sm:h-9 sm:w-9 ${
                shape === 'circle' ? 'rounded-full' : 'rounded-md'
              }`}
              style={{ backgroundColor: hex, borderColor }}
              title={label}
            />
          </ScrollReveal>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 5. Bộ sưu tập ảnh: Slider có thumbnail & Bố cục Collage tạp chí
 * ========================================================================== */
function JmiiLightbox({
  photos,
  activeIdx,
  onClose,
  onSelect,
}: {
  photos: string[];
  activeIdx: number | null;
  onClose: () => void;
  onSelect: (next: number) => void;
}) {
  const total = photos.length;

  useEffect(() => {
    if (activeIdx === null || total === 0) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        onSelect((activeIdx + 1) % total);
      } else if (event.key === 'ArrowLeft') {
        onSelect((activeIdx - 1 + total) % total);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIdx, total, onClose, onSelect]);

  if (activeIdx === null || !photos[activeIdx] || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh cưới kích thước lớn"
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/92 p-4 backdrop-blur-sm"
    >
      <div className="flex w-full items-center justify-between px-1 text-white">
        <span className="text-sm font-light tracking-wide tabular-nums text-white/85">
          {activeIdx + 1} / {total}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng ảnh"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden py-2">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect((activeIdx - 1 + photos.length) % photos.length);
            }}
            aria-label="Ảnh trước"
            className="absolute left-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:left-3"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <img
          src={photos[activeIdx]}
          alt={`Ảnh cưới ${activeIdx + 1}`}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[72vh] max-w-[86vw] rounded-xl object-contain shadow-2xl"
        />
        {photos.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect((activeIdx + 1) % photos.length);
            }}
            aria-label="Ảnh tiếp theo"
            className="absolute right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 sm:right-3"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}
      </div>

      {photos.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex max-w-full items-center gap-2 overflow-x-auto rounded-xl bg-black/45 px-2.5 py-2"
        >
          {photos.map((src, idx) => (
            <button
              key={`lb-thumb-${src}-${idx}`}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Chọn ảnh cưới ${idx + 1}`}
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg transition sm:h-14 sm:w-14 ${
                idx === activeIdx ? 'ring-2 ring-white opacity-100' : 'opacity-45 hover:opacity-80'
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}

/**
 * Sân khấu Album Ảnh 3D Coverflow phối cảnh chiều sâu (perspective 1000px, rotateY ±45deg/±90deg/±135deg),
 * tự động chuyển cảnh mượt mà khi nằm trong vùng nhìn thấy, hỗ trợ vuốt chạm và phóng to toàn màn hình.
 */
export function JmiiGallerySlider({
  photos,
  accentColor,
  ready = true,
}: {
  photos: string[];
  accentColor: string;
  borderColor?: string;
  ready?: boolean;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [aspectRatios, setAspectRatios] = useState<Record<number, number>>({});
  const [isInView, setIsInView] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const manualPauseTimerRef = useRef<number | null>(null);

  const total = photos.length;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: '300px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      total <= 1 ||
      lightboxIdx !== null ||
      !isInView ||
      isHovered ||
      isManualPaused ||
      prefersReducedMotion
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % total);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [total, lightboxIdx, isInView, isHovered, isManualPaused, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (manualPauseTimerRef.current !== null) {
        window.clearTimeout(manualPauseTimerRef.current);
      }
    };
  }, []);

  if (total === 0) {
    return null;
  }

  const pauseAutoplayTemporarily = () => {
    setIsManualPaused(true);
    if (manualPauseTimerRef.current !== null) {
      window.clearTimeout(manualPauseTimerRef.current);
    }
    manualPauseTimerRef.current = window.setTimeout(() => {
      setIsManualPaused(false);
    }, 6000);
  };

  const goToIndex = (nextIdx: number) => {
    pauseAutoplayTemporarily();
    setCurrentIdx(((nextIdx % total) + total) % total);
  };

  const goPrev = () => goToIndex(currentIdx - 1);
  const goNext = () => goToIndex(currentIdx + 1);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || total <= 1) {
      return;
    }
    const touch = e.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const updateAspectRatio = (idx: number, width: number, height: number) => {
    if (!width || !height) return;
    const clamped = Math.min(1.2, Math.max(0.67, width / height));
    setAspectRatios((prev) => {
      if (prev[idx] !== undefined && Math.abs(prev[idx]! - clamped) < 0.01) {
        return prev;
      }
      return { ...prev, [idx]: clamped };
    });
  };

  const getRelativeOffset = (index: number): number => {
    let diff = index - currentIdx;
    if (diff > total / 2) {
      diff -= total;
    }
    if (diff < -total / 2) {
      diff += total;
    }
    return diff;
  };

  const activeRatio = aspectRatios[currentIdx] ?? 0.707;

  // Khi có đúng 2 ảnh, nhân bản ảnh còn lại sang hai bên để tạo cánh cân đối
  const slideItems =
    total === 2
      ? [
          { src: photos[(currentIdx + 1) % 2]!, index: (currentIdx + 1) % 2, offset: -1, key: 'side-prev' },
          { src: photos[currentIdx]!, index: currentIdx, offset: 0, key: `center-${currentIdx}` },
          { src: photos[(currentIdx + 1) % 2]!, index: (currentIdx + 1) % 2, offset: 1, key: 'side-next' },
        ]
      : photos.map((src, index) => ({
          src,
          index,
          offset: total === 1 ? 0 : getRelativeOffset(index),
          key: `${src}-${index}`,
        }));

  return (
    <ScrollReveal variant="scale-pop" ready={ready} className="mx-auto w-full max-w-[520px] overflow-x-clip px-3 sm:px-4">
      <div
        ref={containerRef}
        className="relative mx-auto w-full touch-pan-y select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative h-[265px] sm:h-[340px]">
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Ảnh trước"
                className="absolute left-0.5 top-1/2 z-[200] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white/95 shadow-md backdrop-blur-[2px] transition-colors duration-150 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 sm:left-1"
                style={{ outlineColor: accentColor }}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Ảnh tiếp theo"
                className="absolute right-0.5 top-1/2 z-[200] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white/95 shadow-md backdrop-blur-[2px] transition-colors duration-150 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 sm:right-1"
                style={{ outlineColor: accentColor }}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </>
          )}

          {/* Sân khấu Coverflow 3D */}
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{ perspective: '1000px' }}
          >
            {slideItems.map((item) => {
              const absOffset = Math.abs(item.offset);
              const sign = item.offset === 0 ? 0 : item.offset > 0 ? 1 : -1;
              const isCenter = item.offset === 0;
              const isVisible = absOffset <= 2;

              // Giữ đồng nhất bề rộng từng thẻ để hai cánh 3D liền mạch, không hở khoảng trống và không chạm viền
              const ratio = aspectRatios[item.index] ?? 0.707;
              const effectiveRatio = isCenter ? ratio : Math.max(ratio, activeRatio);

              const translateXPct =
                absOffset === 0 ? 0 : absOffset === 1 ? sign * 56 : absOffset === 2 ? sign * 90 : sign * 112;
              const translateZPx =
                absOffset === 0 ? 0 : absOffset === 1 ? -140 : absOffset === 2 ? -280 : -400;
              const rotateYDeg =
                absOffset === 0 ? 0 : absOffset === 1 ? sign * 45 : absOffset === 2 ? sign * 70 : sign * 80;
              const scale =
                absOffset === 0 ? 1 : absOffset === 1 ? 0.85 : absOffset === 2 ? 0.72 : 0.62;
              const opacity = !isVisible
                ? 0
                : absOffset === 0
                  ? 1
                  : absOffset === 1
                    ? 0.75
                    : 0.5;
              const zIndex = 100 - absOffset;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (isCenter) {
                      setLightboxIdx(item.index);
                    } else {
                      goToIndex(item.index);
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Phóng to ảnh cưới ${item.index + 1}`
                      : `Xem ảnh cưới ${item.index + 1}`
                  }
                  tabIndex={isVisible ? 0 : -1}
                  className={`absolute w-[44%] cursor-pointer overflow-hidden rounded-2xl shadow-xl transition-all ease-in-out focus-visible:outline-none focus-visible:ring-2 ${
                    isCenter ? 'ring-2 ring-white/30' : ''
                  }`}
                  style={{
                    aspectRatio: `${effectiveRatio}`,
                    transitionDuration: '1100ms',
                    transform: `translateX(${translateXPct}%) translateZ(${translateZPx}px) rotateY(${rotateYDeg}deg) scale(${scale})`,
                    opacity,
                    pointerEvents: isVisible ? 'auto' : 'none',
                    zIndex,
                    outlineColor: accentColor,
                  }}
                >
                  <img
                    src={item.src}
                    alt={isCenter ? `Album ảnh cưới ${item.index + 1}` : ''}
                    loading={absOffset <= 3 ? 'eager' : 'lazy'}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      updateAspectRatio(item.index, img.naturalWidth, img.naturalHeight);
                    }}
                    ref={(el) => {
                      if (el && el.complete && el.naturalWidth > 0 && aspectRatios[item.index] === undefined) {
                        updateAspectRatio(item.index, el.naturalWidth, el.naturalHeight);
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {total > 1 && (
          <div className="mt-3 flex justify-center">
            <span className="text-sm font-light tracking-wide tabular-nums opacity-65">
              {currentIdx + 1} / {total}
            </span>
          </div>
        )}
      </div>

      <JmiiLightbox
        photos={photos}
        activeIdx={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />
    </ScrollReveal>
  );
}

export function JmiiEditorialCollage({
  photos,
  ready = true,
}: {
  photos: string[];
  ready?: boolean;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const displayPhotos = photos.slice(0, 9);

  return (
    <div className="mx-auto w-full max-w-[390px]">
      <div className="grid grid-cols-2 gap-2.5">
        {displayPhotos.map((src, idx) => {
          const isWide = idx === 0 || idx === 3 || idx === 6;
          return (
            <ScrollReveal
              key={`${src}-${idx}`}
              variant={isWide ? 'slide-up' : idx % 2 === 0 ? 'slide-left' : 'slide-right'}
              delayMs={Math.min(idx * 70, 280)}
              ready={ready}
              className={isWide ? 'col-span-2' : 'col-span-1'}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group block w-full overflow-hidden rounded-xl shadow-sm focus:outline-none"
              >
                <img
                  src={src}
                  alt={`Album ảnh cưới ${idx + 1}`}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                    isWide ? 'aspect-[4/3]' : 'aspect-[3/4]'
                  }`}
                />
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      <JmiiLightbox
        photos={displayPhotos}
        activeIdx={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />
    </div>
  );
}

/* ============================================================================
 * 6. Đĩa than Vinyl xoay động cho Pink Love (dùng ảnh & tên cặp đôi thật)
 * ========================================================================== */
export function JmiiInteractiveVinyl({
  couplePhoto,
  groomShortName,
  brideShortName,
  isPlaying,
  onToggleMusic,
  ready = true,
}: {
  couplePhoto: string;
  groomShortName: string;
  brideShortName: string;
  isPlaying: boolean;
  onToggleMusic: () => void;
  ready?: boolean;
}) {
  return (
    <ScrollReveal variant="scale-pop" ready={ready} className="relative mx-auto w-full max-w-[360px] py-4">
      <div className="relative mx-auto flex items-center justify-center">
        {/* Đĩa than bạc xoay tròn */}
        <div
          className="relative flex h-[288px] w-[288px] items-center justify-center rounded-full shadow-[0_14px_34px_rgba(0,0,0,0.16)]"
          style={{
            background:
              'repeating-radial-gradient(circle at center, #F3F3F1 0px, #EAEAE6 3px, #FFFFFF 5px, #E4E4DF 7px)',
            animation: 'jmii-vinyl-spin 12s linear infinite',
            animationPlayState: isPlaying ? 'running' : 'paused',
          }}
        >
          {/* Ảnh cặp đôi ở tâm đĩa */}
          <div className="relative h-[168px] w-[168px] overflow-hidden rounded-full border-4 border-white shadow-inner">
            <img
              src={couplePhoto}
              alt={`${groomShortName} và ${brideShortName}`}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 top-3 flex flex-col items-center px-3 text-center">
              <p className="text-[7px] font-semibold uppercase tracking-[0.14em] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                Rewind Us
              </p>
              <p
                className="mt-0.5 max-w-[132px] rounded-full bg-white/90 px-2.5 py-0.5 text-[8.5px] font-semibold leading-tight text-[#8F3A4E] shadow-sm"
                style={{ fontFamily: JMII_FONTS.lora }}
              >
                {groomShortName} &amp; {brideShortName}
              </p>
            </div>
            <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#CF9699]" />
          </div>
        </div>

        {/* Cần đọc đĩa than */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-1 origin-top-right transition-transform duration-500"
          style={{ transform: isPlaying ? 'rotate(14deg)' : 'rotate(2deg)' }}
        >
          <div className="h-7 w-7 rounded-full border-2 border-[#D4D2CD] bg-white shadow" />
          <div className="ml-3 -mt-1 h-28 w-1.5 rounded-full bg-gradient-to-b from-[#D2CFC9] to-[#8F3A4E]/60 shadow" />
        </div>
      </div>

      {/* Thanh điều khiển phát nhạc đồng bộ */}
      <div className="mt-5 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label="Phát lại giai điệu"
          className="rounded-full p-2 text-[#8F3A4E] opacity-80 transition hover:opacity-100"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M11 18V6l-8.5 6L11 18zm.5-6l8.5 6V6l-8.5 6z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#8F3A4E] text-white shadow-md transition hover:scale-105"
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current pl-0.5">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label="Chuyển đoạn nhạc"
          className="rounded-full p-2 text-[#8F3A4E] opacity-80 transition hover:opacity-100"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
            <path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z" />
          </svg>
        </button>
      </div>
    </ScrollReveal>
  );
}

/* ============================================================================
 * 7. Khối RSVP + Quà cưới QR + Sổ lời chúc YOUR WISHES (tích hợp dữ liệu thật)
 * ========================================================================== */
export interface JmiiRsvpConfig {
  sectionBgColor?: string;
  sectionBgImage?: string;
  rsvpTextColor: string;
  inputBgColor?: string;
  inputTextColor?: string;
  inputBorderColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  wishesBgColor?: string;
  wishesTextColor: string;
  showGiftButton?: boolean;
  rsvpTitle?: ReactNode;
  rsvpSubtitle?: string;
  wishesTitle?: string;
  ready?: boolean;
}

export function JmiiRsvpAndWishesSection({
  weddingId,
  initialWishes,
  initialPagination,
  defaultGuestName,
  defaultEventSide,
  canSubmit,
  bankInfo,
  theme,
  styleCategory,
  preferredSide,
  config,
}: {
  weddingId: string;
  initialWishes: PublicWishDto[];
  initialPagination?: WishPaginationMeta;
  defaultGuestName: string;
  defaultEventSide: EventSide;
  canSubmit: boolean;
  bankInfo: WeddingBankInfo;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  preferredSide: PreferredGuestSide;
  config: JmiiRsvpConfig;
}) {
  const { copy, sections } = useWeddingCustomization();
  const {
    wishes,
    pagination,
    isLoadingMore,
    loadMoreWishes,
    guestName,
    setGuestName,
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
    maxGuestNameLength,
    maxMessageLength,
  } = useRsvpForm({
    weddingId,
    initialWishes,
    initialPagination,
    defaultGuestName,
    defaultEventSide,
    canSubmit,
  });

  const pillInputClass =
    'w-full rounded-full border px-4 py-2.5 text-sm outline-none transition focus:ring-2';
  const inputBg = config.inputBgColor ?? 'transparent';
  const inputText = config.inputTextColor ?? config.rsvpTextColor;

  if (!sections.rsvp) {
    return null;
  }

  const resolvedSubtitle = copy.rsvpSubtitle(
    config.rsvpSubtitle ??
      'Hãy xác nhận sự có mặt của bạn để chúng mình chuẩn bị đón tiếp một cách chu đáo nhất. Trân trọng!',
  );
  const resolvedWishesTitle = copy.overrides.vietnamese_titles_enabled
    ? 'Lời chúc từ người thương'
    : (config.wishesTitle ?? 'YOUR WISHES');

  return (
    <section id="so-luu-but" className="relative">
      <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={config.ready ?? true} />

      {/* Phần Form RSVP */}
      <div
        className="relative px-6 py-12"
        style={{
          backgroundColor: config.sectionBgColor,
          backgroundImage: config.sectionBgImage ? `url("${config.sectionBgImage}")` : undefined,
          backgroundSize: 'cover',
          color: config.rsvpTextColor,
        }}
      >
        <ScrollReveal variant="slide-up" ready={config.ready ?? true} className="mx-auto max-w-[360px]">
          {config.rsvpTitle ? (
            <div className="mb-3 text-center">{config.rsvpTitle}</div>
          ) : (copy.overrides.section_titles?.rsvp?.trim() || copy.overrides.vietnamese_titles_enabled) ? (
            <h3 className="mb-3 text-center text-2xl font-semibold tracking-wide">
              {copy.title('rsvp', 'Xác nhận tham dự')}
            </h3>
          ) : null}
          <p
            className="mb-6 text-center text-[13px] leading-relaxed"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {resolvedSubtitle}
          </p>

          <form
            onSubmit={handleSubmit}
            onFocusCapture={prepareShield}
            className="space-y-3"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            <SilentHoneypotField value={honeypotValue} onChange={setHoneypotValue} />
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              maxLength={maxGuestNameLength}
              required
              placeholder="Tên của bạn"
              aria-label="Tên khách mời"
              className={pillInputClass}
              style={{
                borderColor: config.inputBorderColor,
                backgroundColor: inputBg,
                color: inputText,
              }}
            />

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={maxMessageLength}
              rows={3}
              placeholder="Gửi lời nhắn đến cô dâu chú rể"
              aria-label="Lời chúc gửi cô dâu chú rể"
              className="w-full rounded-2xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
              style={{
                borderColor: config.inputBorderColor,
                backgroundColor: inputBg,
                color: inputText,
              }}
            />

            <select
              value={attendanceStatus}
              onChange={(e) => handleAttendanceChange(e.target.value as AttendanceStatus)}
              aria-label="Bạn sẽ đến chứ?"
              className={pillInputClass}
              style={{
                borderColor: config.inputBorderColor,
                backgroundColor: config.inputBgColor ?? '#FFFFFF',
                color: config.inputTextColor ?? '#2E2A26',
              }}
            >
              <option value="attending">Có, tôi sẽ đến tham dự</option>
              <option value="maybe">Tôi chưa chắc chắn</option>
              <option value="not_attending">Rất tiếc, tôi không tham dự được</option>
            </select>

            <select
              value={numberOfGuests}
              onChange={(e) => setNumberOfGuests(Number(e.target.value))}
              disabled={attendanceStatus === 'not_attending'}
              aria-label="Bạn tham dự cùng ai?"
              className={pillInputClass}
              style={{
                borderColor: config.inputBorderColor,
                backgroundColor: config.inputBgColor ?? '#FFFFFF',
                color: config.inputTextColor ?? '#2E2A26',
              }}
            >
              <option value={1}>Đi một mình (1 người)</option>
              <option value={2}>Đi cùng người thương (2 người)</option>
              <option value={3}>Nhóm bạn / Gia đình (3 người)</option>
              <option value={4}>Gia đình (4+ người)</option>
            </select>

            <select
              value={eventSide}
              onChange={(e) => setEventSide(e.target.value as EventSide)}
              aria-label="Bạn là khách mời của ai?"
              className={pillInputClass}
              style={{
                borderColor: config.inputBorderColor,
                backgroundColor: config.inputBgColor ?? '#FFFFFF',
                color: config.inputTextColor ?? '#2E2A26',
              }}
            >
              <option value="both">Khách chung của cả hai</option>
              <option value="groom">Khách mời Nhà Trai</option>
              <option value="bride">Khách mời Nhà Gái</option>
            </select>

            {feedback && (
              <p
                role={feedback.type === 'error' ? 'alert' : 'status'}
                aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
                className={`rounded-xl px-3.5 py-2 text-center text-xs ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'bg-rose-50 text-rose-900'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="w-full rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] shadow-md transition hover:opacity-95 disabled:opacity-60"
              style={{
                background: config.buttonBgColor,
                color: config.buttonTextColor,
              }}
            >
              {isSubmitting
                ? 'ĐANG GỬI...'
                : canSubmit
                  ? 'GỬI LỜI NHẮN & XÁC NHẬN'
                  : 'XEM THỬ (CHƯA BẬT GỬI LỜI CHÚC)'}
            </button>
          </form>

          {config.showGiftButton !== false && sections.bank_qr && (
            <div className="mt-3">
              <GiftBoxModal
                bankInfo={bankInfo}
                theme={theme}
                styleCategory={styleCategory}
                preferredSide={preferredSide}
                renderTrigger={(openModal) => (
                  <button
                    type="button"
                    onClick={openModal}
                    className="w-full rounded-full border px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] shadow-sm transition hover:opacity-90"
                    style={{
                      background: config.buttonBgColor,
                      color: config.buttonTextColor,
                      borderColor: config.inputBorderColor,
                      fontFamily: JMII_FONTS.lora,
                    }}
                  >
                    GỬI QUÀ MỪNG CƯỚI
                  </button>
                )}
              />
            </div>
          )}
        </ScrollReveal>
      </div>

      {/* Sổ lời chúc YOUR WISHES */}
      <div
        className="px-6 py-12"
        style={{
          backgroundColor: config.wishesBgColor ?? '#F5F4F0',
          backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
          backgroundSize: 'cover',
          color: config.wishesTextColor,
        }}
      >
        <ScrollReveal variant="text-reveal" ready={config.ready ?? true} className="mx-auto max-w-[360px] text-center">
          <h3
            className="text-2xl uppercase tracking-[0.18em]"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {resolvedWishesTitle}
          </h3>
          <div className="mx-auto my-2.5 h-px w-10 opacity-35" style={{ backgroundColor: config.wishesTextColor }} />
          <p className="text-xs italic opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
            Messages from our loved ones
          </p>
        </ScrollReveal>

        <div className="mx-auto mt-6 max-h-[360px] max-w-[360px] space-y-4 overflow-y-auto pr-1">
          {wishes.length === 0 ? (
            <p className="py-6 text-center text-xs opacity-70" style={{ fontFamily: JMII_FONTS.lora }}>
              Hãy là người đầu tiên gửi lời chúc mừng tới cô dâu chú rể.
            </p>
          ) : (
            wishes.map((wish) => (
              <div
                key={wish.id}
                className="border-b pb-3.5 text-left"
                style={{ borderColor: `${config.wishesTextColor}22`, fontFamily: JMII_FONTS.lora }}
              >
                <p className="text-sm font-semibold">{wish.guest_name}</p>
                {wish.message && (
                  <p className="mt-1 text-[13px] leading-relaxed opacity-85">{wish.message}</p>
                )}
              </div>
            ))
          )}
        </div>

        {pagination.has_more && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={loadMoreWishes}
              disabled={isLoadingMore}
              className="rounded-full border px-4 py-1.5 text-xs font-medium transition hover:opacity-85"
              style={{
                borderColor: `${config.wishesTextColor}55`,
                color: config.wishesTextColor,
                fontFamily: JMII_FONTS.lora,
              }}
            >
              {isLoadingMore ? 'Đang tải thêm...' : 'Xem thêm lời chúc'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
