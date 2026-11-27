'use client';

import { useState } from 'react';
import { Badge, ButtonLink, Card, Notice, PhoneFrame } from '@/components/ui';
import {
  formatEngagementCount,
  getTemplateDisplayCode,
  resolveTemplateEngagementMetrics,
} from '@/config/template-metrics';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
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

function buildVisibleMetricsSummary(metrics: {
  like_count: number;
  view_count: number;
  share_count: number;
}): string[] {
  const parts: string[] = [];
  if (metrics.like_count > 0) {
    parts.push(`${formatEngagementCount(metrics.like_count)} thích`);
  }
  if (metrics.view_count > 0) {
    parts.push(`${formatEngagementCount(metrics.view_count)} lượt xem`);
  }
  if (metrics.share_count > 0) {
    parts.push(`${formatEngagementCount(metrics.share_count)} chia sẻ`);
  }
  return parts;
}

/**
 * Khung điện thoại mô phỏng hiển thị giao diện thiệp cưới thu nhỏ cho từng mẫu.
 */
function PhoneMockupPreview({
  template,
  coupleDisplay,
  eventDateDisplay,
  prioritizeImage,
}: {
  template: TemplateSummary;
  coupleDisplay: string;
  eventDateDisplay: string;
  prioritizeImage: boolean;
}) {
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';
  const secondaryColor = template.default_config.secondary_color ?? '#F8ECEE';
  const backgroundColor = template.default_config.background_color ?? '#FFFDFD';
  const textColor = template.default_config.text_color ?? '#2D2426';
  const thumbSrc = resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;
  const formattedDate = formatVietnamSolarDateDisplay(eventDateDisplay);

  return (
    <PhoneFrame
      size="compact"
      className="max-w-[140px] sm:max-w-[205px]"
      screenStyle={{ backgroundColor, color: textColor }}
    >
      {/* Ảnh đại diện mẫu thiệp bên trong màn hình điện thoại */}
      <div className="px-2 sm:px-3">
        <div className="aspect-[4/4.3] w-full overflow-hidden rounded-xl border border-black/5 bg-paper-soft sm:rounded-2xl">
          <img
            src={thumbSrc}
            alt={template.name}
            loading={prioritizeImage ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Nội dung mô phỏng thiệp bên dưới ảnh */}
      <div className="px-2 pb-2.5 pt-2 text-center sm:px-3 sm:pb-4 sm:pt-3">
        <span
          className="hidden rounded-full px-2.5 py-0.5 text-xs font-medium sm:inline-block"
          style={{ backgroundColor: secondaryColor, color: primaryColor }}
        >
          Trân trọng kính mời
        </span>
        <p
          className="font-serifEditorial truncate text-sm font-semibold leading-snug sm:mt-1.5 sm:text-base"
          style={{ color: primaryColor }}
        >
          {coupleDisplay}
        </p>
        <p className="mt-0.5 hidden text-xs opacity-75 sm:block">{formattedDate}</p>
      </div>
    </PhoneFrame>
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
              onClick={() => setActiveFilter(tab.key)}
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

      {filteredTemplates.length === 0 ? (
        <Notice variant="info" className="mt-8 text-center">
          Hiện chưa có mẫu thiệp thuộc phong cách này. Bạn vui lòng chọn nhóm khác để xem thêm.
        </Notice>
      ) : (
        /* Lưới thẻ mẫu thiệp: 1 ảnh Mockup khung điện thoại, Tên mẫu và nút Xem chi tiết */
        <div className="mt-6 grid grid-cols-2 gap-4 sm:mt-8 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {filteredTemplates.map((template, index) => {
            const metrics = resolveTemplateEngagementMetrics(template);
            const metricParts = buildVisibleMetricsSummary(metrics);
            const codeLabel = getTemplateDisplayCode(template.slug, template.sort_order);

            return (
              <Card
                key={template.id}
                as="article"
                variant="surface"
                className="flex flex-col justify-between p-3 text-center transition hover:border-site-line-strong hover:bg-site-surface-soft sm:p-5"
              >
                <div className="min-w-0">
                  <PhoneMockupPreview
                    template={template}
                    coupleDisplay={coupleDisplay}
                    eventDateDisplay={eventDateDisplay}
                    prioritizeImage={index < 4}
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4">
                    <Badge variant="neutral">
                      {STYLE_CATEGORY_LABELS[template.style_category]}
                    </Badge>
                    <Badge variant="neutral" className="hidden sm:inline-flex">
                      Mã {codeLabel}
                    </Badge>
                  </div>

                  <h3 className="font-serifEditorial text-balance mt-2 line-clamp-2 text-base font-semibold leading-snug text-site-ink sm:text-lg">
                    {template.name}
                  </h3>

                  {metricParts.length > 0 && (
                    <p className="mt-1.5 hidden text-xs text-site-muted sm:block">
                      {metricParts.join(' • ')}
                    </p>
                  )}
                </div>

                <div className="mt-3 sm:mt-5">
                  <ButtonLink
                    href={`/templates/${template.slug}`}
                    variant="secondary"
                    size="md"
                    fullWidth
                    className="px-3 text-sm"
                  >
                    Xem chi tiết
                  </ButtonLink>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
