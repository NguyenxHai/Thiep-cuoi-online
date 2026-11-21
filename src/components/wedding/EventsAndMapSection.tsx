import { ScrollReveal } from '@/components/shared/ScrollReveal';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { WeddingEventDetail } from '@/types/wedding.types';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface EventsAndMapSectionProps {
  groomEvent: WeddingEventDetail;
  brideEvent: WeddingEventDetail;
  showMap: boolean;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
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
 * Khối hiển thị thông tin ngày giờ dương lịch, âm lịch, địa chỉ và chỉ đường riêng của Nhà Trai và Nhà Gái.
 */
export function EventsAndMapSection({
  groomEvent,
  brideEvent,
  showMap,
  theme,
  styleCategory,
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
  singleColumn = false,
}: EventsAndMapSectionProps) {
  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';
  const groomCard = { key: 'groom' as const, sideLabel: 'Gia đình Nhà Trai', event: groomEvent };
  const brideCard = { key: 'bride' as const, sideLabel: 'Gia đình Nhà Gái', event: brideEvent };
  const events = preferredSide === 'bride' ? [brideCard, groomCard] : [groomCard, brideCard];

  return (
    <section className="py-14 px-4">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: theme.primary_color }}
            >
              Thời gian &amp; Địa điểm
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{
                fontFamily: isTraditional
                  ? 'var(--font-cormorant), Georgia, serif'
                  : isMinimalist
                    ? 'var(--font-lora), Georgia, serif'
                    : 'var(--font-playfair), Georgia, serif',
              }}
            >
              Nghi Lễ Thành Hôn &amp; Vu Quy
            </h2>
          </div>
        </ScrollReveal>

        <div className={`mt-9 grid gap-6 ${singleColumn ? 'grid-cols-1' : 'md:grid-cols-2'}`}>
          {events.map(({ key, sideLabel, event }, idx) => {
            const mapLink = showMap ? resolveGoogleMapsLink(event) : null;

            return (
              <ScrollReveal
                key={key}
                disabled={!revealOnScroll}
                ready={revealReady}
                delayMs={idx * 100}
                variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
              >
                <div
                  className={`flex h-full flex-col justify-between p-6 sm:p-8 ${
                    isTraditional
                      ? 'border-2 border-[#D4AF37]/70 bg-[#FFFDF8]'
                      : isMinimalist
                        ? 'border border-[#DCD8CF] bg-white'
                        : 'rounded-2xl border bg-white shadow-sm'
                  }`}
                  style={{
                    borderColor: isTraditional
                      ? '#D4AF37'
                      : isMinimalist
                        ? '#DCD8CF'
                        : `${theme.primary_color}28`,
                  }}
                >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="inline-block rounded-full px-3 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: theme.secondary_color,
                        color: theme.primary_color,
                      }}
                    >
                      {sideLabel}
                    </span>
                    {preferredSide === key && (
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: theme.primary_color,
                          color: theme.primary_color,
                        }}
                      >
                        Ưu tiên theo thiệp mời
                      </span>
                    )}
                  </div>

                  <h3
                    className="mt-4 text-2xl font-semibold"
                    style={{
                      fontFamily: isTraditional
                        ? 'var(--font-cormorant), Georgia, serif'
                        : isMinimalist
                          ? 'var(--font-lora), Georgia, serif'
                          : 'var(--font-playfair), Georgia, serif',
                    }}
                  >
                    {event.ceremony_name}
                  </h3>

                  <div className="mt-5 space-y-2.5 text-sm">
                    <p>
                      <span className="font-semibold">Thời gian: </span>
                      {event.time_range}
                    </p>
                    <p>
                      <span className="font-semibold">Dương lịch: </span>
                      {event.solar_date}
                    </p>
                    <p className="opacity-80">
                      <span className="font-semibold">Âm lịch: </span>
                      {event.lunar_date}
                    </p>
                    <div className="pt-2">
                      <p className="font-semibold">{event.venue_name}</p>
                      <p className="mt-1 leading-relaxed opacity-80">
                        {event.address_text || event.address}
                      </p>
                    </div>
                  </div>
                </div>

                {mapLink && (
                  <div className="mt-6 border-t border-black/10 pt-5">
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
                      style={{
                        borderColor: theme.primary_color,
                        color: theme.primary_color,
                      }}
                    >
                      Mở bản đồ chỉ đường
                    </a>
                  </div>
                )}
              </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
