'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { Notice } from '@/components/ui';
import type { TemplateSummary } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

interface TemplateCatalogSectionProps {
  templates: TemplateSummary[];
  coupleDisplay: string;
  eventDateDisplay: string;
}

/**
 * Tách tên mẫu và phần tên phụ sau dấu gạch để hiển thị trên thẻ và lớp phủ.
 */
function buildCardCaption(template: TemplateSummary): {
  title: string;
  secondaryName: string | null;
} {
  const separatorIndex = template.name.indexOf(' - ');
  if (separatorIndex === -1) {
    return {
      title: template.name,
      secondaryName: null,
    };
  }

  const primaryName = template.name.slice(0, separatorIndex).trim();
  const secondaryLabel = template.name.slice(separatorIndex + 3).trim();
  if (!primaryName || !secondaryLabel) {
    return {
      title: template.name,
      secondaryName: null,
    };
  }

  return {
    title: primaryName,
    secondaryName: secondaryLabel,
  };
}

const INITIAL_DISPLAY_LIMIT = 10;
const BATCH_LOAD_COUNT = 10;
const CATALOG_VISIBLE_COUNT_KEY = 'cham_catalog_visible_count';
const CATALOG_LAST_SLUG_KEY = 'cham_catalog_last_slug';
const CATALOG_SHOULD_RESTORE_KEY = 'cham_catalog_should_restore';

function readSessionStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSessionStorage(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế lưu trữ phiên
  }
}

function removeSessionStorage(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế lưu trữ phiên
  }
}

