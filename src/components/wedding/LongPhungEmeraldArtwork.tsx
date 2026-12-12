'use client';

import type { CSSProperties } from 'react';

const GOLD_DUST_SPECKS = [
  { left: '9%', top: '18%', size: '3px', alpha: 0.55, sway: '12px', dur: '8.5s', delay: '-1s' },
  { left: '21%', top: '62%', size: '2px', alpha: 0.42, sway: '-10px', dur: '10s', delay: '-4s' },
  { left: '34%', top: '34%', size: '3px', alpha: 0.5, sway: '14px', dur: '9.2s', delay: '-2.5s' },
  { left: '48%', top: '76%', size: '2px', alpha: 0.38, sway: '-12px', dur: '11s', delay: '-6s' },
  { left: '63%', top: '24%', size: '3px', alpha: 0.52, sway: '10px', dur: '8.8s', delay: '-3.2s' },
  { left: '74%', top: '54%', size: '2.5px', alpha: 0.45, sway: '-14px', dur: '9.8s', delay: '-5.5s' },
  { left: '86%', top: '29%', size: '3px', alpha: 0.58, sway: '-9px', dur: '8.2s', delay: '-1.8s' },
  { left: '91%', top: '71%', size: '2px', alpha: 0.4, sway: '11px', dur: '10.6s', delay: '-7s' },
  { left: '14%', top: '84%', size: '2.5px', alpha: 0.46, sway: '13px', dur: '9.5s', delay: '-4.2s' },
  { left: '56%', top: '12%', size: '2.5px', alpha: 0.48, sway: '-11px', dur: '9s', delay: '-0.8s' },
];

const SUBTLE_HAPPINESS_CHARS = [
  { left: '12%', size: '18px', alpha: 0.09, sway: '12px', dur: '24s', delay: '-4s' },
  { left: '52%', size: '20px', alpha: 0.08, sway: '-10px', dur: '27s', delay: '-13s' },
  { left: '84%', size: '17px', alpha: 0.1, sway: '14px', dur: '25s', delay: '-8s' },
];

const EMERALD_LINEWORK_FILTER =
  'drop-shadow(0 0 0.65px rgba(245, 222, 174, 0.95)) drop-shadow(0 0 0.65px rgba(245, 222, 174, 0.72)) drop-shadow(0 0 12px rgba(233, 206, 158, 0.3)) brightness(1.16) contrast(1.15) saturate(1.1)';

/**
 * Con dấu tròn vàng cổ khắc chữ Song Hỷ hoàng gia cho mẫu Long Phụng Xanh.
 */
