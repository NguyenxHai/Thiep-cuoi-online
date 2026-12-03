'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { Notice } from '@/components/ui';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

const STYLE_CATEGORY_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

interface TemplateCatalogSectionProps {
  templates: TemplateSummary[];
  coupleDisplay: string;
  eventDateDisplay: string;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_NEW_BADGE_COUNT = 2;

function isRecentlyCreated(createdAt: string, nowMs: number): boolean {
  const createdMs = Date.parse(createdAt);
  if (Number.isNaN(createdMs)) {
    return false;
  }
  const ageMs = nowMs - createdMs;
  return ageMs >= 0 && ageMs <= THIRTY_DAYS_MS;
}

/**
 * Tách tên mẫu, phần tên phụ sau dấu gạch và nhãn phong cách để hiển thị trên thẻ và lớp phủ.
 */
function buildCardCaption(template: TemplateSummary): {
  title: string;
  secondaryName: string | null;
  styleLabel: string;
} {
  const styleLabel = STYLE_CATEGORY_LABELS[template.style_category] || 'Hiện đại';
  const separatorIndex = template.name.indexOf(' - ');
  if (separatorIndex === -1) {
    return {
      title: template.name,
      secondaryName: null,
      styleLabel,
    };
  }

  const primaryName = template.name.slice(0, separatorIndex).trim();
  const secondaryLabel = template.name.slice(separatorIndex + 3).trim();
  if (!primaryName || !secondaryLabel) {
    return {
      title: template.name,
      secondaryName: null,
      styleLabel,
    };
  }

  return {
    title: primaryName,
    secondaryName: secondaryLabel,
    styleLabel,
  };
}

/**
 * Xác định nhãn nổi bật cho từng mẫu thiệp (Nổi bật cho 3 mẫu đầu, Mới cho tối đa 2 mẫu tạo gần nhất trong 30 ngày)
 */
function getTemplateBadge(
  template: TemplateSummary,
  index: number,
  newBadgeIds: Set<string>,
): { label: string; className: string } | null {
  if (index < 3) {
    return {
      label: 'Nổi bật',
      className: 'bg-site-accent text-site-on-accent',
    };
  }
  if (newBadgeIds.has(template.id)) {
    return {
      label: 'Mới',
      className: 'bg-site-champagne text-site-ink',
    };
  }
  return null;
}

const INITIAL_DISPLAY_LIMIT = 10;
const BATCH_LOAD_COUNT = 10;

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

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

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
    setVisibleCount((prev) => prev + BATCH_LOAD_COUNT);
  }

  const displayedTemplates = templates.slice(0, visibleCount);
  const hasMoreTemplates = templates.length > visibleCount;

  // Tính một lần trên toàn bộ danh sách mẫu để chọn tối đa 2 thẻ mang nhãn "Mới"
  const newBadgeIds = useMemo(() => {
    const nowMs = Date.now();
    const candidates = templates
      .slice(3)
      .map((template, offset) => ({
        id: template.id,
        createdAt: template.created_at,
        createdMs: Date.parse(template.created_at),
        order: offset,
      }))
      .filter((item) => !Number.isNaN(item.createdMs) && isRecentlyCreated(item.createdAt, nowMs));

    candidates.sort((a, b) => {
      if (b.createdMs !== a.createdMs) {
        return b.createdMs - a.createdMs;
      }
      return a.order - b.order;
    });

    return new Set(candidates.slice(0, MAX_NEW_BADGE_COUNT).map((item) => item.id));
  }, [templates]);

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
              const badge = getTemplateBadge(template, index, newBadgeIds);
              const cardCaption = buildCardCaption(template);
              const isTouched = touchedId === template.id;
              const isFeaturedBadge = badge?.label === 'Nổi bật';

              return (
                <RevealOnScroll
                  key={template.id}
                  delayMs={Math.min(280, (index % 5) * 70)}
                  className="flex"
                >
                  <Link
                    data-template-card
                    href={`/templates/${template.slug}`}
                    aria-label={`Xem chi tiết mẫu thiệp ${template.name}`}
                    onClick={(e) => {
                      // Trên thiết bị cảm ứng, chạm lần đầu sẽ hiển thị bảng thông tin thiệp
                      if (isTouchDevice && !isTouched) {
                        e.preventDefault();
                        setTouchedId(template.id);
                      }
                    }}
                    className="group flex w-full flex-col overflow-hidden rounded-2xl border border-site-line bg-site-surface shadow-[0_10px_30px_-12px_rgba(140,59,74,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-site-accent/40 hover:shadow-[0_16px_38px_-12px_rgba(140,59,74,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg sm:rounded-3xl"
                  >
                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-site-surface-soft">
                      {/* Nhãn nổi bật góc trên (Nổi bật / Mới) */}
                      {badge && (
                        <span
                          className={`absolute right-2.5 top-2.5 z-10 overflow-hidden rounded-full px-2.5 py-0.5 text-xs font-bold shadow-sm sm:right-3 sm:top-3 ${badge.className}`}
                        >
                          <span className="relative z-10">{badge.label}</span>
                          {isFeaturedBadge && (
                            <span
                              aria-hidden="true"
                              className="home-featured-badge-glint pointer-events-none absolute inset-y-0 left-0 w-1/2"
                            />
                          )}
                        </span>
                      )}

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

                        {/* Thông tin chính: Tên mẫu và nhãn phong cách */}
                        <div className="my-auto pt-2 text-left">
                          <p className="font-siteSans text-base font-semibold leading-snug text-white drop-shadow-sm sm:text-lg">
                            {cardCaption.title}
                          </p>
                          {cardCaption.secondaryName && (
                            <p className="mt-0.5 text-xs text-white/85 sm:text-[13px]">
                              {cardCaption.secondaryName}
                            </p>
                          )}
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            <span className="rounded-md border border-white/15 bg-white/20 px-2 py-0.5 text-xs font-medium text-white shadow-xs backdrop-blur-sm sm:px-2.5 sm:py-1">
                              {cardCaption.styleLabel}
                            </span>
                          </div>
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
                    <div className="border-t border-site-line/60 bg-site-surface px-3 py-2.5 sm:px-3.5 sm:py-3">
                      <h3 className="font-siteSans truncate text-sm font-semibold text-site-ink sm:text-base">
                        {cardCaption.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-site-muted">
                        {cardCaption.secondaryName ? (
                          <>
                            {cardCaption.secondaryName}
                            <span className="hidden sm:inline">{` · ${cardCaption.styleLabel}`}</span>
                          </>
                        ) : (
                          cardCaption.styleLabel
                        )}
                      </p>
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
