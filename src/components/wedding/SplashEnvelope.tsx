'use client';

import { useState, type CSSProperties } from 'react';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import { SealCrestIcon } from './ButtonIcons';
import {
  StudioEqualizerBars,
  StudioViewfinderCorners,
} from './LivestreamArtwork';
import {
  EmeraldDragonPhoenixIllustration,
  EmeraldGoldDustOverlay,
  EmeraldRoyalCornerFrame,
  EmeraldRoyalDivider,
  LongPhungEmeraldCrest,
} from './LongPhungEmeraldArtwork';
import {
  BaroqueDamaskBackdrop,
  BaroqueFloralCornerSvg,
  BaroqueHeartCrest,
} from './BaroqueArtwork';
import {
  LongPhungDoubleHappinessSeal,
  LongPhungWatermarkBackdrop,
} from './LongPhungArtwork';
import { OliveDoorWaxSealSvg } from './LoveLetterArtwork';
import { BurgundyRoseSprig } from './MinimalismBurgundyArtwork';
import { UniversalAmbientEffect } from './UniversalAmbientEffect';
import { RoyalDragonGoldBand } from './CrimsonDoubleHappinessArtwork';
import { BotanicalLineSprig } from './VintageCollageArtwork';

type SplashEmblemKind = 'double-happiness' | 'bow' | 'crest' | 'leaf' | 'heart' | 'wax-seal';

const BESPOKE_SPLASH_META: Record<
  string,
  { eyebrow: string; emblem: SplashEmblemKind }
> = {
  'long-phung-do': { eyebrow: 'Lễ Thành Hôn • 龍鳳呈祥', emblem: 'double-happiness' },
  'trang-xam-no-do': { eyebrow: 'The Wedding Of', emblem: 'bow' },
  'thiep-cuoi-56': { eyebrow: 'The Wedding Of', emblem: 'bow' },
  'phong-bi-xanh-reu': { eyebrow: 'Save The Date', emblem: 'wax-seal' },
  'hoang-kim-ii-tim': { eyebrow: 'Royal Wedding Invitation', emblem: 'crest' },
  'hoang-kim-ii-do': { eyebrow: 'Royal Wedding Invitation', emblem: 'crest' },
  'to-duyen-xanh': { eyebrow: 'Tơ Duyên Khởi Sắc', emblem: 'leaf' },
  'song-hy-hong-lien': { eyebrow: 'Lễ Thành Hôn • Song Hỷ', emblem: 'double-happiness' },
  'anh-dao-hong': { eyebrow: 'Cherry Blossom Invitation', emblem: 'heart' },
  'hoa-lua-nau': { eyebrow: 'Silk & Botanical Invitation', emblem: 'wax-seal' },
  'chibi-chu-hy-cam': { eyebrow: 'Ngày Chung Đôi', emblem: 'double-happiness' },
  'thiep-cuoi-158': { eyebrow: 'Ngày Chung Đôi', emblem: 'double-happiness' },
  'ngay-thanh-doi': { eyebrow: 'Ngày Thành Đôi', emblem: 'heart' },
  'khung-dem-diu-em': { eyebrow: 'Two Of Us', emblem: 'crest' },
  'phong-do-i-love-you': { eyebrow: 'I Love You Forever', emblem: 'heart' },
};

