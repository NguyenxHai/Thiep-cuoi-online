'use client';

/**
 * Hoa văn giấy dán tường Damask Baroque chìm lặp đều trên nền đỏ nhung đậm (#2B0303).
 */
export function BaroqueDamaskBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.11]"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="bq-damask-tile" width="220" height="260" patternUnits="userSpaceOnUse">
            <g stroke="#FFDFAF" strokeWidth="1.15" fill="none">
              {/* Medallion chính */}
              <path d="M110 24 C76 58 64 96 110 130 C156 96 144 58 110 24 Z" />
              <path d="M110 130 C76 164 64 202 110 236 C156 202 144 164 110 130 Z" />
              {/* Lá acanthus uốn hai bên */}
              <path d="M110 66 C82 54 44 68 38 96 C54 112 86 106 102 90" />
              <path d="M110 66 C138 54 176 68 182 96 C166 112 134 106 118 90" />
              <path d="M110 194 C82 182 44 196 38 224 C54 240 86 234 102 218" />
              <path d="M110 194 C138 182 176 196 182 224 C166 240 134 234 118 218" />
              <circle cx="110" cy="130" r="9" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bq-damask-tile)" />
      </svg>
    </div>
  );
}

/**
 * Con dấu tim nhung đỏ khắc trên huy hiệu tròn kem vàng phát sáng.
 */
export function BaroqueHeartCrest() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#FFDFAF] shadow-[0_0_26px_rgba(255,223,175,0.45)]">
      <svg viewBox="0 0 24 22" fill="#4A0A10" className="h-7 w-7" aria-hidden="true">
        <path d="M12 20.5 C12 20.5 2 13.4 2 7.5 C2 4.46 4.46 2 7.5 2 C9.24 2 10.81 2.81 11.82 4.09 L12 4.35 L12.18 4.09 C13.19 2.81 14.76 2 16.5 2 C19.54 2 22 4.46 22 7.5 C22 13.4 12 20.5 12 20.5 Z" />
      </svg>
    </div>
  );
}

/**
 * Góc cuộn lá acanthus vàng kem điểm hoa mẫu đơn đỏ thẫm cho thẻ Splash & góc lịch.
 */
