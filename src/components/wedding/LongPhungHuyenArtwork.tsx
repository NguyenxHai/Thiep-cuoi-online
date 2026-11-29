'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng bụi vàng hoàng kim lấp lánh (Golden Dust Sparkles) bay lơ lửng trong nền đen
 */
export function LongPhungGoldenDustParticles() {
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
    const items = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: 3 + (i * 5.5) % 94,
      size: 3 + (i % 4) * 2,
      duration: 6 + (i % 5) * 2,
      delay: (i * 0.7) % 5,
      opacity: 0.35 + (i % 3) * 0.25,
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
          className="absolute -top-4 rounded-full animate-golden-dust-fall"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background:
              'radial-gradient(circle, #FFE494 20%, #FFC662 60%, rgba(255, 198, 98, 0) 100%)',
            boxShadow: '0 0 8px #FFC662',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        />
      ))}

      <style jsx global>{`
        @keyframes goldenDustFall {
          0% {
            transform: translateY(0) scale(0.6) rotate(0deg);
            opacity: 0;
          }
          20% {
            opacity: 0.85;
          }
          50% {
            transform: translateY(50vh) translateX(15px) scale(1.1) rotate(90deg);
            opacity: 0.95;
          }
          80% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(105vh) translateX(-12px) scale(0.7) rotate(180deg);
            opacity: 0;
          }
        }
        .animate-golden-dust-fall {
          animation-name: goldenDustFall;
          animation-iteration-count: infinite;
          animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}

/**
 * Phong bì mở đầu Long Phụng Huyền bí (Veil Envelope)
 */
export function LongPhungVeilEnvelope({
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

  if (isDismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Long Phụng"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isOpen
          ? 'pointer-events-none opacity-0 scale-105'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, rgba(255, 198, 98, 0.14), transparent 70%), #080808',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center text-center">
        {/* Phong bì minh họa Long Phụng Huyền */}
        <div className="relative mb-6 h-44 w-60 overflow-hidden rounded-2xl bg-[#0F0F0F] shadow-[0_20px_50px_rgba(0,0,0,0.9)] border border-[#FFC662]/35 animate-lph-breathe">
          {/* Nắp phong bì tam giác gập viền vàng */}
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background:
                'linear-gradient(180deg, #1C1814 0%, #12100E 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              borderBottom: '1px solid rgba(255, 198, 98, 0.4)',
              filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.7))',
            }}
          />

          {/* Họa tiết Rồng Phượng mờ trên nắp */}
          <div className="absolute inset-0 flex items-center justify-between px-3 opacity-25 pointer-events-none">
            <div className="relative h-20 w-20">
              <Image
                src="/templates/long-phung-huyen/images/rong.webp"
                alt=""
                fill
                className="object-contain"
              />
            </div>
            <div className="relative h-20 w-20">
              <Image
                src="/templates/long-phung-huyen/images/phuong.webp"
                alt=""
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Con dấu sáp Song Hỷ mạ vàng kim */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE494] via-[#FFC662] to-[#B98A2C] text-[#241300] shadow-[0_0_18px_rgba(255,198,98,0.65)] animate-lph-pulse"
          >
            <div className="relative h-7 w-7">
              <Image
                src="/templates/long-phung-huyen/images/chinese_happiness.webp"
                alt="Song Hỷ"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Dải sáng kim tuyến quét qua phong bì */}
          <div className="absolute inset-y-0 -left-16 w-14 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-lph-shine" />
        </div>

        {/* Lời gửi trao khách mời */}
        <p className="text-xs uppercase tracking-[0.25em] text-[#FFC662]/80 font-medium">
          Wedding Invitation
        </p>

        <h2
          className="mt-2 text-2xl md:text-3xl font-serif text-[#FFC662] tracking-wide"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          {coupleTitle}
        </h2>

        <p className="mt-1 text-xs text-[#FFC662]/70">
          {weddingDate}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <p className="text-xs text-[#CFCFCF]">Trân trọng kính mời</p>
          <p className="mt-1 text-base font-semibold text-[#FFE494] px-4 py-1 rounded-full bg-[#FFC662]/10 border border-[#FFC662]/30">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Nút mở thiệp mạ vàng sang trọng */}
        <button
          type="button"
          onClick={onOpen}
          className="group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#FFC662] via-[#FFE494] to-[#B98A2C] px-8 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#241300] shadow-[0_0_24px_rgba(255,198,98,0.5)] transition duration-300 hover:scale-105 active:scale-95"
        >
          <span>Chạm để mở thiệp</span>
        </button>
      </div>

      <style jsx global>{`
        @keyframes lphBreathe {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes lphPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.08);
          }
        }
        @keyframes lphShine {
          0% {
            left: -80px;
          }
          40%, 100% {
            left: 140%;
          }
        }
        .animate-lph-breathe {
          animation: lphBreathe 3.5s ease-in-out infinite;
        }
        .animate-lph-pulse {
          animation: lphPulse 2.2s ease-in-out infinite;
        }
        .animate-lph-shine {
          animation: lphShine 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
