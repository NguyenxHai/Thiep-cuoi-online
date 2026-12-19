'use client';

import { useEffect, useState } from 'react';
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
      aria-label="Mở thiệp cưới Nắng Xanh Chữ Vàng"
      onClick={handleOpen}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(110% 80% at 50% 10%, #1F515B 0%, #0F2B32 54%, #071418 100%)',
      }}
    >
      {/* Khung vòm Art Deco xanh ngọc ánh nắng vàng */}
      <div
        className="relative z-10 my-auto w-full max-w-[376px] overflow-hidden rounded-t-[178px] rounded-b-[26px] border border-[#D4AF37]/55 px-6 pb-8 pt-10 text-center text-white shadow-[0_28px_72px_rgba(3,10,12,0.78)]"
        style={{
          background: 'linear-gradient(180deg, #1B4B55 0%, #13363E 58%, #0E2930 100%)',
        }}
      >
        {/* Viền chỉ đôi vàng ánh kim bên trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-t-[170px] rounded-b-[19px] border border-[#D4AF37]/32"
        />

        {/* Tia nắng bình minh Art Deco tỏa ra từ đỉnh vòm */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 150"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 w-full text-[#FFD166]/25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          {[-72, -56, -40, -24, -10, 0, 10, 24, 40, 56, 72].map((angle) => {
            const rad = ((angle - 90) * Math.PI) / 180;
            const x2 = 160 + Math.cos(rad) * 185;
            const y2 = 128 + Math.sin(rad) * 185;
            return <line key={angle} x1="160" y1="128" x2={x2} y2={y2} />;
          })}
          <circle cx="160" cy="128" r="76" strokeOpacity="0.4" />
        </svg>

        {/* Góc hình học Art Deco phía đáy thẻ */}
        {['bottom-3.5 left-3.5', 'bottom-3.5 right-3.5 -scale-x-100'].map((pos, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 34 34"
            className={`pointer-events-none absolute h-7 w-7 text-[#E5C158]/60 ${pos}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M2 2 V32 H32" />
            <path d="M7 14 V27 H20" />
            <rect x="2" y="25" width="7" height="7" />
          </svg>
        ))}

        <div className="relative z-10 flex flex-col items-center">
          {/* Vầng hào quang và nhẫn vàng kỷ niệm */}
          <div className="relative mt-2 flex h-24 w-24 items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#FFD166]/22 blur-xl"
            />
            {/* Sao bốn cánh nhỏ lấp lánh quanh huy hiệu */}
            <svg
              aria-hidden="true"
              viewBox="0 0 18 18"
              className="animate-tc68-twinkle pointer-events-none absolute -left-2 top-2 h-4 w-4 text-[#FFE6A3]"
              fill="currentColor"
            >
              <path d="M9 0 L10.8 7.2 L18 9 L10.8 10.8 L9 18 L7.2 10.8 L0 9 L7.2 7.2 Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 18 18"
              className="animate-tc68-twinkle pointer-events-none absolute -right-1 bottom-3 h-3.5 w-3.5 text-[#FFD166]"
              style={{ animationDelay: '1.2s' }}
              fill="currentColor"
            >
              <path d="M9 0 L10.8 7.2 L18 9 L10.8 10.8 L9 18 L7.2 10.8 L0 9 L7.2 7.2 Z" />
            </svg>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              aria-label="Chạm vào biểu tượng nhẫn cưới để mở thiệp"
              className="animate-tc68-float relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 border-[#E6C35C] bg-[radial-gradient(circle_at_30%_30%,#28626E,#14373E_75%,#0C2328)] shadow-[0_12px_28px_rgba(3,12,15,0.65),0_0_24px_rgba(212,175,55,0.28)] transition-transform duration-300 hover:scale-105"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-1.5 rounded-full border border-[#FFD166]/40"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="h-11 w-11 text-[#FFE6A3] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Cặp nhẫn cưới đan nhau cùng viên kim cương nhỏ */}
                <circle cx="24" cy="36" r="13" stroke="#F6D778" />
                <circle cx="40" cy="36" r="13" stroke="#FFEBB0" />
                <path d="M24 23 A13 13 0 0 1 33 27" stroke="#F6D778" strokeWidth="2.6" />
                <polygon points="32,12 37,18 32,24 27,18" fill="#FFF2CA" fillOpacity="0.92" stroke="#D4AF37" strokeWidth="1.2" />
                <path d="M32 7 V10 M24 12 L26 14 M40 12 L38 14" stroke="#FFE6A3" strokeWidth="1.5" />
              </svg>
            </button>
          </div>

          <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#FFD166]">
            Wedding Invitation
          </p>

          {/* Tên cặp đôi tách dòng cân đối */}
          <h2
            className="mt-2.5 flex flex-col items-center text-[30px] font-semibold leading-[1.24] tracking-wide text-[#FFFBF0] drop-shadow-[0_2px_12px_rgba(4,16,20,0.6)] sm:text-[32px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#FFD166]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường kẻ hình thoi Art Deco */}
          <div className="my-4 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]/75" />
            <span className="h-2 w-2 rotate-45 border border-[#FFD166] bg-[#D4AF37]/45" aria-hidden="true" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]/75" />
          </div>

          <p className="text-xs font-medium tracking-[0.24em] text-[#FFE8A6]">
            {weddingDate}
          </p>

          {/* Hộp danh dự kính mời khách quý */}
          <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#D4AF37]/45 bg-[#0C242A]/65 px-4 py-3 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CBE0E2]/80">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#FFD166]"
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
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#FFF2CA]/65 px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#113138] shadow-[0_10px_28px_rgba(212,175,55,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
            style={{
              backgroundImage: 'linear-gradient(95deg, #D4AF37 0%, #F6E2A2 50%, #D4AF37 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="animate-tc68-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#DDEBED]/75">
            Chạm mở thiệp để lắng nghe giai điệu rạng rỡ
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes tc68Float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes tc68Twinkle {
          0%, 100% { opacity: 0.35; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes tc68Shine {
          0% { left: -70px; }
          55%, 100% { left: 260px; }
        }
        .animate-tc68-float {
          animation: tc68Float 3.6s ease-in-out infinite;
        }
        .animate-tc68-twinkle {
          animation: tc68Twinkle 3.2s ease-in-out infinite;
        }
        .animate-tc68-shine {
          animation: tc68Shine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-tc68-float,
          .animate-tc68-twinkle,
          .animate-tc68-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
