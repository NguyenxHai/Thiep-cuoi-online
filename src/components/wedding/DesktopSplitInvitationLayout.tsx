'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';

export interface QuickTocSectionItem {
  id: string;
  label: string;
}

interface DesktopSplitInvitationLayoutProps {
  groomShortName: string;
  brideShortName: string;
  solarDate: string;
  lunarDate: string;
  timeRange?: string | null;
  ceremonyName: string;
  sections: QuickTocSectionItem[];
  theme: ResolvedWeddingTheme;
  isTraditional?: boolean;
  children: ReactNode;
}

/**
 * Bố cục chia 3 cột trên màn hình máy tính đọc màu, bo góc, viền và phông chữ từ biến CSS (--t-*):
 * - Cột trái đứng yên: Đồng hồ đếm ngược trực tiếp & tóm tắt ngày lễ.
 * - Cột giữa chạy dọc: Khung thiệp chính có tỉ lệ gọn gàng như màn hình điện thoại.
 * - Cột phải đứng yên: Mục lục nhanh tự động đánh dấu mục đang xem.
 */
export function DesktopSplitInvitationLayout({
  groomShortName,
  brideShortName,
  solarDate,
  lunarDate,
  timeRange,
  ceremonyName,
  sections,
  theme,
  children,
}: DesktopSplitInvitationLayoutProps) {
  const { countdown, hasMounted } = useCountdownTimer(solarDate, timeRange);
  const [activeSectionId, setActiveSectionId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0.01,
      },
    );

    for (const item of sections) {
      const target = document.getElementById(item.id);
      if (target) {
        observer.observe(target);
      }
    }

    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSectionId(sectionId);
    }
  };

  const countdownUnits = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ];

  const surfaceCardStyle: CSSProperties = {
    backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
    borderColor: 'var(--t-border-color, rgba(0,0,0,0.1))',
    borderStyle: 'solid',
    borderWidth: 'var(--t-border-width, 1px)',
    borderRadius: 'var(--t-radius-card, 16px)',
    boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
  };

  return (
    <div
      className="overflow-x-clip"
      style={{ backgroundColor: `var(--t-desktop-backdrop, ${theme.background_color})` }}
    >
      <div className="mx-auto max-w-[1220px] lg:grid lg:grid-cols-[248px_minmax(0,520px)_248px] lg:items-start lg:justify-center lg:gap-7 lg:px-6 lg:py-8">
        {/* Cột trái trên máy tính: Đếm ngược & Ngày lễ đứng yên */}
        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <div className="p-5 text-center" style={surfaceCardStyle}>
            <p
              className="text-xs font-semibold uppercase tracking-[0.22em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              Ngày Chung Đôi
            </p>
            <p
              className="mt-2 text-lg font-semibold"
              style={{
                fontFamily: 'var(--t-font-heading)',
                color: `var(--t-text-primary, ${theme.text_color})`,
              }}
            >
              {groomShortName} &amp; {brideShortName}
            </p>
            <p className="mt-1 text-xs font-medium opacity-80">{ceremonyName}</p>
            <p
              className="mt-0.5 text-sm font-semibold"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              {formatVietnamSolarDateDisplay(solarDate)}
            </p>
            <p
              className="mt-0.5 text-sm"
              style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.78 }}
            >
              {lunarDate}
            </p>

            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="border py-2"
                  style={{
                    borderColor: 'var(--t-border-color, rgba(0,0,0,0.1))',
                    backgroundColor: `var(--t-bg-primary, ${theme.background_color})`,
                    borderRadius: 'calc(var(--t-radius-card, 16px) * 0.5)',
                  }}
                >
                  <p
                    className="text-base font-bold tabular-nums"
                    style={{ color: `var(--t-accent, ${theme.primary_color})` }}
                  >
                    {hasMounted ? String(unit.value).padStart(2, '0') : '--'}
                  </p>
                  <p className="text-xs opacity-70">{unit.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {sections.some((s) => s.id === 'hop-mung-cuoi' || s.id === 'so-luu-but-mung-cuoi') && (
                <button
                  type="button"
                  onClick={() =>
                    scrollToSection(
                      sections.some((s) => s.id === 'hop-mung-cuoi')
                        ? 'hop-mung-cuoi'
                        : 'so-luu-but-mung-cuoi',
                    )
                  }
                  className="w-full py-2 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
                  style={{
                    backgroundColor: `var(--t-accent, ${theme.primary_color})`,
                    color: 'var(--t-accent-text, #FFFFFF)',
                    borderRadius: 'var(--t-radius-button, 9999px)',
                  }}
                >
                  Gửi quà mừng cưới
                </button>
              )}
              {sections.some((s) => s.id === 'so-luu-but' || s.id === 'so-luu-but-mung-cuoi') && (
                <button
                  type="button"
                  onClick={() =>
                    scrollToSection(
                      sections.some((s) => s.id === 'so-luu-but')
                        ? 'so-luu-but'
                        : 'so-luu-but-mung-cuoi',
                    )
                  }
                  className="w-full border py-2 text-xs font-semibold uppercase tracking-wider transition hover:opacity-85"
                  style={{
                    borderColor: `var(--t-accent, ${theme.primary_color})`,
                    color: `var(--t-accent, ${theme.primary_color})`,
                    borderRadius: 'var(--t-radius-button, 9999px)',
                  }}
                >
                  Gửi lời chúc
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Cột giữa: Khung thiệp chính chạy dọc gọn gàng như màn hình điện thoại */}
        <div
          className="w-full overflow-x-clip lg:shadow-lg"
          style={{
            backgroundColor: `var(--t-desktop-frame-bg, var(--t-bg-primary, ${theme.background_color}))`,
            borderColor: 'var(--t-border-color, rgba(0,0,0,0.1))',
            borderWidth: 'var(--t-border-width, 1px)',
            borderStyle: 'solid',
            borderRadius: 'var(--t-radius-card, 24px)',
          }}
        >
          {children}
        </div>

        {/* Cột phải trên máy tính: Mục lục nhanh đứng yên */}
        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <nav aria-label="Mục lục nhanh thiệp cưới" className="p-5" style={surfaceCardStyle}>
            <p
              className="text-xs font-semibold uppercase tracking-[0.22em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              Mục Lục Nhanh
            </p>
            <ul className="mt-3 space-y-1.5">
              {sections.map((item) => {
                const isActive = activeSectionId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`w-full px-3 py-2 text-left text-xs transition ${
                        isActive ? 'font-semibold' : 'hover:bg-black/5'
                      }`}
                      style={{
                        borderRadius: 'calc(var(--t-radius-card, 16px) * 0.5)',
                        ...(isActive
                          ? {
                              backgroundColor: `var(--t-accent, ${theme.primary_color})`,
                              color: 'var(--t-accent-text, #FFFFFF)',
                            }
                          : { color: `var(--t-text-primary, ${theme.text_color})` }),
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