export function LongPhungEmeraldCrest() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <div
        aria-hidden="true"
        className="lp-emerald-anim absolute -inset-2 rounded-full bg-[#E9CE9E]/24 blur-lg"
        style={{ animation: 'lp-emerald-halo-pulse 4.5s ease-in-out infinite' }}
      />
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-[1.5px] border-[#F2D9A8]/90 bg-[#162614] p-1 shadow-[0_8px_28px_rgba(0,0,0,0.58)]">
        <div className="flex h-full w-full items-center justify-center rounded-full border border-[#E9CE9E]/55 bg-[#1B3019] p-2">
          <img
            src="/templates/long-phung-huyen/images/chinese_happiness.webp"
            alt="Biểu tượng Song Hỷ"
            loading="eager"
            decoding="async"
            className="h-full w-full object-contain"
            style={{
              filter:
                'drop-shadow(0 0 0.6px rgba(245, 222, 174, 0.9)) brightness(1.18) contrast(1.14)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Tranh khắc nét vàng cổ Rồng (trái) & Phượng (phải) chầu tâm trên nền xanh rêu (#162614).
 */
export function EmeraldDragonPhoenixIllustration({
  opacityClass = 'opacity-95',
  variant = 'hero',
}: {
  opacityClass?: string;
  variant?: 'hero' | 'splash';
}) {
  const isSplash = variant === 'splash';
  const dragonWidthClass = isSplash
    ? 'w-[40%] max-w-[138px] -left-2 sm:left-0'
    : 'w-[42%] max-w-[185px] -left-2 sm:left-1';
  const phoenixWidthClass = isSplash
    ? 'w-[40%] max-w-[140px] -right-2 sm:right-0'
    : 'w-[42%] max-w-[188px] -right-2 sm:right-1';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${opacityClass}`}
    >
      {/* Vầng sáng nền dịu sau cặp linh vật */}
      <div
        className="lp-emerald-anim absolute inset-x-8 top-1/2 h-56 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(233,206,158,0.16)_0%,rgba(233,206,158,0)_70%)] blur-xl"
        style={{ animation: 'lp-emerald-halo-pulse 6s ease-in-out infinite' }}
      />

      {/* Rồng cuộn hướng tâm bên trái */}
      <div
        className={`lp-emerald-anim absolute top-1/2 flex -translate-y-1/2 items-center justify-start ${dragonWidthClass} ${
          isSplash ? 'h-[78%]' : 'h-[86%]'
        }`}
      >
        <img
          src="/templates/long-phung-huyen/images/rong.webp"
          alt=""
          loading="eager"
          decoding="async"
          className="lp-emerald-anim h-full w-full object-contain object-left"
          style={{
            filter: EMERALD_LINEWORK_FILTER,
            animation: 'lp-emerald-dragon-drift 7.5s ease-in-out infinite',
          }}
        />
      </div>

      {/* Phượng hoàng sải cánh hướng tâm bên phải */}
      <div
        className={`lp-emerald-anim absolute top-1/2 flex -translate-y-1/2 items-center justify-end ${phoenixWidthClass} ${
          isSplash ? 'h-[78%]' : 'h-[86%]'
        }`}
      >
        <img
          src="/templates/long-phung-huyen/images/phuong.webp"
          alt=""
          loading="eager"
          decoding="async"
          className="lp-emerald-anim h-full w-full object-contain object-right"
          style={{
            filter: EMERALD_LINEWORK_FILTER,
            animation: 'lp-emerald-phoenix-drift 8s ease-in-out infinite',
          }}
        />
      </div>

      {/* Lớp dịu vùng tâm để tên cô dâu chú rể luôn tách bạch và dễ đọc */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 52%, rgba(22, 38, 20, 0.72) 0%, rgba(22, 38, 20, 0.28) 34%, rgba(22, 38, 20, 0) 62%)',
        }}
      />
    </div>
  );
}

/**
 * Họa tiết góc hồi văn Đông Phương khắc vàng cổ mảnh cho các khung thẻ.
 */
export function EmeraldRoyalCornerFrame({
  className = '',
  insetClass = 'inset-2.5',
}: {
  className?: string;
  insetClass?: string;
}) {
  const corners = [
    'left-0 top-0',
    'right-0 top-0 -scale-x-100',
    'bottom-0 left-0 -scale-y-100',
    'bottom-0 right-0 -scale-x-100 -scale-y-100',
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${insetClass} ${className}`}
    >
      {corners.map((posClass, idx) => (
        <svg
          key={idx}
          viewBox="0 0 36 36"
          fill="none"
          className={`absolute h-7 w-7 text-[#E9CE9E]/88 ${posClass}`}
        >
          <path
            d="M2 24 V2 H24 M2 14 H10 V6 H2 M14 2 V10 H6"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="square"
          />
          <circle cx="15" cy="15" r="1.4" fill="currentColor" opacity="0.85" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Giữ lại tên export tương thích, hiển thị họa tiết góc khung cung đình nhẹ nhàng.
 */
export function EmeraldBotanicalWatermark() {
  return <EmeraldRoyalCornerFrame insetClass="inset-3" className="opacity-45" />;
}

/**
 * Đường phân tách ngang mang phong cách cung đình với hình thoi vàng lồng ở tâm.
 */
export function EmeraldRoyalDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex w-full max-w-[240px] items-center justify-center gap-3 ${className}`}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E9CE9E]/55 to-[#E9CE9E]/80" />
      <span className="relative flex h-3 w-3 items-center justify-center">
        <span className="h-2.5 w-2.5 rotate-45 border border-[#E9CE9E]/85 bg-[#162614]" />
        <span className="absolute h-1 w-1 rotate-45 bg-[#E9CE9E]" />
      </span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E9CE9E]/55 to-[#E9CE9E]/80" />
    </div>
  );
}

/**
 * Lớp bụi vàng li ti bay nhẹ cùng vài chữ Song Hỷ siêu mờ tạo chiều sâu trên nền xanh rêu.
 */
export function EmeraldGoldDustOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {GOLD_DUST_SPECKS.map((speck, idx) => (
        <span
          key={`dust-${idx}`}
          className="lp-emerald-anim absolute rounded-full"
          style={
            {
              left: speck.left,
              top: speck.top,
              width: speck.size,
              height: speck.size,
              background:
                'radial-gradient(circle, #FFF1D2 10%, #E9CE9E 65%, rgba(233, 206, 158, 0) 100%)',
              boxShadow: '0 0 6px rgba(233, 206, 158, 0.45)',
              '--ed-alpha': speck.alpha,
              '--ed-sway': speck.sway,
              animation: `lp-emerald-dust-rise ${speck.dur} ease-in-out ${speck.delay} infinite`,
            } as CSSProperties
          }
        />
      ))}

      {SUBTLE_HAPPINESS_CHARS.map((item, idx) => (
        <span
          key={`hy-${idx}`}
          className="lp-emerald-anim absolute -top-10 select-none font-serif text-[#E9CE9E]"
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
  );
}

/**
 * Cặp bao lì xì vàng kim chạm nổi Rồng Phượng thật nhấn để mở hộp mừng cưới.
 */
export function EmeraldGoldEnvelopesTrigger() {
  return (
    <div className="relative mx-auto flex h-56 w-64 items-center justify-center">
      {/* Hào quang vàng ấm phía sau cặp bao lì xì */}
      <div
        aria-hidden="true"
        className="lp-emerald-anim absolute h-44 w-44 rounded-full bg-[#E9CE9E]/20 blur-2xl"
        style={{ animation: 'lp-emerald-halo-pulse 5s ease-in-out infinite' }}
      />

      {/* Ngôi sao lấp lánh nhỏ trang trí góc trên trái */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#E9CE9E"
        className="lp-emerald-anim absolute left-10 top-6 h-3.5 w-3.5 opacity-85"
        style={{ animation: 'lp-float-soft 3.4s ease-in-out infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>

      {/* Bao lì xì vàng kim phụ nằm nghiêng phía sau bên phải */}
      <div
        className="lp-emerald-anim absolute right-9 top-8 h-44 w-28 rotate-[15deg] scale-95 opacity-80 drop-shadow-[0_14px_26px_rgba(0,0,0,0.62)] transition-transform duration-500 group-hover:rotate-[18deg] group-hover:translate-x-1"
        style={{ animation: 'lp-float-soft 4.6s ease-in-out 0.6s infinite' }}
      >
        <img
          src="/templates/long-phung-huyen/images/envelope.webp"
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain brightness-[0.93] saturate-[0.9]"
        />
      </div>

      {/* Bao lì xì vàng kim chính chạm nổi Rồng Phượng bên trái */}
      <div
        className="lp-emerald-anim relative z-10 -ml-9 h-48 w-32 -rotate-[2deg] drop-shadow-[0_22px_36px_rgba(0,0,0,0.72)] transition-transform duration-500 group-hover:-translate-y-1.5 group-hover:rotate-[1deg]"
        style={{ animation: 'lp-float-soft 4.1s ease-in-out infinite' }}
      >
        <img
          src="/templates/long-phung-huyen/images/envelope.webp"
          alt="Bao lì xì Rồng Phượng vàng kim"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain brightness-105"
        />
      </div>
    </div>
  );
}
