'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng cánh hoa cúc trắng và nhụy hoa rơi bay bổng nhẹ nhàng trong nền
 */
export function DaisyFallingPetals() {
  const [petals, setPetals] = useState<
    Array<{
      id: number;
      left: number;
      size: number;
      duration: number;
      delay: number;
      rotate: number;
      isFlower: boolean;
    }>
  >([]);

  useEffect(() => {
    const generated = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: 4 + (i * 6.8) % 92,
      size: 12 + (i % 4) * 4,
      duration: 8 + (i % 5) * 2,
      delay: (i * 0.7) % 5,
      rotate: (i * 50) % 360,
      isFlower: i % 3 === 0,
    }));
    setPetals(generated);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {petals.map((item) => (
        <div
          key={item.id}
          className="absolute -top-6 animate-daisy-fall opacity-70"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          {item.isFlower ? (
            <div className="relative h-full w-full">
              <Image
                src="/templates/thiep-cuoi-44/images/daisy_single_1.png"
                alt=""
                fill
                className="object-contain"
                style={{ transform: `rotate(${item.rotate}deg)` }}
              />
            </div>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-full w-full"
              style={{ transform: `rotate(${item.rotate}deg)` }}
            >
              <ellipse
                cx="12"
                cy="12"
                rx="6"
                ry="11"
                fill="#FFFFFF"
                stroke="#E2D8C3"
                strokeWidth="0.75"
              />
              <circle cx="12" cy="12" r="2.5" fill="#F4CF66" opacity={0.6} />
            </svg>
          )}
        </div>
      ))}

      <style jsx global>{`
        @keyframes daisyFall {
          0% {
            transform: translateY(0) rotate(0deg) scale(0.7);
            opacity: 0;
          }
          15% {
            opacity: 0.8;
          }
          50% {
            transform: translateY(50vh) rotate(180deg) translateX(20px) scale(1);
            opacity: 0.85;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) translateX(-15px) scale(0.8);
            opacity: 0;
          }
        }
        .animate-daisy-fall {
          animation-name: daisyFall;
          animation-iteration-count: infinite;
          animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}

/**
 * Phong bì mở đầu thiệp cưới kem hoa cúc (Daisy Veil Envelope)
 */
export function DaisyVeilEnvelope({
  isOpen,
  onOpen,
  guestName,
  coupleTitle,
  weddingDate,
}: {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  coupleTitle: string;
  weddingDate: string;
}) {
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = window.setTimeout(() => setIsDismissed(true), 780);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (isDismissed) return null;

  const parts = coupleTitle.split('&').map((s) => s.trim()).filter(Boolean);
  const firstName = parts[0] || coupleTitle;
  const secondName = parts.slice(1).join(' & ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới hoa cúc"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen
          ? 'pointer-events-none scale-105 opacity-0'
          : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(115% 80% at 50% 15%, #FAF6EE 0%, #EFE8DB 58%, #E4DAC8 100%)',
      }}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
    >
      {/* Lớp vân giấy mỹ thuật phủ dịu toàn nền */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          backgroundImage: 'url(/templates/thiep-cuoi-44/images/bg_paper.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Thẻ vòm kem hoa cúc thủ công */}
      <div className="relative z-10 my-auto flex w-full max-w-[376px] flex-col items-center overflow-hidden rounded-t-[170px] rounded-b-[28px] border border-[#C7B393]/55 bg-[#FDFBF7]/96 px-6 pb-8 pt-10 text-center text-[#3C3630] shadow-[0_24px_64px_rgba(92,76,54,0.18)] backdrop-blur-sm">
        {/* Viền chỉ đôi vàng ấm bên trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-t-[162px] rounded-b-[20px] border border-[#B89B72]/32"
        />

        {/* Cụm hoa cúc trắng nhụy vàng vẽ nét mềm mại hai góc */}
        {[
          'left-1 top-14 animate-daisy-sway',
          'bottom-2 right-1 -scale-x-100 animate-daisy-sway-rev',
        ].map((cls, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 96 96"
            className={`pointer-events-none absolute h-20 w-20 ${cls}`}
          >
            <g fill="none" stroke="#8C997A" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.65">
              <path d="M12 88 C24 62 38 42 62 24" />
              <path d="M22 68 C10 62 12 48 22 48" fill="#A6B494" fillOpacity="0.28" />
              <path d="M36 56 C48 58 56 48 48 40" fill="#A6B494" fillOpacity="0.28" />
            </g>
            {/* Bông hoa cúc chính */}
            <g transform="translate(52,32)">
              {Array.from({ length: 10 }).map((_, p) => (
                <ellipse
                  key={p}
                  cx="0"
                  cy="-11"
                  rx="3.4"
                  ry="8.5"
                  fill="#FFFFFF"
                  stroke="#D9CEBC"
                  strokeWidth="0.6"
                  transform={`rotate(${p * 36})`}
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#E0B85A" />
              <circle cx="-1.2" cy="-1.2" r="2" fill="#F2D785" />
            </g>
            {/* Bông cúc nhỏ phụ */}
            <g transform="translate(26,48) scale(0.68)">
              {Array.from({ length: 8 }).map((_, p) => (
                <ellipse
                  key={p}
                  cx="0"
                  cy="-10"
                  rx="3.3"
                  ry="7.5"
                  fill="#FFFFFF"
                  stroke="#D9CEBC"
                  strokeWidth="0.6"
                  transform={`rotate(${p * 45})`}
                />
              ))}
              <circle cx="0" cy="0" r="4.6" fill="#E0B85A" />
            </g>
          </svg>
        ))}

        <div className="relative z-10 flex w-full flex-col items-center">
          {/* Dòng chữ Save The Date nét mảnh đặc trưng của mẫu */}
          <div className="relative mx-auto h-7 w-44">
            <Image
              src="/templates/thiep-cuoi-44/images/daisy_wreath.png"
              alt="Save The Date"
              fill
              className="object-contain"
              sizes="176px"
            />
          </div>

          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8C7B6A]">
            Wedding Invitation
          </p>

          {/* Phong bì giấy linen dập nổi niêm phong dấu sáp vàng */}
          <button
            type="button"
            onClick={onOpen}
            aria-label="Chạm vào con dấu sáp để mở thiệp"
            className="animate-daisy-breathe relative mt-4 h-36 w-56 cursor-pointer border-none bg-transparent p-0 drop-shadow-[0_16px_28px_rgba(110,92,68,0.18)] transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-none"
          >
            <svg viewBox="0 0 240 156" className="h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="tc44Body" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="100%" stopColor="#F1E9DC" />
                </linearGradient>
                <linearGradient id="tc44Flap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ECE3D4" />
                  <stop offset="100%" stopColor="#DFD3BF" />
                </linearGradient>
              </defs>
              <rect x="4" y="4" width="232" height="148" rx="12" fill="url(#tc44Body)" stroke="#CBB99B" strokeWidth="1.2" />
              <polygon points="8,148 120,76 232,148" fill="#F8F3EA" stroke="#D8C9B0" strokeWidth="0.9" />
              <polygon points="8,8 120,94 232,8" fill="url(#tc44Flap)" stroke="#CBB99B" strokeWidth="1" />
              <path d="M18 14 L120 88 L222 14" fill="none" stroke="#B89B72" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="0.9" />
            </svg>
            <div className="animate-daisy-pulse absolute left-1/2 top-[58%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5E7CE] bg-[radial-gradient(circle_at_32%_28%,#D4BA94,#A8885C_76%,#8C6F47)] shadow-[0_6px_16px_rgba(120,94,58,0.42)]">
              <div className="relative h-8 w-8">
                <Image
                  src="/templates/thiep-cuoi-44/images/wax_seal.webp"
                  alt="Con dấu sáp"
                  fill
                  className="object-contain"
                  sizes="32px"
                />
              </div>
            </div>
          </button>

          {/* Tên cặp đôi tách dòng cân đối */}
          <h2
            className="mt-4 flex flex-col items-center text-[29px] font-semibold leading-[1.24] tracking-wide text-[#3C3630] sm:text-[31px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#A8885C]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường kẻ vàng nhã nhặn */}
          <div className="my-3.5 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B89B72]/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#B89B72]" aria-hidden="true" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B89B72]/70" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C7B6A]">
            {weddingDate}
          </p>

          {/* Hộp danh dự kính mời khách quý */}
          <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#DDD1BE] bg-[#F7F2E9]/88 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8C7B6A]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#3C3630]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
            >
              {guestName || 'Quý Khách'}
            </p>
          </div>

          {/* Nút mở thiệp hoa cúc thanh nhã */}
          <button
            type="button"
            onClick={onOpen}
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#F2E5CF]/65 bg-gradient-to-r from-[#A58559] via-[#C6AB84] to-[#9B7B4F] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_10px_24px_rgba(168,136,92,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <span
              aria-hidden="true"
              className="animate-daisy-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#8C7B6A]/85">
            Chạm mở thiệp để lắng nghe giai điệu dịu êm
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes daisyBreathe {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        @keyframes daisyPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.06);
          }
        }
        @keyframes daisySway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(4deg); }
        }
        @keyframes daisySwayRev {
          0%, 100% { transform: scaleX(-1) rotate(0deg); }
          50% { transform: scaleX(-1) rotate(4deg); }
        }
        @keyframes daisyShine {
          0% {
            left: -70px;
          }
          55%, 100% {
            left: 260px;
          }
        }
        .animate-daisy-breathe {
          animation: daisyBreathe 3.8s ease-in-out infinite;
        }
        .animate-daisy-pulse {
          animation: daisyPulse 2.6s ease-in-out infinite;
        }
        .animate-daisy-sway {
          animation: daisySway 6s ease-in-out infinite;
        }
        .animate-daisy-sway-rev {
          animation: daisySwayRev 6.4s ease-in-out infinite;
        }
        .animate-daisy-shine {
          animation: daisyShine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-daisy-breathe,
          .animate-daisy-pulse,
          .animate-daisy-sway,
          .animate-daisy-sway-rev,
          .animate-daisy-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
