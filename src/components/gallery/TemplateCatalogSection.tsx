'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Notice } from '@/components/ui';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

type StyleFilterKey = 'all' | 'modern' | 'traditional' | 'chibi' | 'minimalist';

interface StyleFilterTab {
  key: StyleFilterKey;
  label: string;
}

const STYLE_FILTER_TABS: StyleFilterTab[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'modern', label: 'Hiện đại' },
  { key: 'minimalist', label: 'Tối giản' },
  { key: 'traditional', label: 'Truyền thống' },
  { key: 'chibi', label: 'Chibi' },
];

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

/**
 * Trích xuất nhãn phong cách và tông màu từ tên mẫu thiệp
 */
function parseTemplateTags(template: TemplateSummary): { style: string; tone: string } {
  const parts = template.name.split(' - ').map((s) => s.trim());
  let style = STYLE_CATEGORY_LABELS[template.style_category] || 'Hiện đại';
  let tone = 'Sang trọng';

  if (parts.length >= 2 && parts[0] && parts[1]) {
    style = parts[0].replace(/\s+V\d+/i, '').trim() || style;
    tone = parts[1];
  } else if (parts.length === 1 && parts[0]) {
    style = STYLE_CATEGORY_LABELS[template.style_category] || parts[0];
  }

  return { style, tone };
}

/**
 * Xác định nhãn nổi bật cho từng mẫu thiệp (Hot hoặc Mới)
 */
function getTemplateBadge(
  template: TemplateSummary,
  index: number,
): { label: string; className: string } | null {
  if (template.sort_order <= 3 || index === 0 || index === 1 || index === 2) {
    return {
      label: 'Hot',
      className: 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white',
    };
  }
  if (template.sort_order > 15 || index === 4 || index === 9) {
    return {
      label: 'Mới',
      className: 'bg-gradient-to-r from-[#EC4899] to-[#F43F5E] text-white',
    };
  }
  return null;
}

const INITIAL_DISPLAY_LIMIT = 10;
const BATCH_LOAD_COUNT = 10;

/**
 * Bộ lọc một hàng theo phong cách và lưới thẻ hiển thị trọn vẹn nền thiệp cưới.
 * Mặc định hiển thị 10-15 mẫu kèm nút "Xem thêm" để mở rộng thêm mẫu.
 * Khi chạm vào (touch) hoặc rê chuột (hover), thẻ sẽ mở lớp hiển thị thông tin thiệp chi tiết.
 */
export function TemplateCatalogSection({
  templates,
}: TemplateCatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<StyleFilterKey>('all');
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

  function handleFilterSelect(key: StyleFilterKey) {
    setActiveFilter(key);
    setVisibleCount(INITIAL_DISPLAY_LIMIT);
  }

  function handleLoadMore() {
    setVisibleCount((prev) => prev + BATCH_LOAD_COUNT);
  }

  const filteredTemplates = templates.filter((tpl) => {
    if (activeFilter === 'all') {
      return true;
    }
    if (activeFilter === 'modern') {
      // Nhóm Hiện đại hiển thị các mẫu Hiện đại và Tối giản để kho mẫu luôn phong phú
      return tpl.style_category === 'modern' || tpl.style_category === 'minimalist';
    }
    return tpl.style_category === activeFilter;
  });

  const displayedTemplates = filteredTemplates.slice(0, visibleCount);
  const hasMoreTemplates = filteredTemplates.length > visibleCount;

  return (
    <section className="mt-8 sm:mt-10">
      {/* Bộ lọc rút gọn chỉ gồm 1 hàng nút bấm theo Phong cách */}
      <div
        role="group"
        aria-label="Lọc mẫu theo phong cách"
        className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:gap-2.5"
      >
        {STYLE_FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleFilterSelect(tab.key)}
              aria-pressed={isSelected}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                isSelected
                  ? 'bg-site-accent text-site-on-accent'
                  : 'border border-site-line-strong bg-site-surface text-site-ink hover:bg-site-surface-soft'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dòng ghi chú tinh tế phía trên lưới mẫu */}
      <p className="mt-3.5 text-center text-xs text-site-muted sm:text-sm">
        Bạn có thể đổi mẫu bất cứ lúc nào khi chỉnh sửa
      </p>

      {filteredTemplates.length === 0 ? (
        <Notice variant="info" className="mt-8 text-center">
          Hiện chưa có mẫu thiệp thuộc phong cách này. Bạn vui lòng chọn nhóm khác để xem thêm.
        </Notice>
      ) : (
        <>
          {/* Lưới thẻ mẫu thiệp phong cách nền thiệp trọn vẹn: Chạm vào sẽ hiện thông tin thiệp */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {displayedTemplates.map((template, index) => {
              const thumbSrc =
                resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;
              const badge = getTemplateBadge(template, index);
              const tags = parseTemplateTags(template);
              const isTouched = touchedId === template.id;

              return (
                <Link
                  key={template.id}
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
                  className="group relative block aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/10 bg-site-surface shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:border-white/25 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg sm:rounded-3xl"
                >
                  {/* Nhãn nổi bật góc trên (Hot / Mới) */}
                  {badge && (
                    <span
                      className={`absolute right-2.5 top-2.5 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm sm:right-3 sm:top-3 sm:text-xs ${badge.className}`}
                    >
                      {badge.label}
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

                  {/* Lớp thông tin thiệp xuất hiện khi chạm (touch) hoặc rê chuột (hover) */}
                  <div
                    className={`absolute inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-4.5 bg-gradient-to-t from-black/95 via-black/65 to-black/85 backdrop-blur-[2px] transition-all duration-300 ${
                      isTouched
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto'
                    }`}
                  >
                    {/* Tên thương hiệu mờ ở đỉnh thẻ */}
                    <div className="flex items-center justify-between text-[11px] text-white/60">
                      <span>Chạm Studio</span>
                      <span className="text-[10px] uppercase tracking-wider text-gold-300/80">
                        Thiệp Cưới
                      </span>
                    </div>

                    {/* Thông tin chính: Tên mẫu và các thẻ tag phân loại */}
                    <div className="my-auto pt-2 text-left">
                      <h3 className="font-serifEditorial text-base font-bold leading-snug text-white sm:text-lg drop-shadow-sm">
                        {template.name}
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-md border border-white/10 bg-white/20 px-2 py-0.5 text-[11px] font-medium text-white shadow-xs backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-xs">
                          {tags.style}
                        </span>
                        <span className="rounded-md border border-white/10 bg-white/20 px-2 py-0.5 text-[11px] font-medium text-white shadow-xs backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-xs">
                          {tags.tone}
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
                </Link>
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
