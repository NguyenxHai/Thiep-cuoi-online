'use client';

/**
 * Bộ họa tiết cắt dán giấy cổ điển màu đỏ son & giấy kraft
 * cho mẫu thiệp Vintage Crimson Collage.
 */

export function TornPaperEdge({
  variant = 'crimson-to-kraft',
  className = '',
}: {
  variant?: 'crimson-to-kraft' | 'kraft-to-crimson' | 'white-divider';
  className?: string;
}) {
  const topColor =
    variant === 'crimson-to-kraft'
      ? '#913636'
      : variant === 'kraft-to-crimson'
        ? '#E6D9C7'
        : 'transparent';
  const bottomColor =
    variant === 'crimson-to-kraft'
      ? '#E6D9C7'
      : variant === 'kraft-to-crimson'
        ? '#913636'
        : 'transparent';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative z-10 -my-px w-full select-none overflow-hidden leading-[0] ${className}`}
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 600 40"
        preserveAspectRatio="none"
        className="block h-8 w-full sm:h-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Lớp bóng sợi giấy xé tự nhiên nhỏ mịn */}
        <path
          d="M0 15 L14 11 L26 16 L40 9 L55 15 L68 10 L82 14 L96 8 L112 16 L128 9 L142 15 L158 11 L174 16 L190 8 L206 14 L222 10 L238 17 L254 9 L270 15 L286 10 L302 16 L318 8 L334 15 L350 9 L366 16 L382 11 L398 15 L414 8 L430 16 L446 9 L462 15 L478 10 L494 17 L510 9 L526 15 L542 11 L558 16 L574 9 L588 15 L600 12 L600 40 L0 40 Z"
          fill="#FAF7F3"
          fillOpacity="0.98"
        />
        {/* Mép giấy chuyển nền phía dưới */}
        {bottomColor !== 'transparent' && (
          <path
            d="M0 24 L16 20 L31 25 L48 18 L63 24 L79 20 L95 26 L112 19 L128 24 L145 19 L161 25 L178 20 L195 26 L212 19 L229 25 L246 19 L263 25 L280 20 L297 26 L314 19 L331 24 L348 20 L365 26 L382 19 L399 25 L416 20 L433 26 L450 19 L467 24 L484 20 L501 26 L518 19 L535 25 L552 20 L569 25 L586 19 L600 24 L600 40 L0 40 Z"
            fill={bottomColor}
          />
        )}
      </svg>
    </div>
  );
}

export function KraftRulerColumn({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 24 }, (_, idx) => idx);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-45 ${className}`}
    >
      <svg
        viewBox="0 0 28 240"
        className="h-full w-6"
        xmlns="http://www.w3.org/2000/svg"
      >
        {ticks.map((idx) => {
          const y = 6 + idx * 10;
          const isMajor = idx % 5 === 0;
          return (
            <line
              key={idx}
              x1="0"
              y1={y}
              x2={isMajor ? 22 : 11}
              y2={y}
              stroke="#6B4D36"
              strokeWidth={isMajor ? 1.5 : 1}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function BotanicalLineSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 190"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="#F5EDED" strokeOpacity="0.58" strokeWidth="1.2" strokeLinecap="round">
        <path d="M58 178 C66 130 78 88 94 24" />
        <path d="M72 118 C54 100 42 86 26 70" />
        <path d="M84 72 C96 62 106 54 114 40" />
        <ellipse cx="22" cy="64" rx="18" ry="8" transform="rotate(-38 22 64)" />
        <ellipse cx="48" cy="48" rx="16" ry="7" transform="rotate(-14 48 48)" />
        <ellipse cx="95" cy="24" rx="15" ry="7" transform="rotate(30 95 24)" />
        <ellipse cx="106" cy="96" rx="16" ry="7" transform="rotate(-12 106 96)" />
        <circle cx="38" cy="22" r="10" strokeDasharray="3 3" />
      </g>
    </svg>
  );
}

export function KraftTapeHeading({
  topText,
  bottomText,
  middleWhisper,
  align = 'left',
}: {
  topText: string;
  bottomText: string;
  middleWhisper?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div
      className={`relative flex flex-col ${
        align === 'center' ? 'items-center' : 'items-start'
      }`}
    >
      <div
        className="relative inline-block px-5 py-2 shadow-sm"
        style={{
          backgroundColor: '#D6C4AA',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(145,54,54,0.03) 0px, rgba(145,54,54,0.03) 2px, transparent 2px, transparent 6px)',
          clipPath:
            'polygon(0% 8%, 3% 0%, 97% 4%, 100% 16%, 98% 88%, 95% 100%, 4% 94%, 1% 78%)',
          transform: 'rotate(-5deg)',
        }}
      >
        <span className="font-sans text-3xl font-black uppercase tracking-[0.14em] text-[#913636] sm:text-4xl">
          {topText}
        </span>
      </div>

      {middleWhisper && (
        <span className="my-1 font-sans text-xs font-extrabold uppercase tracking-[0.28em] text-[#C8B296]">
          {middleWhisper}
        </span>
      )}

      <div
        className="-mt-2 ml-16 inline-block px-5 py-1.5 shadow-sm"
        style={{
          backgroundColor: '#DFCFBA',
          clipPath:
            'polygon(2% 10%, 98% 0%, 100% 82%, 96% 100%, 2% 96%, 0% 24%)',
          transform: 'rotate(2.5deg)',
        }}
      >
        <span className="font-sans text-3xl font-black uppercase tracking-[0.16em] text-[#913636] sm:text-4xl">
          {bottomText}
        </span>
      </div>
    </div>
  );
}

export function CurvedSketchArrow({
  flipX = false,
  className = '',
}: {
  flipX?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 70 46"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="8" cy="24" r="2.2" fill="#913636" />
      <path
        d="M14 14 C34 2, 54 12, 48 36"
        stroke="#913636"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M39 29 L48 39 L58 29"
        stroke="#913636"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RedPushpinSticker({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      fill="none"
      className={`pointer-events-none select-none drop-shadow-md ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M25 34 L12 52 L29 37 Z" fill="#8C8C8C" />
      <ellipse cx="29" cy="28" rx="14" ry="12" fill="#A51B1B" />
      <ellipse cx="32" cy="22" rx="11" ry="10" fill="#DC2626" />
      <ellipse cx="36" cy="14" rx="12" ry="9" fill="#EF4444" />
      <ellipse cx="33" cy="11" rx="4.5" ry="2.2" fill="#FCA5A5" fillOpacity="0.65" />
    </svg>
  );
}

export function MetalBinderClip({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 74 74"
      fill="none"
      className={`pointer-events-none select-none drop-shadow ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M27 36 L21 15 C19 8 28 5 35 12 L42 20"
        stroke="#7A7A7A"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M47 36 L53 15 C55 8 46 5 39 12 L32 20"
        stroke="#525252"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="10" y="34" width="54" height="32" rx="4" fill="#2A2626" fillOpacity="0.92" />
      <rect x="10" y="54" width="54" height="10" rx="2" fill="#463E3E" fillOpacity="0.85" />
    </svg>
  );
}

export function MetalPaperclip({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 82"
      fill="none"
      className={`pointer-events-none select-none drop-shadow-sm ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17 18 L17 58 C17 67 29 67 29 58 L29 14 C29 5 11 5 11 16 L11 63 C11 75 35 75 35 63 L35 22"
        stroke="#737373"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M18 18 L18 57 C18 64 28 64 28 57 L28 15"
        stroke="#D4D4D4"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FilmstripNegativeOverlay({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 68"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="0" y="0" width="180" height="68" fill="#181212" fillOpacity="0.82" />
      {Array.from({ length: 12 }, (_, idx) => (
        <rect key={`t-${idx}`} x={6 + idx * 14.5} y="4" width="8" height="6" rx="1" fill="#F5EDED" fillOpacity="0.72" />
      ))}
      {Array.from({ length: 12 }, (_, idx) => (
        <rect key={`b-${idx}`} x={6 + idx * 14.5} y="58" width="8" height="6" rx="1" fill="#F5EDED" fillOpacity="0.72" />
      ))}
      <rect x="10" y="14" width="46" height="40" stroke="#F5EDED" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
      <rect x="66" y="14" width="46" height="40" stroke="#F5EDED" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
      <rect x="122" y="14" width="46" height="40" stroke="#F5EDED" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function WatercolorHeartMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 40"
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M23 36 C19 32 5 22 4 12 C3 6 9 2 15 4 C19 5.5 22 8.5 23 11 C24 8.5 27 5.5 31 4 C37 2 43 6 42 12 C41 22 27 32 23 36 Z"
        fill="#D63B3B"
        fillOpacity="0.85"
      />
      <path
        d="M23 33 C19 29 7 20 6 12 C5.5 7.5 10 4.5 15 6 C18.5 7 21.5 9.5 23 12 C24.5 9.5 27.5 7 31 6 C36 4.5 40.5 7.5 40 12 C39 20 27 29 23 33 Z"
        fill="none"
        stroke="#913636"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
    </svg>
  );
}

export function VintageMapCard({
  venueName,
  address,
  mapUrl,
}: {
  venueName: string;
  address: string;
  mapUrl: string;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[335px]">
      {/* Khung ô bàn cờ nhỏ bên cạnh phải giống mẫu */}
      <div
        aria-hidden="true"
        className="vc-checker-strip pointer-events-none absolute -right-5 -top-3 bottom-4 w-8 opacity-65"
      />

      <div className="relative bg-[#CBB394] p-4 shadow-md">
        <div className="relative overflow-hidden rounded-2xl border-[3px] border-[#913636] bg-[#EAE6DF] shadow-inner">
          {/* Bản đồ minh họa sắc độ nhã nhặn không phụ thuộc dịch vụ bên ngoài */}
          <svg
            viewBox="0 0 320 220"
            className="block h-[220px] w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="320" height="220" fill="#EAE6DF" />
            <path d="M-20 45 L110 82 L220 28 L340 60" stroke="#DDD6CA" strokeWidth="14" fill="none" />
            <path d="M40 -10 L110 112 L92 240" stroke="#DDD6CA" strokeWidth="12" fill="none" />
            <path d="M180 -10 L215 110 L268 235" stroke="#DDD6CA" strokeWidth="10" fill="none" />
            <path d="M-10 198 C90 165, 190 128, 340 42" stroke="#9FC2DF" strokeWidth="13" fill="none" />
            <path d="M0 132 L170 115 L320 144" stroke="#F8F5EE" strokeWidth="7" fill="none" />
            <rect x="202" y="138" width="68" height="42" rx="10" fill="#CDE5C4" fillOpacity="0.85" />
            <rect x="38" y="42" width="54" height="36" rx="8" fill="#DFD7CC" fillOpacity="0.75" />

            {/* Ghim đỏ vị trí tiệc cưới */}
            <g transform="translate(128 76)">
              <ellipse cx="14" cy="36" rx="10" ry="4" fill="#913636" fillOpacity="0.22" />
              <path
                d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 C14 36 28 24.5 28 14 C28 6.3 21.7 0 14 0 Z"
                fill="#D63B3B"
              />
              <circle cx="14" cy="14" r="5" fill="#FFFDF9" />
            </g>
          </svg>

          {/* Nhãn tên địa điểm bên cạnh ghim */}
          <div className="pointer-events-none absolute left-[146px] right-2.5 top-[72px] rounded-md bg-white/90 px-2 py-1.5 text-left shadow-sm backdrop-blur-[2px]">
            <p className="line-clamp-2 text-[10.5px] font-bold leading-tight text-[#913636]">
              {venueName}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-tight text-[#5B3A3A]">{address}</p>
          </div>

          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-white/95 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] shadow transition hover:bg-white"
          >
            <span>Mở bản đồ</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3 w-3" aria-hidden="true">
              <path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5" />
            </svg>
          </a>

          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-1 text-xs font-semibold text-[#5B1F1F] shadow-md transition hover:scale-105"
          >
            Chỉ đường
          </a>
        </div>
      </div>
    </div>
  );
}

export function DoubleHappinessClosingArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative mx-auto h-52 w-52 select-none ${className}`}>
      {/* Chữ Song Hỷ đỏ trầm làm nền phía sau */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="#B94141" fillOpacity="0.88">
          <rect x="44" y="18" width="16" height="162" rx="4" />
          <rect x="140" y="18" width="16" height="162" rx="4" />
          <rect x="24" y="34" width="60" height="14" rx="4" />
          <rect x="116" y="34" width="60" height="14" rx="4" />
          <rect x="18" y="64" width="164" height="14" rx="4" />
          <rect x="34" y="92" width="132" height="14" rx="4" />
          <rect x="18" y="122" width="164" height="14" rx="4" />
          <rect x="28" y="150" width="54" height="14" rx="4" />
          <rect x="118" y="150" width="54" height="14" rx="4" />
        </g>

        {/* Đôi cô dâu chú rể chibi vui vẻ ở phía trước */}
        <g transform="translate(26 24)">
          {/* Cô dâu váy trắng */}
          <path d="M52 86 C36 96 26 128 32 148 L72 148 C78 128 68 96 52 86 Z" fill="#FFFDF9" stroke="#C89F9C" strokeWidth="2" />
          <circle cx="52" cy="54" r="24" fill="#FFE0D6" />
          <path d="M29 48 C28 28 76 26 75 48 C65 36 38 36 29 48 Z" fill="#3B2422" />
          <path d="M40 24 L52 34 L40 40 Z" fill="#FCA5A5" />
          <path d="M64 24 L52 34 L64 40 Z" fill="#FCA5A5" />
          <circle cx="43" cy="54" r="2.3" fill="#2A1A1A" />
          <circle cx="61" cy="54" r="2.3" fill="#2A1A1A" />
          <path d="M48 63 Q52 67 56 63" stroke="#C94A4A" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Chú rể vest đen */}
          <path d="M84 74 L120 74 L124 128 L80 128 Z" fill="#292427" />
          <rect x="96" y="74" width="12" height="22" fill="#FFFDF9" />
          <path d="M97 78 L102 82 L107 78 Z" fill="#913636" />
          <rect x="85" y="128" width="12" height="28" fill="#292427" />
          <rect x="106" y="128" width="12" height="28" fill="#292427" />
          <circle cx="102" cy="46" r="23" fill="#FAD5C8" />
          <path d="M79 42 C79 20 125 20 125 42 C115 30 89 30 79 42 Z" fill="#261F22" />
          <circle cx="94" cy="46" r="2.3" fill="#2A1A1A" />
          <circle cx="110" cy="46" r="2.3" fill="#2A1A1A" />
          <path d="M98 55 Q102 59 106 55" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M120 82 L144 58" stroke="#292427" strokeWidth="8" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
