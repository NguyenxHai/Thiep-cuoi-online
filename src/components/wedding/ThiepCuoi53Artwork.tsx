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

  if (isDismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới xanh dương"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ease-out ${
        isOpen
          ? 'pointer-events-none opacity-0 scale-105'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 0%, rgba(50, 92, 147, 0.2), transparent 70%), #F4F7FB',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      <div className="relative mx-auto flex w-full max-w-sm flex-col items-center text-center">
        {/* Phong bì minh họa màu xanh dương timeline */}
        <div className="relative mb-6 h-44 w-60 overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-[0_18px_45px_rgba(50,92,147,0.22)] border border-[#C5D5EB] animate-blue-breathe">
          {/* Nắp phong bì tam giác xanh dương */}
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background: 'linear-gradient(180deg, #456DA1 0%, #325C93 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              filter: 'drop-shadow(0 4px 6px rgba(50, 92, 147, 0.25))',
            }}
          />

          {/* Họa tiết nơ tim nhỏ */}
          <div className="absolute top-2 right-2 h-10 w-10 opacity-70 pointer-events-none">
            <Image
              src="/templates/thiep-cuoi-53/images/love_heart.png"
              alt=""
              fill
              className="object-contain"
            />
          </div>

          {/* Con dấu sáp niêm phong xanh/bạc */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#B89B72] text-white shadow-lg animate-blue-pulse"
            style={{
              boxShadow:
                '0 4px 14px rgba(50, 92, 147, 0.35), inset 0 2px 4px rgba(255, 255, 255, 0.4)',
            }}
          >
            <div className="relative h-7 w-7">
              <Image
                src="/templates/thiep-cuoi-53/images/wax_seal.webp"
                alt="Con dấu sáp"
                fill
                className="object-contain"
              />
            </div>
          </div>

          {/* Dải sáng nhẹ nhàng quét qua phong bì */}
          <div className="absolute inset-y-0 -left-16 w-12 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-blue-shine" />
        </div>

        {/* Lời đề tựa */}
        <p className="text-xs uppercase tracking-[0.25em] text-[#456DA1] font-semibold">
          Wedding Invitation • Timeline
        </p>

        <h2
          className="mt-2 text-2xl font-serif text-[#1C2C42] tracking-wide"
          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
        >
          {coupleTitle}
        </h2>

        <p className="mt-1 text-xs text-[#5A7499]">
          {weddingDate}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <p className="text-xs text-[#5A7499]">Trân trọng kính mời</p>
          <p className="mt-1 text-base font-semibold text-[#1C2C42] px-4 py-1 rounded-full bg-white/90 border border-[#C5D5EB] shadow-sm">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Nút mở thiệp xanh dương trang nhã */}
        <button
          type="button"
          onClick={onOpen}
          className="group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#325C93] via-[#456DA1] to-[#2B4E7D] px-8 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_4px_16px_rgba(50,92,147,0.35)] transition duration-300 hover:scale-105 active:scale-95"
        >
          <span>Mở thiệp cưới</span>
        </button>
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
            left: -80px;
          }
          40%, 100% {
            left: 140%;
          }
        }
        .animate-blue-breathe {
          animation: blueBreathe 3.5s ease-in-out infinite;
        }
        .animate-blue-pulse {
          animation: bluePulse 2.4s ease-in-out infinite;
        }
        .animate-blue-shine {
          animation: blueShine 4.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