function extractTemplateHashSlug(hash: string): string | null {
  const match = hash.match(/^#template-([a-z0-9-]+)$/i);
  return match?.[1] ?? null;
}

/**
 * Lưới thẻ hiển thị trọn vẹn nền thiệp cưới.
 * Mặc định hiển thị 10 mẫu kèm nút "Xem thêm" để mở rộng thêm mẫu.
 * Khi chạm vào (touch) hoặc rê chuột (hover), thẻ sẽ mở lớp hiển thị thông tin thiệp chi tiết.
 */
export function TemplateCatalogSection({
  templates,
}: TemplateCatalogSectionProps) {
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_DISPLAY_LIMIT);
  const [touchedId, setTouchedId] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const pendingScrollSlugRef = useRef<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    function syncRestoreTarget() {
      const hashSlug = extractTemplateHashSlug(window.location.hash);
      const shouldRestore = readSessionStorage(CATALOG_SHOULD_RESTORE_KEY) === '1';
      const savedSlug = readSessionStorage(CATALOG_LAST_SLUG_KEY);
      const savedCount = Number(readSessionStorage(CATALOG_VISIBLE_COUNT_KEY) || '0');
      const targetSlug = hashSlug || (shouldRestore ? savedSlug : null);

      if (!targetSlug) {
        return;
      }

      removeSessionStorage(CATALOG_SHOULD_RESTORE_KEY);
      const idx = templates.findIndex((t) => t.slug === targetSlug);
      const minForCard =
        idx >= 0 ? Math.ceil((idx + 1) / BATCH_LOAD_COUNT) * BATCH_LOAD_COUNT : 0;
      const nextCount = Math.max(
        INITIAL_DISPLAY_LIMIT,
        Number.isFinite(savedCount) ? savedCount : 0,
        minForCard,
      );

      pendingScrollSlugRef.current = targetSlug;
      setVisibleCount((prev) => Math.max(prev, nextCount));
    }

    syncRestoreTarget();
    window.addEventListener('hashchange', syncRestoreTarget);
    return () => window.removeEventListener('hashchange', syncRestoreTarget);
  }, [templates]);

  useEffect(() => {
    const targetSlug = pendingScrollSlugRef.current;
    if (!targetSlug) {
      return;
    }

    const cards = Array.from(document.querySelectorAll<HTMLElement>('a[data-template-card]'));
    const cardEl = cards.find((el) => el.getAttribute('data-template-slug') === targetSlug);
    if (!cardEl) {
      return;
    }

    pendingScrollSlugRef.current = null;
    const scrollToCard = () => {
      cardEl.scrollIntoView({ behavior: 'auto', block: 'center' });
    };

    const rafId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(scrollToCard);
    });
    const fallbackTimer = window.setTimeout(scrollToCard, 60);

    if (extractTemplateHashSlug(window.location.hash)) {
      window.history.replaceState(null, '', '/#danh-sach-mau');
    }

    setHighlightedSlug(targetSlug);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedSlug(null);
    }, 1800);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
    };
  }, [visibleCount, templates]);

  useEffect(() => {
    if (!touchedId) {
      return;
    }
    function handleGlobalPointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('a[data-template-card]')) {
        setTouchedId(null);
      }
    }
    document.addEventListener('pointerdown', handleGlobalPointerDown);
    return () => document.removeEventListener('pointerdown', handleGlobalPointerDown);
  }, [touchedId]);

  function handleLoadMore() {
    setVisibleCount((prev) => {
      const next = prev + BATCH_LOAD_COUNT;
      writeSessionStorage(CATALOG_VISIBLE_COUNT_KEY, String(next));
      return next;
    });
  }

  const displayedTemplates = templates.slice(0, visibleCount);
  const hasMoreTemplates = templates.length > visibleCount;

  return (
    <section className="mt-8 sm:mt-10">
      {templates.length === 0 ? (
        <Notice variant="info" className="text-center">
          Hiện chưa có mẫu thiệp nào đang hiển thị.
        </Notice>
      ) : (
        <>
          {/* Lưới thẻ mẫu thiệp phong cách nền thiệp trọn vẹn: Chạm vào sẽ hiện thông tin thiệp */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {displayedTemplates.map((template, index) => {
              const thumbSrc =
                resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;
              const cardCaption = buildCardCaption(template);
              const isTouched = touchedId === template.id;

              return (
                <RevealOnScroll
                  key={template.id}
                  delayMs={Math.min(280, (index % 5) * 70)}
                  className="flex"
                >
                  <Link
                    id={`template-${template.slug}`}
                    data-template-card
                    data-template-slug={template.slug}
                    href={`/templates/${template.slug}`}
                    aria-label={`Xem chi tiết mẫu thiệp ${template.name}`}
                    onClick={(e) => {
                      // Trên thiết bị cảm ứng, chạm lần đầu sẽ hiển thị bảng thông tin thiệp
                      if (isTouchDevice && !isTouched) {
                        e.preventDefault();
                        setTouchedId(template.id);
                        return;
                      }
                      const minVisibleForCard =
                        Math.ceil((index + 1) / BATCH_LOAD_COUNT) * BATCH_LOAD_COUNT;
                      writeSessionStorage(CATALOG_LAST_SLUG_KEY, template.slug);
                      writeSessionStorage(
                        CATALOG_VISIBLE_COUNT_KEY,
                        String(Math.max(visibleCount, minVisibleForCard)),
                      );
                      writeSessionStorage(CATALOG_SHOULD_RESTORE_KEY, '1');
                    }}
                    className={`group flex w-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-site-line bg-site-surface shadow-[0_10px_30px_-12px_rgba(140,59,74,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-site-accent/40 hover:shadow-[0_16px_38px_-12px_rgba(140,59,74,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg sm:rounded-3xl ${
                      highlightedSlug === template.slug
                        ? 'ring-2 ring-site-accent ring-offset-4 ring-offset-site-bg'
                        : ''
                    }`}
                  >
                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-site-surface-soft">
                      {/* Ảnh nền thiệp trọn vẹn */}
                      <img
                        src={thumbSrc}
                        alt={template.name}
                        loading={index < 5 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />

                      {/* Vệt sáng chéo lướt một lần khi rê chuột trên máy tính, nằm dưới nhãn và lớp phủ */}
                      <span
                        aria-hidden="true"
                        className="home-card-glint pointer-events-none absolute -inset-y-[15%] left-0 z-[5] w-[45%]"
                      />

                      {/* Lớp thông tin thiệp xuất hiện khi chạm (touch) hoặc rê chuột (hover) */}
                      <div
                        className={`absolute inset-0 z-20 flex flex-col justify-between bg-[linear-gradient(to_top,rgba(52,20,30,0.75)_0%,rgba(52,20,30,0.55)_50%,rgba(52,20,30,0.72)_100%)] p-3.5 backdrop-blur-[2px] transition-all duration-300 sm:p-4.5 ${
                          isTouched
                            ? 'opacity-100 pointer-events-auto'
                            : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto'
                        }`}
                      >
                        {/* Tên thương hiệu mờ ở đỉnh thẻ */}
                        <div className="hidden items-center justify-between text-xs text-white/85 sm:flex">
                          <span>Chạm Studio</span>
                          <span className="text-xs uppercase tracking-wider text-gold-300">
                            Thiệp Cưới
                          </span>
                        </div>

                        {/* Thông tin chính: Tên mẫu */}
                        <div className="my-auto pt-2 text-left">
                          <p className="font-siteSans text-base font-semibold leading-snug text-white drop-shadow-sm sm:text-lg">
                            {cardCaption.title}
                          </p>
                          {cardCaption.secondaryName && (
                            <p className="mt-0.5 text-xs text-white/85 sm:text-[13px]">
                              {cardCaption.secondaryName}
                            </p>
                          )}
                        </div>

                        {/* Nút chỉ dẫn xem chi tiết */}
                        <div className="pt-2 text-center">
                          <span className="inline-block w-full rounded-full bg-white/25 py-1.5 text-xs font-semibold text-white shadow-xs backdrop-blur-md transition group-hover:bg-site-accent sm:py-2">
                            Xem chi tiết
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Phần chữ luôn hiển thị bên dưới thẻ ảnh */}
                    <div className="flex-1 border-t border-site-line/60 bg-site-surface px-3 py-2.5 sm:px-3.5 sm:py-3">
                      <h3 className="font-siteSans truncate text-sm font-semibold text-site-ink sm:text-base">
                        {cardCaption.title}
                      </h3>
                      {cardCaption.secondaryName && (
                        <p className="mt-0.5 truncate text-xs text-site-muted">
                          {cardCaption.secondaryName}
                        </p>
                      )}
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Nút Xem thêm khi danh sách còn mẫu thiệp chưa hiển thị */}
          {hasMoreTemplates && (
            <div className="mt-8 flex justify-center sm:mt-10">
              <button
                type="button"
                onClick={handleLoadMore}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-site-line-strong bg-site-surface px-8 py-2.5 text-sm font-semibold text-site-ink shadow-sm transition hover:border-site-line hover:bg-site-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg active:scale-[0.98]"
              >
                Xem thêm
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
