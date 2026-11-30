'use client';

import { useState } from 'react';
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

  if (isDismissed) return null;

  const handleOpen = () => {
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Xe Hoa Đỏ Rượu"
      onClick={handleOpen}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#2B0707]/90 p-4 backdrop-blur-sm transition-all duration-700 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative w-full max-w-[340px] rounded-3xl border-2 border-[#DDAA12]/40 bg-[#611010] p-7 text-center text-white shadow-2xl">
        {/* Con dấu Song Hỷ */}
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#DDAA12] bg-[#8A0D0D] shadow-lg">
          <Image
            src="/templates/thiep-cuoi-47/images/double_happiness.png"
            alt="Song Hỷ"
            width={34}
            height={34}
            className="object-contain brightness-110"
          />
        </div>

        <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-[#DDAA12] font-semibold">
          WEDDING INVITATION
        </p>

        <h2 className="mt-2 font-serif text-2xl font-bold tracking-wide text-white">
          {coupleTitle}
        </h2>

        <p className="mt-1 font-serif text-xs text-white/80 tracking-widest">
          {weddingDate}
        </p>

        <div className="my-5 h-[1px] w-full bg-gradient-to-r from-transparent via-[#DDAA12]/50 to-transparent" />

        <p className="text-[11px] uppercase tracking-wider text-white/70">
          KÍNH MỜI QUÝ KHÁCH
        </p>
        <p className="mt-1.5 font-serif text-lg font-bold text-[#FFD166]">
          {guestName}
        </p>

        <div className="mt-6">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-[#DDAA12] bg-[#DDAA12] px-6 py-2.5 text-xs font-bold text-[#611010] shadow-md transition hover:bg-white"
          >
            Chạm để mở thiệp
          </button>
        </div>
      </div>
    </div>
  );
}
