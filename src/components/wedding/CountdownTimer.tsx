'use client';

import {
  ScrollReveal,
  StaggerRevealGroup,
  StaggerRevealItem,
} from '@/components/shared/ScrollReveal';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import { useWeddingCustomization } from './WeddingCustomizationContext';

interface CountdownTimerProps {
  solarDate: string;
  timeRange?: string | null;
  ceremonyLabel: string;
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Khối giao diện hiển thị đồng hồ đếm ngược đọc biến CSS dùng chung (--t-*).
 */
export function CountdownTimer({
  solarDate,
  timeRange,
  ceremonyLabel,
  theme,
  revealOnScroll = false,
  revealReady = true,
}: CountdownTimerProps) {
  const { copy, sections } = useWeddingCustomization();
  const { countdown, hasMounted } = useCountdownTimer(solarDate, timeRange);

  if (!sections.countdown) {
    return null;
  }

  const items = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ];

  const isOngoingOrDone =
    hasMounted && (countdown.status === 'today_or_ongoing' || countdown.status === 'completed');

  return (
    <section className="px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <p
            className="text-xs uppercase tracking-[0.26em]"
            style={{ color: `var(--t-accent, ${theme.primary_color})` }}
          >
            {copy.title('countdown', 'Đếm ngược tới ngày chung đôi')}
          </p>
          <p
            className="mt-2 text-sm"
            style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.78 }}
          >
            {ceremonyLabel} - Giờ Việt Nam (GMT+7)
          </p>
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
                className="flex flex-col items-center justify-center py-4 sm:py-6"
                style={{
                  backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                  color: 'var(--t-text-primary, inherit)',
                  borderColor: 'var(--t-border-color)',
                  borderStyle: 'solid',
                  borderWidth: '1px',
                  borderRadius: 'var(--t-radius-card, 16px)',
                  boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
                }}
              >
                <span
                  className="text-2xl font-semibold tabular-nums sm:text-4xl"
                  style={{
                    color: `var(--t-accent, ${theme.primary_color})`,
                    fontFamily: 'var(--t-font-heading)',
                  }}
                >
                  {hasMounted ? String(unit.value).padStart(2, '0') : '--'}
                </span>
                <span
                  className="mt-1.5 text-xs uppercase tracking-[0.18em]"
                  style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.75 }}
                >
                  {unit.label}
                </span>
              </div>
            </StaggerRevealItem>
          ))}
        </StaggerRevealGroup>

        {isOngoingOrDone && (
          <div
            className="mt-5 border px-5 py-3.5 text-sm font-medium"
            style={{
              borderColor: 'var(--t-border-color)',
              backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
              borderRadius: 'calc(var(--t-radius-card, 16px) * 0.75)',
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
