'use client';

import { useEffect, useRef } from 'react';

interface ParallaxLaceProps {
  className?: string;
  innerClassName?: string;
  factor?: number;
  parallax?: boolean;
  durationSec?: number;
  delaySec?: number;
}

/**
 * Nền lụa satin đen óng ánh mờ ảo huyền bí cho mẫu Ren Thêu - Trắng.
 */
export function BlackSatinBackdrop({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      <img
        src="/templates/ren-theu-trang/satin-silk-bg.webp"
        alt=""
        className="h-full w-full object-cover object-top opacity-70"
        loading="eager"
        decoding="async"
      />
      {/* Lớp phủ gradient satin chiều sâu */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0D0E10]/80 via-transparent to-[#0D0E10]/90" />
    </div>
  );
}

/**
 * Viền ren thêu hoa văn đăng-ten trắng tinh xảo bao quanh các khối thẻ.
 */
export function WhiteLaceBorderFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative rounded-[20px] p-[2px] ${className}`}>
      {/* Viền ren chấm hạt thêu kép */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[20px] border-2 border-dashed border-white/60 shadow-[0_0_20px_rgba(255,255,255,0.15)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] rounded-[16px] border border-[#D4AF37]/40"
      />
      
      {/* 4 họa tiết ren góc vương giả */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-1 -top-1 h-7 w-7 text-white/90 drop-shadow-sm"
        viewBox="0 0 28 28"
        fill="none"
      >
        <path d="M2 14 C2 7.4 7.4 2 14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="6" cy="6" r="2" fill="currentColor" />
        <path d="M4 18 C4 10 10 4 18 4" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-1 -top-1 h-7 w-7 -scale-x-100 text-white/90 drop-shadow-sm"
        viewBox="0 0 28 28"
        fill="none"
      >
        <path d="M2 14 C2 7.4 7.4 2 14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="6" cy="6" r="2" fill="currentColor" />
        <path d="M4 18 C4 10 10 4 18 4" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 -left-1 h-7 w-7 -scale-y-100 text-white/90 drop-shadow-sm"
        viewBox="0 0 28 28"
        fill="none"
      >
        <path d="M2 14 C2 7.4 7.4 2 14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="6" cy="6" r="2" fill="currentColor" />
        <path d="M4 18 C4 10 10 4 18 4" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 -right-1 h-7 w-7 -scale-100 text-white/90 drop-shadow-sm"
        viewBox="0 0 28 28"
        fill="none"
      >
        <path d="M2 14 C2 7.4 7.4 2 14 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="6" cy="6" r="2" fill="currentColor" />
        <path d="M4 18 C4 10 10 4 18 4" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
      </svg>

      <div className="relative z-10 overflow-hidden rounded-[18px] bg-[#141619] px-5 py-9 text-[#FFFFFF]">
        {children}
      </div>
    </div>
  );
}

/**
 * Phong bì ren thêu trắng ôm trọn ảnh cưới Save The Date.
 */
export function WhiteLacePocketEnvelope({
  photoUrl,
  altText,
}: {
  photoUrl: string;
  altText: string;
}) {
  return (
    <div className="relative mx-auto w-[86%] max-w-[340px] md:max-w-[420px]">
      <div className="relative aspect-[333/390]">
        {/* Lớp nếp gấp lưng phong bì màu đen satin có viền ren trắng */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 390"
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full drop-shadow-md"
        >
          <path
            d="M16 142 L166.5 42 L317 142 V366 C317 377 308 386 297 386 H36 C25 386 16 377 16 366 Z"
            fill="#16181C"
          />
          <path
            d="M16 142 L166.5 42 L317 142"
            stroke="#FFFFFF"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeDasharray="4,3"
          />
        </svg>

        {/* Bức ảnh cưới Polaroid nghiêng 10 độ nhô lên từ trong phong bì */}
        <div
          className="absolute left-[30%] top-[0%] z-20 w-[65%]"
          style={{
            animation: 'dr-float 6.5s ease-in-out 0.3s infinite',
            willChange: 'transform',
          }}
        >
          <div className="aspect-[221/309] rotate-[10deg] overflow-hidden border-[7px] border-white bg-white shadow-[0_12px_28px_rgba(0,0,0,0.55)]">
            <img
              src={photoUrl}
              alt={altText}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Họa tiết hoa ren thêu góc trái phong bì */}
        <div className="pointer-events-none absolute -left-4 -top-3 z-[25] h-24 w-24">
          <svg viewBox="0 0 100 100" fill="none" className="h-full w-full text-white drop-shadow-md">
            <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,2" />
            <circle cx="50" cy="50" r="8" fill="#D4AF37" fillOpacity="0.4" stroke="#D4AF37" strokeWidth="1" />
            <path d="M50 14 C40 30 60 30 50 14 Z M50 86 C40 70 60 70 50 86 Z M14 50 C30 40 30 60 14 50 Z M86 50 C70 40 70 60 86 50 Z" fill="white" fillOpacity="0.8" />
            <path d="M24 24 C38 34 34 46 24 24 Z M76 76 C62 66 66 54 76 76 Z M24 76 C38 66 34 54 24 76 Z M76 24 C62 34 66 46 76 24 Z" fill="white" fillOpacity="0.65" />
          </svg>
        </div>

        {/* Mặt trước của phong bì ren trắng ôm ngang ảnh */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 250"
          fill="none"
          className="pointer-events-none absolute bottom-0 left-0 z-30 w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)]"
        >
          <defs>
            <linearGradient id="lacePocketGrad" x1="16" y1="10" x2="317" y2="245" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22252B" />
              <stop offset="60%" stopColor="#16181C" />
              <stop offset="100%" stopColor="#0E0F12" />
            </linearGradient>
            <pattern id="laceWebPattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="4" fill="none" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.35" />
              <path d="M0 10 Q5 5 10 10 Q15 15 20 10" fill="none" stroke="#FFFFFF" strokeWidth="0.6" strokeOpacity="0.3" />
            </pattern>
          </defs>
          {/* Thân túi phong bì */}
          <path
            d="M16 16 L166.5 120 L317 16 V226 C317 237 308 246 297 246 H36 C25 246 16 237 16 226 Z"
            fill="url(#lacePocketGrad)"
          />
          <path
            d="M16 16 L166.5 120 L317 16 V226 C317 237 308 246 297 246 H36 C25 246 16 237 16 226 Z"
            fill="url(#laceWebPattern)"
          />
          {/* Đường viền ren trắng dạng sò chữ V */}
          <path
            d="M16 16 L166.5 120 L317 16"
            stroke="#FFFFFF"
            strokeOpacity="0.85"
            strokeWidth="2"
            strokeDasharray="5,3"
          />
          {/* Con dấu hoa ren trắng & ngọc trai sang trọng */}
          <circle cx="166.5" cy="118" r="22" fill="#141619" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="166.5" cy="118" r="14" fill="#1E2026" stroke="#D4AF37" strokeWidth="1.2" />
          <circle cx="166.5" cy="118" r="7" fill="#FFFFFF" />
          <circle cx="166.5" cy="118" r="3" fill="#D4AF37" />
        </svg>
      </div>
    </div>
  );
}

/**
 * Cành hoa ren trắng thêu nổi trang trí cạnh thẻ kèm hiệu ứng trôi nổi nhẹ khi cuộn trang.
 */
export function WhiteLaceFloralSprig({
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
        <svg
          viewBox="0 0 160 280"
          fill="none"
          className="block h-auto w-full drop-shadow-[0_8px_20px_rgba(255,255,255,0.22)]"
        >
          {/* Cành hoa ren uốn lượn trắng tinh */}
          <path
            d="M30 260 C50 200 40 140 80 80 C100 50 130 30 140 10"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="4,2"
          />
          {/* Bông hoa ren 1 */}
          <g transform="translate(80, 80)">
            <circle cx="0" cy="0" r="18" fill="#141619" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="8" fill="#FFFFFF" fillOpacity="0.85" />
            <circle cx="0" cy="0" r="3" fill="#D4AF37" />
            <path d="M0 -18 C5 -28 -5 -28 0 -18 Z M0 18 C5 28 -5 28 0 18 Z M-18 0 C-28 5 -28 -5 -18 0 Z M18 0 C28 5 28 -5 18 0 Z" fill="white" />
          </g>
          {/* Bông hoa ren 2 */}
          <g transform="translate(48, 170)">
            <circle cx="0" cy="0" r="14" fill="#141619" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="6" fill="#FFFFFF" fillOpacity="0.75" />
            <circle cx="0" cy="0" r="2.5" fill="#D4AF37" />
          </g>
          {/* Dải hạt cườm thêu */}
          <circle cx="110" cy="45" r="3.5" fill="#FFFFFF" />
          <circle cx="130" cy="24" r="2.5" fill="#D4AF37" />
          <circle cx="60" cy="220" r="3" fill="#FFFFFF" />
        </svg>
      </span>
    </span>
  );
}

/**
 * Biểu tượng nét mảnh màu trắng ngà cho lịch trình ngày cưới.
 */
export function LaceTimelineIcon({ kind }: { kind: 'camera' | 'cake' | 'toast' }) {
  if (kind === 'camera') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        className="block h-9 w-9 shrink-0 text-white"
      >
        <rect x="6" y="12" width="28" height="20" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 12 L16.5 8 H23.5 L26 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="20" cy="22" r="5.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="28" cy="16.5" r="1.4" fill="#D4AF37" />
      </svg>
    );
  }
  if (kind === 'cake') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        className="block h-9 w-9 shrink-0 text-white"
      >
        <path d="M9 32 H31" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="11" y="22" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <rect x="14" y="14" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M20 9 V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="20" cy="7.5" r="1.8" fill="#D4AF37" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      className="block h-9 w-9 shrink-0 text-white"
    >
      <path d="M12 10 L15 21 C15.6 23.4 18.2 24.5 20.5 23.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 10 L15 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="15" y1="24" x2="13" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M28 10 L25 21 C24.4 23.4 21.8 24.5 19.5 23.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 10 L25 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="25" y1="24" x2="27" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 32 H16 M24 32 H30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20" cy="7" r="1.5" fill="#D4AF37" />
    </svg>
  );
}

/**
 * Khung ren nền đen mờ trang nhã cho khu vực Sổ lưu bút.
 */
export function LaceParchmentBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-2 bottom-3 top-1 -z-0 rounded-2xl border border-white/40 bg-[#16181C]/95 shadow-[0_8px_32px_rgba(0,0,0,0.65)] sm:inset-x-4"
    >
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-white/20" />
    </div>
  );
}
