'use client';

import { useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng hạt bụi sáng vàng champagne lấp lánh nhẹ nhàng quý phái.
 */
export function ChampagneGlitterParticles() {
  const particles = [
    { left: '7%', size: 3, dur: '6s', delay: '0s', opacity: 0.65 },
    { left: '19%', size: 4, dur: '7.5s', delay: '1.8s', opacity: 0.8 },
    { left: '33%', size: 2.5, dur: '5.5s', delay: '0.7s', opacity: 0.6 },
    { left: '49%', size: 4.5, dur: '8s', delay: '2.5s', opacity: 0.75 },
    { left: '65%', size: 3, dur: '6.8s', delay: '1.2s', opacity: 0.7 },
    { left: '79%', size: 4, dur: '7.2s', delay: '3.1s', opacity: 0.85 },
    { left: '91%', size: 2.5, dur: '5.8s', delay: '0.4s', opacity: 0.6 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes floatGlitter {
          0% {
            transform: translateY(-20px) scale(0.8);
            opacity: 0;
          }
          20% {
            opacity: 0.85;
          }
          80% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(105vh) scale(1.2);
            opacity: 0;
          }
        }
      `}</style>
      {particles.map((p, idx) => (
        <div
          key={idx}
          className="absolute top-0 rounded-full bg-[#D4BA94] shadow-[0_0_8px_#D4BA94]"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `floatGlitter ${p.dur} ease-in-out infinite`,
            animationDelay: p.delay,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Màn phong bì be kem khung vòm trang nhã chạm để mở thiệp.
 */
interface BeigeArchEnvelopeVeilProps {
  isOpen: boolean;
  onOpen: () => void;
  coupleTitle: string;
  guestName: string;
  weddingDate: string;
}

export function BeigeArchEnvelopeVeil({
  isOpen,
  onOpen,
  coupleTitle,
  guestName,
  weddingDate,
}: BeigeArchEnvelopeVeilProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const handleOpen = () => {
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới khung vòm be kem"
      onClick={handleOpen}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#2B221B]/85 p-4 transition-all duration-700 backdrop-blur-sm ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative w-full max-w-[340px] rounded-t-[170px] rounded-b-3xl border-2 border-[#D4BA94]/60 bg-[#FAF6F0] p-7 text-center text-[#3D2E26] shadow-2xl">
        {/* Họa tiết hoa lá trang trí đỉnh vòm */}
        <div className="relative mx-auto mt-2 h-14 w-28">
          <Image
            src="/templates/thiep-cuoi-14/images/floral_deco_1.png"
            alt="Hoa lá trang trí"
            fill
            className="object-contain"
          />
        </div>

        <p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-[#8A6D5D] font-semibold">
          WEDDING INVITATION
        </p>

        <h2 className="mt-2 font-serif text-2xl font-bold tracking-wide text-[#3D2E26]">
          {coupleTitle}
        </h2>

        <p className="mt-1 font-serif text-xs text-[#8A6D5D] tracking-widest">
          {weddingDate}
        </p>

        <div className="my-5 h-[1px] w-full bg-gradient-to-r from-transparent via-[#D4BA94]/60 to-transparent" />

        <p className="text-[11px] uppercase tracking-wider text-[#8A6D5D]">
          TRÂN TRỌNG KÍNH MỜI
        </p>
        <p className="mt-1.5 font-serif text-lg font-bold text-[#3D2E26]">
          {guestName}
        </p>

        <div className="mt-6">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-[#D4BA94] bg-[#D4BA94] px-6 py-2.5 text-xs font-semibold text-[#3D2E26] shadow-md transition hover:bg-white"
          >
            Chạm để mở thiệp
          </button>
        </div>
      </div>
    </div>
  );
}
