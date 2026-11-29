'use client';

import { type CSSProperties, useMemo } from 'react';

interface FloatingStarItem {
  left: string;
  topPercent: number;
  size: number;
  dur: string;
  delay: string;
  rotate: number;
  isGold: boolean;
}

/**
 * Hiệu ứng những ngôi sao lấp lánh (Twinkling & Floating Stars) phong cách Hàn Quốc
 * bay nhẹ nhàng và nhấp nháy tỏa sáng dọc trang thiệp.
 */
export function KoreanFloatingStars() {
  const stars: FloatingStarItem[] = useMemo(() => [
    { left: '6%', topPercent: 8, size: 28, dur: '4s', delay: '0s', rotate: 15, isGold: true },
    { left: '88%', topPercent: 12, size: 24, dur: '5.2s', delay: '1.2s', rotate: -20, isGold: true },
    { left: '12%', topPercent: 24, size: 22, dur: '4.5s', delay: '2.5s', rotate: 30, isGold: false },
    { left: '82%', topPercent: 32, size: 30, dur: '6s', delay: '0.8s', rotate: -15, isGold: true },
    { left: '8%', topPercent: 44, size: 26, dur: '5s', delay: '3.1s', rotate: 25, isGold: true },
    { left: '89%', topPercent: 55, size: 20, dur: '4.2s', delay: '1.8s', rotate: -35, isGold: false },
    { left: '10%', topPercent: 68, size: 28, dur: '5.5s', delay: '0.5s', rotate: 10, isGold: true },
    { left: '85%', topPercent: 78, size: 32, dur: '6.2s', delay: '2.2s', rotate: -25, isGold: true },
    { left: '14%', topPercent: 88, size: 24, dur: '4.8s', delay: '1.5s', rotate: 40, isGold: false },
    { left: '80%', topPercent: 95, size: 26, dur: '5.8s', delay: '2.8s', rotate: -10, isGold: true },
  ], []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes ks-twinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.9) rotate(var(--ks-rot, 0deg));
          }
          50% {
            opacity: 0.95;
            transform: scale(1.12) rotate(calc(var(--ks-rot, 0deg) + 8deg));
            filter: drop-shadow(0 0 6px rgba(216, 194, 138, 0.7));
          }
        }
        @keyframes ks-float-drift {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-14px);
          }
        }
      ` }} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {stars.map((star, idx) => (
          <div
            key={idx}
            className="absolute select-none"
            style={{
              left: star.left,
              top: `${star.topPercent}%`,
              '--ks-rot': `${star.rotate}deg`,
              animation: `ks-twinkle ${star.dur} ease-in-out ${star.delay} infinite, ks-float-drift ${parseFloat(star.dur) * 1.5}s ease-in-out infinite`,
            } as CSSProperties}
          >
            {star.isGold ? (
              <GoldStar3D size={star.size} />
            ) : (
              <WireframeStar size={star.size} />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Ngôi sao 3D màu vàng đồng ánh kim mềm mại có chiều sâu.
 */
export function GoldStar3D({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      style={{ filter: 'drop-shadow(0 2px 4px rgba(138, 123, 101, 0.25))' }}
    >
      <defs>
        <linearGradient id="ks-gold-face-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EADBBA" />
          <stop offset="100%" stopColor="#C9AF7B" />
        </linearGradient>
        <linearGradient id="ks-gold-face-2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B39662" />
          <stop offset="100%" stopColor="#DFCB9F" />
        </linearGradient>
        <linearGradient id="ks-gold-face-3" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#9C7E4D" />
          <stop offset="100%" stopColor="#CBB484" />
        </linearGradient>
      </defs>

      {/* 5 cánh sao 3D khối đa diện */}
      {/* Đỉnh trên */}
      <polygon points="50,5 50,50 36,40" fill="url(#ks-gold-face-1)" />
      <polygon points="50,5 50,50 64,40" fill="url(#ks-gold-face-2)" />

      {/* Cánh phải trên */}
      <polygon points="95,38 50,50 64,40" fill="url(#ks-gold-face-1)" />
      <polygon points="95,38 50,50 72,62" fill="url(#ks-gold-face-3)" />

      {/* Cánh phải dưới */}
      <polygon points="78,92 50,50 72,62" fill="url(#ks-gold-face-2)" />
      <polygon points="78,92 50,50 50,65" fill="url(#ks-gold-face-3)" />

      {/* Cánh trái dưới */}
      <polygon points="22,92 50,50 50,65" fill="url(#ks-gold-face-1)" />
      <polygon points="22,92 50,50 28,62" fill="url(#ks-gold-face-2)" />

      {/* Cánh trái trên */}
      <polygon points="5,38 50,50 28,62" fill="url(#ks-gold-face-3)" />
      <polygon points="5,38 50,50 36,40" fill="url(#ks-gold-face-1)" />
    </svg>
  );
}

/**
 * Ngôi sao nét viền rỗng dễ thương phong cách doodle Hàn Quốc.
 */
export function WireframeStar({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke="#C9AF7B"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ opacity: 0.85 }}
    >
      <polygon points="50,8 62,38 95,38 68,58 78,90 50,70 22,90 32,58 5,38 38,38" />
    </svg>
  );
}

/**
 * Miếng băng dính trong suốt (Washi / Clear Tape) dán lên mép ảnh phong cách thủ công Hàn Quốc.
 */
export function WashiTapeBadge({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-7 w-28 rounded-sm bg-white/70 shadow-sm backdrop-blur-[2px] border border-white/60 -rotate-2 select-none ${className}`}
      style={{
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      }}
    />
  );
}

