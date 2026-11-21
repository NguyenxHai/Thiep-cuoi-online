'use client';

import {
  ScrollReveal,
  StaggerRevealGroup,
  StaggerRevealItem,
} from '@/components/shared/ScrollReveal';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import {
  resolveAlbumThumbUrl,
  useAlbumLightbox,
} from '@/hooks/useAlbumLightbox';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { AlbumPhoto } from '@/types/wedding.types';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './ButtonIcons';

interface AlbumLightboxGalleryProps {
  photos: AlbumPhoto[];
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  twoColumnsOnly?: boolean;
}

/**
 * Lưới ảnh cưới hiển thị ảnh thu nhỏ (thumb_url) kèm tải trì hoãn,
 * kết nối Hook useAlbumLightbox để mở ảnh độ nét cao (full_url) khi bấm phóng to.
 */
export function AlbumLightboxGallery({
  photos,
  theme,
  styleCategory,
  revealOnScroll = false,
  revealReady = true,
  twoColumnsOnly = false,
}: AlbumLightboxGalleryProps) {
  const {
    activeIndex,
    activePhoto,
    activeThumbUrl,
    activeFullUrl,
    isLoadingFull,
    useThumbFallback,
    setIsLoadingFull,
    setUseThumbFallback,
    openAt,
    close,
    showPrev,
    showNext,
    handleTouchStart,
    handleTouchEnd,
  } = useAlbumLightbox(photos);

  if (photos.length === 0) {
    return null;
  }

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';

  const headingContent = (
    <div className="text-center">
      <p
        className="text-xs uppercase tracking-[0.26em]"
        style={{ color: theme.primary_color }}
      >
        Khoảnh khắc lưu giữ
      </p>
      <h2
        className="mt-2 text-2xl font-semibold sm:text-3xl"
        style={{
          fontFamily: isTraditional
            ? 'var(--font-cormorant), Georgia, serif'
            : isMinimalist
              ? 'var(--font-lora), Georgia, serif'
              : 'var(--font-playfair), Georgia, serif',
        }}
      >
        Album Ảnh Cưới
      </h2>
      <p className="mt-2 text-xs opacity-70">Chạm vào từng ảnh để xem phóng to độ nét cao</p>
    </div>
  );

  return (
    <section className="py-14 px-4">
      <ViewportAnimationPause className="mx-auto max-w-5xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          {headingContent}
        </ScrollReveal>

        <StaggerRevealGroup
          disabled={!revealOnScroll}
          ready={revealReady}
          staggerSec={0.1}
          className={`mt-9 grid grid-cols-2 gap-3 ${twoColumnsOnly ? 'sm:gap-4' : 'sm:grid-cols-3 sm:gap-5'}`}
        >
          {photos.map((photo, index) => {
            const thumbUrl = resolveAlbumThumbUrl(photo);
            const isFeaturedModern = styleCategory === 'modern' && index === 0;
            return (
              <StaggerRevealItem
                key={`${thumbUrl}-${index}`}
                disabled={!revealOnScroll}
                variant="scale-pop"
                className={isFeaturedModern ? 'col-span-2 sm:col-span-2' : ''}
              >
                <button
                  type="button"
                  onClick={() => openAt(index)}
                  className={`group relative w-full overflow-hidden bg-[#F3E5D5]/55 text-left focus:outline-none focus:ring-2 ${
                    isFeaturedModern ? 'aspect-[16/10]' : 'aspect-[4/5]'
                  } ${
                    isTraditional
                      ? 'border-2 border-[#D4AF37]/60 bg-white p-1.5'
                      : isMinimalist
                        ? 'border border-[#DCD8CF] bg-white'
                        : 'rounded-2xl shadow-sm'
                  }`}
                  aria-label={
                    photo.caption ? `Phóng to ảnh: ${photo.caption}` : `Phóng to ảnh ${index + 1}`
                  }
                >
                  <img
                    src={thumbUrl}
                    alt={photo.caption ?? `Ảnh cưới ${index + 1}`}
                    width={isFeaturedModern ? 800 : 480}
                    height={isFeaturedModern ? 500 : 600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-3.5 pb-3 pt-8 text-xs text-white opacity-95">
                      {photo.caption}
                    </span>
                  )}
                </button>
              </StaggerRevealItem>
            );
          })}
        </StaggerRevealGroup>
      </ViewportAnimationPause>

      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overscroll-contain bg-black/92 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-label="Trình xem ảnh cưới phóng to"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-3 text-white">
            <span className="text-xs tracking-widest opacity-80">
              {activeIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={close}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus:outline-none"
              aria-label="Đóng trình xem ảnh"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex w-full max-w-5xl flex-1 items-center justify-center px-10 sm:px-14">
            <button
              type="button"
              onClick={showPrev}
              className="absolute left-1 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80 focus:outline-none sm:left-3"
              aria-label="Xem ảnh trước"
            >
              <ChevronLeftIcon className="h-6 w-6" />
            </button>

            <div className="relative flex max-h-[75dvh] max-w-full items-center justify-center">
              <img
                key={useThumbFallback ? activeThumbUrl : activeFullUrl}
                src={useThumbFallback ? activeThumbUrl : activeFullUrl}
                alt={activePhoto.caption ?? `Ảnh cưới ${activeIndex + 1}`}
                decoding="async"
                onLoad={() => setIsLoadingFull(false)}
                onError={() => {
                  setUseThumbFallback(true);
                  setIsLoadingFull(false);
                }}
                className="max-h-[75dvh] max-w-full rounded-lg object-contain select-none"
              />
              {isLoadingFull && (
                <span className="pointer-events-none absolute bottom-3 rounded-full bg-black/70 px-3.5 py-1 text-xs text-white">
                  Đang tải ảnh độ nét cao...
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={showNext}
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 focus:outline-none sm:right-4"
              aria-label="Xem ảnh tiếp theo"
            >
              <ChevronRightIcon className="h-6 w-6" />
            </button>
          </div>

          {activePhoto.caption && (
            <p className="mt-4 max-w-2xl text-center text-sm text-white/90">
              {activePhoto.caption}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
