import {
  ScrollReveal,
  StaggerRevealGroup,
  StaggerRevealItem,
} from '@/components/shared/ScrollReveal';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { DresscodeConfig, TimelineItem } from '@/types/wedding.types';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface TimelineAndDresscodeProps {
  timeline: TimelineItem[];
  dresscode?: DresscodeConfig | null;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  preferredSide?: PreferredGuestSide;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  singleColumn?: boolean;
}

const SIDE_LABELS: Record<'groom' | 'bride' | 'both', string> = {
  groom: 'Nhà Trai',
  bride: 'Nhà Gái',
  both: 'Chung hai họ',
};

/**
 * Khối hiển thị lịch trình các mốc giờ trong lễ cưới và bảng màu trang phục gợi ý (Dresscode).
 */
export function TimelineAndDresscode({
  timeline,
  dresscode,
  theme,
  styleCategory,
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
  singleColumn = false,
}: TimelineAndDresscodeProps) {
  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';
  const hasTimeline = timeline.length > 0;
  const hasDresscode = Boolean(dresscode && dresscode.colors.length > 0);

  const orderedTimeline = preferredSide
    ? [...timeline].sort((a, b) => {
        const score = (side?: 'groom' | 'bride' | 'both') =>
          side === preferredSide ? 0 : side === 'both' || !side ? 1 : 2;
        return score(a.side) - score(b.side);
      })
    : timeline;

  if (!hasTimeline && !hasDresscode) {
    return null;
  }

  return (
    <section className="py-14 px-4">
      <div className="mx-auto max-w-4xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: theme.primary_color }}
            >
              Chương trình buổi lễ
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
              Lịch trình &amp; Trang phục gợi ý
            </h2>
          </div>
        </ScrollReveal>

        <div className={`mt-10 grid gap-8 ${singleColumn ? 'grid-cols-1' : 'md:grid-cols-12'}`}>
          {hasTimeline && (
            <div
              className={`${
                singleColumn
                  ? 'col-span-1'
                  : hasDresscode
                    ? 'md:col-span-7'
                    : 'md:col-span-12'
              } p-6 sm:p-8 ${
                isTraditional
                  ? 'border border-[#D4AF37]/60 bg-[#FFFDF8]'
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
              <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                  Các mốc thời gian
                </h3>
              </ScrollReveal>

              <StaggerRevealGroup
                disabled={!revealOnScroll}
                ready={revealReady}
                staggerSec={0.09}
                className="mt-6 space-y-6 border-l pl-6"
              >
                {orderedTimeline.map((item, idx) => (
                  <StaggerRevealItem
                    key={`${item.time}-${idx}`}
                    disabled={!revealOnScroll}
                    variant="slide-up"
                  >
                    <div className="relative">
                      <span
                        className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 bg-white"
                        style={{ borderColor: theme.primary_color }}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="text-sm font-semibold tabular-nums"
                          style={{ color: theme.primary_color }}
                        >
                          {item.time}
                        </span>
                        {item.side && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: theme.secondary_color,
                              color: theme.text_color,
                            }}
                          >
                            {SIDE_LABELS[item.side]}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base font-medium">{item.title}</p>
                      {item.description && (
                        <p className="mt-1 text-sm leading-relaxed opacity-75">{item.description}</p>
                      )}
                    </div>
                  </StaggerRevealItem>
                ))}
              </StaggerRevealGroup>
            </div>
          )}

          {hasDresscode && dresscode && (
            <ScrollReveal
              disabled={!revealOnScroll}
              ready={revealReady}
              variant="slide-up"
              delayMs={100}
              className={
                singleColumn
                  ? 'col-span-1'
                  : hasTimeline
                    ? 'md:col-span-5'
                    : 'md:col-span-12'
              }
            >
              <div
                className={`flex h-full flex-col justify-between p-6 sm:p-8 ${
                  isTraditional
                    ? 'border border-[#D4AF37]/60 bg-[#FFFDF8]'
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
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                    {dresscode.title || 'Trang phục gợi ý'}
                  </h3>
                  {dresscode.note && (
                    <p className="mt-3 text-sm leading-relaxed opacity-80">{dresscode.note}</p>
                  )}
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-2">
                  {dresscode.colors.map((swatch) => (
                    <div
                      key={`${swatch.name}-${swatch.hex}`}
                      className="flex flex-col items-center rounded-xl border border-black/5 p-3 text-center"
                      style={{ backgroundColor: `${theme.secondary_color}55` }}
                    >
                      <span
                        className="h-11 w-11 rounded-full border border-black/15 shadow-inner"
                        style={{ backgroundColor: swatch.hex }}
                        aria-label={`Màu ${swatch.name}`}
                      />
                      <span className="mt-2.5 text-xs font-medium">{swatch.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
}
