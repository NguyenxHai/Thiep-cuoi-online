'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

/**
 * Hiệu ứng cánh hoa / lá khô mộc rơi bay bổng nhẹ nhàng trong nền
 */
export function HoaMocFallingPetals() {
  const [petals, setPetals] = useState<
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
    const generated = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: 5 + (i * 8.2) % 90,
      size: 14 + (i % 4) * 4,
      duration: 9 + (i % 5) * 2.5,
      delay: (i * 0.8) % 6,
      rotate: (i * 45) % 360,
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
          className="absolute -top-8 animate-hoa-moc-fall opacity-65"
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
            {/* Cánh hoa mộc tông nâu đất ấm áp */}
            <path
              d="M12 2C8 6 4 11 5 16C6 21 12 22 12 22C12 22 18 21 19 16C20 11 16 6 12 2Z"
              fill="#A9553D"
              fillOpacity={0.65}
            />
            <path
              d="M12 4C10 7 7 11 8 15C9 19 12 20 12 20C12 20 15 19 16 15C17 11 14 7 12 4Z"
              fill="#D4A574"
              fillOpacity={0.4}
            />
          </svg>
        </div>
      ))}

      <style jsx global>{`
        @keyframes hoaMocFall {
          0% {
            transform: translateY(0) rotate(0deg) scale(0.8);
            opacity: 0;
          }
          15% {
            opacity: 0.75;
          }
          50% {
            transform: translateY(50vh) rotate(180deg) translateX(25px) scale(1);
          }
          85% {
            opacity: 0.75;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) translateX(-20px) scale(0.9);
            opacity: 0;
          }
        }
        .animate-hoa-moc-fall {
          animation-name: hoaMocFall;
          animation-iteration-count: infinite;
          animation-timing-function: linear;
        }
      `}</style>
    </div>
  );
}

/**
 * Phong bì thiệp mời mở đầu phong cách Hoa Mộc Nâu (Envelope Veil)
 */
export function HoaMocVeilEnvelope({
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
      aria-label="Mở thiệp cưới"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isOpen
          ? 'pointer-events-none opacity-0 scale-105'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, rgba(169, 85, 61, 0.16), transparent 70%), #FCF0E7',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center text-center">
        {/* Phong bì minh họa phong cách Boho Floral Brown */}
        <div className="relative mb-6 h-44 w-60 overflow-hidden rounded-2xl bg-[#FFF8F3] shadow-2xl border border-[#A9553D]/25 animate-hoa-moc-breathe">
          {/* Nắp phong bì tam giác gập */}
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background: 'linear-gradient(180deg, #F5E5D8 0%, #EBD5C3 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              filter: 'drop-shadow(0 4px 6px rgba(79, 40, 30, 0.14))',
            }}
          />

          {/* Con dấu sáp hoa mộc nâu đỏ */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#A9553D] text-[#FFF8F3] shadow-lg animate-hoa-moc-pulse"
            style={{
              boxShadow: '0 6px 14px rgba(169, 85, 61, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.4)',
            }}
          >
            <span className="font-serif text-sm font-bold tracking-tight">HỶ</span>
          </div>

          {/* Dải ánh sáng lấp lánh quét ngang */}
          <div className="absolute inset-y-0 -left-16 w-12 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-hoa-moc-shine" />
        </div>

        {/* Lời gửi trao khách mời */}
        <p className="text-xs uppercase tracking-[0.2em] text-[#846758] font-semibold">
          Wedding Invitation
        </p>

        <h2
          className="mt-2 text-2xl font-serif text-[#4A2816]"
          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
        >
          {coupleTitle}
        </h2>

        <p className="mt-1 text-xs text-[#846758]">
          {weddingDate}
        </p>

        <div className="mt-5 rounded-2xl border border-[#A9553D]/20 bg-white/70 px-5 py-3 shadow-sm backdrop-blur-sm max-w-[280px]">
          <p className="text-xs text-[#846758]">Kính mời quý khách:</p>
          <p className="mt-0.5 text-base font-semibold text-[#4A2816]">
            {guestName}
          </p>
        </div>

        {/* Nút bấm mở thiệp */}
        <button
          type="button"
          onClick={onOpen}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#4A2816] px-8 py-3 text-sm font-semibold tracking-wider text-[#FFFAF7] shadow-lg shadow-[#4A2816]/25 transition-all duration-300 hover:bg-[#381E10] hover:scale-105 active:scale-95"
          style={{ fontFamily: 'var(--font-lora), serif' }}
        >
          <span>CHẠM ĐỂ MỞ THIỆP</span>
        </button>

        <p className="mt-3 text-[11px] italic text-[#846758]/80">
          Chạm mở thiệp để lắng nghe giai điệu ngọt ngào
        </p>
      </div>

      <style jsx global>{`
        @keyframes hoaMocBreathe {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes hoaMocPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.08); }
        }
        @keyframes hoaMocShine {
          0% { left: -70px; }
          60%, 100% { left: 280px; }
        }
        .animate-hoa-moc-breathe {
          animation: hoaMocBreathe 3.6s ease-in-out infinite;
        }
        .animate-hoa-moc-pulse {
          animation: hoaMocPulse 2s ease-in-out infinite;
        }
        .animate-hoa-moc-shine {
          animation: hoaMocShine 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
