'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock, useFocusTrap } from '@/hooks';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import type { AlbumPhoto } from '@/types/wedding.types';
import { CloseIcon } from './ButtonIcons';

interface BurgundyCoverflowAlbumProps {
  photos: AlbumPhoto[];
  title?: string;
  variant?: 'burgundy' | 'long-phung' | 'baroque' | 'emerald';
  showHeading?: boolean;
}

/**
 * Trình diễn Album Ảnh 3D Coverflow phối cảnh chiều sâu (rotateY ±45deg/±90deg, translateZ),
 * hỗ trợ chạm vuốt trên điện thoại, tự động xoay nhẹ nhàng và phóng to toàn màn hình.
 */
export function BurgundyCoverflowAlbum({
  photos,
  title = 'Album Ảnh',
  variant = 'burgundy',
  showHeading = true,
}: BurgundyCoverflowAlbumProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const { copy, sections } = useWeddingCustomization();

  useBodyScrollLock(lightboxIndex !== null);
  useFocusTrap(lightboxRef, lightboxIndex !== null);

  const total = photos.length;

  useEffect(() => {
    if (total <= 1 || lightboxIndex !== null || isUserInteracting) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [total, lightboxIndex, isUserInteracting]);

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

  if (!sections.album || total === 0) {
    return null;
  }

  const resolvedTitle = copy.title('album', title);

  const goToIndex = (nextIdx: number) => {
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  const getRelativeOffset = (index: number): number => {
    let diff = index - activeIndex;
    if (diff > total / 2) {
      diff -= total;
    }
    if (diff < -total / 2) {
      diff += total;
    }
    return diff;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    setIsUserInteracting(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) {
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const deltaX = endX - startX;
    if (deltaX < -38) {
      goToIndex(activeIndex + 1);
    } else if (deltaX > 38) {
      goToIndex(activeIndex - 1);
    }
    window.setTimeout(() => setIsUserInteracting(false), 1800);
  };

  return (
    <section
      id="album-anh"
      className={`relative z-10 flex scroll-mt-6 flex-col items-center px-6 ${
        showHeading ? 'py-12' : 'pb-10 pt-5'
      }`}
      onMouseEnter={() => setIsUserInteracting(true)}
      onMouseLeave={() => setIsUserInteracting(false)}
    >
      {showHeading && (
        <h2
          className={`text-center text-[20px] font-bold uppercase tracking-[0.04em] ${
            variant === 'long-phung'
              ? 'text-[#FFBE89]'
              : variant === 'baroque'
                ? 'text-[#FFDFAF]'
                : variant === 'emerald'
                  ? 'text-[#E9CE9E]'
                  : 'text-[#511419]'
          }`}
          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
        >
          {resolvedTitle}
        </h2>
      )}

      <div className="relative z-10 mt-4 w-full max-w-[380px] md:max-w-[580px]">
        <div
          className="relative h-[340px] touch-pan-y md:h-[440px]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {total > 1 && (
            <>
              <button
                type="button"
                aria-label="Ảnh trước"
                onClick={() => goToIndex(activeIndex - 1)}
                className={`absolute left-0 top-1/2 z-[150] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition hover:scale-105 ${
                  variant === 'long-phung'
                    ? 'border border-[#FFBE89]/55 bg-[#7A0014]/85 text-[#FFBE89] hover:bg-[#5E0010]'
                    : 'hidden border border-[#511419]/20 bg-[#FFF7EB]/85 text-[#511419] hover:bg-white md:flex'
                }`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                type="button"
                aria-label="Ảnh tiếp theo"
                onClick={() => goToIndex(activeIndex + 1)}
                className={`absolute right-0 top-1/2 z-[150] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition hover:scale-105 ${
                  variant === 'long-phung'
                    ? 'border border-[#FFBE89]/55 bg-[#7A0014]/85 text-[#FFBE89] hover:bg-[#5E0010]'
                    : 'hidden border border-[#511419]/20 bg-[#FFF7EB]/85 text-[#511419] hover:bg-white md:flex'
                }`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Sân khấu Coverflow 3D */}
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{ perspective: '1000px' }}
          >
            {photos.map((photo, index) => {
              const offset = getRelativeOffset(index);
              const absOffset = Math.abs(offset);
              const isCenter = offset === 0;
              const isVisible = absOffset <= 3;
              const translateX = offset * 60;
              const translateZ = -absOffset * 150;
              const rotateY = offset * 42;
              const scale = isCenter ? 1 : absOffset === 1 ? 0.84 : 0.7;
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.76 : absOffset === 2 ? 0.48 : 0.2;
              const zIndex = 100 - absOffset;
              const imgSrc = photo.full_url || photo.url || photo.thumb_url || undefined;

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
                  aria-label={isCenter ? `Phóng to ${photo.caption || `ảnh cưới ${index + 1}`}` : `Chọn ảnh ${index + 1}`}
                  className={`absolute h-[92%] cursor-pointer overflow-hidden rounded-2xl border-2 shadow-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] ${
                    variant === 'long-phung'
                      ? isCenter
                        ? 'border-[#FFBE89]'
                        : 'border-[#FFBE89]/45'
                      : isCenter
                        ? 'border-white/80'
                        : 'border-white/40'
                  }`}
                  style={{
                    aspectRatio: '2 / 3',
                    transitionDuration: '950ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity: isVisible ? opacity : 0,
                    pointerEvents: isVisible ? 'auto' : 'none',
                    zIndex,
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={photo.caption || `Ảnh cưới ${index + 1}`}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bộ đếm ảnh 1 / N cho Long Phụng Đỏ và chấm chọn trang */}
        {variant === 'long-phung' && total > 0 && (
          <p className="mt-4 text-center text-xs tracking-widest text-[#FFBE89]/80 tabular-nums">
            {activeIndex + 1} / {total}
          </p>
        )}

        {total > 1 && variant !== 'long-phung' && (
          <div className="mt-4 flex justify-center gap-1.5">
            {photos.map((_, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Xem ảnh số ${idx + 1}`}
                  onClick={() => goToIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    variant === 'baroque'
                      ? 'bg-[#FFDFAF]'
                      : variant === 'emerald'
                        ? 'bg-[#E9CE9E]'
                        : 'bg-[#511419]'
                  } ${
                    isCurrent ? 'w-6 opacity-85' : 'w-2 opacity-25 hover:opacity-55'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Hộp thoại phóng to toàn màn hình khi chạm vào ảnh chính */}
      {lightboxIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={lightboxRef}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between overscroll-contain bg-black/90 px-3 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white"
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh cưới kích thước đầy đủ"
            onClick={() => setLightboxIndex(null)}
          >
            <div className="flex w-full max-w-5xl items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                {lightboxIndex + 1} / {total}
              </span>
              <button
                type="button"
                aria-label="Đóng trình xem ảnh"
                onClick={() => setLightboxIndex(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center px-10 py-3"
              onClick={(e) => e.stopPropagation()}
            >
              {total > 1 && (
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + total) % total)}
                  className="absolute left-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}

              <img
                src={
                  photos[lightboxIndex]?.full_url ||
                  photos[lightboxIndex]?.url ||
                  photos[lightboxIndex]?.thumb_url ||
                  undefined
                }
                alt={photos[lightboxIndex]?.caption || `Ảnh cưới ${lightboxIndex + 1}`}
                className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
              />

              {total > 1 && (
                <button
                  type="button"
                  aria-label="Ảnh kế tiếp"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % total)}
                  className="absolute right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>

            {total > 1 && (
              <div
                className="flex max-w-[92vw] gap-2 overflow-x-auto rounded-lg bg-black/40 px-3 py-2"
                onClick={(e) => e.stopPropagation()}
              >
                {photos.map((photo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Chọn ảnh ${idx + 1}`}
                    onClick={() => setLightboxIndex(idx)}
                    className={`h-12 w-12 shrink-0 overflow-hidden rounded-md transition ${
                      idx === lightboxIndex
                        ? 'scale-105 ring-2 ring-[#ECE4D8]'
                        : 'opacity-55 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.thumb_url || photo.url || photo.full_url || undefined}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body,
        )}
    </section>
  );
}
