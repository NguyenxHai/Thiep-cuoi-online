'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  formatEngagementCount,
  getTemplateDisplayCode,
  resolveTemplateEngagementMetrics,
} from '@/config/template-metrics';
import type { TemplateSummary } from '@/types/template.types';

type StyleFilterKey = 'all' | 'modern' | 'traditional' | 'chibi';

interface StyleFilterTab {
  key: StyleFilterKey;
  label: string;
}

const STYLE_FILTER_TABS: StyleFilterTab[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'modern', label: 'Hiện đại' },
  { key: 'traditional', label: 'Truyền thống' },
  { key: 'chibi', label: 'Chibi' },
];

interface TemplateCatalogSectionProps {
  templates: TemplateSummary[];
  coupleDisplay: string;
  eventDateDisplay: string;
}

/**
 * Khung điện thoại mô phỏng hiển thị giao diện thiệp cưới thu nhỏ cho từng mẫu.
 */
function PhoneMockupPreview({
  template,
  coupleDisplay,
  eventDateDisplay,
}: {
  template: TemplateSummary;
  coupleDisplay: string;
  eventDateDisplay: string;
}) {
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';
  const secondaryColor = template.default_config.secondary_color ?? '#F8ECEE';
  const backgroundColor = template.default_config.background_color ?? '#FFFDFD';
  const textColor = template.default_config.text_color ?? '#2D2426';

  return (
    <div className="mx-auto w-[215px] rounded-[2.2rem] border-[6px] border-[#251E20] bg-[#251E20] p-1.5 shadow-xl">
      <div
        className="relative overflow-hidden rounded-[1.75rem]"
        style={{ backgroundColor, color: textColor }}
      >
        {/* Tai thỏ loa thoại */}
        <div className="mx-auto my-2 h-1.5 w-14 rounded-full bg-black/15" />

        {/* Ảnh đại diện mẫu thiệp bên trong màn hình điện thoại */}
        <div className="px-3">
          <div className="aspect-[4/4.3] w-full overflow-hidden rounded-2xl border border-black/5 bg-[#F5F0EB]">
            <img
              src={template.thumbnail_url}
              alt={template.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Nội dung mô phỏng thiệp bên dưới ảnh */}
        <div className="px-3 pb-4 pt-3 text-center">
          <span
            className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium"
            style={{ backgroundColor: secondaryColor, color: primaryColor }}
          >
            Trân trọng kính mời
          </span>
          <p
            className="mt-1.5 text-base font-semibold leading-snug"
            style={{
              color: primaryColor,
              fontFamily: 'var(--font-playfair), Georgia, serif',
            }}
          >
            {coupleDisplay}
          </p>
          <p className="mt-0.5 text-[10px] tracking-wider opacity-70">{eventDateDisplay}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Bộ lọc một hàng theo phong cách và lưới thẻ mockup khung điện thoại dẫn tới Trang Chi tiết Mẫu thiệp.
 */
export function TemplateCatalogSection({
  templates,
  coupleDisplay,
  eventDateDisplay,
}: TemplateCatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<StyleFilterKey>('all');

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

  return (
    <section className="mt-10">
      {/* Bộ lọc rút gọn chỉ gồm 1 hàng nút bấm theo Phong cách */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {STYLE_FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              aria-pressed={isSelected}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                isSelected
                  ? 'bg-site-accent text-site-on-accent shadow-sm'
                  : 'border border-site-line-strong bg-site-surface text-site-ink hover:bg-site-surface-soft'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Lưới thẻ mẫu thiệp: 1 ảnh Mockup khung điện thoại, Tên mẫu và nút Xem chi tiết */}
      <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {filteredTemplates.map((template) => {
          const metrics = resolveTemplateEngagementMetrics(template);
          const codeLabel = getTemplateDisplayCode(template.slug, template.sort_order);

          return (
            <article
              key={template.id}
              className="flex flex-col items-center justify-between rounded-2xl border border-white/10 bg-[#241A1D] px-5 pb-6 pt-7 text-center text-white shadow-lg transition hover:border-white/25 hover:bg-[#2A1E22]"
            >
              <div className="w-full">
                <PhoneMockupPreview
                  template={template}
                  coupleDisplay={coupleDisplay}
                  eventDateDisplay={eventDateDisplay}
                />

                <div className="mt-4 flex justify-center">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/80">
                    Mã mẫu {codeLabel}
                  </span>
                </div>

                <h2
                  className="mt-2 text-lg font-semibold leading-snug text-white"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  {template.name}
                </h2>

                <p className="mt-2 text-[11px] text-white/70">
                  {formatEngagementCount(metrics.like_count)} thích •{' '}
                  {formatEngagementCount(metrics.view_count)} lượt xem •{' '}
                  {formatEngagementCount(metrics.share_count)} chia sẻ
                </p>
              </div>

              <div className="mt-5 w-full">
                <Link
                  href={`/templates/${template.slug}`}
                  className="inline-flex w-full items-center justify-center rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-xs transition hover:opacity-90"
                  style={{
                    backgroundColor: template.default_config.primary_color ?? '#E35B77',
                  }}
                >
                  Xem chi tiết
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
