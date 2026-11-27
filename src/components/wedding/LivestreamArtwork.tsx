'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock, useFocusTrap } from '@/hooks';
import type { AlbumPhoto } from '@/types/wedding.types';
import { CloseIcon } from './ButtonIcons';

/**
 * Biểu tượng sóng âm 4 cột nhấp nhô nhẹ biểu thị trạng thái phát sóng trực tiếp.
 */
export function StudioEqualizerBars({ color = '#FF4D8D' }: { color?: string }) {
  return (
    <span className="inline-flex h-4 items-end gap-[2.5px]" aria-hidden="true">
      <span
        className="w-[2.5px] rounded-full"
        style={{ backgroundColor: color, animation: 'lvo-eq1 0.9s ease-in-out infinite' }}
      />
      <span
        className="w-[2.5px] rounded-full"
        style={{ backgroundColor: '#4DD6FF', animation: 'lvo-eq2 0.75s ease-in-out infinite' }}
      />
      <span
        className="w-[2.5px] rounded-full"
        style={{ backgroundColor: '#FFC24D', animation: 'lvo-eq1 1.05s ease-in-out 0.2s infinite' }}
      />
      <span
        className="w-[2.5px] rounded-full"
        style={{ backgroundColor: color, animation: 'lvo-eq2 0.85s ease-in-out 0.35s infinite' }}
      />
    </span>
  );
}

/**
 * Nhãn trạng thái đầu mục dạng viên thuốc phát sóng có chấm tròn đỏ phát sáng.
 */
export function StudioSectionBadge({ label }: { label: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4D8D]/40 bg-[#FF4D8D]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF85B3]">
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-[#FF4D8D] shadow-[0_0_8px_#FF4D8D]"
        style={{ animation: 'lvo-blink 1.6s ease-in-out infinite' }}
      />
      <span>{label}</span>
    </div>
  );
}

/**
 * Bốn góc khung ngắm máy quay màu xanh cyan cho màn hình ON AIR.
 */
export function StudioViewfinderCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-[#4DD6FF]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-[#4DD6FF]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#4DD6FF]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-[#4DD6FF]"
      />
    </>
  );
}

/**
 * Bộ ảnh Khoảnh khắc hậu trường xòe quạt 3D xoay chạm đặc trưng của mẫu Cưới Lên Sóng.
 */
export function LivestreamFannedAlbum({ photos }: { photos: AlbumPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const total = photos.length;

  useBodyScrollLock(lightboxIndex !== null);
  useFocusTrap(lightboxRef, lightboxIndex !== null);

  useEffect(() => {
    if (lightboxIndex === null) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, total]);

  useEffect(() => {
    if (total <= 1 || lightboxIndex !== null) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [total, lightboxIndex]);

  if (total === 0) {
    return null;
  }

  const goToIndex = (nextIdx: number) => {
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  const getOffset = (idx: number): number => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div className="w-full">
      <div
        className="relative mx-auto h-[310px] w-full max-w-[380px] touch-pan-y select-none sm:h-[340px]"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          if (startX === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
          if (dx < -36) goToIndex(activeIndex + 1);
          else if (dx > 36) goToIndex(activeIndex - 1);
        }}
      >
        <div className="relative flex h-full w-full items-center justify-center">
          {photos.map((photo, index) => {
            const offset = getOffset(index);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const visible = absOffset <= 2;
            const translateX = offset * 48;
            const translateY = absOffset * 8;
            const rotateDeg = offset * 7;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.76;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.86 : 0.56;
            const src = photo.full_url || photo.url || photo.thumb_url || undefined;

            return (
              <button
                key={`${photo.order}-${index}`}
                type="button"
                onClick={() => {
                  if (isCenter) {
                    setLightboxIndex(index);
                  } else {
                    goToIndex(index);
                  }
                }}
                aria-label={isCenter ? `Phóng to ảnh ${index + 1}` : `Chọn ảnh ${index + 1}`}
                className="absolute h-[268px] w-[198px] cursor-pointer overflow-hidden rounded-2xl border-[3px] border-white bg-[#1C1540] shadow-[0_18px_36px_rgba(6,4,18,0.68)] transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] sm:h-[296px] sm:w-[218px]"
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                  opacity: visible ? opacity : 0,
                  zIndex: 30 - absOffset,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
              >
                <img
                  src={src}
                  alt={photo.caption || `Khoảnh khắc ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bộ điều hướng nhanh bên dưới xấp ảnh */}
      {total > 1 && (
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => goToIndex(activeIndex - 1)}
            aria-label="Ảnh hậu trường trước"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4DD6FF]/35 bg-[#1C1540] text-[#4DD6FF] transition hover:bg-[#4DD6FF]/15"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-xs font-medium tracking-widest text-[#C9BFE6] tabular-nums">
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => goToIndex(activeIndex + 1)}
            aria-label="Ảnh hậu trường tiếp theo"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4DD6FF]/35 bg-[#1C1540] text-[#4DD6FF] transition hover:bg-[#4DD6FF]/15"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Hộp thoại xem ảnh phóng to */}
      {lightboxIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={lightboxRef}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between overscroll-contain bg-black/90 px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white"
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh hậu trường kích thước lớn"
            onClick={() => setLightboxIndex(null)}
          >
            <div className="flex w-full max-w-4xl items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                {lightboxIndex + 1} / {total}
              </span>
              <button
                type="button"
                aria-label="Đóng trình xem ảnh"
                onClick={() => setLightboxIndex(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center py-4" onClick={(e) => e.stopPropagation()}>
              <img
                src={
                  photos[lightboxIndex]?.full_url ||
                  photos[lightboxIndex]?.url ||
                  photos[lightboxIndex]?.thumb_url ||
                  undefined
                }
                alt={photos[lightboxIndex]?.caption || `Ảnh ${lightboxIndex + 1}`}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
