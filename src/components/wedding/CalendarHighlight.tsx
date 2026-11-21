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
  styleCategory: TemplateStyleCategory;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Tờ lịch tháng cưới đánh dấu nổi bật ngày trọng đại lấy dữ liệu từ Hook useWeddingCalendar.
 */
export function CalendarHighlight({
  solarDate,
  lunarDate,
  ceremonyTitle,
  theme,
  styleCategory,
  revealOnScroll = false,
  revealReady = true,
}: CalendarHighlightProps) {
  const calendar = useWeddingCalendar(solarDate);
  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';

  return (
    <section className="py-10 px-4">
      <div
        className={`mx-auto max-w-md p-6 sm:p-8 ${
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
              : `${theme.primary_color}30`,
        }}
      >
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.24em]"
              style={{ color: theme.primary_color }}
            >
              Lưu giữ ngày trọng đại
            </p>
            <h3
              className="mt-2 text-2xl font-semibold"
              style={{
                fontFamily: isTraditional
                  ? 'var(--font-cormorant), Georgia, serif'
                  : isMinimalist
                    ? 'var(--font-lora), Georgia, serif'
                    : 'var(--font-playfair), Georgia, serif',
              }}
            >
              {calendar.monthLabel}
            </h3>
            <p className="mt-1 text-xs opacity-75">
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
              className="pb-2 text-[11px] font-semibold uppercase tracking-wider opacity-60"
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
                    className="relative flex min-h-[2.25rem] min-w-[2.25rem] items-center justify-center rounded-full px-1.5 font-semibold text-white shadow-sm"
                    style={{ backgroundColor: theme.primary_color }}
                    aria-label={`Ngày cưới ${cell.day}`}
                  >
                    <span
                      className="pointer-events-none absolute -inset-1 rounded-full border-2"
                      style={{ borderColor: isTraditional ? '#D4AF37' : theme.primary_color }}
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
