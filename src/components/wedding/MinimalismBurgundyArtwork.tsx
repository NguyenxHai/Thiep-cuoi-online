'use client';

import { useEffect, useRef } from 'react';

interface ParallaxRoseProps {
  className?: string;
  innerClassName?: string;
  factor?: number;
  parallax?: boolean;
  durationSec?: number;
  delaySec?: number;
}

/**
 * Phông nền kiến trúc cung điện hoàng gia châu Âu màu kem ấm cổ điển.
 */
export function VintagePalaceBackdrop({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      <img
        src="/templates/minimalism-burgundy/palace-architecture-bg.webp"
        alt=""
        className="h-full w-full object-cover object-top opacity-40 mix-blend-multiply"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

/**
 * Cành hoa mẫu đơn cổ điển nghệ thuật châu Âu vươn dọc cạnh phải thiệp.
 */
export function VintagePeonyBranch({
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
          src="/templates/minimalism-burgundy/vintage-peony-branch.webp"
          alt=""
          className="block h-auto w-full drop-shadow-[4px_12px_24px_rgba(20,4,6,0.42)]"
          loading="lazy"
          decoding="async"
        />
      </span>
    </span>
  );
}

/**
 * Lớp vân giấy mỹ thuật mịn dùng chung cho nền kem #FFF7EB và các thẻ nhung đỏ #511419.
 */
export function BurgundyPaperGrainOverlay({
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
          'radial-gradient(rgba(81, 20, 25, 0.14) 0.6px, transparent 0.6px), radial-gradient(rgba(201, 162, 74, 0.1) 0.5px, transparent 0.5px)',
        backgroundSize: '18px 18px, 24px 24px',
        backgroundPosition: '0 0, 9px 12px',
      }}
    />
  );
}

/**
 * Hình vẽ nét mờ lâu đài cổ điển làm nền trang trí phía sau từng phân khu.
 */
export function BurgundyCastleWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 360"
      fill="none"
      className={`pointer-events-none absolute max-w-none select-none opacity-[0.09] ${className}`}
    >
      <g stroke="#511419" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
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
 * Cành hoa trà đỏ đô vẽ vector kèm chuyển động bồng bềnh (dr-float) và trượt thị sai nhẹ khi cuộn trang.
 */
export function BurgundyRoseSprig({
  className = '',
  innerClassName = '',
  factor = 0.14,
  parallax = true,
  durationSec = 5.5,
  delaySec = 0,
}: ParallaxRoseProps) {
  const outerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!parallax || typeof window === 'undefined') {
      return undefined;
    }

    let rafId = 0;
    const updateOffset = () => {
      rafId = 0;
      const el = outerRef.current;
      if (!el) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const distanceFromCenter = rect.top - viewportCenter;
      const clampedY = Math.max(-36, Math.min(36, -distanceFromCenter * factor * 0.35));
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
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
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
          viewBox="0 0 180 200"
          fill="none"
          className={`block h-auto w-full drop-shadow-[3px_5px_4px_rgba(32,6,8,0.28)] ${innerClassName}`}
        >
          {/* Nhành lá mộc mạ vàng trầm */}
          <path
            d="M88 184 C90 144 98 118 118 82"
            stroke="#511419"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M94 146 C70 144 52 130 44 110 C68 114 86 126 94 146 Z"
            fill="#6E1A20"
            fillOpacity="0.88"
          />
          <path
            d="M104 128 C126 120 144 130 156 148 C134 148 116 142 104 128 Z"
            fill="#5E151B"
            fillOpacity="0.85"
          />
          <path
            d="M98 96 C78 82 72 60 78 40 C94 56 102 74 98 96 Z"
            fill="#84232B"
            fillOpacity="0.85"
          />

          {/* Bông hoa đỏ nhung nhiều tầng */}
          <g transform="translate(88 76)">
            <ellipse cx="-28" cy="10" rx="26" ry="18" transform="rotate(-24 -28 10)" fill="#59141A" />
            <ellipse cx="28" cy="12" rx="25" ry="17" transform="rotate(24 28 12)" fill="#6B1B22" />
            <ellipse cx="-22" cy="-18" rx="24" ry="18" transform="rotate(22 -22 -18)" fill="#7A1F26" />
            <ellipse cx="24" cy="-16" rx="24" ry="18" transform="rotate(-22 24 -16)" fill="#8B262E" />
            <ellipse cx="0" cy="-28" rx="20" ry="22" fill="#9E2D36" />
            <ellipse cx="0" cy="22" rx="22" ry="17" fill="#68181F" />
            <circle cx="0" cy="0" r="21" fill="#8C262E" />
            <path
              d="M-12 -4 C-10 -15 10 -15 12 -4 C14 7 -14 10 -12 -4 Z"
              fill="#B33B44"
            />
            <circle cx="0" cy="-1" r="7" fill="#C9A24A" />
            <circle cx="-3" cy="-3" r="1.8" fill="#ECE4D8" />
            <circle cx="3" cy="-2" r="1.5" fill="#ECE4D8" />
            <circle cx="0" cy="3" r="1.6" fill="#ECE4D8" />
          </g>

          {/* Nụ hoa nhỏ bên trên */}
          <g transform="translate(132 48) rotate(22)">
            <path d="M0 16 C-8 6 -7 -8 0 -14 C7 -8 8 6 0 16 Z" fill="#8C262E" />
            <path d="M-4 14 C-1 8 2 4 0 -10" stroke="#C9A24A" strokeWidth="1" strokeOpacity="0.6" />
          </g>
        </svg>
      </span>
    </span>
  );
}

