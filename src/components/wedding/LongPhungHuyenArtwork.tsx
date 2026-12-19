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

  useEffect(() => {
    if (!isOpen) return undefined;
    const timer = window.setTimeout(() => setIsDismissed(true), 780);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (isDismissed) return null;

  const parts = coupleTitle.split('&').map((s) => s.trim()).filter(Boolean);
  const firstName = parts[0] || coupleTitle;
  const secondName = parts.slice(1).join(' & ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Long Phụng"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen
          ? 'pointer-events-none scale-105 opacity-0'
          : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 80% at 50% 18%, rgba(255, 198, 98, 0.16), transparent 62%), #080706',
      }}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
    >
      {/* Lớp vân nền huyền kim lồng nhẹ phía sau */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-22"
        style={{
          backgroundImage: 'url(/templates/long-phung-huyen/images/bg-main.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Bóng Rồng Phượng hoàng gia mờ hai bên nền trên màn hình rộng */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-16 bottom-10 hidden h-[340px] w-[300px] opacity-16 lg:block"
      >
        <Image
          src="/templates/long-phung-huyen/images/rong.webp"
          alt=""
          fill
          className="object-contain"
          sizes="300px"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-16 top-10 hidden h-[340px] w-[300px] opacity-16 lg:block"
      >
        <Image
          src="/templates/long-phung-huyen/images/phuong.webp"
          alt=""
          fill
          className="object-contain"
          sizes="300px"
        />
      </div>

      {/* Thẻ sơn mài đen huyền viền vàng cung đình */}
      <div
        className="relative z-10 my-auto flex w-full max-w-[376px] flex-col items-center overflow-hidden rounded-[26px] border border-[#FFC662]/45 px-6 pb-7 pt-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.88)]"
        style={{ backgroundColor: 'rgba(14, 13, 11, 0.94)' }}
      >
        {/* Viền chỉ đôi hoàng kim phía trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[19px] border border-[#FFC662]/24"
        />

        {/* Góc cung đình hồi văn mạ vàng */}
        {[
          'left-3.5 top-3.5',
          'right-3.5 top-3.5 -scale-x-100',
          'bottom-3.5 left-3.5 -scale-y-100',
          'bottom-3.5 right-3.5 -scale-x-100 -scale-y-100',
        ].map((pos, idx) => (
          <svg
            key={idx}
            aria-hidden="true"
            viewBox="0 0 36 36"
            className={`pointer-events-none absolute h-7 w-7 text-[#FFC662]/70 ${pos}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M2 22 V4 H22" />
            <path d="M2 11 H11 V2" />
            <path d="M6 16 V6 H16" strokeOpacity="0.55" />
          </svg>
        ))}

        <div className="relative z-10 flex w-full flex-col items-center">
          {/* Biểu trưng Song Hỷ mạ vàng đầu thiệp */}
          <div className="flex items-center justify-center gap-2.5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#FFC662]/65" />
            <div className="relative h-7 w-7">
              <Image
                src="/templates/long-phung-huyen/images/chinese_happiness.webp"
                alt="Song Hỷ"
                fill
                className="object-contain"
                sizes="28px"
              />
            </div>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#FFC662]/65" />
          </div>

          <p className="mt-2 whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#FFC662]/90">
            Long Phụng Sum Vầy
          </p>

          {/* Phong bì Rồng Phượng dập nổi mạ vàng làm tâm điểm */}
          <button
            type="button"
            onClick={onOpen}
            aria-label="Chạm vào phong bì Long Phụng để mở thiệp"
            className="relative mt-3 flex h-48 w-44 cursor-pointer items-center justify-center border-none bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC662]/60"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full bg-[#FFC662]/20 blur-2xl"
            />
            <div className="animate-lph-breathe relative h-44 w-36 -rotate-[4deg] drop-shadow-[0_18px_32px_rgba(0,0,0,0.8)] transition-transform duration-300 hover:scale-105">
              <Image
                src="/templates/long-phung-huyen/images/envelope.webp"
                alt="Phong bì Long Phụng dập nổi vàng kim"
                fill
                className="object-contain"
                sizes="160px"
                priority
              />
            </div>
          </button>

          {/* Tên cặp đôi tách dòng cân đối ánh vàng kim */}
          <h2
            className="mt-3 flex flex-col items-center text-[30px] font-semibold leading-[1.22] tracking-wide text-[#FFE494] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-[32px]"
            style={{ fontFamily: 'var(--font-playfair), Georgia, "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#FFC662]/85"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường kẻ kim cương hoàng kim */}
          <div className="my-3.5 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#FFC662]/70" />
            <span className="h-2 w-2 rotate-45 border border-[#FFE494] bg-[#FFC662]/40" aria-hidden="true" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#FFC662]/70" />
          </div>

          <p className="text-xs font-medium tracking-[0.22em] text-[#F2D593]">
            {weddingDate}
          </p>

          {/* Dải kính mời khách quý */}
          <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#FFC662]/35 bg-[#1B1812]/80 px-4 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D7C4A0]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-0.5 break-words text-lg font-semibold text-[#FFE494]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              {guestName || 'Quý Khách'}
            </p>
          </div>

          {/* Nút mở thiệp mạ vàng kim loại */}
          <button
            type="button"
            onClick={onOpen}
            className="relative mt-5 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#FFF1C4]/65 px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#241300] shadow-[0_10px_28px_rgba(255,198,98,0.38)] transition-transform duration-300 hover:scale-105 active:scale-95"
            style={{
              backgroundImage: 'linear-gradient(95deg, #D9A238 0%, #FFE69B 50%, #D9A238 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="animate-lph-shine pointer-events-none absolute -inset-y-2 left-0 w-12 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#CFC1A6]/75">
            Chạm mở thiệp để lắng nghe giai điệu hoàng gia
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes lphBreathe {
          0%, 100% {
            transform: translateY(0) rotate(-4deg);
          }
          50% {
            transform: translateY(-6px) rotate(-2deg);
          }
        }
        @keyframes lphShine {
          0% {
            left: -80px;
          }
          52%, 100% {
            left: 260px;
          }
        }
        .animate-lph-breathe {
          animation: lphBreathe 4s ease-in-out infinite;
        }
        .animate-lph-shine {
          animation: lphShine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-lph-breathe,
          .animate-lph-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
