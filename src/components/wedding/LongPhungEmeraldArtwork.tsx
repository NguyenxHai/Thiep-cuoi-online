'use client';

/**
 * Con dấu tròn vàng cổ khắc chữ Thọ cách điệu cho màn hình mở thiệp Long Phụng Xanh.
 */
export function LongPhungEmeraldCrest() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#E9CE9E] shadow-[0_0_26px_rgba(233,206,158,0.42)]">
      <svg viewBox="0 0 64 64" fill="none" className="h-11 w-11" aria-hidden="true">
        <circle cx="32" cy="32" r="24" stroke="#162614" strokeWidth="1.6" />
        <g stroke="#162614" strokeWidth="2.1" strokeLinecap="square">
          <path d="M16 32 H48 M32 14 V50" />
          <path d="M21 20 H28 V28 H21 M43 20 H36 V28 H43" />
          <path d="M21 44 H28 V36 H21 M43 44 H36 V36 H43" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Tranh khắc nét mảnh Rồng (trái) & Phượng (phải) màu vàng cổ trên nền xanh lục bảo (#162614).
 */
export function EmeraldDragonPhoenixIllustration({
  opacityClass = 'opacity-40',
}: {
  opacityClass?: string;
}) {
  return (
    <svg
      viewBox="0 0 460 440"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${opacityClass}`}
    >
      {/* RỒNG CUỘN BÊN TRÁI */}
      <g stroke="#D9BC86" strokeLinecap="round" strokeLinejoin="round">
        {/* Đầu rồng quay sang phải hướng vào trung tâm */}
        <path d="M98 78 C114 54 148 52 164 66 C150 76 152 88 168 92 C148 106 116 106 98 88" strokeWidth="1.5" />
        <path d="M104 62 Q82 32 58 24 M112 58 Q96 28 76 18 M160 72 Q178 66 190 74" strokeWidth="1.2" />
        <circle cx="136" cy="70" r="2.6" fill="#D9BC86" />
        {/* Thân rồng uốn lượn chữ S kèm vây lưng và vảy */}
        <path
          d="M96 96 C62 126 56 178 96 212 C136 244 152 288 122 328 C96 364 56 378 38 410"
          strokeWidth="1.8"
        />
        <path
          d="M122 104 C88 134 84 176 122 206 C164 240 176 292 146 336 C122 370 84 390 66 420"
          strokeWidth="1.4"
        />
        {/* Gai vây sống lưng & vuốt rồng */}
        <path d="M74 146 L52 142 M68 168 L44 170 M140 248 L166 244 M154 274 L178 278 M124 316 L146 328" strokeWidth="1.15" />
        <path d="M132 148 C154 144 166 154 162 168 M152 152 L170 152 M156 160 L172 166" strokeWidth="1.2" />
        <path d="M96 270 C74 278 64 294 74 308 M74 290 L56 294 M78 298 L62 308" strokeWidth="1.2" />
        {/* Họa tiết vảy nhỏ dọc thân */}
        <path d="M84 134 Q96 142 104 132 M78 162 Q92 170 100 158 M118 228 Q132 234 140 222 M138 264 Q150 270 156 258 M116 322 Q128 326 134 314" strokeWidth="0.95" opacity="0.7" />
        {/* Đuôi rồng xòe */}
        <path d="M44 406 L16 426 M52 414 L34 434 M60 416 L54 436" strokeWidth="1.2" />
      </g>

      {/* PHƯỢNG HOÀNG SẢI CÁNH BÊN PHẢI */}
      <g stroke="#D9BC86" strokeLinecap="round" strokeLinejoin="round">
        {/* Mào & đầu chim phượng hướng sang trái */}
        <path d="M312 86 C296 72 280 76 268 82 C282 90 294 98 308 98" strokeWidth="1.5" />
        <path d="M306 76 C310 50 326 32 346 28 M316 74 C324 52 340 42 356 42 M324 78 C338 64 352 60 364 62" strokeWidth="1.2" />
        <circle cx="294" cy="84" r="2.2" fill="#D9BC86" />
        {/* Cổ và thân phượng mảnh thanh tao */}
        <path d="M308 98 C320 130 318 176 296 218 C282 246 288 286 312 314" strokeWidth="1.6" />
        <path d="M326 98 C346 136 346 184 328 226 C318 252 322 288 340 314" strokeWidth="1.4" />
        {/* Cánh lớn giương cao bên phải */}
        <path d="M342 134 C378 82 418 52 444 48 C432 82 412 114 388 144 C412 132 430 120 442 108 C428 144 404 170 366 194" strokeWidth="1.5" />
        <path d="M346 156 C378 146 408 134 430 120 M350 176 C384 170 410 160 426 146" strokeWidth="1" opacity="0.75" />
        {/* Lông cổ xếp lớp */}
        <path d="M308 134 Q320 144 332 132 M304 156 Q318 168 332 154 M298 182 Q314 194 330 180" strokeWidth="1" opacity="0.7" />
        {/* Đuôi phượng dài mềm mại */}
        <path d="M324 308 C354 338 386 368 416 418" strokeWidth="1.5" />
        <path d="M312 312 C332 348 352 384 374 426" strokeWidth="1.4" />
        <path d="M300 310 C306 352 312 390 326 430" strokeWidth="1.4" />
        <path d="M396 382 C408 386 416 398 408 408 M362 396 C374 402 380 414 370 422 M320 404 C330 410 334 422 324 428" strokeWidth="1.15" />
      </g>
    </svg>
  );
}

/**
 * Cành lá thảo mộc mảnh vẽ nét vàng nhạt ẩn nhẹ sau các khối giữa thiệp.
 */
export function EmeraldBotanicalWatermark() {
  return (
    <svg
      viewBox="0 0 360 480"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full w-full opacity-[0.09]"
    >
      <g stroke="#E9CE9E" strokeWidth="1.2" strokeLinecap="round">
        <path d="M30 40 C90 120 120 220 80 340 C60 400 30 440 16 468" />
        <path d="M74 114 C46 98 30 112 46 132 C62 142 74 130 74 114 Z" />
        <path d="M98 182 C126 164 144 176 128 196 C114 208 98 196 98 182 Z" />
        <path d="M330 60 C270 150 244 250 284 360 C304 410 328 446 346 472" />
        <path d="M276 154 C306 138 322 152 306 172 C290 182 276 170 276 154 Z" />
        <path d="M266 250 C238 234 220 248 236 268 C252 278 266 266 266 250 Z" />
      </g>
    </svg>
  );
}

/**
 * Cặp bao lì xì ánh vàng kim khắc họa Rồng Phượng chầu đôi nhấn để mở hộp mừng cưới.
 */
export function EmeraldGoldEnvelopesTrigger() {
  return (
    <div className="relative mx-auto flex h-56 w-64 items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute h-44 w-44 rounded-full bg-[#E9CE9E]/15 blur-2xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="#E9CE9E"
        className="absolute left-12 top-6 h-4 w-4"
        style={{ animation: 'lp-float-soft 3.4s ease-in-out infinite' }}
      >
        <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
      </svg>

      {/* Bao lì xì vàng kim phía sau bên phải */}
      <svg
        viewBox="0 0 112 172"
        className="absolute right-12 top-10 h-40 w-28 rotate-[11deg] drop-shadow-[0_14px_26px_rgba(0,0,0,0.6)]"
        style={{ animation: 'lp-float-soft 4.4s ease-in-out 0.6s infinite' }}
      >
        <defs>
          <linearGradient id="emEnvGoldBack" x1="0" y1="0" x2="112" y2="172" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6C58B" />
            <stop offset="100%" stopColor="#B8914E" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="100" height="160" rx="8" fill="url(#emEnvGoldBack)" stroke="#F6E3BC" strokeWidth="1.2" />
        <path d="M6 12 L56 54 L106 12" fill="#D5B172" stroke="#9C783B" strokeWidth="1" />
        <path d="M26 116 C40 94 74 96 86 124 C76 140 50 144 36 130" stroke="#9D7737" strokeWidth="1.3" fill="none" />
      </svg>

      {/* Bao lì xì vàng kim chính bên trái chạm khắc nổi */}
      <svg
        viewBox="0 0 124 188"
        className="relative z-10 -ml-10 h-44 w-32 -rotate-[8deg] drop-shadow-[0_18px_32px_rgba(0,0,0,0.68)]"
        style={{ animation: 'lp-float-soft 4s ease-in-out infinite' }}
      >
        <defs>
          <linearGradient id="emEnvGoldFront" x1="0" y1="0" x2="124" y2="188" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DFB6" />
            <stop offset="50%" stopColor="#E2BE80" />
            <stop offset="100%" stopColor="#BF9652" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="112" height="176" rx="9" fill="url(#emEnvGoldFront)" stroke="#FFF0D2" strokeWidth="1.6" />
        <path d="M6 12 L62 60 L118 12" fill="#E9CA92" stroke="#AD8644" strokeWidth="1.3" />
        {/* Họa tiết Rồng Phượng chìm tinh xảo */}
        <g stroke="#9F7837" strokeWidth="1.2" fill="none" opacity="0.65">
          <path d="M28 96 C46 78 66 84 60 104 C54 122 30 120 34 106" />
          <path d="M96 96 C78 78 58 84 64 104 C70 122 94 120 90 106" />
          <circle cx="62" cy="134" r="14" strokeDasharray="3 3" />
          <path d="M56 134 H68 M62 128 V140" />
        </g>
      </svg>
    </div>
  );
}