function renderSplashEmblem(kind: SplashEmblemKind) {
  if (kind === 'double-happiness') {
    return <span className="font-serif text-xl font-bold leading-none">囍</span>;
  }
  if (kind === 'bow') {
    return (
      <svg viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <path d="M14 11 C9 5 3 6 4 11 C5 15 10 14 14 11 Z" />
        <path d="M14 11 C19 5 25 6 24 11 C23 15 18 14 14 11 Z" />
        <path d="M14 12 L9 21 M14 12 L19 21" />
      </svg>
    );
  }
  if (kind === 'leaf') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <path d="M12 3 C7 8 6 15 12 21 C18 15 17 8 12 3 Z" />
        <path d="M12 6 V19" />
      </svg>
    );
  }
  if (kind === 'heart') {
    return (
      <svg viewBox="0 0 24 22" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  return <SealCrestIcon className="h-6 w-6" />;
}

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

const DOUBLE_HAPPINESS_FALL_ITEMS = [
  { left: '8%', size: '24px', alpha: 0.22, sway: '14px', dur: '14s', delay: '-2s' },
  { left: '19%', size: '18px', alpha: 0.16, sway: '-12px', dur: '17s', delay: '-8s' },
  { left: '34%', size: '28px', alpha: 0.26, sway: '18px', dur: '13s', delay: '-5s' },
  { left: '52%', size: '20px', alpha: 0.15, sway: '-15px', dur: '18s', delay: '-11s' },
  { left: '67%', size: '26px', alpha: 0.24, sway: '12px', dur: '15s', delay: '-4s' },
  { left: '81%', size: '22px', alpha: 0.19, sway: '-16px', dur: '16s', delay: '-9s' },
  { left: '91%', size: '16px', alpha: 0.14, sway: '10px', dur: '19s', delay: '-1s' },
];

const LIVESTREAM_RISING_HEARTS = [
  { left: '12%', size: 14, sway: '14px', dur: '11s', delay: '-2s', color: '#FF4D8D' },
  { left: '28%', size: 11, sway: '-12px', dur: '13s', delay: '-6s', color: '#4DD6FF' },
  { left: '54%', size: 15, sway: '10px', dur: '10s', delay: '-4s', color: '#FFC24D' },
  { left: '76%', size: 12, sway: '-14px', dur: '14s', delay: '-8s', color: '#FF4D8D' },
  { left: '89%', size: 13, sway: '11px', dur: '12s', delay: '-1s', color: '#4DD6FF' },
];

const BAROQUE_BLOSSOM_FALL_ITEMS = [
  { left: '12%', size: '18px', sway: '16px', dur: '15s', delay: '-3s' },
  { left: '26%', size: '22px', sway: '-14px', dur: '18s', delay: '-9s' },
  { left: '46%', size: '16px', sway: '12px', dur: '14s', delay: '-5s' },
  { left: '68%', size: '24px', sway: '-16px', dur: '19s', delay: '-12s' },
  { left: '84%', size: '18px', sway: '14px', dur: '16s', delay: '-2s' },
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

  if (layoutVariant === 'livestream-on-air') {
    const parts = solarDate.split('-');
    const dotDateText =
      parts.length === 3
        ? `${parts[2]}.${parts[1]}.${parts[0]}`
        : solarDate;

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden p-5 transition-opacity duration-700 ${isOpening ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        style={{
          backgroundColor: '#110C26',
          backgroundImage:
            'radial-gradient(circle at 22% 18%, rgba(255, 77, 141, 0.22), transparent 46%), radial-gradient(circle at 80% 78%, rgba(77, 214, 255, 0.16), transparent 45%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 28px 28px, 28px 28px',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình chờ phát sóng trực tiếp Cưới Lên Sóng"
      >
        {/* Nhịp tim và ánh sáng studio bay lên từ đáy màn hình */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {LIVESTREAM_RISING_HEARTS.map((item, idx) => (
            <svg
              key={idx}
              viewBox="0 0 24 22"
              fill={item.color}
              className="absolute -bottom-8 opacity-45"
              style={
                {
                  left: item.left,
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  '--lv-sway': item.sway,
                  animation: `lvo-rise ${item.dur} linear ${item.delay} infinite`,
                } as CSSProperties
              }
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ))}
        </div>

        {/* Huy hiệu ON AIR phát nhịp thở ánh vàng */}
        <div
          className={`relative z-10 mb-5 inline-flex items-center gap-2 rounded-full border border-[#FFC24D]/55 bg-[#1C1540]/90 px-5 py-1.5 text-xs font-bold uppercase tracking-[0.26em] text-[#FFC24D] transition-opacity duration-300 ${isOpening ? 'opacity-0' : 'opacity-100'
            }`}
          style={{ animation: 'lvo-onair-glow 2.4s ease-in-out infinite' }}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[#FFC24D]"
            style={{ animation: 'lvo-blink 1.4s ease-in-out infinite' }}
          />
          <span>ON AIR</span>
        </div>

        {/* Thẻ Monitor máy quay khung ngắm */}
        <div
          className="relative z-10 flex w-full max-w-[350px] flex-col items-center rounded-2xl border border-[#C9BFE6]/20 bg-[#1C1540]/95 px-6 pb-8 pt-7 text-center shadow-[0_24px_64px_rgba(6,4,18,0.82)]"
          style={
            isOpening
              ? { animation: 'lvo-frame-out 0.65s ease-out forwards' }
              : undefined
          }
        >
          <StudioViewfinderCorners />

          {/* Hàng trạng thái Sắp Lên Sóng & cột sóng âm */}
          <div className="flex w-full items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md"
              style={{ backgroundImage: 'linear-gradient(90deg, #C81D25 0%, #FF4D8D 100%)' }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-white"
                style={{ animation: 'lvo-blink 1.1s ease-in-out infinite' }}
              />
              <span>Sắp lên sóng</span>
            </span>
            <StudioEqualizerBars />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.24em] text-[#4DD6FF] drop-shadow-[0_0_8px_rgba(77,214,255,0.45)]">
            ĐÁM CƯỚI TRỰC TUYẾN
          </p>

          <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-wide text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.28)]">
            {groomName}
          </h1>
          <span className="my-0.5 text-base font-bold text-[#FF4D8D]">&amp;</span>
          <h2 className="text-3xl font-extrabold uppercase tracking-wide text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.28)]">
            {brideName}
          </h2>

          <div className="mt-6 w-full rounded-xl border border-dashed border-[#FFC24D]/45 bg-[#FFC24D]/[0.07] px-4 py-3.5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C9BFE6]">
              KHÁCH MỜI VIP
            </p>
            <p className="mt-1 text-base font-bold uppercase tracking-wider text-[#FFC24D]">
              {guestName}
            </p>
          </div>

          <p className="mt-5 text-sm font-semibold tracking-[0.26em] text-[#E9E2FA]">
            {dotDateText}
          </p>
          <span aria-hidden="true" className="mt-4 h-0.5 w-full rounded-full bg-white/15" />
        </div>

        <button
          type="button"
          onClick={handleOpenClick}
          className={`relative z-10 mt-6 inline-flex items-center gap-2.5 rounded-full px-9 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-[0_0_28px_rgba(255,77,141,0.5)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2 ${isOpening ? 'opacity-0' : 'opacity-100'
            }`}
          style={{ backgroundImage: 'linear-gradient(90deg, #B91C1C 0%, #FF4D8D 100%)' }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span>Mở thiệp</span>
        </button>
      </div>
    );
  }

  if (layoutVariant === 'crimson-double-happiness') {
    const parts = solarDate.split('-');
    const vnDateText =
      parts.length === 3
        ? `${String(parts[2]).padStart(2, '0')} . ${String(parts[1]).padStart(2, '0')} . ${parts[0]}`
        : solarDate;
    const groomInitial = (groomName.trim().split(/\s+/).pop() || 'A').charAt(0).toUpperCase();
    const brideInitial = (brideName.trim().split(/\s+/).pop() || 'T').charAt(0).toUpperCase();

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${isOpening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
          }`}
        style={{
          background: 'radial-gradient(circle at 50% 34%, #8E2B26 0%, #5F0D0D 62%, #390505 100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình mở thiệp Đỏ Vàng Chữ Hỷ"
      >
        {/* Bụi vàng cung đình trôi nhẹ phía sau */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {DOUBLE_HAPPINESS_FALL_ITEMS.map((item, idx) => (
            <span
              key={idx}
              className="absolute -top-10 select-none font-serif text-[#E5BA7D]"
              style={
                {
                  left: item.left,
                  fontSize: item.size,
                  '--lp-alpha': item.alpha * 0.6,
                  '--lp-sway': item.sway,
                  animation: `lp-double-happiness-fall ${item.dur} linear ${item.delay} infinite`,
                } as CSSProperties
              }
            >
              囍
            </span>
          ))}
        </div>

        {/* Thẻ lụa kem viền vàng cung đình kết hợp dải Song Long */}
        <div className="relative z-10 my-auto w-full max-w-[376px] overflow-hidden rounded-[22px] border border-[#E5BA7D]/65 bg-[#F9F2EA] text-center text-[#680E0E] shadow-[0_28px_72px_rgba(24,2,2,0.72)]">
          {/* Dải hoa văn Song Long mạ vàng phía trên */}
          <div className="relative bg-[#882925]">
            <RoyalDragonGoldBand className="opacity-75" />
            <div className="absolute inset-0 flex items-center justify-center bg-[#6E1715]/45 px-4">
              <p className="rounded-full bg-[#6E1715]/65 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#FCEAD0] drop-shadow">
                Lễ Thành Hôn Truyền Thống
              </p>
            </div>
          </div>

          <div className="kh-dragon-silk-bg relative px-7 pb-8 pt-6">
            {/* Viền chỉ vàng đôi bên trong */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[14px] border border-[#B57B3C]/32"
            />

            {/* Góc cung đình hồi văn tinh xảo */}
            {[
              'left-3.5 top-3.5',
              'right-3.5 top-3.5 -scale-x-100',
              'bottom-3.5 left-3.5 -scale-y-100',
              'bottom-3.5 right-3.5 -scale-x-100 -scale-y-100',
            ].map((pos, idx) => (
              <svg
                key={idx}
                aria-hidden="true"
                viewBox="0 0 32 32"
                className={`pointer-events-none absolute h-6 w-6 text-[#9B682C]/65 ${pos}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="M2 20 V4 H20" />
                <path d="M2 10 H10 V2" />
              </svg>
            ))}

            <div className="relative z-10 flex flex-col items-center">
              {/* Ấn Song Hỷ đỏ son viền vàng nổi bật */}
              <button
                type="button"
                onClick={handleOpenClick}
                aria-label="Chạm vào ấn Song Hỷ để mở thiệp"
                className="relative flex h-[68px] w-[68px] cursor-pointer items-center justify-center rounded-full border-2 border-[#E5BA7D] bg-[radial-gradient(circle_at_30%_28%,#A8312B,#6E110E_74%,#4A0707)] text-2xl font-bold text-[#FCEAD0] shadow-[0_10px_24px_rgba(104,14,14,0.34)] transition-transform duration-300 hover:scale-105"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-full border border-[#E5BA7D]/45"
                />
                <span className="font-serif leading-none">囍</span>
              </button>

              {/* Monogram tên viết tắt hai họ */}
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#882925]/30 bg-white/65 px-3.5 py-0.5 text-[11px] font-semibold italic tracking-[0.16em] text-[#680E0E]">
                <span>{groomInitial}</span>
                <span className="h-1 w-1 rounded-full bg-[#B57B3C]" aria-hidden="true" />
                <span>{brideInitial}</span>
              </div>

              <h1
                className="mt-3.5 text-[28px] font-semibold uppercase tracking-wide text-[#680E0E] sm:text-[30px]"
                style={{ fontFamily: 'var(--font-playfair), var(--font-lora), "Times New Roman", serif' }}
              >
                {groomName}
              </h1>
              <span
                className="my-0.5 block text-lg italic text-[#A56A2C]"
                style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
              >
                &amp;
              </span>
              <h2
                className="text-[28px] font-semibold uppercase tracking-wide text-[#680E0E] sm:text-[30px]"
                style={{ fontFamily: 'var(--font-playfair), var(--font-lora), "Times New Roman", serif' }}
              >
                {brideName}
              </h2>

              {/* Đường phân cách kim cương vàng */}
              <div className="my-4 flex w-44 items-center gap-2.5">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B57B3C]/65" />
                <span className="h-2 w-2 rotate-45 border border-[#B57B3C] bg-[#E5BA7D]/45" aria-hidden="true" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B57B3C]/65" />
              </div>

              <p className="text-xs font-semibold tracking-[0.24em] text-[#882925]">
                {vnDateText}
              </p>

              {/* Hộp kính mời khách quý */}
              <div className="mt-4 w-full max-w-[262px] rounded-xl border border-[#C69C6D]/45 bg-white/70 px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#882925]/80">
                  Trân trọng kính mời
                </p>
                <p
                  className="mt-1 break-words text-lg font-bold text-[#680E0E]"
                  style={{ fontFamily: 'var(--font-playfair), var(--font-lora), serif' }}
                >
                  {guestName}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenClick}
                className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#F0D3A0]/55 bg-gradient-to-r from-[#5F0D0D] via-[#882925] to-[#5F0D0D] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FCEAD0] shadow-[0_10px_24px_rgba(104,14,14,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 h-full w-10"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)',
                    animation: 'button-shine 3.4s ease-in-out infinite',
                  }}
                />
                <span className="relative z-10">Chạm để mở thiệp</span>
              </button>

              <p className="mt-3 text-[11px] italic text-[#882925]/75">
                Chạm mở thiệp để lắng nghe giai điệu ngày vui
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'vintage-collage') {
    const parts = solarDate.split('-');
    const vnDateText =
      parts.length === 3
        ? `${String(parts[2]).padStart(2, '0')} . ${String(parts[1]).padStart(2, '0')} . ${parts[0]}`
        : solarDate;

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-[#8D3232] p-4 transition-all duration-700 ease-out sm:p-6 ${isOpening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
          }`}
        style={{
          background: 'radial-gradient(circle at 50% 25%, #A34242 0%, #7C2828 58%, #4F1515 100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình mở thiệp Cắt Dán Cổ Điển"
      >
        <div
          aria-hidden="true"
          className="vc-halftone-cream pointer-events-none fixed right-0 top-0 h-56 w-56 opacity-60"
        />
        <BotanicalLineSprig className="pointer-events-none fixed -bottom-4 -left-4 hidden h-56 w-36 opacity-50 sm:block" />
        <BotanicalLineSprig className="pointer-events-none fixed -right-4 top-8 hidden h-52 w-32 -scale-x-100 opacity-40 sm:block" />

        <div className="relative z-10 my-auto w-full max-w-[368px]">
          {/* Tờ giấy kraft nghiêng phía sau tạo chiều sâu cắt dán thủ công */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 bottom-2 top-3 -rotate-[3deg] rounded-sm bg-[#CEB89B] opacity-90 shadow-[0_18px_38px_rgba(34,8,8,0.38)]"
          />

          {/* Băng keo giấy kraft dán chéo góc trên */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-28 -translate-x-1/2 -rotate-2 bg-[#E3D3BA]/92 shadow-sm"
          />

          {/* Tờ thiệp giấy kem xé tay cả mép trên lẫn mép dưới */}
          <div
            className="relative overflow-hidden bg-[#F1E6D6] px-7 pb-9 pt-10 text-center text-[#6E2020] shadow-[0_26px_62px_rgba(32,8,8,0.48)]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(145,54,54,0.065) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          >
            {/* Viền chỉ mảnh cổ điển bên trong */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 border border-[#913636]/20"
            />

            {/* Tem bưu điện cổ điển có răng cưa góc trên phải */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-5 flex h-14 w-12 rotate-[7deg] flex-col items-center justify-center border border-dashed border-[#913636]/55 bg-[#FAF4EC]/90 p-1 text-[8px] font-bold uppercase tracking-widest text-[#913636]/80 shadow-sm"
            >
              <span>POST</span>
              <span className="my-0.5 h-px w-6 bg-[#913636]/40" />
              <span className="text-[11px] font-serif">囍</span>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <p
                className="pr-8 text-[34px] italic leading-tight text-[#913636]"
                style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif', transform: 'rotate(-2deg)' }}
              >
                We&apos;re Married
              </p>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#913636]/70">
                Save The Date • Scrapbook
              </p>

              {/* Tên cặp đôi serif thanh mảnh */}
              <h1
                className="mt-5 text-[32px] font-medium leading-[1.2] tracking-wide text-[#6E1F1F]"
                style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
              >
                {groomName}
              </h1>
              <span className="my-0.5 block text-lg italic text-[#913636]">&amp;</span>
              <h2
                className="text-[32px] font-medium leading-[1.2] tracking-wide text-[#6E1F1F]"
                style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
              >
                {brideName}
              </h2>

              <p className="mt-4 inline-block border-b border-t border-dashed border-[#913636]/45 px-5 py-1 text-xs font-semibold tracking-[0.24em] text-[#7A2929]">
                {vnDateText}
              </p>

              {/* Nhãn giấy mời khách quý dán nghiêng nhẹ */}
              <div className="mt-5 w-full max-w-[258px] rotate-[0.6deg] border border-[#913636]/25 bg-[#FAF5EE]/92 px-4 py-3 shadow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#913636]/75">
                  Trân trọng kính mời
                </p>
                <p
                  className="mt-1 break-words text-lg font-bold text-[#6E1F1F]"
                  style={{ fontFamily: 'var(--font-playfair), var(--font-lora), serif' }}
                >
                  {guestName}
                </p>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleOpenClick}
                  className="relative inline-flex items-center justify-center overflow-hidden rounded-full bg-[#8D3232] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FFFDF9] shadow-[0_10px_24px_rgba(124,40,40,0.38)] transition hover:scale-105 hover:bg-[#732323]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 h-full w-10"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent)',
                      animation: 'button-shine 3.4s ease-in-out infinite',
                    }}
                  />
                  <span className="relative z-10">Chạm để mở thiệp</span>
                </button>
              </div>

              <p className="mt-3 text-[11px] italic text-[#7A2929]/75">
                Chạm mở thiệp để lắng nghe giai điệu kỷ niệm
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'long-phung-green') {
    const parts = solarDate.split('-');
    const vnDateText =
      parts.length === 3
        ? `${Number(parts[2])} tháng ${Number(parts[1])}, ${parts[0]}`
        : solarDate;

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden p-5 transition-all duration-700 ${isOpening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
          }`}
        style={{
          background: 'radial-gradient(circle at 50% 38%, #1F351C 0%, #111E10 58%, #091008 100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình mở thiệp Long Phụng Xanh"
      >
        {/* Bụi vàng li ti & chữ Song Hỷ mờ nhẹ trên nền xanh rêu */}
        <EmeraldGoldDustOverlay />

        {/* Thẻ xanh rêu viền đôi cung đình có Rồng Phượng chầu tâm */}
        <div
          className="relative z-10 flex w-full max-w-[360px] flex-col items-center overflow-hidden rounded-2xl border border-[#E9CE9E]/30 px-7 py-10 text-center shadow-[0_26px_70px_rgba(0,0,0,0.75)]"
          style={{ backgroundColor: 'rgba(22, 38, 20, 0.96)' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#E9CE9E]/18"
          />
          <EmeraldRoyalCornerFrame insetClass="inset-3.5" />

          <EmeraldDragonPhoenixIllustration variant="splash" opacityClass="opacity-90" />

          <div className="relative z-10 flex w-full flex-col items-center">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D9BC86]/90">
              Long Phụng Sum Vầy
            </p>

            <LongPhungEmeraldCrest />

            <h1
              className="mt-5 text-[35px] italic leading-[1.28] text-[#E9CE9E] drop-shadow-[0_2px_10px_rgba(8,16,7,0.85)]"
              style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
            >
              {groomName}
            </h1>
            <span
              className="my-0.5 text-xl italic text-[#D9BC86]"
              style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
            >
              &amp;
            </span>
            <h2
              className="text-[35px] italic leading-[1.28] text-[#E9CE9E] drop-shadow-[0_2px_10px_rgba(8,16,7,0.85)]"
              style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
            >
              {brideName}
            </h2>

            <EmeraldRoyalDivider className="my-5 max-w-[175px]" />

            <p
              className="text-base tracking-wide text-[#E9CE9E]/95"
              style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
            >
              {vnDateText}
            </p>
            <p className="mt-2 text-xs tracking-[0.16em] text-[#D9BC86]">
              Trân trọng kính mời {guestName}
            </p>

            <button
              type="button"
              onClick={handleOpenClick}
              className="relative mt-7 overflow-hidden rounded-full border border-[#FFF2D8]/45 px-10 py-2.5 text-base font-semibold tracking-wide text-[#162614] shadow-[0_0_24px_rgba(233,206,158,0.38)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #E9CE9E 0%, #F8E7C8 50%, #E9CE9E 100%)',
                backgroundSize: '200% 100%',
                animation: 'lp-shimmer-btn 3.2s ease-in-out infinite',
                fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif',
              }}
            >
              <span
                aria-hidden="true"
                className="lp-emerald-anim pointer-events-none absolute -inset-y-2 left-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                style={{ animation: 'lp-emerald-sheen 4.4s ease-in-out infinite' }}
              />
              <span className="relative z-10">Mở thiệp</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'baroque-crimson') {
    const parts = solarDate.split('-');
    const vnDateText =
      parts.length === 3
        ? `${Number(parts[2])} tháng ${Number(parts[1])}, ${parts[0]}`
        : solarDate;

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden p-5 transition-all duration-700 ${isOpening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
          }`}
        style={{
          background: 'radial-gradient(circle at 50% 35%, #440809 0%, #2B0303 60%, #190101 100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình mở thiệp Baroque Đỏ Đậm"
      >
        {/* Những cánh hoa tám cánh màu vàng kem rơi chậm dọc màn hình */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {BAROQUE_BLOSSOM_FALL_ITEMS.map((item, idx) => (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              fill="#FFDFAF"
              className="absolute -top-8 opacity-40"
              style={
                {
                  left: item.left,
                  width: item.size,
                  height: item.size,
                  '--bq-sway': item.sway,
                  animation: `bq-blossom-fall ${item.dur} linear ${item.delay} infinite`,
                } as CSSProperties
              }
            >
              <path d="M12 2 C13.5 7 14 9 12 11 C10 9 10.5 7 12 2 Z M22 12 C17 13.5 15 14 13 12 C15 10 17 10.5 22 12 Z M12 22 C10.5 17 10 15 12 13 C14 15 13.5 17 12 22 Z M2 12 C7 10.5 9 10 11 12 C9 14 7 13.5 2 12 Z M5 5 C9 7.5 10.5 9 9.5 10.5 C8 11.5 6.5 10 5 5 Z M19 5 C17.5 10 16 11.5 14.5 10.5 C13.5 9 15 7.5 19 5 Z M19 19 C15 16.5 13.5 15 14.5 13.5 C16 12.5 17.5 14 19 19 Z M5 19 C6.5 14 8 12.5 9.5 13.5 C10.5 15 9 16.5 5 19 Z" />
            </svg>
          ))}
        </div>

        {/* Thẻ kính nhung Baroque góc chạm hoa văn vàng kem & mẫu đơn */}
        <div
          className="relative z-10 flex w-full max-w-[350px] flex-col items-center overflow-hidden rounded-2xl border border-[#FFDFAF]/30 px-7 py-10 text-center shadow-[0_24px_64px_rgba(0,0,0,0.7)]"
          style={{ backgroundColor: 'rgba(56, 5, 6, 0.9)' }}
        >
          <BaroqueDamaskBackdrop />
          <BaroqueFloralCornerSvg
            corner="tl"
            className="pointer-events-none absolute -left-2 -top-2 z-10 h-28 w-28"
          />
          <BaroqueFloralCornerSvg
            corner="br"
            className="pointer-events-none absolute -bottom-2 -right-2 z-10 h-28 w-28"
          />

          <div className="relative z-20 flex w-full flex-col items-center">
            <BaroqueHeartCrest />

            <h1
              className="mt-6 text-[34px] italic leading-tight text-[#FFDFAF]"
              style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
            >
              {groomName}
            </h1>
            <span
              className="my-1 text-xl italic text-[#FFEFD6]/75"
              style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
            >
              &amp;
            </span>
            <h2
              className="text-[34px] italic leading-tight text-[#FFDFAF]"
              style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
            >
              {brideName}
            </h2>

            <div className="my-5 flex w-40 items-center gap-3">
              <span className="h-px flex-1 bg-[#FFDFAF]/35" />
              <svg viewBox="0 0 24 24" fill="none" stroke="#FFDFAF" strokeWidth="1.5" className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true">
                <path d="M12 4 C9 8 7 12 12 20 C17 12 15 8 12 4 Z" />
              </svg>
              <span className="h-px flex-1 bg-[#FFDFAF]/35" />
            </div>

            <p
              className="text-base tracking-wide text-[#FFEFD6]/90"
              style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
            >
              {vnDateText}
            </p>
            <p className="mt-2 text-xs tracking-[0.16em] text-[#FFDFAF]/80">
              Thân Mời {guestName}
            </p>

            <button
              type="button"
              onClick={handleOpenClick}
              className="mt-7 rounded-full px-9 py-2.5 text-base font-semibold tracking-wide text-[#2B0303] shadow-[0_0_26px_rgba(255,223,175,0.42)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #FFDFAF 0%, #FFF4E2 50%, #FFDFAF 100%)',
                backgroundSize: '200% 100%',
                animation: 'lp-shimmer-btn 3.2s ease-in-out infinite',
                fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif',
              }}
            >
              Mở thiệp
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'long-phung-red') {
    const parts = solarDate.split('-');
    const vnDateText =
      parts.length === 3
        ? `${Number(parts[2])} tháng ${Number(parts[1])}, ${parts[0]}`
        : solarDate;

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden p-5 transition-all duration-700 ${isOpening ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
          }`}
        style={{
          background: 'radial-gradient(circle at 50% 35%, #8F081D 0%, #7A0014 55%, #4A000A 100%)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình mở thiệp Long Phụng Đỏ"
      >
        {/* Chữ Song Hỷ vàng nhạt rơi chậm đều khắp màn hình */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {DOUBLE_HAPPINESS_FALL_ITEMS.map((item, idx) => (
            <span
              key={idx}
              className="absolute -top-10 select-none font-serif text-[#FFBE89]"
              style={
                {
                  left: item.left,
                  fontSize: item.size,
                  '--lp-alpha': item.alpha,
                  '--lp-sway': item.sway,
                  animation: `lp-double-happiness-fall ${item.dur} linear ${item.delay} infinite`,
                } as CSSProperties
              }
            >
              囍
            </span>
          ))}
        </div>

        {/* Thẻ kính đỏ thẫm khắc chìm họa tiết Rồng Phượng */}
        <div
          className="relative z-10 flex w-full max-w-[350px] flex-col items-center overflow-hidden rounded-2xl border border-[#FFBE89]/35 px-7 py-10 text-center shadow-[0_24px_60px_rgba(32,0,5,0.68)]"
          style={{ backgroundColor: 'rgba(110, 0, 18, 0.88)' }}
        >
          <LongPhungWatermarkBackdrop />

          <div className="relative z-10 flex w-full flex-col items-center">
            <LongPhungDoubleHappinessSeal sizeClass="h-16 w-16" />

            <h1
              className="mt-6 text-[32px] italic leading-tight text-[#FFBE89]"
              style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
            >
              {groomName}
            </h1>
            <span
              className="my-1 text-lg text-[#FFBE89]/80"
              style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
            >
              &amp;
            </span>
            <h2
              className="text-[32px] italic leading-tight text-[#FFBE89]"
              style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
            >
              {brideName}
            </h2>

            <div className="my-5 flex w-44 items-center gap-3">
              <span className="h-px flex-1 bg-[#FFBE89]/40" />
              <svg viewBox="0 0 24 24" fill="none" stroke="#FFBE89" strokeWidth="1.5" className="h-4 w-4 shrink-0 opacity-85" aria-hidden="true">
                <path d="M12 4 C9 8 7 12 12 20 C17 12 15 8 12 4 Z" />
                <path d="M4 12 C8 9 12 7 20 12 C12 17 8 15 4 12 Z" />
              </svg>
              <span className="h-px flex-1 bg-[#FFBE89]/40" />
            </div>

            <p
              className="text-base tracking-wide text-[#FFBE89]/90"
              style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
            >
              {vnDateText}
            </p>
            <p className="mt-2 text-xs tracking-[0.16em] text-[#FFBE89]/80">
              Thân Mời {guestName}
            </p>

            <button
              type="button"
              onClick={handleOpenClick}
              className="mt-7 rounded-full px-9 py-2.5 text-base font-semibold tracking-wide text-[#7A0014] shadow-[0_0_24px_rgba(255,190,137,0.45)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #FFBE89 0%, #FFE4CA 50%, #FFBE89 100%)',
                backgroundSize: '200% 100%',
                animation: 'lp-shimmer-btn 3.2s ease-in-out infinite',
                fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif',
              }}
            >
              Mở thiệp
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'love-letter-toast') {
    const doorTextureStyle: CSSProperties = {
      backgroundColor: '#A09161',
      backgroundImage:
        'radial-gradient(rgba(255, 255, 255, 0.14) 0.75px, transparent 0.75px), linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.08))',
      backgroundSize: '6px 6px, 100% 100%',
    };

    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden ${isOpening ? 'pointer-events-none' : ''
          }`}
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình cửa mở thiệp Thư Tình Đôi Ta"
      >
        {/* Cánh cửa trái trượt mở sang trái */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/2 shadow-[inset_-12px_0_24px_rgba(0,0,0,0.12)]"
          style={{
            ...doorTextureStyle,
            animation: isOpening
              ? 'zen-door-left-open 1.65s cubic-bezier(0.22, 1, 0.36, 1) forwards'
              : undefined,
          }}
        />

        {/* Cánh cửa phải trượt mở sang phải */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-1/2 border-l border-black/10 shadow-[inset_12px_0_24px_rgba(0,0,0,0.12)]"
          style={{
            ...doorTextureStyle,
            animation: isOpening
              ? 'zen-door-right-open 1.65s cubic-bezier(0.22, 1, 0.36, 1) forwards'
              : undefined,
          }}
        />

        {/* Con dấu sáp kem nổi trên khe cửa chính giữa */}
        <button
          type="button"
          onClick={handleOpenClick}
          aria-label="Chạm vào con dấu để mở hai cánh cửa thiệp"
          className="absolute left-1/2 top-1/2 z-20 h-28 w-28 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-none bg-transparent p-0 transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)]"
          style={{
            animation: isOpening
              ? 'zen-door-seal-fade 0.55s ease-out forwards'
              : undefined,
          }}
        >
          <OliveDoorWaxSealSvg />
        </button>

        {/* Cụm thông tin nhỏ & nút Mở thiệp màu vàng cát ở phía dưới */}
        <div
          className={`relative z-20 mt-auto flex flex-col items-center pb-14 text-center transition-opacity duration-300 ${isOpening ? 'opacity-0' : 'opacity-100'
            }`}
        >
          <p
            className="text-xs uppercase tracking-[0.22em] text-[#FBF4E4]/90"
            style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
          >
            Thân mời {guestName}
          </p>
          <p
            className="mt-1 text-lg font-medium text-[#FBF4E4]"
            style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
          >
            {groomName} &amp; {brideName} — {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          <button
            type="button"
            onClick={handleOpenClick}
            className="mt-5 rounded-full px-8 py-2.5 text-sm font-semibold uppercase tracking-wider shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
            style={{
              backgroundColor: '#F0D497',
              color: '#2A3A29',
              fontFamily: 'var(--font-be-vietnam), sans-serif',
            }}
          >
            Mở thiệp
          </button>
        </div>
      </div>
    );
  }

  if (layoutVariant === 'burgundy-editorial') {
    return (
      <div
        className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-hidden p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-500 ${isOpening ? 'pointer-events-none opacity-0' : 'opacity-100'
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
            className="absolute left-1/2 top-[50px] z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-[#C9A24A]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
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
                style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
              >
                <span>{groomName}</span>
                <span
                  className="my-1 text-xl font-normal italic"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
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
                style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
              >
                {formatVietnamSolarDateDisplay(solarDate)}
              </p>
              <p
                className="mt-0.5 text-xs text-[#511419]/65"
                style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
              >
                {lunarDate}
              </p>

              <div className="mx-auto mt-5 max-w-[320px]">
                <p
                  className="text-xs uppercase tracking-[0.2em] text-[#511419]/70"
                  style={{ fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif' }}
                >
                  Thân Mời
                </p>
                <p
                  className="mt-1 break-words text-xl font-semibold text-[#511419]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), "Times New Roman", serif' }}
                >
                  {guestName}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenClick}
                className="relative mx-auto mt-6 flex w-fit items-center justify-center overflow-hidden rounded-full bg-[#511419] px-9 py-2.5 text-base font-semibold text-[#F3E8DE] shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
                style={{
                  fontFamily: 'var(--font-lora), var(--font-lora), "Times New Roman", serif',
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
  const bespokeMeta = layoutVariant ? BESPOKE_SPLASH_META[layoutVariant] : undefined;
  const resolvedEyebrow = bespokeMeta?.eyebrow ?? openingEyebrow;
  const emblemKind: SplashEmblemKind =
    bespokeMeta?.emblem ?? (isTraditional ? 'double-happiness' : 'wax-seal');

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
      {/* Lớp hạt / cánh hoa rơi nhẹ tạo chiều sâu trước khi mở thiệp */}
      <UniversalAmbientEffect
        styleCategory={styleCategory}
        layoutVariant={layoutVariant}
        primaryColor={theme.primary_color}
        className="z-[1]"
      />

      <div
        className={`relative z-10 w-full max-w-[360px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-all duration-700 sm:max-w-md ${isOpening ? '-translate-y-4 scale-[1.03]' : 'translate-y-0 scale-100'
          }`}
        style={{
          backgroundColor: 'var(--t-splash-card, #FFFFFF)',
          borderColor: 'var(--t-border-color)',
          borderStyle: 'solid',
          borderWidth: 'var(--t-border-width, 1px)',
          borderRadius: 'var(--t-radius-card, 20px)',
        }}
      >
        {/* Nắp tam giác phong bì trang trọng ở phần đầu thiệp */}
        <div
          aria-hidden="true"
          className="relative h-24 w-full overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundColor: `var(--t-splash-accent, ${theme.primary_color})`,
              clipPath: 'polygon(0 0, 100% 0, 50% 92%)',
            }}
          />
          <svg
            viewBox="0 0 400 96"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <polyline
              points="0,0 200,84 400,0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeOpacity="0.28"
            />
          </svg>
        </div>

        {/* Con dấu sáp / biểu tượng trung tâm ngay đỉnh nắp phong bì */}
        <ViewportAnimationPause className="relative -mt-12 flex flex-col items-center">
          <button
            type="button"
            onClick={handleOpenClick}
            className="group relative z-20 flex h-16 w-16 animate-seal-pulse cursor-pointer select-none items-center justify-center rounded-full shadow-lg transition-transform duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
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
            {renderSplashEmblem(emblemKind)}
          </button>
          {isOpening && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 z-10 h-16 w-16 rounded-full border-2 border-current opacity-75"
              style={{ animation: 'wax-seal-ring 0.55s ease-out forwards' }}
            />
          )}
        </ViewportAnimationPause>

        {isTraditional && (
          <div
            className="pointer-events-none absolute inset-3 rounded-[inherit] border opacity-70"
            style={{ borderColor: 'var(--t-border-color)' }}
          />
        )}

        <div className="px-7 pb-9 pt-5 text-center">
          <p
            className="text-xs font-semibold uppercase tracking-[0.26em]"
            style={{
              color: `var(--t-splash-accent, ${theme.primary_color})`,
            }}
          >
            {resolvedEyebrow}
          </p>

          <h1
            className="mt-4 py-1 text-3xl font-semibold leading-[1.3] tracking-wide sm:text-4xl"
            style={{
              fontFamily: 'var(--t-font-heading)',
            }}
          >
            {groomName}
            <span
              className="mx-2.5 inline-block text-xl font-normal italic"
              style={{ color: `var(--t-splash-accent, ${theme.primary_color})` }}
            >
              &amp;
            </span>
            {brideName}
          </h1>

          <div
            className="mx-auto my-5 h-px w-24 opacity-45"
            style={{ backgroundColor: `var(--t-splash-accent, ${theme.primary_color})` }}
          />

          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] opacity-75">Trân trọng kính mời</p>
            <p
              className="break-words text-xl font-semibold"
              style={{
                color: `var(--t-splash-text, ${theme.text_color})`,
              }}
            >
              {guestName}
            </p>
          </div>

          <div className="mt-4 space-y-0.5 text-sm opacity-80">
            <p>{formatVietnamSolarDateDisplay(solarDate)}</p>
            <p className="text-xs">{lunarDate}</p>
          </div>

          <div className="mt-7 flex flex-col items-center">
            <button
              type="button"
              onClick={handleOpenClick}
              className="relative inline-flex items-center justify-center overflow-hidden rounded-full px-9 py-3 text-xs font-bold uppercase tracking-[0.2em] shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
              style={{
                backgroundColor: `var(--t-splash-button-bg, ${theme.primary_color})`,
                color: 'var(--t-splash-button-text, #FFFFFF)',
              }}
            >
              <span className="relative z-10">Chạm để mở thiệp</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 h-full w-10"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)',
                  animation: 'button-shine 3s ease-in-out infinite',
                }}
              />
            </button>
            <p className="mt-3 select-none text-[11px] opacity-70">
              Chạm để mở thiệp và thưởng thức âm nhạc
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
