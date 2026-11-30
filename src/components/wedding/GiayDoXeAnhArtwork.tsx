'use client';

import { useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng hạt tim đỏ và đốm bụi vàng bay bổng phong cách Indie film.
 */
export function TornPaperHeartsParticles() {
  const particles = [
    { left: '8%', size: 12, dur: '10s', delay: '0s', rotate: '15deg', opacity: 0.65 },
    { left: '22%', size: 16, dur: '13s', delay: '3.2s', rotate: '-20deg', opacity: 0.75 },
    { left: '38%', size: 10, dur: '9s', delay: '1.5s', rotate: '35deg', opacity: 0.6 },
    { left: '55%', size: 18, dur: '12s', delay: '4.8s', rotate: '-10deg', opacity: 0.7 },
    { left: '72%', size: 14, dur: '11s', delay: '2.1s', rotate: '25deg', opacity: 0.8 },
    { left: '88%', size: 11, dur: '10.5s', delay: '0.7s', rotate: '-30deg', opacity: 0.6 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes floatHeart {
          0% {
            transform: translateY(-30px) rotate(0deg) scale(0.9);
            opacity: 0;
          }
          15% {
            opacity: 0.8;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) scale(1.1);
            opacity: 0;
          }
        }
      `}</style>
      {particles.map((p, idx) => (
        <div
          key={idx}
          className="absolute top-0 text-[#F5C26B]"
          style={{
            left: p.left,
            animation: `floatHeart ${p.dur} linear infinite`,
            animationDelay: p.delay,
            opacity: p.opacity,
            transform: `rotate(${p.rotate})`,
          }}
        >
          {/* Trái tim nhỏ Indie */}
          <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );
}

/**
 * Phong bì xé giấy Indie mở nắp.
 */
interface TornPaperEnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  coupleTitle: string;
  guestName: string;
  weddingDate: string;
}

export function TornPaperEnvelope({
  isOpen,
  onOpen,
  coupleTitle,
  guestName,
  weddingDate,
}: TornPaperEnvelopeProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const handleOpen = () => {
    // Gọi trực tiếp hàm mở để kích hoạt phát nhạc hợp lệ trên Safari iOS / Zalo WebView
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Giấy Đỏ Xé Ảnh"
      onClick={handleOpen}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#3D0A11]/90 p-4 backdrop-blur-sm transition-all duration-700 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative w-full max-w-[340px] rounded-3xl border-2 border-[#F5C26B]/50 bg-[#801825] p-7 text-center text-white shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#F5C26B] bg-[#69111C] shadow-lg">
          <span className="font-serif text-lg font-bold text-[#F5C26B]">HỶ</span>
        </div>

        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[#F5C26B] font-mono font-semibold">
          OUR WEDDING INVITATION
        </p>

        <h2 className="mt-2 font-serif text-2xl font-bold tracking-wide text-white">
          {coupleTitle}
        </h2>

        <p className="mt-1 font-mono text-xs text-white/80 tracking-widest">
          {weddingDate}
        </p>

        <div className="my-5 h-[1px] w-full bg-gradient-to-r from-transparent via-[#F5C26B]/50 to-transparent" />

        <p className="text-[11px] uppercase tracking-wider text-white/70">
          TRÂN TRỌNG KÍNH MỜI
        </p>
        <p className="mt-1.5 font-serif text-lg font-bold text-[#F5C26B]">
          {guestName}
        </p>

        <div className="mt-6">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full border border-[#F5C26B] bg-[#F5C26B] px-6 py-2.5 text-xs font-bold text-[#801825] shadow-md transition hover:bg-white"
          >
            Chạm để mở thiệp
          </button>
        </div>
      </div>
    </div>
  );
}
