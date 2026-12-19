'use client';

import { useEffect, useState } from 'react';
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
      aria-label="Mở thiệp cưới khung vòm be kem"
      onClick={handleOpen}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(115% 80% at 50% 15%, #FAF5EC 0%, #ECE1D1 56%, #DECDB7 100%)',
      }}
    >
      {/* Khung vòm nhà thờ thanh lịch tông be kem champagne */}
      <div className="relative z-10 my-auto w-full max-w-[376px] overflow-hidden rounded-t-[188px] rounded-b-[28px] border border-[#C7A97C]/55 bg-[#FCF9F4]/96 px-6 pb-8 pt-10 text-center text-[#3D2E26] shadow-[0_26px_68px_rgba(78,56,34,0.18)] backdrop-blur-sm">
        {/* Viền chỉ đôi vàng champagne lồng bên trong vòm */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-t-[180px] rounded-b-[20px] border border-[#C7A97C]/35"
        />

        {/* Hai nhánh lá ô-liu vẽ nét mảnh đung đưa hai góc dưới */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 120"
          className="animate-tc14-sway pointer-events-none absolute -bottom-3 -left-3 h-28 w-24 text-[#9A7E56]/55"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        >
          <path d="M12 114 C28 84 48 56 84 22" />
          <path d="M30 84 C14 78 12 62 24 58 C34 62 34 74 30 84 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M46 66 C48 48 64 44 68 54 C64 64 54 68 46 66 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M64 44 C48 38 48 22 60 20 C68 24 68 34 64 44 Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="86" cy="20" r="2.2" fill="currentColor" fillOpacity="0.45" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 110 120"
          className="animate-tc14-sway-rev pointer-events-none absolute -bottom-3 -right-3 h-28 w-24 -scale-x-100 text-[#9A7E56]/55"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        >
          <path d="M12 114 C28 84 48 56 84 22" />
          <path d="M30 84 C14 78 12 62 24 58 C34 62 34 74 30 84 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M46 66 C48 48 64 44 68 54 C64 64 54 68 46 66 Z" fill="currentColor" fillOpacity="0.14" />
          <path d="M64 44 C48 38 48 22 60 20 C68 24 68 34 64 44 Z" fill="currentColor" fillOpacity="0.14" />
          <circle cx="86" cy="20" r="2.2" fill="currentColor" fillOpacity="0.45" />
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          {/* Chữ cong WEDDING INVITATION viền đỉnh vòm */}
          <div className="relative mx-auto h-20 w-56">
            <Image
              src="/templates/thiep-cuoi-14/images/arch_frame.png"
              alt="Wedding Invitation"
              fill
              className="object-contain"
              sizes="224px"
            />
          </div>

          {/* Điểm nhấn cành ô-liu Save The Date */}
          <div className="animate-tc14-float relative mx-auto -mt-3 h-28 w-44">
            <Image
              src="/templates/thiep-cuoi-14/images/floral_deco_1.png"
              alt="Save the Date"
              fill
              className="object-contain"
              sizes="176px"
            />
          </div>

          {/* Tên cặp đôi cân đối hai dòng */}
          <h2
            className="mt-2 flex flex-col items-center text-[29px] font-semibold leading-[1.24] tracking-wide text-[#3D2E26] sm:text-[31px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#A38457]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường kẻ champagne mảnh kèm ngày cưới */}
          <div className="my-4 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C7A97C]" />
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8A6D4F]">
              {weddingDate}
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C7A97C]" />
          </div>

          {/* Hộp danh dự kính mời khách quý */}
          <div className="w-full max-w-[258px] rounded-xl border border-[#D4BA94]/45 bg-[#F5EFE4]/85 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6D5D]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#3D2E26]"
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
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#E5CFA8]/45 bg-[#4A382C] px-9 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FCF9F4] shadow-[0_10px_24px_rgba(61,46,38,0.28)] transition-transform duration-300 hover:scale-105 hover:bg-[#3A2B21] active:scale-95"
          >
            <span
              aria-hidden="true"
              className="animate-tc14-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/28 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#8A6D5D]/85">
            Chạm mở thiệp để lắng nghe giai điệu ngọt ngào
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes tc14Float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes tc14Sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(4deg); }
        }
        @keyframes tc14SwayRev {
          0%, 100% { transform: scaleX(-1) rotate(0deg); }
          50% { transform: scaleX(-1) rotate(4deg); }
        }
        @keyframes tc14Shine {
          0% { left: -70px; }
          55%, 100% { left: 260px; }
        }
        .animate-tc14-float {
          animation: tc14Float 4.2s ease-in-out infinite;
        }
        .animate-tc14-sway {
          animation: tc14Sway 5.8s ease-in-out infinite;
        }
        .animate-tc14-sway-rev {
          animation: tc14SwayRev 6.4s ease-in-out infinite;
        }
        .animate-tc14-shine {
          animation: tc14Shine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-tc14-float,
          .animate-tc14-sway,
          .animate-tc14-sway-rev,
          .animate-tc14-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
