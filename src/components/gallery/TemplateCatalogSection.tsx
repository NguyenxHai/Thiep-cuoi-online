'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PRICING_PACKAGE_LIST } from '@/config/pricing-packages';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';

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

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Hiện đại - Tối giản',
};

const FEATURE_LABELS: Record<string, string> = {
  countdown: 'Đếm ngược ngày cưới',
  album: 'Thư viện ảnh phóng to',
  love_story: 'Câu chuyện tình yêu',
  timeline: 'Lịch trình & Trang phục',
  map: 'Bản đồ hai họ',
  music: 'Nhạc nền phong bì',
  bank_qr: 'Hộp mừng cưới QR Code',
  rsvp: 'Xác nhận tham dự & Lưu bút',
};

interface TemplateCatalogSectionProps {
  templates: TemplateRecord[];
  sampleWeddingSlug: string;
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
  large = false,
}: {
  template: TemplateRecord;
  coupleDisplay: string;
  eventDateDisplay: string;
  large?: boolean;
}) {
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';
  const secondaryColor = template.default_config.secondary_color ?? '#F8ECEE';
  const backgroundColor = template.default_config.background_color ?? '#FFFDFD';
  const textColor = template.default_config.text_color ?? '#2D2426';

  return (
    <div
      className={`mx-auto rounded-[2.2rem] border-[6px] border-[#251E20] bg-[#251E20] p-1.5 shadow-xl ${
        large ? 'w-[250px]' : 'w-[215px]'
      }`}
    >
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
 * Bộ lọc một hàng theo phong cách, lưới thẻ mockup khung điện thoại và hộp xem trước chi tiết mẫu thiệp.
 */
export function TemplateCatalogSection({
  templates,
  sampleWeddingSlug,
  coupleDisplay,
  eventDateDisplay,
}: TemplateCatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<StyleFilterKey>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateRecord | null>(null);

  useEffect(() => {
    if (!selectedTemplate) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedTemplate(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTemplate]);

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
              className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition ${
                isSelected
                  ? 'bg-[#8C3B4A] text-white shadow-sm'
                  : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#8C3B4A]/50 hover:text-[#8C3B4A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Lưới thẻ mẫu thiệp: 1 ảnh Mockup khung điện thoại, Tên mẫu và nút Xem chi tiết */}
      <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {filteredTemplates.map((template) => (
          <article
            key={template.id}
            className="flex flex-col items-center justify-between rounded-2xl border border-black/10 bg-white px-5 pb-6 pt-7 text-center shadow-sm transition hover:shadow-md"
          >
            <div className="w-full">
              <PhoneMockupPreview
                template={template}
                coupleDisplay={coupleDisplay}
                eventDateDisplay={eventDateDisplay}
              />

              <h2
                className="mt-5 text-lg font-semibold leading-snug text-[#2D2426]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                {template.name}
              </h2>
            </div>

            <div className="mt-5 w-full">
              <button
                type="button"
                onClick={() => setSelectedTemplate(template)}
                className="inline-flex w-full items-center justify-center rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                style={{
                  backgroundColor: template.default_config.primary_color ?? '#8C3B4A',
                }}
              >
                Xem chi tiết
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Hộp xem trước chi tiết mẫu thiệp ngay tại chỗ */}
      {selectedTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-detail-title"
          onClick={() => setSelectedTemplate(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF8F5] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8C3B4A]">
                  {STYLE_LABELS[selectedTemplate.style_category]}
                </p>
                <h3
                  id="template-detail-title"
                  className="mt-1 text-2xl font-semibold text-[#2D2426]"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  {selectedTemplate.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTemplate(null)}
                className="rounded-full border border-black/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#2D2426] transition hover:bg-black/5"
              >
                Đóng
              </button>
            </div>

            <div className="mt-6 grid items-start gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <PhoneMockupPreview
                  template={selectedTemplate}
                  coupleDisplay={coupleDisplay}
                  eventDateDisplay={eventDateDisplay}
                  large
                />
              </div>

              <div className="space-y-5 md:col-span-7">
                {selectedTemplate.description && (
                  <p className="text-sm leading-relaxed text-[#2D2426]/80">
                    {selectedTemplate.description}
                  </p>
                )}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]/70">
                    Tính năng tích hợp sẵn
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selectedTemplate.features.map((feat) => (
                      <span
                        key={feat}
                        className="rounded-md border border-black/10 bg-white px-2.5 py-1 text-xs text-[#2D2426]/85"
                      >
                        {FEATURE_LABELS[feat] ?? feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C3B4A]">
                    Áp dụng đồng giá hai gói dịch vụ
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {PRICING_PACKAGE_LIST.map((pkg) => (
                      <div key={pkg.code} className="rounded-xl bg-[#FAF8F5] p-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold">{pkg.name}</span>
                          <span className="text-sm font-bold text-[#8C3B4A]">
                            {pkg.price_display}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] opacity-75">{pkg.photo_limit_label}</p>
                        <p className="text-[11px] opacity-75">{pkg.retention_label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href={`/${sampleWeddingSlug}?template=${selectedTemplate.slug}&preview=1&name=Anh%20Tu%E1%BA%A5n`}
                    className="inline-flex flex-1 items-center justify-center rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                    style={{
                      backgroundColor: selectedTemplate.default_config.primary_color ?? '#8C3B4A',
                    }}
                  >
                    Mở bản xem thử tương tác
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedTemplate(null)}
                    className="inline-flex items-center justify-center rounded-full border border-black/15 bg-white px-5 py-3 text-xs font-semibold text-[#2D2426] transition hover:bg-black/5"
                  >
                    Quay lại
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
