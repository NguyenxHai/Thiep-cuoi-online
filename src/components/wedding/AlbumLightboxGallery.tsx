'use client';

import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import { useBodyScrollLock, useFocusTrap } from '@/hooks';
import {
  resolveAlbumThumbUrl,
  useAlbumLightbox,
} from '@/hooks/useAlbumLightbox';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { AlbumVariant } from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { AlbumPhoto } from '@/types/wedding.types';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './ButtonIcons';
import { buildWeddingThemeCssVars, useWeddingThemeContext } from './theme-css-vars';

interface AlbumLightboxGalleryProps {
  photos: AlbumPhoto[];
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  variant?: AlbumVariant;
  sectionTitle?: string;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  twoColumnsOnly?: boolean;
}

/**
 * Lưới ảnh cưới hiển thị ảnh thu nhỏ (thumb_url) kết hợp Lightbox xem ảnh nét cao.
 * Đọc biến CSS dùng chung (--t-*) và hỗ trợ 4 biến thể hiển thị:
 * masonry-grid, polaroid-cards, editorial-carousel, clean-two-col.
 */
export function AlbumLightboxGallery({
  photos,
  theme,
  styleCategory = 'modern',
  variant,
  sectionTitle = 'Album Ảnh Cưới',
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
  const themeContext = useWeddingThemeContext();
  const { copy, sections } = useWeddingCustomization();
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxOpen = Boolean(activePhoto && activeIndex !== null);
  useBodyScrollLock(lightboxOpen);
  useFocusTrap(lightboxRef, lightboxOpen);
  const portalCssVars = themeContext?.cssVars ?? buildWeddingThemeCssVars({ theme, styleCategory });
  const portalFontClass = themeContext?.fontClassName ?? '';

  if (!sections.album || photos.length === 0) {
    return null;
  }

  const resolvedTitle = copy.title('album', sectionTitle);

  const resolvedVariant: AlbumVariant =
    variant ?? (styleCategory === 'modern' ? 'masonry-grid' : 'clean-two-col');

  const isTraditional = styleCategory === 'traditional';

  const headingContent = (
    <div className="text-center">
      <p
        className="text-xs uppercase tracking-[0.26em]"
        style={{ color: `var(--t-accent, ${theme.primary_color})` }}
      >
        Khoảnh khắc lưu giữ
      </p>
      <h2
        className="mt-2 py-0.5 text-2xl font-semibold leading-[1.35] sm:text-3xl"
        style={{ fontFamily: 'var(--t-font-heading)' }}
      >
        {resolvedTitle}
      </h2>
      <p
        className="mt-2 text-xs"
        style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.72 }}
      >
        Chạm vào từng ảnh để xem phóng to độ nét cao
      </p>
    </div>
  );

  const gridContainerClass =
    resolvedVariant === 'editorial-carousel'
      ? 'mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4'
      : resolvedVariant === 'clean-two-col' || twoColumnsOnly
        ? 'mt-9 grid grid-cols-2 gap-3 sm:gap-4'
        : 'mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5';

  return (
    <section className="px-4 py-14">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          {headingContent}
        </ScrollReveal>

        <div className={gridContainerClass}>
          {photos.map((photo, index) => {
            const thumbUrl = resolveAlbumThumbUrl(photo);
            const isMasonryFeatured = resolvedVariant === 'masonry-grid' && index === 0;
            const isPolaroid = resolvedVariant === 'polaroid-cards';
            const isCarousel = resolvedVariant === 'editorial-carousel';

            const polaroidRotation = isPolaroid
              ? index % 2 === 0
                ? '-rotate-1 hover:rotate-0'
                : 'rotate-1 hover:rotate-0'
              : '';

            const wrapperClass = isCarousel
              ? 'w-[76%] shrink-0 snap-center sm:w-[46%]'
              : isMasonryFeatured
                ? 'col-span-2 sm:col-span-2'
                : '';

            return (
              <ScrollReveal
                key={`${thumbUrl}-${index}`}
                disabled={!revealOnScroll}
                ready={revealReady}
                delayMs={(index % (twoColumnsOnly ? 2 : 3)) * 90}
                variant="scale-pop"
                className={wrapperClass}
              >
                <button
                  type="button"
                  onClick={() => openAt(index)}
                  className={`group relative w-full overflow-hidden text-left transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] ${polaroidRotation} ${isPolaroid ? 'p-2.5 pb-6 shadow-md' : isTraditional ? 'p-1.5' : ''
                    }`}
                  style={{
                    backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                    borderColor: 'var(--t-border-color)',
                    borderStyle: 'solid',
                    borderWidth: isPolaroid ? '1px' : 'var(--t-border-width, 1px)',
                    borderRadius: isPolaroid
                      ? '8px'
                      : 'var(--t-radius-card, 16px)',
                    boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
                  }}
                  aria-label={
                    photo.caption ? `Phóng to ảnh: ${photo.caption}` : `Phóng to ảnh ${index + 1}`
                  }
                >
                  <div
                    className={`w-full overflow-hidden bg-black/5 ${isMasonryFeatured
                      ? 'aspect-[16/10]'
                      : isCarousel
                        ? 'aspect-[4/5]'
                        : 'aspect-[4/5]'
                      }`}
                    style={{
                      borderRadius: isPolaroid
                        ? '4px'
                        : 'calc(var(--t-radius-card, 16px) * 0.7)',
                    }}
                  >
                    <img
                      src={thumbUrl}
                      alt={photo.caption ?? `Ảnh cưới ${index + 1}`}
                      width={isMasonryFeatured ? 800 : 480}
                      height={isMasonryFeatured ? 500 : 600}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {isPolaroid ? (
                    <p
                      className="mt-2.5 truncate px-1 text-center text-xs italic"
                      style={{
                        color: `var(--t-text-muted, ${theme.text_color})`,
                        fontFamily: 'var(--t-font-heading)',
                      }}
                    >
                      {photo.caption || `Khoảnh khắc #${index + 1}`}
                    </p>
                  ) : (
                    photo.caption && (
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-3.5 pb-3 pt-8 text-xs text-white opacity-95">
                        {photo.caption}
                      </span>
                    )
                  )}
                </button>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {activePhoto &&
        activeIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={lightboxRef}
            className={`fixed inset-0 z-50 flex flex-col items-center justify-center overscroll-contain bg-black/92 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${portalFontClass}`}
            role="dialog"
            aria-modal="true"
            aria-label="Trình xem ảnh cưới phóng to"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                close();
              }
            }}
            style={{
              ...portalCssVars,
              fontFamily: 'var(--t-font-body)',
            }}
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
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Đóng trình xem ảnh"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex w-full max-w-5xl flex-1 items-center justify-center px-10 sm:px-14">
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-1 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-3"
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
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-4"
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
          </div>,
          document.body,
        )}
    </section>
  );
}
