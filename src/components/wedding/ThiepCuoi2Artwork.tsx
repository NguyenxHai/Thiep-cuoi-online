'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng lá cỏ xanh và cánh hoa đồng nội bay lơ lửng nhẹ nhàng trong gió
 */
export function GrasslandFallingLeaves() {
  const [leaves, setLeaves] = useState<
    Array<{
      id: number;
      left: number;
      size: number;
      duration: number;
      delay: number;
      rotate: number;
    }>
  >([]);

  useEffect(() => {
    const items = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: 5 + (i * 7.1) % 90,
      size: 14 + (i % 4) * 3,
      duration: 8 + (i % 5) * 2.2,
      delay: (i * 0.8) % 5,
      rotate: (i * 45) % 360,
    }));
    setLeaves(items);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {leaves.map((item) => (
        <div
          key={item.id}
          className="absolute -top-6 animate-grassland-fall opacity-65"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            style={{ transform: `rotate(${item.rotate}deg)` }}
          >
            {/* Chiếc lá cỏ đồng nội xanh dịu */}
            <path
              d="M12 2C6 7 4 14 6 18C8 22 14 22 17 17C20 12 18 5 12 2Z"
              fill="#6A8D73"
              fillOpacity={0.6}
            />
            <path
              d="M12 5C8 9 7 13 8 16C9 19 13 19 15 15C17 11 15 7 12 5Z"
              fill="#A7C4A0"
              fillOpacity={0.5}
            />
          </svg>
        </div>
      ))}

      <style jsx global>{`
        @keyframes grasslandFall {
          0% {
            transform: translateY(0) rotate(0deg) scale(0.7);
            opacity: 0;
          }
          15% {
            opacity: 0.75;
          }
          50% {
            transform: translateY(50vh) rotate(180deg) translateX(22px) scale(1);
            opacity: 0.8;
          }
          85% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) translateX(-18px) scale(0.8);
            opacity: 0;
          }
        }
        .animate-grassland-fall {
          animation-name: grasslandFall;
          animation-iteration-count: infinite;
          animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}

/**
 * Phong bì mở đầu thiệp cưới Đồng cỏ Fall In Love (Veil Envelope)
 */
export function GrasslandVeilEnvelope({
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
      aria-label="Mở thiệp cưới đồng cỏ"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isOpen
          ? 'pointer-events-none opacity-0 scale-105'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, rgba(106, 141, 115, 0.22), transparent 70%), #F4F6F3',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center text-center">
        {/* Phong bì minh họa phong cách đồng cỏ tự nhiên */}
        <div className="relative mb-6 h-44 w-60 overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-[0_16px_40px_rgba(60,80,65,0.16)] border border-[#D5DDD6] animate-grassland-breathe">
          {/* Nắp phong bì tam giác gập */}
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background: 'linear-gradient(180deg, #E6ECE6 0%, #D8E2D8 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              filter: 'drop-shadow(0 4px 6px rgba(60, 80, 65, 0.12))',
            }}
          />

          {/* Họa tiết cỏ may / lá cây trang trí */}
          <div className="absolute top-1 right-1 h-12 w-12 opacity-65 pointer-events-none">
            <Image
              src="/templates/thiep-cuoi-2/images/grass_decor.png"
              alt=""
              fill
              className="object-contain"
            />
          </div>

          {/* Con dấu sáp chữ Hỷ đỏ may mắn */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#C71717] text-white shadow-lg animate-grassland-pulse"
            style={{
              boxShadow:
                '0 4px 14px rgba(199, 23, 23, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.35)',
            }}
          >
            <div className="relative h-7 w-7">
              <Image
                src="/templates/thiep-cuoi-2/images/red_happiness_seal.png"
                alt="Song Hỷ"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Dải sáng quét qua phong bì */}
          <div className="absolute inset-y-0 -left-16 w-12 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-grassland-shine" />
        </div>

        {/* Lời đề tựa */}
        <p className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
          Fall In Love • Wedding
        </p>

        <h2
          className="mt-2 text-2xl font-serif text-[#2C3830] tracking-wide"
          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
        >
          {coupleTitle}
        </h2>

        <p className="mt-1 text-xs text-[#6B7D70]">
          {weddingDate}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <p className="text-xs text-[#6B7D70]">Trân trọng kính mời</p>
          <p className="mt-1 text-base font-semibold text-[#2C3830] px-4 py-1 rounded-full bg-white/80 border border-[#D5DDD6] shadow-sm">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Nút mở thiệp xanh đồng cỏ */}
        <button
          type="button"
          onClick={onOpen}
          className="group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#4E6E56] via-[#5C8166] to-[#3F5B46] px-8 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_4px_16px_rgba(78,110,86,0.35)] transition duration-300 hover:scale-105 active:scale-95"
        >
          <span>Mở thiệp cưới</span>
        </button>
      </div>

      <style jsx global>{`
        @keyframes grasslandBreathe {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        @keyframes grasslandPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.06);
          }
        }
        @keyframes grasslandShine {
          0% {
            left: -80px;
          }
          40%, 100% {
            left: 140%;
          }
        }
        .animate-grassland-breathe {
          animation: grasslandBreathe 3.5s ease-in-out infinite;
        }
        .animate-grassland-pulse {
          animation: grasslandPulse 2.4s ease-in-out infinite;
        }
        .animate-grassland-shine {
          animation: grasslandShine 4.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