/**
 * Icon Ly rượu vang chạm cốc chúc mừng (Champagne Toast).
 */
export function ChampagneToastIcon({ className = 'h-10 w-10 text-[#8A7B65]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Ly trái nghiêng */}
      <path d="M16 10 C16 18 20 22 22 22 L22 34 M17 34 L27 34" transform="rotate(-12 22 22)" />
      <path d="M14 10 L26 10" transform="rotate(-12 22 22)" />
      {/* Ly phải nghiêng */}
      <path d="M26 10 C26 18 30 22 32 22 L32 34 M27 34 L37 34" transform="rotate(12 32 22)" />
      <path d="M24 10 L36 10" transform="rotate(12 32 22)" />
      {/* Tia sáng chúc phúc */}
      <path d="M24 6 L24 2 M22 4 L26 4" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Icon Ghế tiệc cưới thắt nơ (Check-in).
 */
export function ChairRibbonIcon({ className = 'h-8 w-8 text-[#8A7B65]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M10 6 C10 4 12 3 16 3 C20 3 22 4 22 6 L22 18 L10 18 Z" />
      <path d="M8 18 L24 18 L23 21 L9 21 Z" />
      <path d="M10 21 L9 29 M22 21 L23 29" />
      {/* Nơ ghế */}
      <circle cx="16" cy="10" r="1.5" fill="currentColor" />
      <path d="M14 10 C12 8 12 12 14 10 M18 10 C20 8 20 12 18 10" />
    </svg>
  );
}

/**
 * Icon Cổng hoa vòm cưới (Ceremony / Lễ cưới).
 */
export function FloralArchIcon({ className = 'h-8 w-8 text-[#8A7B65]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 29 L6 14 C6 8 10 4 16 4 C22 4 26 8 26 14 L26 29" />
      <path d="M6 10 C10 8 22 8 26 10" />
      {/* Vòm rèm hoa */}
      <path d="M6 14 C10 16 12 22 10 26 M26 14 C22 16 20 22 22 26" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Icon Dao nĩa thắt nơ (Tiệc cưới).
 */
export function CutleryRibbonIcon({ className = 'h-8 w-8 text-[#8A7B65]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Nĩa */}
      <path d="M12 4 L12 14 M10 4 L10 10 C10 12 14 12 14 10 L14 4" />
      <path d="M12 14 L12 28" />
      {/* Dao */}
      <path d="M20 4 C22 6 22 14 20 14 L20 28" />
      {/* Dải ruy băng thắt nơ chéo */}
      <path d="M8 16 C12 14 20 18 24 16" strokeWidth="1.2" />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" />
    </svg>
  );
}
