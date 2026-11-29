'use client';

import type { ReactNode } from 'react';

/**
 * Họa tiết mây rồng phụng hòa quyện lặp lại nhẹ nhàng trên nền đỏ thẫm #7A0014.
 */
export function LongPhungWatermarkBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14]"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="long-phung-cloud-tile"
            width="360"
            height="360"
            patternUnits="userSpaceOnUse"
          >
            <g stroke="#FFBE89" strokeWidth="1.2" fill="none" strokeLinecap="round">
              {/* Khí vận rồng uốn lượn góc trên trái */}
              <path d="M28 96 C56 38 142 36 168 88 C184 120 144 156 108 142 C82 132 82 98 110 92 C132 87 148 106 134 122" />
              <path d="M52 56 Q86 22 130 42" />
              <path d="M36 132 C76 172 136 174 178 136" />
              {/* Chim phụng hoàng sải cánh đối xứng góc dưới phải */}
              <path d="M332 264 C300 202 216 206 194 260 C178 296 220 330 256 312 C282 299 278 264 252 260" />
              <path d="M244 202 C276 176 316 184 338 220" />
              <path d="M210 318 C242 342 296 340 328 308" />
              {/* Vòng mây cát tường nối giữa */}
              <circle cx="180" cy="180" r="64" strokeDasharray="4 8" opacity="0.6" />
              <path d="M164 176 C164 166 176 164 180 172 C184 164 196 166 196 176 C196 188 180 198 180 198 C180 198 164 188 164 176 Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#long-phung-cloud-tile)" />
      </svg>
    </div>
  );
}

/**
 * Con dấu tròn Song Hỷ (囍) viền hồi văn vàng đồng phát sáng dịu trên nền đỏ thẫm.
 */
