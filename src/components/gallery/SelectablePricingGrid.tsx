'use client';

import { useState, type KeyboardEvent } from 'react';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  PriceTag,
  buildButtonClasses,
} from '@/components/ui';
import type { PricingPackageSpec, PricingPackageType } from '@/config/pricing-packages';
import { RandomSampleWeddingLink } from './RandomSampleWeddingLink';

interface SelectablePricingGridProps {
  pricingPackages: PricingPackageSpec[];
  zaloUrl: string;
  mode: 'home' | 'detail';
  sampleSlug?: string;
  templateSlugs?: string[];
  selectedPackage?: PricingPackageType;
  onSelectPackage?: (packageType: PricingPackageType) => void;
  onOrderPackage?: (packageType: PricingPackageType) => void;
}

/**
 * Lưới 3 thẻ gói dịch vụ có thể bấm chọn trực tiếp: bấm gói nào thì thẻ đó sáng nổi bật và làm nổi bật nút hành động tương ứng.
 */
export function SelectablePricingGrid({
  pricingPackages,
  zaloUrl,
  mode,
  sampleSlug = 'phuong-huan-wedding',
  templateSlugs = [],
  selectedPackage,
  onSelectPackage,
  onOrderPackage,
}: SelectablePricingGridProps) {
  const [internalSelected, setInternalSelected] = useState<PricingPackageType>('vip');
  const [pulsingCode, setPulsingCode] = useState<PricingPackageType | null>(null);
  const activePackage = selectedPackage ?? internalSelected;

  function handleSelect(code: PricingPackageType) {
    if (code !== activePackage) {
      setPulsingCode(code);
    }
    if (selectedPackage === undefined) {
      setInternalSelected(code);
    }
    onSelectPackage?.(code);
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLDivElement>, code: PricingPackageType) {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSelect(code);
    }
  }

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
      {pricingPackages.map((pkg, index) => {
        const isVip = pkg.code === 'vip' || pkg.name.toLowerCase().includes('premium');
        const isSelected = activePackage === pkg.code;
        const isPulsing = pulsingCode === pkg.code;
        const vipBadgeText =
          mode === 'home' ? 'Theo ý tưởng riêng + Video' : 'Thiết kế riêng + Video';

        return (
          <RevealOnScroll
            key={pkg.code}
            delayMs={Math.min(180, index * 90)}
            className="flex"
          >
            <Card
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              variant={isSelected ? 'highlight' : 'surface'}
              onClick={() => handleSelect(pkg.code)}
              onKeyDown={(event) => handleCardKeyDown(event, pkg.code)}
              onAnimationEnd={(event) => {
                if (event.animationName === 'home-pricing-gold-pulse' && isPulsing) {
                  setPulsingCode(null);
                }
              }}
              className={`flex w-full cursor-pointer flex-col justify-between transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                isSelected
                  ? 'bg-gradient-to-b from-site-accent-soft/45 to-site-surface ring-2 ring-site-accent shadow-md md:-translate-y-1'
                  : 'border-site-line bg-site-surface shadow-[0_10px_28px_-14px_rgba(140,59,74,0.16)] hover:border-site-accent/60 hover:shadow-[0_14px_32px_-14px_rgba(140,59,74,0.22)]'
              } ${isPulsing ? 'home-pricing-gold-pulse' : ''}`.trim()}
            >
            <div>
              {isVip && (
                <Badge variant="accent" className="mb-3">
                  {vipBadgeText}
                </Badge>
              )}
              <div className="flex items-baseline justify-between gap-2 md:flex-col md:items-start lg:flex-row lg:items-baseline lg:justify-between">
                <h3 className="font-siteSans whitespace-nowrap text-lg font-semibold text-site-ink xl:text-xl">
                  {pkg.name}
                </h3>
                <PriceTag
                  priceText={pkg.price_display}
                  size="md"
                  className="shrink-0 text-xl md:text-xl xl:text-2xl text-site-accent-text"
                />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-site-muted">{pkg.summary}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="neutral">{pkg.photo_limit_label}</Badge>
                <Badge variant="accent">{pkg.retention_label}</Badge>
                {pkg.allow_video && <Badge variant="accent">Kèm 1 video dưới 30 giây</Badge>}
              </div>

              <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-site-muted marker:text-brand-500">
                {pkg.highlights
                  .filter((item) => item.trim() !== pkg.retention_label.trim())
                  .map((item) => (
                    <li key={item}>{item}</li>
                  ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2 border-t border-site-line pt-4">
              {isVip ? (
                <ButtonLink
                  href={zaloUrl}
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="md"
                  fullWidth
                  onClick={() => handleSelect(pkg.code)}
                >
                  {mode === 'home' ? 'Liên hệ' : 'Liên hệ tư vấn'}
                </ButtonLink>
              ) : mode === 'home' ? (
                <>
                  <SmoothScrollLink
                    href="#danh-sach-mau"
                    onClick={() => handleSelect(pkg.code)}
                    className={buildButtonClasses({
                      variant: isSelected ? 'primary' : 'secondary',
                      size: 'md',
                      fullWidth: true,
                    })}
                  >
                    Chọn mẫu thiệp
                  </SmoothScrollLink>
                  <RandomSampleWeddingLink
                    sampleSlug={sampleSlug}
                    templateSlugs={templateSlugs}
                    label="Xem thiệp mẫu"
                    variant="ghost"
                    size="md"
                    fullWidth
                    onAfterClick={() => handleSelect(pkg.code)}
                  />
                </>
              ) : (
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="md"
                  fullWidth
                  onClick={(event) => {
                    event.stopPropagation();
                    handleSelect(pkg.code);
                    onOrderPackage?.(pkg.code);
                  }}
                >
                  Đặt làm mẫu này - {pkg.name}
                </Button>
              )}
            </div>
          </Card>
          </RevealOnScroll>
        );
      })}
    </div>
  );
}
