'use client';

import { useState, type CSSProperties } from 'react';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import { SealCrestIcon } from './ButtonIcons';
import { BurgundyRoseSprig } from './MinimalismBurgundyArtwork';

interface SplashEnvelopeProps {
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate: string;
  openingEyebrow?: string;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  layoutVariant?: string;
  onOpen: () => void;
}

const AMBIENT_PETALS = [
  { left: '10%', color: '#A8323B', size: 13, sway: '22px', dur: '22s', delay: '-14s' },
  { left: '20%', color: '#ECE4D8', size: 18, sway: '-14px', dur: '25s', delay: '-8s' },
  { left: '31%', color: '#C9A24A', size: 15, sway: '28px', dur: '21s', delay: '-19s' },
  { left: '44%', color: '#A8323B', size: 16, sway: '-18px', dur: '24s', delay: '-4s' },
  { left: '56%', color: '#7A1F26', size: 19, sway: '16px', dur: '19s', delay: '-11s' },
  { left: '68%', color: '#C9A24A', size: 14, sway: '-24px', dur: '23s', delay: '-6s' },
  { left: '78%', color: '#ECE4D8', size: 17, sway: '20px', dur: '26s', delay: '-16s' },
  { left: '89%', color: '#C9A24A', size: 13, sway: '-12px', dur: '20s', delay: '-2s' },
];

const BURST_PARTICLES = [
  { dx: '-115px', dy: '-90px', rotStart: '12deg', rotEnd: '190deg', color: '#ECE4D8', size: 12 },
  { dx: '110px', dy: '-95px', rotStart: '-18deg', rotEnd: '-160deg', color: '#C9A24A', size: 13 },
  { dx: '-135px', dy: '18px', rotStart: '25deg', rotEnd: '210deg', color: '#A8323B', size: 14 },
  { dx: '132px', dy: '24px', rotStart: '-20deg', rotEnd: '175deg', color: '#ECE4D8', size: 11 },
  { dx: '-72px', dy: '-140px', rotStart: '8deg', rotEnd: '150deg', color: '#C9A24A', size: 11 },
  { dx: '76px', dy: '-135px', rotStart: '-14deg', rotEnd: '-195deg', color: '#A8323B', size: 13 },
  { dx: '-78px', dy: '92px', rotStart: '30deg', rotEnd: '165deg', color: '#C9A24A', size: 10 },
  { dx: '82px', dy: '88px', rotStart: '-28deg', rotEnd: '-140deg', color: '#ECE4D8', size: 12 },
];

/**
 * Màn hình chờ dạng phong bì và con dấu sáp.
 * Hỗ trợ chế độ phong bì nhung đỏ đậm với cánh hoa rơi, vỡ dấu sáp và vệt sáng nút mở thiệp.
 */
