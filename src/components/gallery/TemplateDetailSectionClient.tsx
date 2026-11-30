'use client';

import { useState } from 'react';
import { Badge, Button, ButtonLink, Card, PriceTag, SectionHeading } from '@/components/ui';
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
  const vipPkg = pricingPackages.find((p) => p.code === 'vip') ?? PRICING_PACKAGES.vip;

  const comparisonRows = [
    {
      label: 'Chi phí trọn gói',
      basic: basicPkg.price_display,
      premium: premiumPkg.price_display,
      vip: vipPkg.price_display,
    },
    {
      label: 'Áp dụng giao diện mẫu',
      basic: 'Mọi mẫu trong kho (đồng giá)',
      premium: 'Mọi mẫu trong kho (đồng giá)',
      vip: 'Mọi mẫu + tùy biến theo ý tưởng riêng',
    },
    {
      label: 'Tính năng tương tác',
      basic: 'Đầy đủ (Nhạc nền, QR Code, Sổ lưu bút, Lịch tháng, Bản đồ, Đếm ngược)',
      premium: 'Đầy đủ (Nhạc nền, QR Code, Sổ lưu bút, Lịch tháng, Bản đồ, Đếm ngược)',
      vip: 'Đầy đủ toàn bộ tính năng + thiết kế theo yêu cầu riêng',
    },
    {
      label: 'Số lượng ảnh cưới tải lên',
      basic: basicPkg.photo_limit_label,
      premium: premiumPkg.photo_limit_label,
      vip: vipPkg.photo_limit_label,
    },
    {
      label: 'Video kỷ niệm dưới 30 giây',
      basic: 'Không áp dụng',
      premium: 'Không áp dụng',
      vip: 'Có 1 video (<30s) ngay trên phần lời chúc, do cửa hàng gắn giúp bạn',
    },
    {
      label: 'Thời hạn lưu giữ liên kết',
      basic: basicPkg.retention_label,
      premium: premiumPkg.retention_label,
      vip: vipPkg.retention_label,
    },
    {
      label: 'Số lượng link thiệp',
      basic: 'Chỉ có 1 link cho Nhà trai hoặc Nhà gái',
      premium: 'Xuất 2 link cho Nhà trai và Nhà gái',
      vip: 'Xuất link cho cả Nhà trai và Nhà gái',
    },
    {
      label: 'Thời gian hoàn thiện',
      basic: 'Hoàn thành từ 2-3 ngày',
      premium: 'Hoàn thành từ 2-3 ngày',
      vip: 'Hoàn thành từ 7-10 ngày',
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
        <div className="mb-6 border-b border-site-line pb-4">
          <SectionHeading
            id="preview-section-heading"
            title="Xem thử thiệp"
            description="Thử nhập tên khách mời và trải nghiệm trực tiếp giao diện mẫu thiệp."
          />
        </div>

        <TemplateLivePreview
          template={template}
          sampleWeddingSlug={sampleWeddingSlug}
          onOrderClick={() => handleOpenOrderModal('basic')}
        />
      </section>

      {/* PHẦN 2: PHẦN BẢNG GIÁ SO SÁNH BA GÓI DỊCH VỤ */}
      <section
        aria-labelledby="pricing-section-heading"
        className="rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-10"
      >
        <div className="border-b border-site-line pb-5">
          <SectionHeading
            id="pricing-section-heading"
            title="Bảng giá"
            description={`Tất cả các gói đều áp dụng cho mẫu ${template.name} với đầy đủ mọi tính năng tương tác. ${vipPkg.name} bổ sung tùy chọn số lượng ảnh, thiết kế theo ý tưởng riêng và 1 video dưới 30 giây.`}
            align="center"
          />
        </div>

        {/* Ba thẻ gói tổng quan */}
        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {pricingPackages.map((pkg) => {
            const isVip = pkg.code === 'vip' || pkg.name.toLowerCase().includes('premium');
            const isPremium = pkg.code === 'premium';
            return (
              <Card
                key={pkg.code}
                variant={isVip ? 'highlight' : isPremium ? 'soft' : 'surface'}
                className={`flex flex-col justify-between ${
                  isVip ? 'bg-gradient-to-b from-site-accent-soft/45 to-site-surface md:-translate-y-1' : ''
                }`.trim()}
              >
                <div>
                  {isVip && (
                    <Badge variant="accent" className="mb-3">
                      Thiết kế riêng + Video
                    </Badge>
                  )}
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serifEditorial text-lg font-semibold text-site-ink md:text-xl">
                      {pkg.name}
                    </h3>
                    <PriceTag
                      priceText={pkg.price_display}
                      size="md"
                      className="text-site-accent-text"
                    />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-site-muted">{pkg.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="neutral">{pkg.photo_limit_label}</Badge>
                    <Badge variant="accent">{pkg.retention_label}</Badge>
                    {pkg.allow_video && <Badge variant="accent">Kèm 1 video dưới 30s</Badge>}
                  </div>

                  <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-site-muted">
                    {pkg.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-site-line pt-4">
                  {isVip ? (
                    <ButtonLink
                      href={zaloUrl}
                      variant="primary"
                      size="md"
                      fullWidth
                    >
                      Liên hệ tư vấn
                    </ButtonLink>
                  ) : (
                    <Button
                      variant={isPremium ? 'primary' : 'secondary'}
                      size="md"
                      fullWidth
                      onClick={() => handleOpenOrderModal(pkg.code)}
                    >
                      Đặt làm mẫu này - {pkg.name}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Bảng đối chiếu quyền lợi chi tiết: dưới 768 px hiển thị dạng thẻ, từ 768 px hiển thị dạng bảng từ cùng nguồn dữ liệu */}
        <div className="mt-8 space-y-4 md:hidden">
          {pricingPackages.map((pkg) => (
            <Card
              key={`compare-card-${pkg.code}`}
              variant={pkg.code === 'vip' ? 'highlight' : 'soft'}
              className="p-4"
            >
              <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-site-line pb-2.5">
                <h3 className="font-serifEditorial text-lg font-semibold text-site-ink">
                  {pkg.name}
                </h3>
                <PriceTag
                  priceText={pkg.price_display}
                  size="sm"
                  className="text-base text-site-accent-text"
                />
              </div>
              <dl className="space-y-2.5 text-sm">
                {comparisonRows.map((row) => (
                  <div key={`${pkg.code}-${row.label}`} className="border-b border-site-line/60 pb-2 last:border-b-0 last:pb-0">
                    <dt className="text-xs font-semibold text-site-muted">{row.label}</dt>
                    <dd className="mt-0.5 text-site-ink">{row[pkg.code]}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>

        <div className="mt-8 hidden overflow-x-auto rounded-2xl border border-site-line md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-site-line bg-site-surface-soft">
                <th className="px-4 py-3.5 font-semibold text-site-ink">Tiêu chí quyền lợi</th>
                <th className="px-4 py-3.5 font-semibold text-site-ink">{basicPkg.name}</th>
                <th className="px-4 py-3.5 font-semibold text-site-accent-text">{premiumPkg.name}</th>
                <th className="px-4 py-3.5 font-semibold text-site-accent-text">{vipPkg.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-site-line bg-site-surface">
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-3.5 font-medium text-site-ink">{row.label}</td>
                  <td className="px-4 py-3.5 text-site-muted">{row.basic}</td>
                  <td className="px-4 py-3.5 font-medium text-site-accent-text">{row.premium}</td>
                  <td className="px-4 py-3.5 font-semibold text-site-ink">{row.vip}</td>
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
