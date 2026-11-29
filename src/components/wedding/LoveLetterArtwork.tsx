'use client';

/**
 * Dải dây đèn cổ tích vẽ nét tay uốn lượn phía trên cùng tấm thiệp.
 */
export function LoveLetterStringLights() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 110"
      fill="none"
      className="pointer-events-none mx-auto -mt-2 w-full max-w-[440px] select-none"
    >
      {/* Dây uốn thứ nhất */}
      <path d="M-10 8 Q95 72 218 6" stroke="#3E3A37" strokeWidth="1.8" />
      <path d="M202 6 Q320 74 430 10" stroke="#3E3A37" strokeWidth="1.8" />
      <path d="M-10 38 Q78 88 164 4" stroke="#3E3A37" strokeWidth="1.4" strokeOpacity="0.7" />
      <path d="M262 6 Q345 92 430 38" stroke="#3E3A37" strokeWidth="1.4" strokeOpacity="0.7" />

      {/* Bóng đèn tròn nhỏ chạy dọc dây */}
      {[
        [24, 24],
        [56, 37],
        [92, 41],
        [128, 36],
        [164, 24],
        [192, 13],
        [232, 18],
        [266, 34],
        [304, 41],
        [342, 40],
        [378, 30],
        [404, 18],
        [32, 54],
        [68, 56],
        [106, 46],
        [318, 49],
        [356, 57],
        [394, 52],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <circle
            cx={cx}
            cy={cy}
            r="5.5"
            fill="#FFF7DC"
            stroke="#3E3A37"
            strokeWidth="1.5"
          />
          <circle cx={cx} cy={cy} r="2.2" fill="#F0D497" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Hai ly rượu chạm nhẹ chúc mừng màu đỏ rượu vang có nhịp rung dịu dàng.
 */
export function ClinkingGlassesEmblem() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 88 78"
      fill="none"
      className="mx-auto h-14 w-16 select-none"
      style={{ animation: 'zen-glass-clink 3.6s ease-in-out infinite' }}
    >
      {/* Tia sáng trên hai ly */}
      <path d="M44 6 V14 M36 10 L39 16 M52 10 L49 16" stroke="#980404" strokeWidth="1.6" strokeLinecap="round" />
      {/* Ly trái nghiêng phải */}
      <g transform="translate(26 42) rotate(18)">
        <path
          d="M-9 -20 H9 L7 2 C6 9 -6 9 -7 2 Z"
          fill="#980404"
          fillOpacity="0.14"
          stroke="#980404"
          strokeWidth="1.7"
        />
        <line x1="0" y1="8" x2="0" y2="24" stroke="#980404" strokeWidth="1.7" />
        <line x1="-8" y1="24" x2="8" y2="24" stroke="#980404" strokeWidth="1.7" strokeLinecap="round" />
      </g>
      {/* Ly phải nghiêng trái */}
      <g transform="translate(62 42) rotate(-18)">
        <path
          d="M-9 -20 H9 L7 2 C6 9 -6 9 -7 2 Z"
          fill="#980404"
          fillOpacity="0.14"
          stroke="#980404"
          strokeWidth="1.7"
        />
        <line x1="0" y1="8" x2="0" y2="24" stroke="#980404" strokeWidth="1.7" />
        <line x1="-8" y1="24" x2="8" y2="24" stroke="#980404" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Dải phân cách nét mực lượn sóng kèm nơ nhỏ ở giữa.
 */
export function HandDrawnRibbonDivider() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 380 42"
      fill="none"
      className="mx-auto my-2 w-full max-w-[360px] select-none"
    >
      <path
        d="M14 22 Q70 28 128 21 Q156 18 175 21"
        stroke="#424242"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M205 21 Q235 17 268 23 Q318 29 366 19"
        stroke="#424242"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Nơ nhỏ ở giữa */}
      <path
        d="M190 21 C182 11 168 12 171 21 C174 28 184 24 190 21 Z"
        stroke="#424242"
        strokeWidth="1.8"
        fill="#FFF7EB"
      />
      <path
        d="M190 21 C198 11 212 12 209 21 C206 28 196 24 190 21 Z"
        stroke="#424242"
        strokeWidth="1.8"
        fill="#FFF7EB"
      />
      <circle cx="190" cy="21" r="3" fill="#424242" />
      <path d="M188 23 L182 34 M192 23 L198 34" stroke="#424242" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bàn tiệc tối lãng mạn vẽ nét mực (nến, chai vang, ly rượu, đĩa mì Ý) đặt dưới chân ảnh cưới.
 */
export function CandlelitDinnerTableSketch() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 175"
      fill="none"
      className="pointer-events-none relative z-20 -mt-8 w-full max-w-[420px] select-none"
    >
      {/* Mặt bàn nét mực vẽ tay */}
      <path d="M22 108 Q210 100 398 110" stroke="#2D2A28" strokeWidth="2.2" strokeLinecap="round" />

      {/* Chai rượu trái */}
      <path
        d="M44 106 V68 C44 58 53 50 53 38 V26 H65 V38 C65 50 74 58 74 68 V106 Z"
        fill="#F8EFE8"
        stroke="#2D2A28"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M46 72 H72 V98 H46 Z" fill="#2D2A28" fillOpacity="0.12" />

      {/* Cây nến trái */}
      <path d="M104 106 L108 58 H118 L122 106" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="2" />
      <path d="M113 42 C110 34 116 28 113 22 C119 28 120 36 113 42 Z" fill="#F0D497" stroke="#2D2A28" strokeWidth="1.4" />
      <ellipse cx="113" cy="108" rx="14" ry="3" fill="#2D2A28" />

      {/* Ly rượu lớn ở giữa trái */}
      <path
        d="M150 52 H182 L177 80 C174 88 158 88 155 80 Z"
        fill="#F8EFE8"
        stroke="#2D2A28"
        strokeWidth="2.1"
      />
      <path d="M153 68 Q166 72 179 68 L177 80 C174 87 158 87 155 80 Z" fill="#2D2A28" fillOpacity="0.72" />
      <line x1="166" y1="86" x2="166" y2="112" stroke="#2D2A28" strokeWidth="2.1" />
      <ellipse cx="166" cy="113" rx="12" ry="3" stroke="#2D2A28" strokeWidth="1.8" />

      {/* Chai vang giữa */}
      <path
        d="M202 108 V58 C202 48 210 40 210 26 V14 H224 V26 C224 40 232 48 232 58 V108 Z"
        fill="#F8EFE8"
        stroke="#2D2A28"
        strokeWidth="2.3"
      />
      <rect x="204" y="64" width="26" height="24" stroke="#2D2A28" strokeWidth="1.4" />

      {/* Ly cocktail & ly champagne phải */}
      <path d="M244 68 H274 L268 88 C265 94 253 94 250 88 Z" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="2" />
      <line x1="259" y1="92" x2="259" y2="114" stroke="#2D2A28" strokeWidth="2" />
      <ellipse cx="259" cy="115" rx="10" ry="2.5" stroke="#2D2A28" strokeWidth="1.6" />

      <path d="M282 54 H304 L300 78 C298 84 288 84 286 78 Z" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="1.8" />
      <line x1="293" y1="83" x2="293" y2="108" stroke="#2D2A28" strokeWidth="1.8" />

      {/* Cây nến phải */}
      <path d="M326 108 L330 48 H338 L342 108" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="2" />
      <path d="M334 32 C331 24 337 18 334 12 C340 18 341 26 334 32 Z" fill="#F0D497" stroke="#2D2A28" strokeWidth="1.4" />
      <ellipse cx="334" cy="110" rx="13" ry="3" fill="#2D2A28" />

      {/* Ly vang ngoài cùng bên phải */}
      <path d="M364 56 H392 L387 82 C384 89 372 89 369 82 Z" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="2" />
      <line x1="378" y1="88" x2="378" y2="112" stroke="#2D2A28" strokeWidth="2" />
      <ellipse cx="378" cy="113" rx="11" ry="2.8" stroke="#2D2A28" strokeWidth="1.7" />

      {/* Đĩa đồ ăn nét vẽ tay trên tiền cảnh */}
      <ellipse cx="116" cy="144" rx="44" ry="13" fill="#F8EFE8" stroke="#2D2A28" strokeWidth="2" />
      <path d="M84 141 Q102 128 118 139 Q136 130 148 142" stroke="#2D2A28" strokeWidth="1.8" />
      <path d="M90 145 Q116 135 142 146" stroke="#2D2A28" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Hình vẽ tay chai sâm panh bật nút bung hoa và bọt mừng lễ cưới.
 */
export function ChampagnePopSketch() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 190"
      fill="none"
      className="w-36 select-none sm:w-44"
    >
      {/* Chai sâm panh nghiêng */}
      <g transform="translate(46 132) rotate(32)">
        <path
          d="M-13 38 V-8 C-13 -18 -7 -26 -6 -40 V-56 H6 V-40 C7 -26 13 -18 13 -8 V38 Z"
          fill="#FFFDF8"
          stroke="#2D2A28"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect x="-8" y="-8" width="16" height="22" stroke="#2D2A28" strokeWidth="1.4" />
        <line x1="-10" y1="26" x2="10" y2="26" stroke="#2D2A28" strokeWidth="1.6" />
      </g>

      {/* Bọt hoa bung lên */}
      <g stroke="#2D2A28" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="88" cy="68" r="5" />
        <circle cx="106" cy="52" r="7" />
        <circle cx="126" cy="40" r="4" />
        <circle cx="72" cy="46" r="4.5" />
        <circle cx="132" cy="66" r="6" />
        <path d="M92 40 L96 34 M114 28 L120 22 M76 28 L72 20 M142 48 L150 44" />
        <path d="M104 72 C108 66 116 68 114 75 C112 80 104 78 104 72 Z" />
        <path d="M118 82 L123 76 L128 82 L123 88 Z" />
      </g>
      <text
        x="105"
        y="62"
        textAnchor="middle"
        fill="#2D2A28"
        fontSize="11"
        fontStyle="italic"
        fontFamily="'Times New Roman', Times, serif"
        transform="rotate(-18 105 62)"
      >
        Our Wedding
      </text>
    </svg>
  );
}