export function SplashEnvelope({
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  openingEyebrow = 'Thiệp Mời Hôn Lễ',
  theme,
  styleCategory,
  layoutVariant,
  onOpen,
}: SplashEnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) {
      return;
    }
    setIsOpening(true);
    // Gọi trực tiếp hàm phát nhạc trong sự kiện onClick để hợp lệ chính sách trình duyệt
    onOpen();
  };

  if (layoutVariant === 'burgundy-editorial') {
    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-500 ${
          isOpening ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        style={{
          background: 'linear-gradient(to bottom right, #6E1A20, #511419, #380A0E)',
          transitionDelay: isOpening ? '220ms' : '0ms',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình chờ mở thiệp cưới Minimalism Đỏ Đậm"
      >
        {/* Mưa cánh hoa nền rơi nhẹ liên tục */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {AMBIENT_PETALS.map((item, idx) => (
            <div
              key={idx}
              className="absolute -top-8"
              style={
                {
                  left: item.left,
                  color: item.color,
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  '--sway': item.sway,
                  animation: `ambient-petal-fall ${item.dur} ease-in-out ${item.delay} infinite`,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full opacity-75">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          ))}
        </div>

        {/* Cụm phong bì chính bay lên khi mở */}
        <div
          className="relative z-10 w-[316px] sm:w-[350px] md:w-[500px]"
          style={
            isOpening
              ? { animation: 'envelope-away 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards' }
              : undefined
          }
        >
          {/* Con dấu sáp tròn ở mép trên phong bì */}
          <button
            type="button"
            onClick={handleOpenClick}
            aria-label="Chạm dấu sáp để mở thiệp"
            className="absolute left-1/2 top-[50px] z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-[#C9A24A]/65 focus:outline-none"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #511419, #330000)',
              animation: isOpening
                ? 'wax-seal-break 0.42s ease-out forwards'
                : 'wax-seal-pulse 2s ease-in-out infinite',
            }}
          >
            <SealCrestIcon className="h-7 w-7 text-[#F3E8DE]" />
          </button>

          {/* Vòng sóng tỏa và các cánh hoa bung ra khi chạm mở dấu sáp */}
          {isOpening && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[50px] z-20 h-14 w-14 rounded-full border-2 border-[#ECE4D8]/80"
                style={{ animation: 'wax-seal-ring 0.55s ease-out forwards' }}
              />
              {BURST_PARTICLES.map((pt, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-[50px] z-30"
                  style={
                    {
                      color: pt.color,
                      width: `${pt.size}px`,
                      height: `${pt.size}px`,
                      '--dx': pt.dx,
                      '--dy': pt.dy,
                      '--rot-start': pt.rotStart,
                      '--rot-end': pt.rotEnd,
                      animation: 'petal-burst-fly 0.6s ease-out forwards',
                    } as CSSProperties
                  }
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
                    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" />
                  </svg>
                </span>
              ))}
            </>
          )}

          {/* Thẻ phong bì giấy kem trang nhã */}
          <div
            className="relative overflow-hidden rounded-xl border border-[#511419]/15 px-6 pb-12 pt-24 text-center md:pb-10"
            style={{
              backgroundColor: 'rgba(255, 250, 243, 0.97)',
              boxShadow:
                '0 25px 60px -12px rgba(0, 0, 0, 0.45), 0 8px 24px rgba(0, 0, 0, 0.2), 0 0 40px rgba(81, 20, 25, 0.15)',
            }}
          >
            {/* Hoa đỏ đô trang trí hai góc */}
            <BurgundyRoseSprig
              className="absolute -left-5 -top-4 z-0 w-36 opacity-85 md:w-44"
              innerClassName="rotate-[24deg]"
              parallax={false}
              durationSec={5.8}
            />
            <BurgundyRoseSprig
              className="absolute -bottom-6 -right-5 z-0 w-36 opacity-85 md:w-44"
              innerClassName="-scale-x-100 -rotate-[24deg]"
              parallax={false}
              durationSec={6.2}
              delaySec={0.5}
            />

            <div className="relative z-10 text-[#511419]">
              <h1
                className="flex flex-col items-center text-4xl font-semibold leading-tight sm:text-5xl"
                style={{ fontFamily: 'var(--font-dancing-script), Georgia, cursive' }}
              >
                <span>{groomName}</span>
                <span
                  className="my-1 text-xl font-normal italic"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  &amp;
                </span>
                <span>{brideName}</span>
              </h1>

              <div className="my-3 flex items-center justify-center gap-3">
                <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#511419]" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#C9A24A]" aria-hidden="true" />
                <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#511419]" />
              </div>

              <p
                className="text-base tracking-wide text-[#511419]/80"
                style={{ fontFamily: 'var(--font-lora), Georgia, serif' }}
              >
                {solarDate}
              </p>
              <p
                className="mt-0.5 text-xs text-[#511419]/65"
                style={{ fontFamily: 'var(--font-lora), Georgia, serif' }}
              >
                {lunarDate}
              </p>

              <div className="mx-auto mt-5 max-w-[320px]">
                <p
                  className="text-xs uppercase tracking-[0.2em] text-[#511419]/70"
                  style={{ fontFamily: 'var(--font-lora), Georgia, serif' }}
                >
                  Thân Mời
                </p>
                <p
                  className="mt-1 break-words text-xl font-semibold text-[#511419]"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {guestName}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenClick}
                className="relative mx-auto mt-6 flex w-fit items-center justify-center overflow-hidden rounded-full bg-[#511419] px-9 py-2.5 text-base font-semibold text-[#F3E8DE] shadow-lg transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24A]"
                style={{
                  fontFamily: 'var(--font-lora), Georgia, serif',
                  boxShadow: '0 6px 18px rgba(81, 20, 25, 0.35)',
                }}
              >
                <span className="relative z-10">Mở thiệp</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 h-full w-10"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent)',
                    animation: 'button-shine 3s ease-in-out infinite',
                  }}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isTraditional = styleCategory === 'traditional';

  return (
    <div
      className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-all duration-700 ${isOpening ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
        }`}
      style={{
        backgroundColor: `var(--t-splash-backdrop, ${theme.background_color})`,
        color: `var(--t-splash-text, ${theme.text_color})`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Màn hình chờ mở thiệp cưới"
    >
      <div
        className={`relative w-full max-w-md px-7 py-10 text-center shadow-2xl transition-all duration-700 ${isOpening ? '-translate-y-4 scale-[1.03]' : 'translate-y-0 scale-100'
          }`}
        style={{
          backgroundColor: 'var(--t-splash-card, #FFFFFF)',
          borderColor: 'var(--t-border-color)',
          borderStyle: 'solid',
          borderWidth: 'var(--t-border-width, 1px)',
          borderRadius: 'var(--t-radius-card, 16px)',
        }}
      >
        {isTraditional && (
          <div
            className="pointer-events-none absolute inset-3 border"
            style={{ borderColor: 'var(--t-border-color)' }}
          />
        )}

        <p
          className="text-xs uppercase tracking-[0.28em]"
          style={{
            color: `var(--t-splash-accent, ${theme.primary_color})`,
          }}
        >
          {openingEyebrow}
        </p>

        <h1
          className="mt-5 py-1 text-3xl font-semibold leading-[1.35] tracking-wide sm:text-4xl"
          style={{
            fontFamily: 'var(--t-font-heading)',
          }}
        >
          {groomName}
          <span
            className="mx-3 inline-block text-xl font-normal italic"
            style={{ color: `var(--t-splash-accent, ${theme.primary_color})` }}
          >
            &amp;
          </span>
          {brideName}
        </h1>

        <div
          className="mx-auto my-6 h-px w-24 opacity-60"
          style={{ backgroundColor: `var(--t-splash-accent, ${theme.primary_color})` }}
        />

        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.2em] opacity-75">Trân trọng kính mời</p>
          <p
            className="break-words text-xl font-medium"
            style={{
              color: `var(--t-splash-text, ${theme.text_color})`,
            }}
          >
            {guestName}
          </p>
        </div>

        <div className="mt-5 space-y-1 text-xs opacity-80">
          <p>{solarDate}</p>
          <p>{lunarDate}</p>
        </div>

        <ViewportAnimationPause className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={handleOpenClick}
            className="group relative flex h-24 w-24 animate-seal-pulse select-none flex-col items-center justify-center rounded-full shadow-lg transition-transform duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: `var(--t-splash-button-bg, ${theme.primary_color})`,
              color: 'var(--t-splash-button-text, #FFFFFF)',
            }}
            aria-label="Chạm vào con dấu để mở thiệp và phát nhạc"
          >
            <span
              className="pointer-events-none absolute inset-1.5 rounded-full border border-current opacity-45"
              aria-hidden="true"
            />
            <SealCrestIcon className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5" />
            <span className="mt-1 text-[10px] font-medium uppercase tracking-widest">
              Mở thiệp
            </span>
          </button>
          <p className="mt-4 select-none text-xs opacity-70">
            Chạm vào con dấu để mở thiệp và thưởng thức âm nhạc
          </p>
        </ViewportAnimationPause>
      </div>
    </div>
  );
}
