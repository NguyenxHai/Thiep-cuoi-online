'use client';

import { useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng hạt nắng vàng và tia sáng lấp lánh nhẹ nhàng trên nền trời xanh nắng.
 */
export function SunbeamGoldParticles() {
  const particles = [
    { left: '9%', size: 4, dur: '6s', delay: '0s', opacity: 0.75 },
    { left: '24%', size: 3, dur: '8s', delay: '2.1s', opacity: 0.65 },
    { left: '42%', size: 5, dur: '7s', delay: '0.8s', opacity: 0.8 },
    { left: '61%', size: 3.5, dur: '9s', delay: '3.4s', opacity: 0.7 },
    { left: '78%', size: 4.5, dur: '6.5s', delay: '1.5s', opacity: 0.85 },
    { left: '92%', size: 3, dur: '8.2s', delay: '0.3s', opacity: 0.6 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes floatSunbeam {
          0% {
            transform: translateY(-20px) scale(0.8);
            opacity: 0;
          }
          20% {
            opacity: 0.9;
          }
          80% {
            opacity: 0.9;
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
          className="absolute top-0 rounded-full bg-[#FFD166] shadow-[0_0_10px_#FFD166]"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `floatSunbeam ${p.dur} ease-in-out infinite`,
            animationDelay: p.delay,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Màn phong bì nắng xanh chữ vàng chạm để mở thiệp.
 */
interface SunCyanGoldEnvelopeVeilProps {
  isOpen: boolean;
  onOpen: () => void;
  coupleTitle: string;
  guestName: string;
  weddingDate: string;
}

export function SunCyanGoldEnvelopeVeil({
  isOpen,
  onOpen,
  coupleTitle,
  guestName,
  weddingDate,
}: SunCyanGoldEnvelopeVeilProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const handleOpen = () => {
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Nắng Xanh Chữ Vàng"
      onClick={handleOpen}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#0D242B]/90 p-4 transition-all duration-700 backdrop-blur-sm ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative w-full max-w-[340px] rounded-3xl border-2 border-[#D4AF37]/60 bg-gradient-to-b from-[#1E4D56] to-[#14373E] p-7 text-center text-white shadow-2xl">
        {/* Vòng nơ nhẫn vàng kim */}
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#14373E] shadow-lg">
          <Image
            src="/templates/thiep-cuoi-68/images/gold_ribbon_ring.png"
            alt="Nhẫn vàng kỷ niệm"
            width={36}
            height={36}
            className="object-contain"
          />
        </div>

        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[#FFD166] font-semibold">
          WEDDING INVITATION
        </p>

        <h2 className="mt-2 font-serif text-2xl font-bold tracking-wide text-white">
          {coupleTitle}
        </h2>

        <p className="mt-1 font-serif text-xs text-[#FFD166]/90 tracking-widest">
          {weddingDate}
        </p>

        <div className="my-5 h-[1px] w-full bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent" />

        <p className="text-[11px] uppercase tracking-wider text-white/70">
          TRÂN TRỌNG KÍNH MỜI
        </p>
        <p className="mt-1.5 font-serif text-lg font-bold text-[#FFD166]">
          {guestName}
        </p>

        <div className="mt-6">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-[#D4AF37] bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] px-6 py-2.5 text-xs font-bold text-[#14373E] shadow-md transition hover:bg-white"
          >
            Chạm để mở thiệp
          </button>
        </div>
      </div>
    </div>
  );
}
