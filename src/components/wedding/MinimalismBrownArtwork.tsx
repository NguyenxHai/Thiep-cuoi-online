'use client';

import { useEffect, useRef } from 'react';

interface ParallaxFloralProps {
  className?: string;
  innerClassName?: string;
  factor?: number;
  parallax?: boolean;
  durationSec?: number;
  delaySec?: number;
}

/**
 * Phông nền kiến trúc cung điện hoàng gia châu Âu màu kem ấm cổ điển tông Nâu.
 */
export function BrownPalaceBackdrop({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      <img
        src="/templates/minimalism-nau/palace-architecture-bg.webp"
        alt=""
        className="h-full w-full object-cover object-top opacity-35 mix-blend-multiply"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

/**
 * Cành hoa khô cổ điển nghệ thuật tông nâu be vươn dọc cạnh phải thiệp.
 */
export function VintageDriedBranch({
  className = '',
  parallax = true,
  factor = 0.12,
  durationSec = 6,
  delaySec = 0.3,
}: {
  className?: string;
  parallax?: boolean;
  factor?: number;
  durationSec?: number;
  delaySec?: number;
}) {
  const outerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!parallax || typeof window === 'undefined') {
      return undefined;
    }

    let rafId = 0;
    const updateOffset = () => {
      rafId = 0;
      const el = outerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const distanceFromCenter = rect.top - viewportCenter;
      const clampedY = Math.max(-28, Math.min(28, -distanceFromCenter * factor * 0.28));
      el.style.transform = `translate3d(0, ${clampedY.toFixed(1)}px, 0)`;
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOffset);
      }
    };

    updateOffset();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [factor, parallax]);

  return (
    <span
      ref={parallax ? outerRef : undefined}
      aria-hidden="true"
      className={`pointer-events-none block select-none ${className}`}
      style={parallax ? { willChange: 'transform' } : undefined}
    >
      <span
        className="block"
        style={{
          animation: `dr-float ${durationSec}s ease-in-out ${delaySec}s infinite`,
          willChange: 'transform',
        }}
      >
        <img
          src="/templates/minimalism-nau/vintage-dried-branch.webp"
          alt=""
          className="block h-auto w-full drop-shadow-[4px_12px_24px_rgba(35,20,12,0.38)]"
          loading="lazy"
          decoding="async"
        />
      </span>
    </span>
  );
}

/**
 * Lớp vân giấy mỹ thuật mịn dùng chung cho nền kem ngà #F8F3EC và các thẻ nâu socola #3E2723.
 */
