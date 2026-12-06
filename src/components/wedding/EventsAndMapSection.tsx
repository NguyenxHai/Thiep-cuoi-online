'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { EventVariant } from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { WeddingEventDetail } from '@/types/wedding.types';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface EventsAndMapSectionProps {
  groomEvent: WeddingEventDetail;
  brideEvent: WeddingEventDetail;
  showMap: boolean;
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  variant?: EventVariant;
  sectionTitle?: string;
  preferredSide?: PreferredGuestSide;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  singleColumn?: boolean;
}

function resolveGoogleMapsLink(event: WeddingEventDetail): string | null {
  const rawUrl = event.map_url?.trim();
  if (rawUrl && /^https?:\/\/.+/i.test(rawUrl)) {
    return rawUrl;
  }
  if (event.coordinates) {
    return `https://maps.google.com/?q=${event.coordinates.lat},${event.coordinates.lng}`;
  }
  return null;
}

/**
 * Khối hiển thị thông tin ngày giờ dương lịch, âm lịch, địa chỉ và chỉ đường Nhà Trai & Nhà Gái.
 * Đọc biến CSS dùng chung (--t-*) và hỗ trợ 3 biến thể bố cục: dual-invitations, timeline-cards, minimal-rows.
 */
export function EventsAndMapSection({
  groomEvent,
  brideEvent,
  showMap,
  theme,
  variant = 'dual-invitations',
  sectionTitle = 'Nghi Lễ Thành Hôn & Vu Quy',
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
  singleColumn = false,
}: EventsAndMapSectionProps) {
  const { sections } = useWeddingCustomization();
  const groomCard = { key: 'groom' as const, sideLabel: 'Gia đình Nhà Trai', event: groomEvent };
  const brideCard = { key: 'bride' as const, sideLabel: 'Gia đình Nhà Gái', event: brideEvent };
  const events = preferredSide === 'bride' ? [brideCard, groomCard] : [groomCard, brideCard];

  const renderCard = (
    item: (typeof events)[number],
    idx: number,
  ) => {
    const mapLink = showMap && sections.map ? resolveGoogleMapsLink(item.event) : null;
    const isTimelineCard = variant === 'timeline-cards';
    const isMinimalRow = variant === 'minimal-rows';

    return (
      <ScrollReveal
        key={item.key}
        disabled={!revealOnScroll}
        ready={revealReady}
        delayMs={idx * 100}
        variant={isMinimalRow ? 'slide-up' : idx % 2 === 0 ? 'slide-left' : 'slide-right'}
      >
        <div
          className={`flex h-full flex-col justify-between ${
            isMinimalRow ? 'border-b px-2 py-5' : 'p-4 sm:p-6 lg:p-7'
          }`}
          style={
            isMinimalRow
              ? { borderColor: 'var(--t-border-color)' }
              : {
                  backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                  borderColor: 'var(--t-border-color)',
                  borderStyle: 'solid',
                  borderWidth: isTimelineCard ? '1px' : 'var(--t-border-width, 1px)',
                  borderLeftWidth: isTimelineCard ? '4px' : undefined,
                  borderLeftColor: isTimelineCard ? `var(--t-accent, ${theme.primary_color})` : undefined,
                  borderRadius: 'var(--t-radius-card, 16px)',
                  boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
                }
          }
        >
          <div className={isMinimalRow ? 'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between' : ''}>
            <div className={isMinimalRow ? 'flex-1' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-block rounded-full px-3 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
                    color: `var(--t-accent, ${theme.primary_color})`,
                  }}
                >
                  {item.sideLabel}
                </span>
                {preferredSide === item.key && (
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      borderColor: `var(--t-accent, ${theme.primary_color})`,
                      color: `var(--t-accent, ${theme.primary_color})`,
                    }}
                  >
                    Ưu tiên theo thiệp mời
                  </span>
                )}
              </div>

              <h3
                className="mt-2.5 text-xl sm:text-2xl font-semibold leading-snug tracking-tight text-balance"
                style={{ fontFamily: 'var(--t-font-heading)' }}
              >
                {item.event.ceremony_name}
              </h3>

              <div className="mt-3 space-y-2 text-sm sm:text-[15px]">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="leading-snug">
                    <span className="font-semibold">Thời gian: </span>
                    {item.event.time_range}
                  </p>
                  <span className="hidden sm:inline opacity-30 text-xs" aria-hidden="true">•</span>
                  <p className="leading-snug">
                    <span className="font-semibold">Dương lịch: </span>
                    {formatVietnamSolarDateDisplay(item.event.solar_date)}
                  </p>
                </div>

                <p
                  className="leading-snug"
                  style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.85 }}
                >
                  <span className="font-semibold">Âm lịch: </span>
                  {item.event.lunar_date}
                </p>

                <div
                  className="mt-2.5 border-t border-dashed pt-2"
                  style={{ borderColor: 'var(--t-border-muted, rgba(0,0,0,0.08))' }}
                >
                  <p className="text-sm sm:text-[15px] font-semibold leading-snug">
                    {item.event.venue_name}
                  </p>
                  <p
                    className="mt-1 text-[11px] sm:text-xs leading-relaxed"
                    style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.85 }}
                  >
                    {item.event.address_text || item.event.address}
                  </p>
                </div>
              </div>
            </div>

            {mapLink && isMinimalRow && (
              <div className="shrink-0">
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
                  style={{
                    borderColor: `var(--t-accent, ${theme.primary_color})`,
                    color: `var(--t-accent, ${theme.primary_color})`,
                  }}
                >
                  Mở bản đồ chỉ đường
                </a>
              </div>
            )}
          </div>

          {mapLink && !isMinimalRow && (
            <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--t-border-muted)' }}>
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center border px-4 py-2 sm:py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
                style={{
                  borderColor: `var(--t-accent, ${theme.primary_color})`,
                  color: `var(--t-accent, ${theme.primary_color})`,
                  borderRadius: 'var(--t-radius-button, 9999px)',
                }}
              >
                Mở bản đồ chỉ đường
              </a>
            </div>
          )}
        </div>
      </ScrollReveal>
    );
  };

  return (
    <section className="px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              Thời gian &amp; Địa điểm
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {sectionTitle}
            </h2>
          </div>
        </ScrollReveal>

        <div
          className={`mt-6 sm:mt-8 grid gap-4 sm:gap-6 ${
            singleColumn || variant === 'minimal-rows' || variant === 'timeline-cards'
              ? 'grid-cols-1'
              : 'md:grid-cols-2'
          }`}
        >
          {events.map((item, idx) => renderCard(item, idx))}
        </div>
      </div>
    </section>
  );
}
