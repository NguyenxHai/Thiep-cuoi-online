'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';

interface CalendarHighlightProps {
  solarDate: string;
  lunarDate: string;
  ceremonyTitle: string;
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  sectionTitle?: string;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Tờ lịch tháng cưới đánh dấu nổi bật ngày trọng đại lấy dữ liệu từ Hook useWeddingCalendar.
 * Sử dụng biến CSS dùng chung (--t-*) cho màu nền khối, viền, bo góc và phông chữ.
 */
export function CalendarHighlight({
  solarDate,
  lunarDate,
  ceremonyTitle,
  theme,
  sectionTitle = 'Lưu giữ ngày trọng đại',
  revealOnScroll = false,
  revealReady = true,
}: CalendarHighlightProps) {
  const calendar = useWeddingCalendar(solarDate);

  return (
    <section className="px-4 py-10">
      <div
        className="mx-auto max-w-md p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
          color: 'var(--t-text-primary, inherit)',
          borderColor: 'var(--t-border-color)',
          borderStyle: 'solid',
          borderWidth: 'var(--t-border-width, 1px)',
          borderRadius: 'var(--t-radius-card, 16px)',
          boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
        }}
      >
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.24em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              {sectionTitle}
            </p>
            <h3
              className="mt-2 text-2xl font-semibold"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {calendar.monthLabel}
            </h3>
            <p
              className="mt-1 text-xs"
              style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.78 }}
            >
              {ceremonyTitle} - {lunarDate}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal
          disabled={!revealOnScroll}
          ready={revealReady}
          delayMs={90}
          variant="scale-pop"
        >
          <div className="mt-6 grid grid-cols-7 gap-1.5 text-center">
            {calendar.weekdayHeaders.map((dayName) => (
              <div
                key={dayName}
                className="pb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.65 }}
              >
                {dayName}
              </div>
            ))}

            {calendar.cells.map((cell, index) => (
              <div
                key={`${index}-${cell.day ?? 'empty'}`}
                className="flex min-h-[2.625rem] items-center justify-center py-0.5 text-sm"
              >
                {cell.day !== null ? (
                  cell.isWeddingDay ? (
                    <span
                      className="relative flex min-h-[2.25rem] min-w-[2.25rem] items-center justify-center rounded-full px-1.5 font-semibold shadow-sm"
                      style={{
                        backgroundColor: `var(--t-accent, ${theme.primary_color})`,
                        color: 'var(--t-accent-text, #FFFFFF)',
                      }}
                      aria-label={`Ngày cưới ${cell.day}`}
                    >
                      <span
                        className="pointer-events-none absolute -inset-1 rounded-full border-2"
                        style={{ borderColor: `var(--t-ring-accent, ${theme.primary_color})` }}
                        aria-hidden="true"
                      />
                      {cell.day}
                    </span>
                  ) : (
                    <span className="opacity-80">{cell.day}</span>
                  )
                ) : null}
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
