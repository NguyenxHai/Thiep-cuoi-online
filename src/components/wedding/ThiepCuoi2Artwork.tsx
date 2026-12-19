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
      aria-label="Mở thiệp cưới đồng cỏ"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen
          ? 'pointer-events-none scale-105 opacity-0'
          : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(115% 80% at 50% 12%, #F6FAF6 0%, #E7EFE8 58%, #D9E5DB 100%)',
      }}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
    >
      {/* Thẻ vòm nhà kính đồng cỏ xanh mát */}
      <div className="relative z-10 my-auto flex w-full max-w-[376px] flex-col items-center overflow-hidden rounded-t-[178px] rounded-b-[28px] border border-[#96B29C]/50 bg-[#FFFFFF]/96 px-6 pb-8 pt-10 text-center text-[#2E4033] shadow-[0_24px_64px_rgba(52,74,58,0.16)] backdrop-blur-sm">
        {/* Viền chỉ đôi xanh lá sage bên trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-t-[170px] rounded-b-[20px] border border-[#6A8D73]/28"
        />

        {/* Cành lá khuynh diệp và cỏ đồng nội uốn nhẹ hai góc */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 140"
          className="animate-grassland-sway pointer-events-none absolute -left-6 top-8 h-32 w-20 text-[#6A8D73]/70"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M12 128 C22 92 42 54 78 16" />
          <path d="M26 98 C10 92 8 76 22 72 C32 76 32 88 26 98 Z" fill="#89A990" fillOpacity="0.3" />
          <path d="M38 76 C56 76 62 60 52 54 C40 58 38 66 38 76 Z" fill="#A7C4A0" fillOpacity="0.34" />
          <path d="M52 52 C36 46 36 32 48 28 C58 34 58 44 52 52 Z" fill="#89A990" fillOpacity="0.3" />
          <path d="M64 36 C78 36 84 22 76 16 C64 20 62 28 64 36 Z" fill="#A7C4A0" fillOpacity="0.34" />
          <circle cx="80" cy="14" r="2.2" fill="#6A8D73" fillOpacity="0.45" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 110 140"
          className="animate-grassland-sway-rev pointer-events-none absolute -bottom-3 -right-3 h-32 w-24 -scale-x-100 text-[#6A8D73]/65"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        >
          <path d="M14 132 C26 96 46 58 84 20" />
          <path d="M30 98 C14 92 12 76 26 72 C36 76 36 88 30 98 Z" fill="#89A990" fillOpacity="0.28" />
          <path d="M48 70 C64 70 70 54 60 48 C48 52 46 60 48 70 Z" fill="#A7C4A0" fillOpacity="0.32" />
          <path d="M64 42 C48 36 48 22 60 18 C70 24 70 34 64 42 Z" fill="#89A990" fillOpacity="0.28" />
        </svg>

        <div className="relative z-10 flex w-full flex-col items-center">
          {/* Dấu sáp ngà điểm chữ Hỷ thư pháp đỏ son */}
          <button
            type="button"
            onClick={onOpen}
            aria-label="Chạm vào ấn Song Hỷ để mở thiệp"
            className="animate-grassland-pulse relative mt-2 flex h-[78px] w-[78px] cursor-pointer items-center justify-center rounded-full border-2 border-[#D2B98B] bg-[radial-gradient(circle_at_32%_28%,#FFFDF8,#F2ECE0_72%,#E3D8C3)] shadow-[0_12px_26px_rgba(62,84,66,0.18)] transition-transform duration-300 hover:scale-105"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-full border border-[#B89B67]/45"
            />
            <div className="relative h-10 w-10">
              <Image
                src="/templates/thiep-cuoi-2/images/ribbon_happiness.png"
                alt="Chữ Hỷ"
                fill
                className="object-contain"
                sizes="40px"
              />
            </div>
          </button>

          <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#556B5B]">
            Fall In Love • Wedding Invitation
          </p>

          {/* Tên cặp đôi tách dòng cân đối */}
          <h2
            className="mt-3 flex flex-col items-center text-[30px] font-semibold leading-[1.24] tracking-wide text-[#2E4033] sm:text-[32px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#6A8D73]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Đường kẻ chiếc lá thanh mảnh */}
          <div className="my-4 flex w-44 items-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#6A8D73]/60" />
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 text-[#6A8D73]"
              fill="currentColor"
              fillOpacity="0.4"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <path d="M12 3 C7 8 7 15 12 21 C17 15 17 8 12 3 Z" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#6A8D73]/60" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#556B5B]">
            {weddingDate}
          </p>

          {/* Dải kính mời khách quý tông xanh dịu */}
          <div className="mt-4 w-full max-w-[260px] rounded-xl border border-[#C6D6C9] bg-[#F2F6F2]/90 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5E7464]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#2E4033]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
            >
              {guestName || 'Quý Khách'}
            </p>
          </div>

          {/* Nút mở thiệp xanh rừng ánh kem */}
          <button
            type="button"
            onClick={onOpen}
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#DCE8DE]/45 bg-gradient-to-r from-[#45644D] via-[#5A7F63] to-[#3B5642] px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_10px_24px_rgba(62,84,66,0.3)] transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <span
              aria-hidden="true"
              className="animate-grassland-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#5E7464]/85">
            Chạm mở thiệp để lắng nghe giai điệu đồng nội
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes grasslandPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes grasslandSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(4deg); }
        }
        @keyframes grasslandSwayRev {
          0%, 100% { transform: scaleX(-1) rotate(0deg); }
          50% { transform: scaleX(-1) rotate(4deg); }
        }
        @keyframes grasslandShine {
          0% { left: -70px; }
          55%, 100% { left: 260px; }
        }
        .animate-grassland-pulse {
          animation: grasslandPulse 2.8s ease-in-out infinite;
        }
        .animate-grassland-sway {
          animation: grasslandSway 6s ease-in-out infinite;
        }
        .animate-grassland-sway-rev {
          animation: grasslandSwayRev 6.4s ease-in-out infinite;
        }
        .animate-grassland-shine {
          animation: grasslandShine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-grassland-pulse,
          .animate-grassland-sway,
          .animate-grassland-sway-rev,
          .animate-grassland-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
