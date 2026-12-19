'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng hạt bụi sao xanh lấp lánh (Blue Star Dust) bay bổng nhẹ nhàng trong nền
 */
export function BlueStarDustParticles() {
  const [particles, setParticles] = useState<
    Array<{
      id: number;
      left: number;
      size: number;
      duration: number;
      delay: number;
      opacity: number;
    }>
  >([]);

  useEffect(() => {
    const items = Array.from({ length: 16 }, (_, i) => ({
      id: i,
      left: 4 + (i * 6.2) % 92,
      size: 4 + (i % 3) * 3,
      duration: 6.5 + (i % 4) * 2,
      delay: (i * 0.7) % 5,
      opacity: 0.4 + (i % 3) * 0.25,
    }));
    setParticles(items);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute -top-4 rounded-full animate-blue-dust-fall"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background:
              'radial-gradient(circle, #B9D5F9 20%, #456DA1 70%, rgba(69, 109, 161, 0) 100%)',
            boxShadow: '0 0 10px #70A0DE',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        />
      ))}

      <style jsx global>{`
        @keyframes blueDustFall {
          0% {
            transform: translateY(0) scale(0.6) rotate(0deg);
            opacity: 0;
          }
          20% {
            opacity: 0.85;
          }
          50% {
            transform: translateY(50vh) translateX(16px) scale(1.1) rotate(90deg);
            opacity: 0.9;
          }
          80% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(105vh) translateX(-14px) scale(0.7) rotate(180deg);
            opacity: 0;
          }
        }
        .animate-blue-dust-fall {
          animation-name: blueDustFall;
          animation-iteration-count: infinite;
          animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}

/**
 * Phong bì mở đầu thiệp cưới xanh dương timeline (Blue Envelope Veil)
 */
export function BlueEnvelopeVeil({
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
      aria-label="Mở thiệp cưới xanh dương"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen
          ? 'pointer-events-none scale-105 opacity-0'
          : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(115% 80% at 50% 15%, #F6F9FD 0%, #E5EDF7 56%, #D7E4F3 100%)',
      }}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
    >
      {/* Vân vải dệt chéo trắng mịn phủ toàn màn hình */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          backgroundImage: 'url(/templates/thiep-cuoi-53/images/blue_envelope_card.png)',
          backgroundSize: '360px 360px',
          backgroundRepeat: 'repeat',
        }}
      />

      {/* Thẻ giấy cotton xanh sứ kiểu Pháp */}
      <div className="relative z-10 my-auto flex w-full max-w-[376px] flex-col items-center overflow-hidden rounded-[26px] border border-[#B8CBE4] bg-[#FFFFFF]/96 px-6 pb-8 pt-9 text-center text-[#1C2C42] shadow-[0_26px_68px_rgba(38,68,110,0.18)] backdrop-blur-sm">
        {/* Viền chỉ đôi xanh dương và vàng champagne */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[19px] border border-[#325C93]/24"
        />

        {/* Bốn góc hoa văn mảnh xanh sứ cổ điển */}
        {[
          'left-3.5 top-3.5',
          'right-3.5 top-3.5 -scale-x-100',
          'bottom-3.5 left-3.5 -scale-y-100',
          'bottom-3.5 right-3.5 -scale-x-100 -scale-y-100',
        ].map((pos, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 36 36"
            className={`pointer-events-none absolute h-7 w-7 text-[#456DA1]/55 ${pos}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          >
            <path d="M2 20 C2 9 9 2 20 2" />
            <path d="M6 16 C6 10 10 6 16 6" strokeOpacity="0.65" />
            <circle cx="9.5" cy="9.5" r="1.3" fill="currentColor" />
          </svg>
        ))}

        <div className="relative z-10 flex w-full flex-col items-center">
          <div className="flex items-center justify-center gap-2.5">
            <span className="h-px w-7 bg-[#456DA1]/45" />
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#456DA1]">
              Wedding Invitation
            </p>
            <span className="h-px w-7 bg-[#456DA1]/45" />
          </div>

          {/* Phong bì xanh dương tạo khối 3D có chỉ khâu vàng mảnh */}
          <button
            type="button"
            onClick={onOpen}
            aria-label="Chạm vào con dấu sáp để mở thiệp"
            className="animate-blue-breathe relative mt-5 h-36 w-56 cursor-pointer border-none bg-transparent p-0 drop-shadow-[0_18px_32px_rgba(38,68,110,0.28)] transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-none"
          >
            <svg viewBox="0 0 240 156" className="h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="tc53Pocket" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3D679D" />
                  <stop offset="100%" stopColor="#264772" />
                </linearGradient>
                <linearGradient id="tc53Flap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#527EB5" />
                  <stop offset="100%" stopColor="#325C93" />
                </linearGradient>
              </defs>
              <rect x="4" y="4" width="232" height="148" rx="12" fill="url(#tc53Pocket)" stroke="#8AA8CE" strokeWidth="1" />
              <polygon points="8,148 120,74 232,148" fill="#2F5689" stroke="#9BB6D9" strokeOpacity="0.35" strokeWidth="0.9" />
              <polygon points="8,8 120,96 232,8" fill="url(#tc53Flap)" stroke="#B8CEE8" strokeOpacity="0.45" strokeWidth="1" />
              <path d="M18 14 L120 89 L222 14" fill="none" stroke="#E7CFA3" strokeOpacity="0.55" strokeDasharray="3 3" strokeWidth="0.9" />
            </svg>
            <div className="animate-blue-pulse absolute left-1/2 top-[59%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5E7CE] bg-[radial-gradient(circle_at_32%_28%,#DFC59A,#B08F5C_76%,#8F7245)] shadow-[0_6px_18px_rgba(24,44,74,0.48)]">
              <div className="relative h-8 w-8">
                <Image
                  src="/templates/thiep-cuoi-53/images/wax_seal.webp"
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
            className="mt-4 flex flex-col items-center text-[29px] font-semibold leading-[1.24] tracking-wide text-[#1C2C42] sm:text-[31px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#456DA1]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường phân cách kim cương xanh sứ */}
          <div className="my-3.5 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#456DA1]/55" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#B89B72]" aria-hidden="true" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#456DA1]/55" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#536E92]">
            {weddingDate}
          </p>

          {/* Hộp kính mời khách quý tông xanh dịu */}
          <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#C6D5EA] bg-[#F2F6FC]/92 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#536E92]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#1C2C42]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
            >
              {guestName || 'Quý Khách'}
            </p>
          </div>

          {/* Nút mở thiệp xanh hoàng gia ánh sáng lướt */}
          <button
            type="button"
            onClick={onOpen}
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#D4E2F4]/55 bg-gradient-to-r from-[#2B4E7D] via-[#456DA1] to-[#24436C] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_10px_24px_rgba(43,78,125,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <span
              aria-hidden="true"
              className="animate-blue-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/32 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#536E92]/85">
            Chạm mở thiệp để lắng nghe giai điệu hạnh phúc
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes blueBreathe {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        @keyframes bluePulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.06);
          }
        }
        @keyframes blueShine {
          0% {
            left: -70px;
          }
          55%, 100% {
            left: 260px;
          }
        }
        .animate-blue-breathe {
          animation: blueBreathe 3.8s ease-in-out infinite;
        }
        .animate-blue-pulse {
          animation: bluePulse 2.6s ease-in-out infinite;
        }
        .animate-blue-shine {
          animation: blueShine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-blue-breathe,
          .animate-blue-pulse,
          .animate-blue-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
