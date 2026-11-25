'use client';

/**
 * Bộ họa tiết Đỏ Vàng Chữ Hỷ - Song Long Vân Mây & Phong Bì Niêm Phong Sáp Đỏ.
 */

export function RoyalDragonGoldBand({
  flipped = false,
  className = '',
}: {
  flipped?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden bg-[#882925] select-none ${className}`}
      style={flipped ? { transform: 'scaleY(-1)' } : undefined}
    >
      <svg
        viewBox="0 0 600 92"
        preserveAspectRatio="none"
        className="block h-16 w-full sm:h-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="600" height="92" fill="#882925" />
        {/* Vân rồng phượng vàng kim tinh xảo */}
        <g stroke="#D9A86C" strokeOpacity="0.42" strokeWidth="1.6" fill="none" strokeLinecap="round">
          {/* Chữ Thọ / Song Hỷ tròn chính giữa */}
          <circle cx="300" cy="46" r="24" />
          <circle cx="300" cy="46" r="18" strokeOpacity="0.3" />
          <path d="M291 34 H309 M291 58 H309 M300 26 V66 M280 46 H320" />
          {/* Đám mây cát tường & Rồng chầu hai bên */}
          <path d="M16 74 C48 24, 118 28, 170 68 C192 84, 224 72, 248 48" />
          <path d="M28 56 C62 38, 108 58, 148 36 C176 20, 206 34, 232 20" />
          <path d="M584 74 C552 24, 482 28, 430 68 C408 84, 376 72, 352 48" />
          <path d="M572 56 C538 38, 492 58, 452 36 C424 20, 394 34, 368 20" />
          {/* Đường vảy rồng nhấn nhẹ */}
          <path d="M84 44 Q96 30 108 44 Q120 30 132 44 Q144 30 156 44" strokeOpacity="0.3" />
          <path d="M444 44 Q456 30 468 44 Q480 30 492 44 Q504 30 516 44" strokeOpacity="0.3" />
          {/* Gợn sóng mây hai góc */}
          <path d="M188 18 C196 10, 212 10, 218 20 C226 14, 238 18, 240 26" />
          <path d="M412 18 C404 10, 388 10, 382 20 C374 14, 362 18, 360 26" />
        </g>
        <line x1="0" y1="89" x2="600" y2="89" stroke="#E5BA7D" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function DoubleHappinessCrest({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 88"
      className={`select-none drop-shadow-md ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Viền trắng nổi bật */}
      <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round">
        <rect x="14" y="10" width="60" height="68" rx="4" />
      </g>
      {/* Nét chữ Song Hỷ đỏ thẫm chuẩn cân đối */}
      <g fill="#7C1C1A">
        <rect x="22" y="12" width="10" height="64" rx="1.5" />
        <rect x="56" y="12" width="10" height="64" rx="1.5" />
        <rect x="13" y="21" width="28" height="7.5" rx="1.5" />
        <rect x="47" y="21" width="28" height="7.5" rx="1.5" />
        <rect x="10" y="39" width="68" height="8" rx="1.5" />
        <rect x="15" y="58" width="25" height="7.5" rx="1.5" />
        <rect x="48" y="58" width="25" height="7.5" rx="1.5" />
      </g>
    </svg>
  );
}

export function SolidHeartCalendarBadge({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 32"
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18 30 C14.5 26.8 3 18.2 2.5 9.8 C2 4.5 6.4 1.2 11.4 2.5 C14.4 3.3 16.8 5.6 18 8.2 C19.2 5.6 21.6 3.3 24.6 2.5 C29.6 1.2 34 4.5 33.5 9.8 C33 18.2 21.5 26.8 18 30 Z"
        fill="#680E0E"
      />
    </svg>
  );
}

export function BotanicalWaxEnvelopeArtwork({ className = '' }: { className?: string }) {
  return (
    <div className={`relative mx-auto flex h-64 w-72 items-center justify-center select-none ${className}`}>
      {/* Cành lá hoa nhỏ nét mảnh đỏ son tỏa quanh phong bì */}
      <svg
        aria-hidden="true"
        viewBox="0 0 300 250"
        className="h-full w-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="#882925" strokeOpacity="0.65" strokeWidth="1.3" fill="none" strokeLinecap="round">
          {/* Cành trên phải */}
          <path d="M186 78 C202 48, 226 28, 250 18" />
          <ellipse cx="212" cy="40" rx="9" ry="4" transform="rotate(-38 212 40)" />
          <ellipse cx="232" cy="30" rx="8" ry="3.5" transform="rotate(-24 232 30)" />
          <circle cx="246" cy="44" r="3" fill="#882925" fillOpacity="0.25" />

          {/* Cành trái */}
          <path d="M74 110 C42 96, 26 78, 18 54" />
          <ellipse cx="42" cy="84" rx="10" ry="4" transform="rotate(32 42 84)" />
          <ellipse cx="28" cy="68" rx="9" ry="3.5" transform="rotate(52 28 68)" />
          <circle cx="52" cy="58" r="3.5" />
          <circle cx="32" cy="112" r="4" />

          {/* Cành dưới trái */}
          <path d="M98 188 C74 206, 48 220, 26 226" />
          <ellipse cx="64" cy="204" rx="10" ry="4" transform="rotate(-24 64 204)" />
          <ellipse cx="44" cy="216" rx="9" ry="3.5" transform="rotate(-12 44 216)" />

          {/* Cành phải giữa */}
          <path d="M234 148 C258 142, 276 130, 288 112" />
          <ellipse cx="262" cy="136" rx="10" ry="4" transform="rotate(-22 262 136)" />
          <circle cx="272" cy="154" r="3.5" />
        </g>

        {/* Phong bì đỏ sẫm nghiêng -9 độ kèm con dấu sáp đỏ dập nổi */}
        <g transform="translate(56 54) rotate(-9 96 68)">
          <rect
            x="6"
            y="8"
            width="180"
            height="120"
            rx="5"
            fill="#681214"
            opacity="0.16"
            transform="translate(4 7)"
          />
          <rect x="4" y="4" width="184" height="122" rx="4" fill="#8D1622" />
          <path d="M4 4 L96 76 L188 4 Z" fill="#9E1C29" />
          <path d="M4 126 L76 64 L116 64 L188 126 Z" fill="#7D121D" />
          <path d="M4 4 L76 66 L4 126 Z" fill="#861420" />
          <path d="M188 4 L116 66 L188 126 Z" fill="#861420" />
          <path d="M4 4 L96 76 L188 4" stroke="#600B13" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />

          {/* Con dấu sáp tròn chính giữa */}
          <g transform="translate(96 70)">
            <circle cx="0" cy="0" r="18" fill="#6D1019" stroke="#53080F" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="13" fill="#7E1621" stroke="#5E0C15" strokeWidth="1.2" />
            <ellipse cx="-5" cy="-5" rx="4" ry="2.2" fill="#FFFFFF" fillOpacity="0.18" transform="rotate(-25 -5 -5)" />
          </g>
        </g>
      </svg>
    </div>
  );
}
