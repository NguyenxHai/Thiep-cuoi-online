'use client';

import { useState } from 'react';
import {
  PRICING_PACKAGE_LIST,
  PRICING_PACKAGES,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import type { TemplateSummary } from '@/types/template.types';
import { TemplateLivePreview } from './TemplateLivePreview';
import { TemplateOrderModal } from './TemplateOrderModal';

interface TemplateDetailSectionClientProps {
  template: TemplateSummary;
  sampleWeddingSlug: string;
  pricingPackages?: PricingPackageSpec[];
  zaloUrl: string;
}

/**
 * Bao bọc hai phần của Trang Chi tiết Mẫu thiệp (Phần xem thử & Phần bảng giá)
 * và điều phối Cửa sổ nổi Đặt làm mẫu này.
 */
export function TemplateDetailSectionClient({
  template,
  sampleWeddingSlug,
  pricingPackages = PRICING_PACKAGE_LIST,
  zaloUrl,
}: TemplateDetailSectionClientProps) {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [initialPackageType, setInitialPackageType] = useState<PricingPackageType>('basic');

  const basicPkg = pricingPackages.find((p) => p.code === 'basic') ?? PRICING_PACKAGES.basic;
  const premiumPkg = pricingPackages.find((p) => p.code === 'premium') ?? PRICING_PACKAGES.premium;

  const comparisonRows = [
    {
      label: 'Chi phí trọn gói',
      basic: basicPkg.price_display,
      premium: premiumPkg.price_display,
    },
    {
      label: 'Áp dụng giao diện mẫu',
      basic: 'Mọi mẫu trong kho (đồng giá)',
      premium: 'Mọi mẫu trong kho (đồng giá)',
    },
    {
      label: 'Tính năng tương tác',
      basic: 'Đầy đủ (Nhạc nền, QR Code, Sổ lưu bút, Lịch tháng, Bản đồ, Đếm ngược)',
      premium: 'Đầy đủ (Nhạc nền, QR Code, Sổ lưu bút, Lịch tháng, Bản đồ, Đếm ngược)',
    },
    {
      label: 'Số lượng ảnh cưới tải lên',
      basic: basicPkg.photo_limit_label,
      premium: premiumPkg.photo_limit_label,
    },
    {
      label: 'Thời hạn lưu giữ liên kết',
      basic: basicPkg.retention_label,
      premium: premiumPkg.retention_label,
    },
    {
      label: 'Thời gian hoàn thiện',
      basic: 'Nhận thiệp hoàn chỉnh sau 2-3 ngày',
      premium: 'Nhận thiệp hoàn chỉnh sau 2-3 ngày',
    },
  ];

  function handleOpenOrderModal(packageType: PricingPackageType = 'basic') {
    setInitialPackageType(packageType);
    setIsOrderModalOpen(true);
  }

  return (
    <>
      {/* PHẦN 1: PHẦN XEM THỬ */}
      <section aria-labelledby="preview-section-heading">
        <div className="mb-6 border-b border-black/10 pb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C3B4A]">Phần 1</p>
          <h2
            id="preview-section-heading"
            className="mt-1 text-xl font-semibold sm:text-2xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Trải Nghiệm Bản Xem Thử Thiệp Cưới
          </h2>
        </div>

        <TemplateLivePreview
          template={template}
          sampleWeddingSlug={sampleWeddingSlug}
          onOrderClick={() => handleOpenOrderModal('basic')}
        />
      </section>

      {/* PHẦN 2: PHẦN BẢNG GIÁ SO SÁNH HAI GÓI DỊCH VỤ */}
      <section
        aria-labelledby="pricing-section-heading"
        className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-10"
      >
        <div className="border-b border-black/10 pb-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C3B4A]">Phần 2</p>
          <h2
            id="pricing-section-heading"
            className="mt-1 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Bảng So Sánh Gói Dịch Vụ Đồng Giá
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#2D2426]/75">
            Cả hai gói đều sử dụng được mẫu {template.name} với đầy đủ mọi tính năng tương tác,
            chỉ khác nhau về số lượng ảnh cưới tải lên và thời hạn lưu giữ liên kết.
          </p>
        </div>

        {/* Hai thẻ gói tổng quan */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {pricingPackages.map((pkg) => {
            const isPremium = pkg.code === 'premium';
            return (
              <div
                key={pkg.code}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  isPremium
                    ? 'border-[#8C3B4A] bg-[#FFF9FA]'
                    : 'border-black/10 bg-[#FAF8F5]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className="text-xl font-semibold"
                      style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                    >
                      {pkg.name}
                    </h3>
                    <span className="text-2xl font-bold text-[#8C3B4A]">{pkg.price_display}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#2D2426]/75">{pkg.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#2D2426] shadow-xs">
                      {pkg.photo_limit_label}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#8C3B4A] shadow-xs">
                      {pkg.retention_label}
                    </span>
                  </div>

                  <ul className="mt-5 list-disc space-y-2 pl-5 text-xs leading-relaxed text-[#2D2426]/85">
                    {pkg.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-black/5 pt-4">
                  <button
                    type="button"
                    onClick={() => handleOpenOrderModal(pkg.code)}
                    className={`inline-flex w-full items-center justify-center rounded-full py-3 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90 ${
                      isPremium
                        ? 'bg-[#8C3B4A] text-white'
                        : 'border border-[#8C3B4A] bg-white text-[#8C3B4A]'
                    }`}
                  >
                    Đặt làm mẫu này - {pkg.name}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bảng đối chiếu quyền lợi chi tiết */}
        <div className="mt-8 overflow-x-auto rounded-2xl border border-black/10">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/10 bg-[#FAF8F5]">
                <th className="px-4 py-3.5 font-semibold text-[#2D2426]">Tiêu chí quyền lợi</th>
                <th className="px-4 py-3.5 font-semibold text-[#2D2426]">{basicPkg.name}</th>
                <th className="px-4 py-3.5 font-semibold text-[#8C3B4A]">{premiumPkg.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 bg-white">
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-3.5 font-medium text-[#2D2426]">{row.label}</td>
                  <td className="px-4 py-3.5 text-[#2D2426]/80">{row.basic}</td>
                  <td className="px-4 py-3.5 font-medium text-[#8C3B4A]">{row.premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <TemplateOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        template={template}
        initialPackageType={initialPackageType}
        pricingPackages={pricingPackages}
        defaultZaloUrl={zaloUrl}
      />
    </>
  );
}