/**
 * Phong bì nhung đỏ Save The Date có ảnh chân dung khung trắng nghiêng 12deg bồng bềnh bên trong.
 */
export function BurgundyPocketEnvelope({
  photoUrl,
  altText,
}: {
  photoUrl: string;
  altText: string;
}) {
  return (
    <div className="relative mx-auto w-[84%] max-w-[330px] md:max-w-[410px]">
      <div className="relative aspect-[333/384]">
        {/* Nền nếp gấp phía sau phong bì */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 384"
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <path
            d="M16 142 L166.5 46 L317 142 V360 C317 371 308 380 297 380 H36 C25 380 16 371 16 360 Z"
            fill="#3B0D12"
          />
          <path
            d="M16 142 L166.5 46 L317 142"
            stroke="#C9A24A"
            strokeOpacity="0.35"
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
          <div className="aspect-[221/309] rotate-[12deg] overflow-hidden border-[7px] border-white bg-white shadow-[2px_6px_14px_rgba(32,6,8,0.28)]">
            <img
              src={photoUrl}
              alt={altText}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Cành hoa mẫu đơn cổ điển góc trái đè lên mép ảnh */}
        <VintagePeonyBranch
          className="absolute -left-[14%] -top-[16%] z-[25] w-[46%]"
          parallax={false}
          durationSec={5}
          delaySec={0}
        />

        {/* Miệng túi trước của phong bì đỏ đậm che phần chân ảnh */}
        <svg
          aria-hidden="true"
          viewBox="0 0 333 245"
          fill="none"
          className="pointer-events-none absolute bottom-0 left-0 z-30 w-full drop-shadow-[0_12px_18px_rgba(32,6,8,0.22)]"
        >
          <defs>
            <linearGradient id="pocketFrontGrad" x1="16" y1="10" x2="317" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6E1A20" />
              <stop offset="55%" stopColor="#511419" />
              <stop offset="100%" stopColor="#3B0B10" />
            </linearGradient>
          </defs>
          <path
            d="M16 14 L166.5 118 L317 14 V222 C317 233 308 242 297 242 H36 C25 242 16 233 16 222 Z"
            fill="url(#pocketFrontGrad)"
          />
          <path
            d="M16 14 L166.5 118 L317 14"
            stroke="#C9A24A"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx="166.5" cy="116" r="20" fill="#461015" stroke="#C9A24A" strokeWidth="1.2" />
          <path
            d="M166.5 110 C164 107 158 108 158 113 C158 118 166.5 124 166.5 124 C166.5 124 175 118 175 113 C175 108 169 107 166.5 110 Z"
            fill="#ECE4D8"
            fillOpacity="0.92"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Biểu tượng nét mảnh màu kem cho lịch trình ngày cưới.
 */
export function BurgundyTimelineIcon({ kind }: { kind: 'camera' | 'cake' | 'toast' }) {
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
        <circle cx="20" cy="7.5" r="1.6" fill="#C9A24A" />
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
      <circle cx="20" cy="7" r="1.3" fill="#C9A24A" />
    </svg>
  );
}

/**
 * Tờ giấy nháp viền răng nhẹ trang trí khu vực Sổ lưu bút.
 */
export function BurgundyParchmentBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3 bottom-4 top-2 -z-0 rounded-2xl border border-[#511419]/20 bg-[#FFFDF8]/90 shadow-[0_8px_24px_rgba(81,20,25,0.08)] sm:inset-x-6"
    >
      <div className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-[#511419]/15" />
    </div>
  );
}

/**
 * Nút mở Hộp quà mừng dạng hai phong bì đỏ đô xếp lớp kèm 4 ngôi sao lấp lánh vàng đồng.
 */
export function BurgundyGiftEnvelopeTrigger({ onOpen }: { onOpen: () => void }) {
  const sparkles = [
    { top: '6%', left: '12%', size: 17, delay: '0s' },
    { top: '14%', right: '8%', size: 13, delay: '0.55s' },
    { top: '34%', left: '3%', size: 11, delay: '1.1s' },
    { top: '24%', right: '3%', size: 11, delay: '1.65s' },
  ];

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Mở hộp mừng cưới"
      className="group relative mx-auto flex h-[280px] w-[214px] cursor-pointer flex-col items-center justify-end border-none bg-transparent pb-6 outline-none focus-visible:ring-2 focus-visible:ring-[#511419] focus-visible:ring-offset-4"
    >
      <div className="relative flex h-[225px] w-full items-end justify-center pb-3">
        {sparkles.map((sp, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute z-20 text-[#B58B2F]"
            style={{
              top: sp.top,
              left: sp.left,
              right: sp.right,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              animation: `ienv-sparkle-twinkle 2.4s ease-in-out ${sp.delay} infinite`,
            }}
          >
            <path
              fill="currentColor"
              d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
            />
          </svg>
        ))}

        <div className="relative h-[196px] w-[144px] transition-transform duration-300 group-hover:scale-105">
          {/* Bóng mờ bên dưới phong bì */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 left-1/2 h-2.5 w-24 -translate-x-1/2 rounded-full bg-black/35 blur-[4px]"
          />

          {/* Phong bì phụ phía sau */}
          <svg
            aria-hidden="true"
            viewBox="0 0 154 210"
            fill="none"
            className="pointer-events-none absolute inset-0 z-[1] h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.18)]"
            style={{
              transform: 'translateX(20%) translateY(-10%) scale(-0.82, 0.82) rotate(-14deg)',
            }}
          >
            <rect x="8" y="8" width="138" height="194" rx="10" fill="#6E1A20" />
            <rect x="16" y="16" width="122" height="178" rx="7" stroke="#C9A24A" strokeOpacity="0.45" />
          </svg>

          {/* Phong bì chính phía trước bồng bềnh */}
          <svg
            aria-hidden="true"
            viewBox="0 0 154 210"
            fill="none"
            className="pointer-events-none absolute inset-0 z-[2] h-full w-full drop-shadow-[0_12px_18px_rgba(0,0,0,0.24)]"
            style={{ animation: 'ienv-card-float 4.2s ease-in-out infinite' }}
          >
            <rect x="8" y="8" width="138" height="194" rx="10" fill="#511419" />
            <rect x="16" y="16" width="122" height="178" rx="7" stroke="#C9A24A" strokeOpacity="0.55" />
            <path d="M8 22 L77 88 L146 22" stroke="#ECE4D8" strokeOpacity="0.35" strokeWidth="1.3" />
            <circle cx="77" cy="88" r="15" fill="#3B0B10" stroke="#C9A24A" strokeWidth="1.2" />
            <path
              d="M77 83 C75 80 70 81 70 85 C70 89 77 94 77 94 C77 94 84 89 84 85 C84 81 79 80 77 83 Z"
              fill="#ECE4D8"
            />
            <text
              x="77"
              y="156"
              textAnchor="middle"
              fill="#ECE4D8"
              fontSize="12"
              fontFamily="'Times New Roman', Times, serif"
              letterSpacing="2"
            >
              MỪNG CƯỚI
            </text>
          </svg>
        </div>
      </div>

      <span className="mt-1 text-xs font-medium tracking-wide text-[#511419] transition group-hover:opacity-80">
        Nhấn để mở
      </span>
    </button>
  );
}