export function BrownPaperGrainOverlay({
  opacity = 0.22,
  roundedClass = '',
}: {
  opacity?: number;
  roundedClass?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 mix-blend-multiply ${roundedClass}`}
      style={{
        opacity,
        backgroundImage:
          'radial-gradient(rgba(62, 39, 35, 0.14) 0.6px, transparent 0.6px), radial-gradient(rgba(197, 160, 89, 0.1) 0.5px, transparent 0.5px)',
        backgroundSize: '18px 18px, 24px 24px',
        backgroundPosition: '0 0, 9px 12px',
      }}
    />
  );
}

/**
 * Hình vẽ nét mờ lâu đài cổ điển làm nền trang trí phía sau từng phân khu.
 */
export function BrownCastleWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 360"
      fill="none"
      className={`pointer-events-none absolute max-w-none select-none opacity-[0.09] ${className}`}
    >
      <g stroke="#3E2723" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <line x1="36" y1="312" x2="604" y2="312" />
        <path d="M90 312 V206 H154 V312" />
        <path d="M84 206 L122 146 L160 206 Z" />
        <line x1="122" y1="124" x2="122" y2="146" />
        <path d="M154 312 V176 H244 V312" />
        <path d="M174 312 V236 C174 214 224 214 224 236 V312" />
        <path d="M244 312 V128 H396 V312" />
        <path d="M236 128 L320 52 L404 128 Z" />
        <line x1="320" y1="26" x2="320" y2="52" />
        <path d="M276 312 V210 C276 172 364 172 364 210 V312" />
        <path d="M294 312 V222 C294 196 346 196 346 222 V312" />
        <circle cx="320" cy="144" r="14" />
        <path d="M396 312 V176 H486 V312" />
        <path d="M416 312 V236 C416 214 466 214 466 236 V312" />
        <path d="M486 312 V206 H550 V312" />
        <path d="M480 206 L518 146 L556 206 Z" />
        <line x1="518" y1="124" x2="518" y2="146" />
      </g>
    </svg>
  );
}

/**
 * Phong bì nâu sáp vàng Save The Date có ảnh chân dung khung trắng nghiêng 12deg bồng bềnh bên trong.
 */
export function BrownPocketEnvelope({
  photoUrl,
  altText,
}: {
  photoUrl: string;
  altText: string;
}) {
  return (
    <div className="relative mx-auto w-[84%] max-w-[330px] md:max-w-[410px]">
      <div className="relative aspect-[333/384]">
        {/* Nền nếp gấp phía sau phong bì màu nâu socola đậm */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 384"
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <path
            d="M16 142 L166.5 46 L317 142 V360 C317 371 308 380 297 380 H36 C25 380 16 371 16 360 Z"
            fill="#2D1A14"
          />
          <path
            d="M16 142 L166.5 46 L317 142"
            stroke="#C5A059"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
        </svg>

        {/* Ảnh cưới khung Polaroid nghiêng 12 độ bồng bềnh nhô lên từ trong phong bì */}
        <div
          className="absolute left-[31%] top-[-2%] z-20 w-[64%]"
          style={{
            animation: 'dr-float 6.5s ease-in-out 0.4s infinite',
            willChange: 'transform',
          }}
        >
          <div className="aspect-[221/309] rotate-[12deg] overflow-hidden border-[7px] border-white bg-white shadow-[2px_6px_14px_rgba(35,20,12,0.28)]">
            <img
              src={photoUrl}
              alt={altText}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Cành hoa khô cổ điển góc trái đè lên mép ảnh */}
        <VintageDriedBranch
          className="absolute -left-[14%] -top-[16%] z-[25] w-[46%]"
          parallax={false}
          durationSec={5}
          delaySec={0}
        />

        {/* Miệng túi trước của phong bì nâu socola che phần chân ảnh */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 245"
          fill="none"
          className="pointer-events-none absolute bottom-0 left-0 z-30 w-full drop-shadow-[0_12px_18px_rgba(35,20,12,0.22)]"
        >
          <defs>
            <linearGradient id="pocketFrontBrownGrad" x1="16" y1="10" x2="317" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5D4037" />
              <stop offset="55%" stopColor="#3E2723" />
              <stop offset="100%" stopColor="#2A1711" />
            </linearGradient>
          </defs>
          <path
            d="M16 14 L166.5 118 L317 14 V222 C317 233 308 242 297 242 H36 C25 242 16 233 16 222 Z"
            fill="url(#pocketFrontBrownGrad)"
          />
          <path
            d="M16 14 L166.5 118 L317 14"
            stroke="#C5A059"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Con dấu sáp vàng đồng dập nổi trái tim kem */}
          <circle cx="166.5" cy="116" r="20" fill="#3E2723" stroke="#C5A059" strokeWidth="1.4" />
          <path
            d="M166.5 110 C164 107 158 108 158 113 C158 118 166.5 124 166.5 124 C166.5 124 175 118 175 113 C175 108 169 107 166.5 110 Z"
            fill="#ECE4D8"
            fillOpacity="0.95"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Biểu tượng nét mảnh màu kem cho lịch trình ngày cưới.
 */
export function BrownTimelineIcon({ kind }: { kind: 'camera' | 'cake' | 'toast' }) {
  if (kind === 'camera') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        className="block h-9 w-9 shrink-0 text-[#ECE4D8]"
      >
        <rect x="6" y="12" width="28" height="20" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 12 L16.5 8 H23.5 L26 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="20" cy="22" r="5.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="28" cy="16.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  if (kind === 'cake') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        className="block h-9 w-9 shrink-0 text-[#ECE4D8]"
      >
        <path d="M9 32 H31" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="11" y="22" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <rect x="14" y="14" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M20 9 V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="20" cy="7.5" r="1.6" fill="#C5A059" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      className="block h-9 w-9 shrink-0 text-[#ECE4D8]"
    >
      <path d="M12 10 L15 21 C15.6 23.4 18.2 24.5 20.5 23.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 10 L15 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="15" y1="24" x2="13" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M28 10 L25 21 C24.4 23.4 21.8 24.5 19.5 23.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 10 L25 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="25" y1="24" x2="27" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 32 H16 M24 32 H30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20" cy="7" r="1.3" fill="#C5A059" />
    </svg>
  );
}

/**
 * Tờ giấy nháp viền răng nhẹ trang trí khu vực Sổ lưu bút.
 */
export function BrownParchmentBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 bottom-4 top-2 -z-0 rounded-2xl border border-[#3E2723]/20 bg-[#FFFDF8]/90 shadow-[0_8px_24px_rgba(62,39,35,0.08)] sm:inset-x-6"
    >
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-[#3E2723]/15" />
    </div>
  );
}
