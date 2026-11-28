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
  prioritizeImage,
}: {
  template: TemplateSummary;
  coupleDisplay: string;
  eventDateDisplay: string;
  prioritizeImage: boolean;
}) {
  const thumbSrc = resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;

  return (
    <PhoneFrame
      size="compact"
      className="max-w-[145px] sm:max-w-[210px] transition-transform duration-300 group-hover:scale-[1.02]"
      screenClassName="aspect-[9/16] w-full"
    >
      {/* Màn hình thiệp cưới hiển thị trọn vẹn theo tỷ lệ điện thoại, không bị cắt xén hay phóng to quá mức */}
      <div className="relative h-full w-full overflow-hidden bg-paper-soft">
        <img
          src={thumbSrc}
          alt={template.name}
          loading={prioritizeImage ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover object-top transition duration-500"
        />
        {/* Dải gradient mờ nhẹ ở chân điện thoại tạo chiều sâu chân thực */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/25 via-black/5 to-transparent"
        />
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
                className="group flex flex-col justify-between p-3 text-center transition hover:border-site-line-strong hover:bg-site-surface-soft sm:p-5"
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
