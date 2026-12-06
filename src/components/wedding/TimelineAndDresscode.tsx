'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { DresscodeConfig, TimelineItem } from '@/types/wedding.types';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { useWeddingCustomization } from './WeddingCustomizationContext';

interface TimelineAndDresscodeProps {
  timeline: TimelineItem[];
  dresscode?: DresscodeConfig | null;
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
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
 * Khối hiển thị lịch trình các mốc giờ lễ cưới và trang phục gợi ý (đọc biến CSS --t-*).
 */
export function TimelineAndDresscode({
  timeline,
  dresscode,
  theme,
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
  singleColumn = false,
}: TimelineAndDresscodeProps) {
  const { copy, sections } = useWeddingCustomization();
  const resolvedTimeline = copy.timelineItems(timeline);
  const resolvedDresscode: DresscodeConfig | null = dresscode
    ? {
        ...dresscode,
        note: copy.dresscodeNote(dresscode.note || '') || null,
        colors: copy.overrides
          ? copy.dresscodeColors([]).length > 0
            ? copy.dresscodeColors([]).map((hex, idx) => ({ name: `Màu ${idx + 1}`, hex }))
            : dresscode.colors
          : dresscode.colors,
      }
    : null;
  const hasTimeline = sections.timeline && resolvedTimeline.length > 0;
  const hasDresscode =
    sections.dresscode && Boolean(resolvedDresscode && resolvedDresscode.colors.length > 0);

  const orderedTimeline = preferredSide
    ? [...resolvedTimeline].sort((a, b) => {
        const score = (side?: 'groom' | 'bride' | 'both') =>
          side === preferredSide ? 0 : side === 'both' || !side ? 1 : 2;
        return score(a.side) - score(b.side);
      })
    : resolvedTimeline;

  if (!hasTimeline && !hasDresscode) {
    return null;
  }

  const cardSurfaceStyle = {
    backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
    borderColor: 'var(--t-border-color)',
    borderStyle: 'solid' as const,
    borderWidth: '1px',
    borderRadius: 'var(--t-radius-card, 16px)',
    boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
  };

  return (
    <section className="px-4 py-14">
      <div className="mx-auto max-w-4xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              Chương trình buổi lễ
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {copy.title('timeline', 'Lịch trình & Trang phục gợi ý')}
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
              } p-6 sm:p-8`}
              style={cardSurfaceStyle}
            >
              <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                  Các mốc thời gian
                </h3>
              </ScrollReveal>

              <div
                className="mt-6 space-y-6 border-l pl-6"
                style={{ borderColor: 'var(--t-border-color)' }}
              >
                {orderedTimeline.map((item, idx) => (
                  <ScrollReveal
                    key={`${item.time}-${idx}`}
                    disabled={!revealOnScroll}
                    ready={revealReady}
                    delayMs={60}
                    variant="slide-up"
                  >
                    <div className="relative">
                      <span
                        className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2"
                        style={{
                          borderColor: `var(--t-accent, ${theme.primary_color})`,
                          backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                        }}
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="text-sm font-semibold tabular-nums"
                          style={{ color: `var(--t-accent, ${theme.primary_color})` }}
                        >
                          {item.time}
                        </span>
                        {item.side && (
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                            style={{
                              backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
                              color: `var(--t-text-primary, ${theme.text_color})`,
                            }}
                          >
                            {SIDE_LABELS[item.side]}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base font-medium">{item.title}</p>
                      {item.description && (
                        <p
                          className="mt-1 text-sm leading-relaxed"
                          style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.78 }}
                        >
                          {item.description}
                        </p>
                      )}
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          )}

          {hasDresscode && resolvedDresscode && (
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
                className="flex h-full flex-col justify-between p-6 sm:p-8"
                style={cardSurfaceStyle}
              >
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                    {copy.title('dress_code', resolvedDresscode.title || 'Trang phục gợi ý')}
                  </h3>
                  {resolvedDresscode.note && (
                    <p
                      className="mt-3 text-sm leading-relaxed"
                      style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.8 }}
                    >
                      {resolvedDresscode.note}
                    </p>
                  )}
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-2">
                  {resolvedDresscode.colors.map((swatch) => (
                    <div
                      key={`${swatch.name}-${swatch.hex}`}
                      className="flex flex-col items-center rounded-xl border border-black/5 p-3 text-center"
                      style={{ backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})` }}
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