/**
 * Chi tiết dấu vân tay hình trái tim màu đỏ rượu vang đánh dấu ngày trọng đại trên tờ lịch.
 */
export function FingerprintHeartStamp() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 40"
      fill="none"
      className="pointer-events-none h-9 w-10 select-none"
    >
      <path
        d="M22 36 C11 28 4 21 4 12.5 C4 7.5 8 4 12.8 4 C16.4 4 19.6 6.2 22 9.4 C24.4 6.2 27.6 4 31.2 4 C36 4 40 7.5 40 12.5 C40 21 33 28 22 36 Z"
        fill="#B91C1C"
        fillOpacity="0.2"
        stroke="#980404"
        strokeWidth="1.6"
      />
      <path
        d="M22 31.5 C13.5 25 8.5 19.5 8.5 13 C8.5 9.8 11 7.6 14 7.6 C16.6 7.6 19.2 9.4 22 12.8 C24.8 9.4 27.4 7.6 30 7.6 C33 7.6 35.5 9.8 35.5 13 C35.5 19.5 30.5 25 22 31.5 Z"
        stroke="#980404"
        strokeWidth="1.3"
        strokeDasharray="3 2"
      />
      <path
        d="M22 26.5 C16.5 22 13 17.8 13 13.8 C13 11.8 14.5 10.6 16.4 10.6 C18.2 10.6 20 12 22 14.8 C24 12 25.8 10.6 27.6 10.6 C29.5 10.6 31 11.8 31 13.8 C31 17.8 27.5 22 22 26.5 Z"
        stroke="#980404"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Dải dây nơ đỏ mảnh trang trí góc dưới dải ảnh nền xanh olive dịu.
 */
export function CrimsonRibbonLoopSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 85"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M68 42 C46 14 14 22 18 42 C22 60 54 52 68 42 Z"
        stroke="#980404"
        strokeWidth="2.2"
      />
      <path
        d="M68 42 C82 14 98 20 92 40 C86 56 74 48 68 42 Z"
        stroke="#980404"
        strokeWidth="2.2"
      />
      <path d="M68 42 L56 76 M68 42 L84 74" stroke="#980404" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Con dấu sáp kem nổi họa tiết lá dùng ở chính giữa hai cánh cửa mở thiệp màu vàng rêu.
 */
export function OliveDoorWaxSealSvg() {
  return (
    <svg viewBox="0 0 120 120" fill="none" className="h-full w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.3)]">
      <defs>
        <radialGradient id="waxCreamGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FBF4E4" />
          <stop offset="65%" stopColor="#EADBC1" />
          <stop offset="100%" stopColor="#CEBA9A" />
        </radialGradient>
      </defs>
      {/* Viền sáp uốn lượn tự nhiên */}
      <path
        d="M60 8 C71 8 78 13 88 15 C97 17 104 26 106 36 C108 46 112 52 111 63 C110 74 105 81 101 91 C97 101 87 106 77 108 C67 110 61 113 51 111 C41 109 32 104 24 97 C16 90 12 81 10 70 C8 59 10 49 14 39 C18 29 25 20 35 15 C45 10 51 8 60 8 Z"
        fill="url(#waxCreamGrad)"
      />
      <circle cx="60" cy="60" r="38" stroke="#BDA989" strokeWidth="1.8" />
      <circle cx="60" cy="60" r="34" stroke="#F8EED8" strokeWidth="1" strokeOpacity="0.8" />
      {/* Hoa văn dập nổi nhẹ trên mặt sáp */}
      <g stroke="#9F8B6D" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.85">
        <path d="M40 66 C48 48 64 42 80 48" />
        <path d="M44 74 C54 62 72 60 82 70" />
        <path d="M54 44 C56 58 54 74 48 84" />
        <path d="M68 42 C66 56 68 70 74 82" />
        <circle cx="60" cy="60" r="6" fill="#E8D8BA" />
      </g>
    </svg>
  );
}
