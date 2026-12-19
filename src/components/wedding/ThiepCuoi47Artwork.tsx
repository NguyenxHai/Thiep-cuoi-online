'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng cánh hoa hồng và trái tim nhỏ rơi bồng bềnh lãng mạn.
 */
export function FallingRosePetals() {
  const petals = [
    { left: '6%', size: 14, duration: '9s', delay: '0s', rotate: '25deg', opacity: 0.7 },
    { left: '18%', size: 18, duration: '12s', delay: '2.5s', rotate: '-35deg', opacity: 0.8 },
    { left: '32%', size: 12, duration: '8.5s', delay: '1.2s', rotate: '45deg', opacity: 0.65 },
    { left: '48%', size: 16, duration: '11s', delay: '3.8s', rotate: '-15deg', opacity: 0.75 },
    { left: '64%', size: 20, duration: '13s', delay: '0.8s', rotate: '60deg', opacity: 0.8 },
    { left: '78%', size: 13, duration: '9.8s', delay: '4.2s', rotate: '-45deg', opacity: 0.6 },
    { left: '90%', size: 15, duration: '10.5s', delay: '1.9s', rotate: '30deg', opacity: 0.7 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes fallPetal {
          0% {
            transform: translateY(-40px) rotate(0deg) translateX(0);
            opacity: 0;
          }
          15% {
            opacity: 0.85;
          }
          85% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) translateX(25px);
            opacity: 0;
          }
        }
      `}</style>
      {petals.map((p, idx) => (
        <div
          key={idx}
          className="absolute top-0 text-[#FF4969]"
          style={{
            left: p.left,
            animation: `fallPetal ${p.duration} linear infinite`,
            animationDelay: p.delay,
            opacity: p.opacity,
            transform: `rotate(${p.rotate})`,
          }}
        >
          {/* Cánh hoa SVG mềm mại */}
          <svg width={p.size} height={p.size * 1.3} viewBox="0 0 24 32" fill="currentColor">
            <path d="M12 0 C6 8, 0 16, 2 24 C4 30, 10 32, 12 32 C14 32, 20 30, 22 24 C24 16, 18 8, 12 0 Z" opacity="0.85" />
          </svg>
        </div>
      ))}
    </div>
  );
}

/**
 * Xe hoa minh họa chuyển động rước dâu duyên dáng.
 */
export function WeddingCarBanner() {
  return (
    <div className="relative mx-auto mt-6 w-full max-w-[360px] overflow-hidden text-center">
      <div className="relative mx-auto h-36 w-full max-w-[320px]">
        <Image
          src="/templates/thiep-cuoi-47/images/car_illustration.png"
          alt="Xe hoa rước dâu"
          fill
          className="object-contain"
          sizes="(max-width: 640px) 100vw, 320px"
        />
      </div>
      <p className="mt-1 font-serif text-xs italic tracking-wider text-[#8A0D0D]">
        Về chung một nhà - Trọn đời hạnh phúc
      </p>
    </div>
  );
}

/**
 * Phong bì thư cưới màu đỏ đô và kem mở nắp chào đón khách quý.
 */
interface WeddingCardEnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  coupleTitle: string;
  guestName: string;
  weddingDate: string;
}

export function WeddingCardEnvelope({
  isOpen,
  onOpen,
  coupleTitle,
  guestName,
  weddingDate,
}: WeddingCardEnvelopeProps) {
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

  const handleOpen = () => {
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Xe Hoa Đỏ Rượu"
      onClick={handleOpen}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 25%, #6A1012 0%, #3A0506 58%, #1C0203 100%)',
      }}
    >
      {/* Khung sơn mài đỏ rượu cung đình bọc tấm thiệp vòm kem lụa */}
      <div className="relative z-10 my-auto w-full max-w-[376px] rounded-[28px] border border-[#DDAA12]/55 bg-[#590C0E] p-3.5 text-center shadow-[0_30px_76px_rgba(12,0,0,0.78)]">
        {/* Bốn họa tiết góc mây cung đình mạ vàng */}
        {[
          'left-2 top-2',
          'right-2 top-2 -scale-x-100',
          'bottom-2 left-2 -scale-y-100',
          'bottom-2 right-2 -scale-x-100 -scale-y-100',
        ].map((pos, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 40 40"
            className={`pointer-events-none absolute h-8 w-8 text-[#F2CA52]/80 ${pos}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M2 24 V4 H24" />
            <path d="M2 12 H12 V2" />
            <path d="M7 18 V7 H18" strokeOpacity="0.65" />
            <circle cx="11.5" cy="11.5" r="1.4" fill="currentColor" />
          </svg>
        ))}

        {/* Tấm lụa kem hình vòm phía trong */}
        <div className="relative overflow-hidden rounded-t-[168px] rounded-b-[20px] border border-[#DDAA12]/55 bg-[#FDF8F0] px-6 pb-7 pt-9 text-[#5B0F10]">
          {/* Viền chỉ vàng đôi bên trong vòm */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-t-[160px] rounded-b-[14px] border border-[#DDAA12]/35"
          />

          {/* Ánh hào quang vàng dịu sau ấn Song Hỷ */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-8 h-32 w-32 -translate-x-1/2 rounded-full bg-[#F2CA52]/18 blur-2xl"
          />

          <div className="relative z-10 flex flex-col items-center">
            {/* Cụm mây vàng hai bên và ấn Song Hỷ trung tâm */}
            <div className="flex items-center justify-center gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 44 16"
                className="h-3.5 w-10 text-[#C9961A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              >
                <path d="M42 8 H16 C12 8 10 4 6 6 C3 7.5 3 11 7 11 H24" />
                <circle cx="28" cy="5" r="1.2" fill="currentColor" />
              </svg>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpen();
                }}
                aria-label="Chạm vào ấn Song Hỷ để mở thiệp"
                className="animate-tc47-pulse relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-[#E6B83C] bg-[radial-gradient(circle_at_30%_28%,#A61616,#750C0C_72%,#4E0606)] shadow-[0_10px_24px_rgba(97,16,16,0.38)] transition-transform duration-300 hover:scale-105"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-full border border-[#F2CA52]/45"
                />
                <span
                  aria-hidden="true"
                  className="font-serif text-[26px] font-bold leading-none text-[#FFE6A3] drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
                >
                  囍
                </span>
              </button>
              <svg
                aria-hidden="true"
                viewBox="0 0 44 16"
                className="h-3.5 w-10 -scale-x-100 text-[#C9961A]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              >
                <path d="M42 8 H16 C12 8 10 4 6 6 C3 7.5 3 11 7 11 H24" />
                <circle cx="28" cy="5" r="1.2" fill="currentColor" />
              </svg>
            </div>

            <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#A27410]">
              Lễ Thành Hôn • Invitation
            </p>

            {/* Tên cặp đôi tách dòng cân đối */}
            <h2
              className="mt-2.5 flex flex-col items-center text-[29px] font-bold leading-[1.25] tracking-wide text-[#5B0F10] sm:text-[31px]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
            >
              <span>{firstName}</span>
              {secondName ? (
                <>
                  <span
                    className="my-0.5 text-lg font-normal italic text-[#B88412]"
                    style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                  >
                    &amp;
                  </span>
                  <span>{secondName}</span>
                </>
              ) : null}
            </h2>

            {/* Đường phân cách họa tiết kim cương vàng */}
            <div className="my-4 flex w-44 items-center gap-2.5">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9961A]/65" />
              <span className="h-2 w-2 rotate-45 border border-[#C9961A] bg-[#F2CA52]/40" aria-hidden="true" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9961A]/65" />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8E5F12]">
              {weddingDate}
            </p>

            {/* Dải kính mời khách quý */}
            <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#DDAA12]/40 bg-[#F7ECDA]/75 px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5D2A]">
                Trân trọng kính mời
              </p>
              <p
                className="mt-1 break-words text-lg font-bold text-[#611010]"
                style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
              >
                {guestName}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#F2CA52]/65 bg-gradient-to-r from-[#6E1113] via-[#8E181B] to-[#6E1113] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FDE9B2] shadow-[0_10px_24px_rgba(97,16,16,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              <span
                aria-hidden="true"
                className="animate-tc47-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />
              <span className="relative z-10">Chạm để mở thiệp</span>
            </button>

            <p className="mt-3 text-[11px] italic text-[#8B5D2A]/80">
              Chạm mở thiệp để lắng nghe giai điệu ngày vui
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes tc47Pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes tc47Shine {
          0% { left: -70px; }
          55%, 100% { left: 260px; }
        }
        .animate-tc47-pulse {
          animation: tc47Pulse 2.8s ease-in-out infinite;
        }
        .animate-tc47-shine {
          animation: tc47Shine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-tc47-pulse,
          .animate-tc47-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
