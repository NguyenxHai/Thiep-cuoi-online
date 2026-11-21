'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';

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
 * Bố cục chia 3 cột trên màn hình máy tính:
 * - Cột trái đứng yên: Đồng hồ đếm ngược trực tiếp & tóm tắt ngày lễ.
 * - Cột giữa chạy dọc: Khung thiệp chính có tỉ lệ gọn gàng như màn hình điện thoại.
 * - Cột phải đứng yên: Mục lục nhanh tự động đánh dấu mục đang xem.
 * Trên điện thoại và máy tính bảng tự động thu gọn về khung dọc toàn màn hình.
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
  isTraditional = false,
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

  const cardSurfaceClass = isTraditional
    ? 'border-2 border-[#D4AF37]/70 bg-[#FFFDF8] shadow-md'
    : 'rounded-2xl border border-black/10 bg-white shadow-sm';

  return (
    <div className={isTraditional ? 'overflow-x-clip bg-[#F4E7D4]/55' : 'overflow-x-clip'}>
      <div className="mx-auto max-w-[1220px] lg:grid lg:grid-cols-[248px_minmax(0,520px)_248px] lg:items-start lg:justify-center lg:gap-7 lg:px-6 lg:py-8">
        {/* Cột trái trên máy tính: Đếm ngược & Ngày lễ đứng yên */}
        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <div className={`p-5 text-center ${cardSurfaceClass}`}>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: theme.primary_color }}
            >
              Ngày Chung Đôi
            </p>
            <p
              className="mt-2 text-lg font-semibold"
              style={{
                fontFamily: isTraditional
                  ? 'var(--font-cormorant), Georgia, serif'
                  : 'var(--font-playfair), Georgia, serif',
                color: theme.text_color,
              }}
            >
              {groomShortName} &amp; {brideShortName}
            </p>
            <p className="mt-1 text-xs font-medium opacity-80">{ceremonyName}</p>
            <p className="mt-0.5 text-xs font-semibold" style={{ color: theme.primary_color }}>
              {solarDate}
            </p>
            <p className="mt-0.5 text-[11px] opacity-70">{lunarDate}</p>

            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className={`py-2 ${
                    isTraditional
                      ? 'border border-[#D4AF37]/60 bg-[#FFF8EE]'
                      : 'rounded-lg border border-black/10 bg-[#FAF8F5]'
                  }`}
                >
                  <p
                    className="text-base font-bold tabular-nums"
                    style={{ color: theme.primary_color }}
                  >
                    {hasMounted ? String(unit.value).padStart(2, '0') : '--'}
                  </p>
                  <p className="text-[10px] opacity-70">{unit.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {sections.some((s) => s.id === 'hop-mung-cuoi') && (
                <button
                  type="button"
                  onClick={() => scrollToSection('hop-mung-cuoi')}
                  className="w-full rounded-full py-2 text-[11px] font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  Gửi quà mừng cưới
                </button>
              )}
              {sections.some((s) => s.id === 'so-luu-but') && (
                <button
                  type="button"
                  onClick={() => scrollToSection('so-luu-but')}
                  className="w-full rounded-full border py-2 text-[11px] font-semibold uppercase tracking-wider transition hover:opacity-85"
                  style={{ borderColor: theme.primary_color, color: theme.primary_color }}
                >
                  Gửi lời chúc
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Cột giữa: Khung thiệp chính chạy dọc gọn gàng như màn hình điện thoại */}
        <div
          className={`w-full overflow-x-clip ${
            isTraditional
              ? 'bg-[#FFF9F2] lg:border-2 lg:border-[#D4AF37]/75 lg:shadow-lg'
              : 'lg:rounded-3xl lg:border lg:border-black/10 lg:shadow-lg'
          }`}
        >
          {children}
        </div>

        {/* Cột phải trên máy tính: Mục lục nhanh đứng yên */}
        <aside className="hidden lg:sticky lg:top-8 lg:block">
          <nav aria-label="Mục lục nhanh thiệp cưới" className={`p-5 ${cardSurfaceClass}`}>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: theme.primary_color }}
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
                        isTraditional ? '' : 'rounded-lg'
                      } ${isActive ? 'font-semibold text-white' : 'hover:bg-black/5'}`}
                      style={
                        isActive
                          ? { backgroundColor: theme.primary_color }
                          : { color: theme.text_color }
                      }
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