export function BaroqueFloralCornerSvg({
  corner,
  className = 'w-28 h-28',
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const transform =
    corner === 'tl'
      ? undefined
      : corner === 'tr'
        ? 'scaleX(-1)'
        : corner === 'bl'
          ? 'scaleY(-1)'
          : 'scale(-1, -1)';

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
      style={transform ? { transform } : undefined}
    >
      {/* Cuộn lá vàng kem chạm nổi */}
      <path
        d="M8 144 C10 86 24 44 64 20 C94 6 126 10 148 16 C118 26 88 28 62 50 C38 70 28 104 20 140 Z"
        fill="#EED3AA"
        stroke="#8C6239"
        strokeWidth="1.2"
      />
      <path
        d="M22 114 C26 70 50 38 92 26 C72 44 46 66 36 104"
        fill="#FFF1D8"
        stroke="#A47949"
        strokeWidth="1"
      />
      {/* Cành lá vàng nhỏ */}
      <path
        d="M52 46 Q68 18 96 14 M36 74 Q14 78 12 102"
        stroke="#D4AD77"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Hoa mẫu đơn đỏ nhung + hoa hồng kem góc */}
      <g transform="translate(46 46)">
        <circle cx="0" cy="0" r="19" fill="#6D0A18" stroke="#D9A874" strokeWidth="1" />
        <circle cx="-4" cy="-3" r="12" fill="#8C1022" />
        <circle cx="3" cy="2" r="7" fill="#520510" />
        <circle cx="0" cy="0" r="3" fill="#FFDFAF" />
      </g>
      <g transform="translate(26 26)">
        <circle cx="0" cy="0" r="12" fill="#FFF2DC" stroke="#B68B59" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="5" fill="#E6C596" />
      </g>
      <circle cx="76" cy="24" r="7" fill="#9A1629" stroke="#FFDFAF" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * Khung ảnh Baroque mạ vàng chạm khắc hoa văn nổi kèm cụm hoa mẫu đơn ôm viền trái & phải.
 */
export function BaroqueGildedPortraitFrame({
  photoUrl,
  altText,
}: {
  photoUrl: string;
  altText: string;
}) {
  return (
    <div className="relative mx-auto mt-6 w-[310px] sm:w-[355px]">
      {/* Cụm hoa leo trái và phải nổi bên ngoài khung */}
      <BaroqueFloralCornerSvg
        corner="bl"
        className="pointer-events-none absolute -bottom-5 -left-8 z-20 h-36 w-36"
      />
      <BaroqueFloralCornerSvg
        corner="tr"
        className="pointer-events-none absolute -right-7 top-10 z-20 h-32 w-32"
      />
      <BaroqueFloralCornerSvg
        corner="br"
        className="pointer-events-none absolute -bottom-4 -right-6 z-20 h-28 w-28"
      />

      <div className="relative p-4 sm:p-5">
        {/* Khung ảnh bên trong bo nhẹ */}
        <div className="relative aspect-[3/4.6] overflow-hidden bg-[#220203] shadow-[0_18px_40px_rgba(0,0,0,0.6)]">
          <img
            src={photoUrl}
            alt={altText}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Viền khung Baroque vàng chạm trổ 4 cạnh & tai hoa văn giữa cạnh */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 540"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <defs>
            <linearGradient id="bqFrameMetallic" x1="0" y1="0" x2="360" y2="540" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF0D6" />
              <stop offset="35%" stopColor="#DFBA8A" />
              <stop offset="68%" stopColor="#FFF2DA" />
              <stop offset="100%" stopColor="#B88854" />
            </linearGradient>
          </defs>
          {/* Khung kép khắc nổi */}
          <rect
            x="10"
            y="10"
            width="340"
            height="520"
            rx="6"
            fill="none"
            stroke="url(#bqFrameMetallic)"
            strokeWidth="12"
          />
          <rect
            x="19"
            y="19"
            width="322"
            height="502"
            rx="3"
            fill="none"
            stroke="#593B1F"
            strokeWidth="1.5"
          />
          {/* Mào chạm khắc đỉnh khung */}
          <path
            d="M130 16 C152 0 208 0 230 16 C210 26 196 18 180 28 C164 18 150 26 130 16 Z"
            fill="url(#bqFrameMetallic)"
            stroke="#7A542D"
            strokeWidth="1.2"
          />
          {/* Mào chạm khắc đáy khung */}
          <path
            d="M130 524 C152 540 208 540 230 524 C210 514 196 522 180 512 C164 522 150 514 130 524 Z"
            fill="url(#bqFrameMetallic)"
            stroke="#7A542D"
            strokeWidth="1.2"
          />
          {/* Tai hoa văn hai bên hông khung */}
          <path
            d="M14 218 C0 238 0 302 14 322 C24 300 22 240 14 218 Z"
            fill="url(#bqFrameMetallic)"
            stroke="#7A542D"
            strokeWidth="1.1"
          />
          <path
            d="M346 218 C360 238 360 302 346 322 C336 300 338 240 346 218 Z"
            fill="url(#bqFrameMetallic)"
            stroke="#7A542D"
            strokeWidth="1.1"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Dải hoa văn Baroque ngang có bông mẫu đơn đỏ nhung ở giữa chia nhịp các phần thiệp.
 */
export function BaroqueFloralDividerSvg() {
  return (
    <svg
      viewBox="0 0 360 64"
      fill="none"
      aria-hidden="true"
      className="mx-auto block h-auto w-[280px] max-w-full sm:w-[320px]"
    >
      <defs>
        <linearGradient id="bqDivGold" x1="0" y1="32" x2="360" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B88754" />
          <stop offset="50%" stopColor="#FFEBD0" />
          <stop offset="100%" stopColor="#B88754" />
        </linearGradient>
      </defs>
      {/* Hai cánh lá acanthus trải đối xứng */}
      <path
        d="M20 32 C62 18 112 20 156 32 C122 44 68 42 20 32 Z"
        fill="url(#bqDivGold)"
        stroke="#7D562E"
        strokeWidth="1"
      />
      <path
        d="M340 32 C298 18 248 20 204 32 C238 44 292 42 340 32 Z"
        fill="url(#bqDivGold)"
        stroke="#7D562E"
        strokeWidth="1"
      />
      <path d="M36 28 Q78 14 134 26 M324 28 Q282 14 226 26" stroke="#FFF4E0" strokeWidth="1.1" />
      {/* Hoa phụ hai bên */}
      <circle cx="150" cy="31" r="10" fill="#FFF1DC" stroke="#A67A4B" strokeWidth="1" />
      <circle cx="210" cy="31" r="10" fill="#FFF1DC" stroke="#A67A4B" strokeWidth="1" />
      {/* Bông mẫu đơn đỏ nhung trung tâm */}
      <circle cx="180" cy="32" r="18" fill="#6D0A18" stroke="#E4BE8D" strokeWidth="1.2" />
      <circle cx="180" cy="32" r="11" fill="#8E1225" />
      <circle cx="180" cy="32" r="4" fill="#FFDFAF" />
    </svg>
  );
}

/**
 * Nẹp uốn lá vàng mảnh hai bên khung ngày trọng đại (`{19 | THÁNG 12}`).
 */
export function BaroqueDateBracketSvg({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 42 96"
      fill="none"
      aria-hidden="true"
      className="h-20 w-9 shrink-0"
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M30 8 C14 14 14 34 24 44 C10 48 6 50 24 52 C14 62 14 82 30 88"
        stroke="#DFB887"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 22 C16 20 12 28 20 34 M24 74 C16 76 12 68 20 62"
        stroke="#FFEAD0"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="10" cy="48" r="3" fill="#FFDFAF" />
    </svg>
  );
}

/**
 * Biểu tượng nhỏ họa tiết cổ điển trên trục lịch trình Baroque (Máy ảnh, Bánh cưới, Bàn tiệc).
 */
export function BaroqueTimelineIconSvg({ kind }: { kind: 'camera' | 'cake' | 'dining' }) {
  if (kind === 'camera') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 drop-shadow-md" aria-hidden="true">
        <rect x="6" y="14" width="36" height="24" rx="5" fill="#F8E7CE" stroke="#B68B59" strokeWidth="1.5" />
        <path d="M16 14 L20 9 H28 L32 14" fill="#DFBA8A" stroke="#8C6239" strokeWidth="1.3" />
        <circle cx="24" cy="26" r="7.5" fill="#3B1014" stroke="#B68B59" strokeWidth="1.5" />
        <circle cx="24" cy="26" r="3.5" fill="#6F4A38" />
        <circle cx="35" cy="20" r="2" fill="#8C1022" />
      </svg>
    );
  }
  if (kind === 'cake') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 drop-shadow-md" aria-hidden="true">
        <rect x="10" y="32" width="28" height="8" rx="2" fill="#FFF0D8" stroke="#B68B59" strokeWidth="1.4" />
        <rect x="14" y="23" width="20" height="9" rx="2" fill="#F5DFC0" stroke="#B68B59" strokeWidth="1.4" />
        <rect x="18" y="15" width="12" height="8" rx="2" fill="#FFF4E4" stroke="#B68B59" strokeWidth="1.4" />
        <circle cx="24" cy="12" r="2.5" fill="#8C1022" />
        <path d="M18 36 Q24 39 30 36" stroke="#8C1022" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 drop-shadow-md" aria-hidden="true">
      <circle cx="24" cy="26" r="12" fill="#FFF3E0" stroke="#B68B59" strokeWidth="1.5" />
      <circle cx="24" cy="26" r="7" fill="#F2DEC0" stroke="#D1A672" strokeWidth="1" />
      <path d="M7 14 V38 M41 14 V38" stroke="#FFDFAF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="26" r="2.5" fill="#8C1022" />
    </svg>
  );
}

