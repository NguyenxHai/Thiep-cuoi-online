'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import type { HeroVariant, TemplateStyleCopy } from '@/types/ai-template.types';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';

interface HeroCoverSectionProps {
  variant: HeroVariant;
  groomFullName: string;
  groomShortName: string;
  brideFullName: string;
  brideShortName: string;
  guestName: string;
  solarDate: string;
  lunarDate: string;
  coverImageUrl?: string | null;
  backgroundCoverImageUrl?: string | null;
  invitationQuote?: string | null;
  styleCopy?: Partial<TemplateStyleCopy>;
  /**
   * Chuỗi SVG đã được làm sạch và gắn tiền tố id xác định ở tầng Server (wedding-renderer.service.ts).
   */
  sanitizedSvg?: string | null;
  revealReady?: boolean;
  singleColumn?: boolean;
}

/**
 * Khối bìa mở đầu dùng chung hỗ trợ 4 biến thể hiển thị:
 * - centered-crest: Căn giữa trang trọng kèm họa tiết SVG trang trí phía trên.
 * - editorial-split: Chia 2 cột chữ & ảnh bìa phong cách tạp chí.
 * - full-bleed-frame: Ảnh bìa tràn khung với lớp phủ theo biến --t-overlay-opacity.
 * - classic-arch: Khung vòm cổ điển ôm ảnh cưới và thông tin mời.
 */
