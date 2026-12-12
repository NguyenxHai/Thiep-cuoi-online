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
      aria-label="Mở thiệp cưới Hoa Mộc Nâu"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen
          ? 'pointer-events-none scale-105 opacity-0'
          : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(110% 80% at 50% 15%, rgba(169, 85, 61, 0.14) 0%, rgba(250, 236, 224, 0.92) 55%, #F5E6D8 100%)',
      }}
      onTransitionEnd={() => {
        if (isOpen) setIsDismissed(true);
      }}
    >
      {/* Lớp vân giấy màu nước ấm áp phủ toàn màn hình */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'url(/templates/hoa-moc-nau/images/paper.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Họa tiết hoa mộc trang trí hai góc nền khi mở trên màn hình rộng */}
      <img
        src="/templates/hoa-moc-nau/images/flower_top.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed -left-24 -top-20 hidden w-[360px] -rotate-12 object-contain opacity-30 sm:block"
      />
      <img
        src="/templates/hoa-moc-nau/images/fixed_flower.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-16 -right-12 hidden w-[300px] rotate-12 object-contain opacity-30 sm:block"
      />

      {/* Khung thiệp mở đầu phong cách Boho Hoa Mộc Nâu */}
      <div className="relative z-10 mx-auto flex w-full max-w-[376px] flex-col items-center overflow-hidden rounded-t-[130px] rounded-b-[28px] border border-[#846758]/35 bg-[#FFFAF6]/95 px-6 pb-7 pt-9 text-center shadow-[0_24px_64px_rgba(74,40,22,0.16)] backdrop-blur-sm">
        {/* Vân giấy dịu bên trong thẻ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'url(/templates/hoa-moc-nau/images/paper.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        {/* Viền chỉ đôi mảnh phía trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-t-[122px] rounded-b-[20px] border border-[#A9553D]/22"
        />

        {/* Nhánh hoa mộc góc trên trái và góc dưới phải đung đưa nhẹ */}
        <img
          src="/templates/hoa-moc-nau/images/fixed_flower.webp"
          alt=""
          aria-hidden="true"
          className="animate-hoa-moc-sway pointer-events-none absolute -left-8 -top-6 w-28 -rotate-12 object-contain opacity-85"
        />
        <img
          src="/templates/hoa-moc-nau/images/flower_mid.webp"
          alt=""
          aria-hidden="true"
          className="animate-hoa-moc-sway-reverse pointer-events-none absolute -bottom-5 -right-5 w-28 rotate-[15deg] object-contain opacity-85"
        />

        <div className="relative z-10 flex w-full flex-col items-center">
          <div className="flex items-center justify-center gap-2.5">
            <span className="h-px w-6 bg-[#A9553D]/45" />
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#8B4C39]">
              Wedding Invitation
            </p>
            <span className="h-px w-6 bg-[#A9553D]/45" />
          </div>

          {/* Phong bì Hoa Mộc Nâu vẽ màu nước tinh xảo */}
          <div className="relative mt-4 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-36 w-36 rounded-full bg-[#D4A574]/25 blur-2xl"
            />
            <img
              src="/templates/hoa-moc-nau/images/boho_floral_brown.webp"
              alt="Phong bì thiệp Hoa Mộc Nâu"
              className="animate-hoa-moc-breathe relative h-44 w-auto object-contain drop-shadow-[0_14px_24px_rgba(74,40,22,0.18)] sm:h-48"
            />
          </div>

          {/* Thanh phân cách đính bông hoa mộc */}
          <div className="mt-2 flex w-44 items-center justify-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#846758]/45" />
            <img
              src="/templates/hoa-moc-nau/images/fixed_flower_2.webp"
              alt=""
              aria-hidden="true"
              className="h-5 w-5 object-contain opacity-90"
            />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#846758]/45" />
          </div>

          <h2
            className="mt-2.5 py-0.5 text-[27px] font-semibold leading-[1.28] text-[#4A2816] sm:text-[30px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            {coupleTitle}
          </h2>

          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#846758]">
            {weddingDate}
          </p>

          {/* Dải danh dự kính mời khách quý */}
          <div className="mt-4 w-full max-w-[270px]">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#A9553D]/35 to-transparent" />
            <div className="bg-gradient-to-r from-transparent via-[#FAF0E6]/90 to-transparent px-4 py-2.5">
              <p className="text-[11px] tracking-[0.14em] text-[#846758]">
                Trân trọng kính mời
              </p>
              <p className="mt-0.5 text-lg font-semibold text-[#8B3E2B]">
                {guestName}
              </p>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#A9553D]/35 to-transparent" />
          </div>

          {/* Nút mở thiệp ánh kem nổi bật */}
          <button
            type="button"
            onClick={onOpen}
            className="relative mt-5 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#F3DEC9]/35 bg-[#4A2816] px-9 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFFAF7] shadow-[0_10px_26px_rgba(74,40,22,0.28)] transition-all duration-300 hover:scale-105 hover:bg-[#381E10] active:scale-95"
            style={{ fontFamily: 'var(--font-lora), serif' }}
          >
            <span
              aria-hidden="true"
              className="animate-hoa-moc-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <span className="relative z-10">CHẠM ĐỂ MỞ THIỆP</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#846758]/85">
            Chạm mở thiệp để lắng nghe giai điệu ngọt ngào
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes hoaMocBreathe {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes hoaMocSway {
          0%, 100% { transform: rotate(-12deg) translateY(0); }
          50% { transform: rotate(-8deg) translateY(-4px); }
        }
        @keyframes hoaMocSwayReverse {
          0%, 100% { transform: rotate(15deg) translateY(0); }
          50% { transform: rotate(11deg) translateY(4px); }
        }
        @keyframes hoaMocShine {
          0% { left: -70px; }
          55%, 100% { left: 260px; }
        }
        .animate-hoa-moc-breathe {
          animation: hoaMocBreathe 4s ease-in-out infinite;
        }
        .animate-hoa-moc-sway {
          animation: hoaMocSway 6s ease-in-out infinite;
        }
        .animate-hoa-moc-sway-reverse {
          animation: hoaMocSwayReverse 6.5s ease-in-out infinite;
        }
        .animate-hoa-moc-shine {
          animation: hoaMocShine 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-hoa-moc-breathe,
          .animate-hoa-moc-sway,
          .animate-hoa-moc-sway-reverse,
          .animate-hoa-moc-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