/**
 * Cặp bao lì xì gấm đỏ thêu hoa mẫu đơn kem nhấn mở hộp quà mừng cưới.
 */
export function BaroqueRedEnvelopeGiftTrigger() {
  return (
    <div className="relative mx-auto flex h-56 w-64 items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute h-44 w-44 rounded-full bg-[#FFDFAF]/15 blur-2xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#FFDFAF"
        className="absolute left-12 top-6 h-4 w-4"
        style={{ animation: 'lp-float-soft 3.2s ease-in-out infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#FFDFAF"
        className="absolute right-12 top-12 h-3.5 w-3.5"
        style={{ animation: 'lp-float-soft 3.6s ease-in-out 0.9s infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>

      {/* Bao lì xì bên phải nghiêng nhẹ */}
      <svg
        viewBox="0 0 110 170"
        className="absolute right-12 top-10 h-40 w-28 rotate-[11deg] drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
        style={{ animation: 'lp-float-soft 4.4s ease-in-out 0.6s infinite' }}
      >
        <rect x="6" y="6" width="98" height="158" rx="8" fill="#6F0C18" stroke="#E4BE8D" strokeWidth="1.5" />
        <path d="M6 12 L55 52 L104 12" fill="#8A1021" stroke="#E4BE8D" strokeWidth="1.2" />
        <circle cx="55" cy="112" r="24" fill="#9E1629" stroke="#FFDFAF" strokeWidth="1.1" />
        <circle cx="72" cy="126" r="14" fill="#FFF1DC" />
        <circle cx="55" cy="48" r="8" fill="#FFF1DC" stroke="#8C6239" strokeWidth="1" />
      </svg>

      {/* Bao lì xì chính bên trái nghiêng nhẹ đối xứng */}
      <svg
        viewBox="0 0 120 185"
        className="relative z-10 -ml-10 h-44 w-32 -rotate-[8deg] drop-shadow-[0_18px_30px_rgba(0,0,0,0.65)]"
        style={{ animation: 'lp-float-soft 4s ease-in-out infinite' }}
      >
        <rect x="6" y="6" width="108" height="173" rx="9" fill="#8C1022" stroke="#FFDFAF" strokeWidth="1.8" />
        <path d="M6 12 L60 58 L114 12" fill="#A6182C" stroke="#FFDFAF" strokeWidth="1.4" />
        <circle cx="60" cy="54" r="9" fill="#FFF2DC" stroke="#A67A4B" strokeWidth="1.2" />
        {/* Hoa mẫu đơn thêu nổi */}
        <g transform="translate(52 122)">
          <circle cx="0" cy="0" r="24" fill="#680814" stroke="#E4BE8D" strokeWidth="1.2" />
          <circle cx="20" cy="-16" r="15" fill="#FFF2DC" stroke="#B68B59" strokeWidth="1" />
          <circle cx="22" cy="18" r="16" fill="#E9CFA8" stroke="#8C6239" strokeWidth="1" />
          <circle cx="-16" cy="-14" r="11" fill="#A8182C" />
          <circle cx="0" cy="0" r="7" fill="#FFDFAF" />
        </g>
      </svg>
    </div>
  );
}
