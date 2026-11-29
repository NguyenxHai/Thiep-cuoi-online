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

  if (isDismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới hoa cúc"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isOpen
          ? 'pointer-events-none opacity-0 scale-105'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, rgba(218, 211, 200, 0.4), transparent 70%), #F5F1E9',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center text-center">
        {/* Phong bì minh họa tone kem hoa cúc */}
        <div className="relative mb-6 h-44 w-60 overflow-hidden rounded-2xl bg-[#FCFAF5] shadow-[0_16px_40px_rgba(110,95,78,0.18)] border border-[#DAD3C8] animate-daisy-breathe">
          {/* Nắp phong bì tam giác gập */}
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background: 'linear-gradient(180deg, #EDE7DB 0%, #E3DC CE 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              filter: 'drop-shadow(0 4px 6px rgba(110, 95, 78, 0.12))',
            }}
          />

          {/* Cành hoa cúc trang trí ở góc nắp */}
          <div className="absolute top-1 right-1 h-14 w-14 opacity-75 pointer-events-none">
            <Image
              src="/templates/thiep-cuoi-44/images/daisy_corner_1.png"
              alt=""
              fill
              className="object-contain"
            />
          </div>

          {/* Con dấu sáp hoa cúc tinh xảo */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#B89B72] text-white shadow-lg animate-daisy-pulse"
            style={{
              boxShadow:
                '0 4px 12px rgba(184, 155, 114, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.4)',
            }}
          >
            <div className="relative h-7 w-7">
              <Image
                src="/templates/thiep-cuoi-44/images/wax_seal.webp"
                alt="Con dấu sáp"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Dải sáng nhẹ nhàng quét qua phong bì */}
          <div className="absolute inset-y-0 -left-16 w-12 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-daisy-shine" />
        </div>

        {/* Lời đề tựa */}
        <p className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
          Wedding Invitation
        </p>

        <h2
          className="mt-2 text-2xl font-serif text-[#3C3630] tracking-wide"
          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
        >
          {coupleTitle}
        </h2>

        <p className="mt-1 text-xs text-[#8C7B6A]">
          {weddingDate}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <p className="text-xs text-[#8C7B6A]">Kính mời quý khách</p>
          <p className="mt-1 text-base font-semibold text-[#3C3630] px-4 py-1 rounded-full bg-white/70 border border-[#DAD3C8] shadow-sm">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Nút mở thiệp hoa cúc thanh nhã */}
        <button
          type="button"
          onClick={onOpen}
          className="group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#B89B72] via-[#C9B08B] to-[#A8885C] px-8 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_4px_16px_rgba(184,155,114,0.35)] transition duration-300 hover:scale-105 active:scale-95"
        >
          <span>Mở thiệp cưới</span>
        </button>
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
        @keyframes daisyShine {
          0% {
            left: -80px;
          }
          40%, 100% {
            left: 140%;
          }
        }
        .animate-daisy-breathe {
          animation: daisyBreathe 3.5s ease-in-out infinite;
        }
        .animate-daisy-pulse {
          animation: daisyPulse 2.4s ease-in-out infinite;
        }
        .animate-daisy-shine {
          animation: daisyShine 4.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