export function HeroCoverSection({
  variant,
  groomFullName,
  groomShortName,
  brideFullName,
  brideShortName,
  guestName,
  solarDate,
  lunarDate,
  coverImageUrl,
  backgroundCoverImageUrl,
  invitationQuote,
  styleCopy,
  sanitizedSvg,
  revealReady = true,
  singleColumn = false,
}: HeroCoverSectionProps) {
  const { copy } = useWeddingCustomization();
  const cleanSvg = sanitizedSvg?.trim() || null;
  const heroPhotoUrl = coverImageUrl || backgroundCoverImageUrl || null;
  const openingEyebrow = styleCopy?.openingEyebrow || 'Trân Trọng Báo Tin Lễ Thành Hôn';
  const defaultOpeningSubtitle =
    styleCopy?.openingSubtitle ||
    invitationQuote ||
    'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.';
  const openingSubtitle = copy.hasCustomQuote ? copy.quote(defaultOpeningSubtitle) : defaultOpeningSubtitle;
  const invitationHeadline = copy.heroInvite(styleCopy?.invitationHeadline || 'Trân trọng kính mời');

  const svgOrnament = cleanSvg ? (
    <div
      data-wedding-svg-decor="true"
      className="mx-auto mb-4 w-24 sm:w-28"
      style={{
        color: 'var(--t-accent)',
        display: 'var(--t-svg-display, block)',
      }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: cleanSvg }}
    />
  ) : null;

  if (variant === 'full-bleed-frame' && heroPhotoUrl) {
    return (
      <header id="mo-dau" className="relative min-h-[540px] scroll-mt-6 overflow-hidden">
        <img
          src={heroPhotoUrl}
          alt={`${groomShortName} và ${brideShortName}`}
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: '#000000',
            opacity: 'var(--t-overlay-opacity, 0.35)',
          }}
        />
        <div className="relative z-10 flex min-h-[540px] flex-col items-center justify-end px-5 py-10 text-center text-white">
          <ScrollReveal ready={revealReady} requireScroll={false} variant="text-reveal">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] opacity-90">
              {openingEyebrow}
            </p>
            <h1
              className="mt-3 py-1 text-4xl font-semibold leading-[1.35] sm:text-5xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {groomShortName} <span className="font-normal italic">&amp;</span> {brideShortName}
            </h1>
            <p className="mt-2 text-sm tracking-widest opacity-85">
              {formatVietnamSolarDateDisplay(solarDate)} | {lunarDate}
            </p>
          </ScrollReveal>

          <ScrollReveal ready={revealReady} requireScroll={false} delayMs={150} variant="slide-up">
            <div
              className="mt-6 w-full max-w-md border px-5 py-4 backdrop-blur-xs"
              style={{
                backgroundColor: 'var(--t-bg-surface)',
                color: 'var(--t-text-primary)',
                borderColor: 'var(--t-border-color)',
                borderRadius: 'var(--t-radius-card)',
              }}
            >
              <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--t-accent)' }}>
                {invitationHeadline}
              </p>
              <p className="mt-1 break-words text-xl font-semibold">{guestName}</p>
              <p className="mt-1.5 text-xs leading-relaxed opacity-80">{openingSubtitle}</p>
            </div>
          </ScrollReveal>
        </div>
      </header>
    );
  }

  if (variant === 'editorial-split') {
    return (
      <header id="mo-dau" className="scroll-mt-6 px-4 pb-14 pt-10 sm:pt-14">
        <div
          className={`mx-auto grid max-w-5xl items-center gap-8 ${
            singleColumn ? 'grid-cols-1' : 'md:grid-cols-12'
          }`}
        >
          <div className={singleColumn ? 'text-center' : 'text-center md:col-span-6 md:text-left'}>
            <ScrollReveal ready={revealReady} requireScroll={false} variant="text-reveal">
              {svgOrnament}
              <p
                className="text-xs uppercase tracking-[0.28em]"
                style={{ color: 'var(--t-accent)' }}
              >
                {openingEyebrow}
              </p>
              <h1
                className="mt-4 py-1 text-4xl font-semibold leading-[1.35] sm:text-5xl"
                style={{ fontFamily: 'var(--t-font-heading)' }}
              >
                {groomShortName}
                <span
                  className="my-1 block text-2xl font-normal italic"
                  style={{ color: 'var(--t-accent)' }}
                >
                  &amp;
                </span>
                {brideShortName}
              </h1>
              <p
                className="mt-2 text-sm tracking-wider"
                style={{ color: 'var(--t-text-muted)', opacity: 0.8 }}
              >
                {formatVietnamSolarDateDisplay(solarDate)} ({lunarDate})
              </p>
            </ScrollReveal>

            <ScrollReveal ready={revealReady} requireScroll={false} delayMs={160} variant="slide-up">
              <div
                className="mt-6 border p-5"
                style={{
                  backgroundColor: 'var(--t-bg-surface)',
                  borderColor: 'var(--t-border-color)',
                  borderRadius: 'var(--t-radius-card)',
                }}
              >
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--t-accent)' }}>
                  {invitationHeadline}
                </p>
                <p className="mt-1.5 break-words text-xl font-semibold">{guestName}</p>
                <p className="mt-2 text-xs leading-relaxed opacity-80">{openingSubtitle}</p>
              </div>
            </ScrollReveal>
          </div>

          {heroPhotoUrl && (
            <div className={singleColumn ? '' : 'md:col-span-6'}>
              <ScrollReveal ready={revealReady} requireScroll={false} delayMs={220} variant="scale-pop">
                <div
                  className="overflow-hidden border shadow-md"
                  style={{
                    borderColor: 'var(--t-border-color)',
                    borderRadius: 'var(--t-radius-card)',
                    backgroundColor: 'var(--t-bg-surface)',
                  }}
                >
                  <img
                    src={heroPhotoUrl}
                    alt={`${groomFullName} và ${brideFullName}`}
                    decoding="async"
                    fetchPriority="high"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              </ScrollReveal>
            </div>
          )}
        </div>
      </header>
    );
  }

  const isClassicArch = variant === 'classic-arch';

  return (
    <header id="mo-dau" className="scroll-mt-6 px-4 py-10 sm:py-14">
      <div
        className="mx-auto max-w-3xl border p-6 text-center sm:p-10"
        style={{
          backgroundColor: 'var(--t-bg-surface)',
          borderColor: 'var(--t-border-color)',
          borderWidth: 'var(--t-border-width, 1px)',
          borderRadius: 'var(--t-radius-card)',
          boxShadow: 'var(--t-card-shadow)',
        }}
      >
        <ScrollReveal ready={revealReady} requireScroll={false} variant="text-reveal">
          {svgOrnament}
          <p
            className="text-xs font-semibold uppercase tracking-[0.28em]"
            style={{ color: 'var(--t-accent)' }}
          >
            {openingEyebrow}
          </p>
          <h1
            className="mt-4 break-words py-1 text-3xl font-semibold leading-[1.35] sm:text-5xl"
            style={{ fontFamily: 'var(--t-font-heading)' }}
          >
            {groomFullName}
            <span
              className="my-1.5 block text-xl font-normal italic"
              style={{ color: 'var(--t-accent)' }}
            >
              &amp;
            </span>
            {brideFullName}
          </h1>
          <p
            className="mt-3 text-sm tracking-widest"
            style={{ color: 'var(--t-text-muted)', opacity: 0.8 }}
          >
            {formatVietnamSolarDateDisplay(solarDate)} | {lunarDate}
          </p>
        </ScrollReveal>

        {heroPhotoUrl && (
          <ScrollReveal ready={revealReady} requireScroll={false} delayMs={180} variant="scale-pop">
            <div
              className={`mx-auto mt-7 max-w-md overflow-hidden border p-1.5 ${
                isClassicArch ? 'rounded-t-[999px] rounded-b-xl' : ''
              }`}
              style={{
                borderColor: 'var(--t-border-color)',
                backgroundColor: 'var(--t-bg-primary)',
                borderRadius: isClassicArch ? undefined : 'var(--t-radius-card)',
              }}
            >
              <img
                src={heroPhotoUrl}
                alt={`${groomShortName} và ${brideShortName}`}
                decoding="async"
                fetchPriority="high"
                className={`aspect-[4/5] w-full object-cover ${
                  isClassicArch ? 'rounded-t-[999px] rounded-b-lg' : ''
                }`}
              />
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal ready={revealReady} requireScroll={false} delayMs={260} variant="slide-up">
          <div
            className="mx-auto mt-7 max-w-md border px-5 py-4"
            style={{
              backgroundColor: 'var(--t-bg-primary)',
              borderColor: 'var(--t-border-color)',
              borderRadius: 'calc(var(--t-radius-card, 16px) * 0.75)',
            }}
          >
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--t-accent)' }}>
              {invitationHeadline}
            </p>
            <p className="mt-1 break-words text-xl font-semibold">{guestName}</p>
            <p className="mt-1.5 text-xs leading-relaxed opacity-80">{openingSubtitle}</p>
          </div>
        </ScrollReveal>
      </div>
    </header>
  );
}