export function LongPhungDoubleHappinessSeal({ sizeClass = 'h-16 w-16' }: { sizeClass?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 drop-shadow-[0_0_16px_rgba(255,190,137,0.38)]`}
    >
      <circle cx="60" cy="60" r="56" fill="#5A000E" stroke="#FFBE89" strokeWidth="2.5" />
      <circle
        cx="60"
        cy="60"
        r="46"
        stroke="#FFBE89"
        strokeWidth="1.6"
        strokeDasharray="6 3 2 3"
      />
      <circle cx="60" cy="60" r="39" stroke="#FFBE89" strokeWidth="1.4" opacity="0.85" />
      {/* Chữ Song Hỷ nét cổ điển */}
      <g stroke="#FFBE89" strokeWidth="3.6" strokeLinecap="square">
        {/* Cột Hỷ trái */}
        <path d="M36 42 H54 M34 52 H56 M36 62 H54 M38 72 H52 M45 35 V83" />
        {/* Cột Hỷ phải */}
        <path d="M66 42 H84 M64 52 H86 M66 62 H84 M68 72 H82 M75 35 V83" />
        {/* Nét ngang liên kết Song Hỷ */}
        <path d="M45 57 H75 M45 78 H75" />
      </g>
    </svg>
  );
}

/**
 * Đôi chim én vàng ánh kim vẽ nét mảnh, xoay chiều linh hoạt.
 */
export function LongPhungSwallowSvg({
  mirrored = false,
  className = 'w-20 h-20',
}: {
  mirrored?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
    >
      <g stroke="#FFBE89" strokeLinecap="round" strokeLinejoin="round">
        {/* Cánh trên sải rộng */}
        <path
          d="M16 32 C34 22 60 32 76 52 C56 48 40 44 16 32 Z"
          fill="#FFBE89"
          fillOpacity="0.18"
          strokeWidth="1.6"
        />
        <path d="M22 36 C42 36 58 43 72 52" strokeWidth="1" opacity="0.7" />
        {/* Thân & đầu hướng vào khung */}
        <path
          d="M66 48 C78 44 92 42 102 36 C96 44 92 50 84 56 C76 62 64 60 56 56 Z"
          fill="#FFBE89"
          fillOpacity="0.28"
          strokeWidth="1.6"
        />
        {/* Đuôi chim én chẻ đôi duyên dáng */}
        <path d="M58 58 L20 96 L46 66 L30 104 L62 62" strokeWidth="1.6" />
        {/* Cánh thứ hai */}
        <path d="M62 50 C52 24 38 14 26 12 C34 24 44 38 56 50" strokeWidth="1.4" />
        <circle cx="91" cy="42" r="1.4" fill="#FFBE89" />
      </g>
    </svg>
  );
}

/**
 * Khung ảnh cưới vòm khuyết góc cung đình kèm đôi chim én đậu hai bên góc trên.
 */
export function LongPhungPortraitArch({
  photoUrl,
  altText,
}: {
  photoUrl: string;
  altText: string;
}) {
  return (
    <div className="relative mx-auto mt-6 w-[290px] sm:w-[340px]">
      <div
        className="pointer-events-none absolute -left-6 -top-6 z-20"
        style={{ animation: 'lp-float-soft 5.2s ease-in-out infinite' }}
      >
        <LongPhungSwallowSvg className="h-20 w-20 sm:h-24 sm:w-24" />
      </div>
      <div
        className="pointer-events-none absolute -right-6 -top-6 z-20"
        style={{ animation: 'lp-float-soft 5.2s ease-in-out 0.9s infinite' }}
      >
        <LongPhungSwallowSvg mirrored className="h-20 w-20 sm:h-24 sm:w-24" />
      </div>

      <svg
        viewBox="0 0 360 520"
        className="h-auto w-full overflow-visible drop-shadow-[0_14px_34px_rgba(38,0,8,0.65)]"
      >
        <defs>
          <clipPath id="lp-arch-clip">
            <path d="M56 12 Q56 42 22 42 V478 Q56 478 56 508 H304 Q304 478 338 478 V42 Q304 42 304 12 Z" />
          </clipPath>
        </defs>
        <image
          href={photoUrl}
          x="18"
          y="8"
          width="324"
          height="504"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#lp-arch-clip)"
          aria-label={altText}
        />
        <path
          d="M56 12 Q56 42 22 42 V478 Q56 478 56 508 H304 Q304 478 338 478 V42 Q304 42 304 12 Z"
          fill="none"
          stroke="#FFBE89"
          strokeWidth="2.4"
        />
      </svg>
    </div>
  );
}

/**
 * Bảng tiêu đề khuyết góc mạ vàng ánh hồng đặc trưng của bộ thiệp Long Phụng Đỏ.
 */
export function LongPhungPlaqueHeading({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto inline-flex items-center justify-center px-8 py-3.5 text-center sm:px-10 sm:py-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 68"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M16 2 Q16 14 2 14 V54 Q16 54 16 66 H304 Q304 54 318 54 V14 Q304 14 304 2 Z"
          fill="rgba(98, 0, 16, 0.45)"
          stroke="#FFBE89"
          strokeWidth="1.6"
        />
      </svg>
      <h2
        className="relative z-10 text-base font-semibold uppercase tracking-[0.14em] text-[#FFBE89] sm:text-lg"
        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
      >
        {children}
      </h2>
    </div>
  );
}

/**
 * Khung lịch tháng bốn góc hồi văn vàng ánh hồng truyền thống.
 */
export function LongPhungMeanderCornerSvg({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotate =
    position === 'tl'
      ? '0deg'
      : position === 'tr'
        ? '90deg'
        : position === 'br'
          ? '180deg'
          : '270deg';
  const posClass =
    position === 'tl'
      ? 'left-0 top-0'
      : position === 'tr'
        ? 'right-0 top-0'
        : position === 'bl'
          ? 'left-0 bottom-0'
          : 'right-0 bottom-0';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={`pointer-events-none absolute h-7 w-7 ${posClass}`}
      style={{ transform: `rotate(${rotate})` }}
    >
      <path
        d="M2 34 V2 H34 M2 18 H18 V2 M10 10 H26 V18 H18 V26 H10 V10"
        stroke="#FFBE89"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

/**
 * Biểu tượng hộp quà Long Phụng ánh vàng thắt nơ đỏ bay lơ lửng kèm các hộp quà nhỏ & ngôi sao lấp lánh.
 */
export function LongPhungGiftBoxTrigger() {
  return (
    <div className="relative mx-auto flex h-60 w-64 items-center justify-center">
      {/* Hào quang tỏa nhẹ sau hộp quà */}
      <div
        aria-hidden="true"
        className="absolute h-44 w-44 rounded-full bg-[#FFBE89]/20 blur-2xl"
      />

      {/* Ngôi sao & hộp quà nhỏ bay xung quanh */}
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="absolute left-5 top-4 h-7 w-7 drop-shadow-md"
        style={{ animation: 'lp-float-soft 4.2s ease-in-out infinite' }}
      >
        <rect x="4" y="10" width="24" height="18" rx="3" fill="#B5172D" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="2" y="6" width="28" height="6" rx="2" fill="#D1243B" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="13" y="6" width="6" height="22" fill="#FFBE89" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="absolute right-6 top-6 h-7 w-7 drop-shadow-md"
        style={{ animation: 'lp-float-soft 4.8s ease-in-out 0.6s infinite' }}
      >
        <rect x="4" y="10" width="24" height="18" rx="3" fill="#FFF2E6" stroke="#F497A6" strokeWidth="1.2" />
        <rect x="2" y="6" width="28" height="6" rx="2" fill="#FFE6EA" stroke="#F497A6" strokeWidth="1.2" />
        <rect x="13" y="6" width="6" height="22" fill="#E87A90" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="absolute bottom-7 left-7 h-7 w-7 drop-shadow-md"
        style={{ animation: 'lp-float-soft 4.5s ease-in-out 1.1s infinite' }}
      >
        <rect x="4" y="10" width="24" height="18" rx="3" fill="#FCE8D8" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="2" y="6" width="28" height="6" rx="2" fill="#FFF7F0" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="13" y="6" width="6" height="22" fill="#D43B4D" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="absolute bottom-8 right-6 h-6 w-6 drop-shadow-md"
        style={{ animation: 'lp-float-soft 3.9s ease-in-out 0.3s infinite' }}
      >
        <rect x="4" y="10" width="24" height="18" rx="3" fill="#2E6B3E" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="2" y="6" width="28" height="6" rx="2" fill="#3B834E" stroke="#FFBE89" strokeWidth="1.2" />
        <rect x="13" y="6" width="6" height="22" fill="#FFBE89" />
      </svg>

      {/* Sao bốn cánh lấp lánh */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#FFDCA8"
        className="absolute left-14 top-12 h-3.5 w-3.5"
        style={{ animation: 'lp-float-soft 3.1s ease-in-out infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#FFDCA8"
        className="absolute right-14 bottom-16 h-4 w-4"
        style={{ animation: 'lp-float-soft 3.4s ease-in-out 0.8s infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>

      {/* Hộp quà Long Phụng trung tâm chạm khắc rồng phượng + nơ đỏ */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="relative z-10 h-44 w-44 drop-shadow-[0_14px_24px_rgba(30,0,5,0.6)]"
        style={{ animation: 'lp-float-soft 4s ease-in-out infinite' }}
      >
        <defs>
          <linearGradient id="lpBoxFront" x1="32" y1="68" x2="148" y2="164" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C1" />
            <stop offset="55%" stopColor="#FFBE89" />
            <stop offset="100%" stopColor="#DE8F56" />
          </linearGradient>
          <linearGradient id="lpBoxSide" x1="100" y1="70" x2="152" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1A771" />
            <stop offset="100%" stopColor="#B86635" />
          </linearGradient>
          <linearGradient id="lpRibbonRed" x1="60" y1="20" x2="120" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E62436" />
            <stop offset="100%" stopColor="#8E0818" />
          </linearGradient>
        </defs>

        {/* Mặt chính và mặt hông tạo khối hộp 3D */}
        <polygon points="34,76 92,98 92,160 34,136" fill="url(#lpBoxFront)" />
        <polygon points="92,98 146,76 146,136 92,160" fill="url(#lpBoxSide)" />

        {/* Hoa văn chạm khắc rồng phượng tinh xảo trên hai mặt hộp */}
        <g stroke="#B85D32" strokeWidth="1.2" opacity="0.48" fill="none">
          <path d="M44 102 C56 96 68 106 64 118 C60 128 48 124 48 115" />
          <path d="M46 128 C60 132 76 138 82 146" />
          <path d="M104 112 C116 102 132 104 134 116 C135 126 122 132 114 124" />
        </g>

        {/* Nắp hộp nhô nhẹ ra viền */}
        <polygon points="28,60 92,40 152,60 92,82" fill="#FFE7CE" stroke="#D98A54" strokeWidth="1" />
        <polygon points="28,60 92,82 92,96 28,74" fill="#FFBE89" />
        <polygon points="92,82 152,60 152,74 92,96" fill="#DF8E56" />

        {/* Ruy-băng lụa đỏ quấn dọc */}
        <polygon points="58,69 70,73 70,151 58,146" fill="url(#lpRibbonRed)" />
        <polygon points="112,73 124,69 124,145 112,150" fill="url(#lpRibbonRed)" />
        <polygon points="56,50 124,70 112,75 44,54" fill="#CC182B" />
        <polygon points="114,49 62,72 74,77 126,53" fill="#B51123" />

        {/* Nơ bướm đỏ 3D đỉnh hộp */}
        <path
          d="M90 56 C62 34 44 46 58 60 C68 68 82 62 90 56 Z"
          fill="#E42236"
          stroke="#8E0818"
          strokeWidth="1.2"
        />
        <path
          d="M90 56 C118 34 136 46 122 60 C112 68 98 62 90 56 Z"
          fill="#CC182B"
          stroke="#7A0014"
          strokeWidth="1.2"
        />
        <ellipse cx="90" cy="56" rx="9" ry="7" fill="#B00E20" />
      </svg>
    </div>
  );
}
