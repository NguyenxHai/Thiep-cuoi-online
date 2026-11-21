'use client';

import {
  ScrollReveal,
  StaggerRevealGroup,
  StaggerRevealItem,
} from '@/components/shared/ScrollReveal';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';

interface CountdownTimerProps {
  solarDate: string;
  timeRange?: string | null;
  ceremonyLabel: string;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Khối giao diện hiển thị đồng hồ đếm ngược lấy kết quả từ Hook useCountdownTimer.
 */
export function CountdownTimer({
  solarDate,
  timeRange,
  ceremonyLabel,
  theme,
  styleCategory,
  revealOnScroll = false,
  revealReady = true,
}: CountdownTimerProps) {
  const { countdown, hasMounted } = useCountdownTimer(solarDate, timeRange);

  const items = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ];

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';
  const isOngoingOrDone =
    hasMounted && (countdown.status === 'today_or_ongoing' || countdown.status === 'completed');

  return (
    <section className="py-12 px-4">
      <div className="mx-auto max-w-2xl text-center">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <p
            className="text-xs uppercase tracking-[0.26em]"
            style={{ color: theme.primary_color }}
          >
            Đếm ngược tới ngày chung đôi
          </p>
          <p className="mt-2 text-sm opacity-75">{ceremonyLabel} - Giờ Việt Nam (GMT+7)</p>
        </ScrollReveal>

        <StaggerRevealGroup
          disabled={!revealOnScroll}
          ready={revealReady}
          staggerSec={0.09}
          className="mt-7 grid grid-cols-4 gap-3 sm:gap-5"
        >
          {items.map((unit) => (
            <StaggerRevealItem
              key={unit.label}
              disabled={!revealOnScroll}
              variant="scale-pop"
            >
              <div
                className={`flex flex-col items-center justify-center py-4 sm:py-6 ${
                  isTraditional
                    ? 'border border-[#D4AF37]/60 bg-[#FFFDF8]'
                    : isMinimalist
                      ? 'border border-[#D8D4CB] bg-white'
                      : 'rounded-2xl border bg-white shadow-sm'
                }`}
                style={{
                  borderColor: isTraditional
                    ? '#D4AF37'
                    : isMinimalist
                      ? '#D8D4CB'
                      : `${theme.primary_color}30`,
                }}
              >
                <span
                  className="text-2xl font-semibold tabular-nums sm:text-4xl"
                  style={{
                    color: theme.primary_color,
                    fontFamily: isTraditional
                      ? 'var(--font-cormorant), Georgia, serif'
                      : 'var(--font-playfair), Georgia, serif',
                  }}
                >
                  {hasMounted ? String(unit.value).padStart(2, '0') : '--'}
                </span>
                <span className="mt-1.5 text-[11px] uppercase tracking-[0.18em] opacity-70">
                  {unit.label}
                </span>
              </div>
            </StaggerRevealItem>
          ))}
        </StaggerRevealGroup>

        {isOngoingOrDone && (
          <div
            className="mt-5 rounded-xl border px-5 py-3.5 text-sm font-medium"
            style={{
              borderColor: `${theme.primary_color}45`,
              backgroundColor: theme.secondary_color,
            }}
          >
            {countdown.status === 'today_or_ongoing'
              ? 'Hôn lễ trọng đại đang diễn ra hôm nay. Trân trọng đón tiếp quý khách.'
              : 'Đám cưới đã diễn ra tốt đẹp. Cảm ơn quý khách đã gửi lời chúc phúc.'}
          </div>
        )}
      </div>
    </section>
  );
}
