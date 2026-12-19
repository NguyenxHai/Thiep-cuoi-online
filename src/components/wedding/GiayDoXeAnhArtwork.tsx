'use client';

import { useEffect, useState } from 'react';

/**
 * Hiệu ứng hạt tim đỏ và đốm bụi vàng bay bổng phong cách Indie film.
 */
export function TornPaperHeartsParticles() {
  const particles = [
    { left: '8%', size: 12, dur: '10s', delay: '0s', rotate: '15deg', opacity: 0.65 },
    { left: '22%', size: 16, dur: '13s', delay: '3.2s', rotate: '-20deg', opacity: 0.75 },
    { left: '38%', size: 10, dur: '9s', delay: '1.5s', rotate: '35deg', opacity: 0.6 },
    { left: '55%', size: 18, dur: '12s', delay: '4.8s', rotate: '-10deg', opacity: 0.7 },
    { left: '72%', size: 14, dur: '11s', delay: '2.1s', rotate: '25deg', opacity: 0.8 },
    { left: '88%', size: 11, dur: '10.5s', delay: '0.7s', rotate: '-30deg', opacity: 0.6 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes floatHeart {
          0% {
            transform: translateY(-30px) rotate(0deg) scale(0.9);
            opacity: 0;
          }
          15% {
            opacity: 0.8;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) scale(1.1);
            opacity: 0;
          }
        }
      `}</style>
      {particles.map((p, idx) => (
        <div
          key={idx}
          className="absolute top-0 text-[#F5C26B]"
          style={{
            left: p.left,
            animation: `floatHeart ${p.dur} linear infinite`,
            animationDelay: p.delay,
            opacity: p.opacity,
            transform: `rotate(${p.rotate})`,
          }}
        >
          {/* Trái tim nhỏ Indie */}
          <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      ))}
    </div>
  );
}

/**
 * Phong bì xé giấy Indie mở nắp.
 */
interface TornPaperEnvelopeProps {
  isOpen: boolean;
  onOpen: () => void;
  coupleTitle: string;
  guestName: string;
  weddingDate: string;
}

export function TornPaperEnvelope({
  isOpen,
  onOpen,
  coupleTitle,
  guestName,
  weddingDate,
}: TornPaperEnvelopeProps) {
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
    // Gọi trực tiếp hàm mở để kích hoạt phát nhạc hợp lệ trên Safari iOS / Zalo WebView
    onOpen();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Giấy Đỏ Xé Ảnh"
      onClick={handleOpen}
      onTransitionEnd={(e) => {
        if (isOpen && e.target === e.currentTarget) setIsDismissed(true);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-y-auto p-4 transition-all duration-700 ease-out sm:p-6 ${
        isOpen ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(120% 85% at 50% 18%, #6B131E 0%, #3F0810 56%, #200307 100%)',
      }}
    >
      {/* Lớp bụi vàng li ti trôi nhẹ trên nền nhung đỏ thẫm */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {[
          { left: '10%', top: '16%', size: 4, delay: '0s', dur: '5.5s' },
          { left: '24%', top: '72%', size: 3, delay: '1.4s', dur: '6.2s' },
          { left: '78%', top: '20%', size: 5, delay: '0.8s', dur: '5.8s' },
          { left: '88%', top: '64%', size: 3, delay: '2.1s', dur: '6.6s' },
          { left: '50%', top: '10%', size: 3, delay: '1.1s', dur: '5.2s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="animate-gdx-twinkle absolute rounded-full bg-[#F5C26B]"
            style={{
              left: dot.left,
              top: dot.top,
              width: dot.size,
              height: dot.size,
              boxShadow: '0 0 10px rgba(245, 194, 107, 0.75)',
              animationDuration: dot.dur,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>

      {/* Thẻ hồ sơ cưới giấy đỏ cổ điển xé viền kem */}
      <div className="relative z-10 my-auto w-full max-w-[374px] overflow-hidden rounded-[26px] border border-[#F5C26B]/45 bg-[#7B1522] text-center text-white shadow-[0_28px_72px_rgba(12,1,4,0.72)]">
        {/* Vân giấy dệt mịn tạo chiều sâu thủ công */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(rgba(245, 194, 107, 0.35) 0.7px, transparent 0.7px)',
            backgroundSize: '14px 14px',
          }}
        />

        {/* Viền chỉ vàng đôi bên trong */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[19px] border border-[#F5C26B]/28"
        />

        {/* Dải lỗ phim điện ảnh vintage dọc hai biên */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-14 left-1.5 flex flex-col justify-between opacity-35"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="h-3 w-1.5 rounded-[2px] bg-[#2D040A] ring-1 ring-[#F5C26B]/30" />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-14 right-1.5 flex flex-col justify-between opacity-35"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="h-3 w-1.5 rounded-[2px] bg-[#2D040A] ring-1 ring-[#F5C26B]/30" />
          ))}
        </div>

        {/* Hoa văn góc cổ điển vẽ bằng đường nét mảnh */}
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
            className={`pointer-events-none absolute h-7 w-7 text-[#F5C26B]/65 ${pos}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M2 20 V6 C2 3.8 3.8 2 6 2 H20" />
            <path d="M6 15 V8 C6 6.9 6.9 6 8 6 H15" strokeOpacity="0.65" />
            <circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" />
          </svg>
        ))}

        {/* Dải giấy kem xé tay phía trên theo phong cách báo chí Indie */}
        <div className="relative bg-[#FBF7F0] px-6 pb-2 pt-5 text-[#6E121E]">
          {/* Hai miếng băng keo giấy trong dán góc trên */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-8 h-5 w-14 -rotate-6 bg-[#DFC9A4]/75 shadow-sm"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-8 h-5 w-14 rotate-6 bg-[#DFC9A4]/75 shadow-sm"
          />
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A2633]">
            <span>NO. 01</span>
            <span>OUR WEDDING</span>
            <span>ARCHIVE</span>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 400 18"
            preserveAspectRatio="none"
            className="absolute -bottom-[17px] left-0 h-[18px] w-full"
          >
            <path
              d="M0 0 H400 V4 L388 12 L372 6 L356 15 L340 5 L322 14 L305 6 L288 16 L270 5 L252 13 L236 4 L218 15 L200 6 L182 14 L164 4 L146 15 L128 6 L110 13 L92 5 L74 16 L56 6 L38 14 L20 5 L8 12 L0 6 Z"
              fill="#FBF7F0"
            />
          </svg>
        </div>

        {/* Nội dung chính của bìa mở thiệp */}
        <div className="relative z-10 px-7 pb-7 pt-9">
          {/* Con dấu sáp Song Hỷ chạm viền cánh cung mạ vàng */}
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[#F5C26B]/22 blur-xl"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              aria-label="Chạm vào con dấu Song Hỷ để mở thiệp"
              className="animate-gdx-seal relative flex h-16 w-16 items-center justify-center rounded-full border border-[#FFE19C]/70 bg-[radial-gradient(circle_at_30%_28%,#B42838,#69101B_72%,#42070F)] shadow-[0_10px_24px_rgba(20,2,5,0.6),inset_0_2px_4px_rgba(255,225,156,0.35)] transition-transform duration-300 hover:scale-105"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 80 80"
                className="pointer-events-none absolute inset-0 h-full w-full text-[#F5C26B]/55"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              >
                <circle cx="40" cy="40" r="33" strokeDasharray="3 3" />
                <circle cx="40" cy="40" r="28" strokeOpacity="0.6" />
              </svg>
              <span className="font-serif text-xl font-bold leading-none text-[#FFE2A0] drop-shadow">
                囍
              </span>
            </button>
          </div>

          <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#F5C26B]">
            Save The Date • Invitation
          </p>

          {/* Tên cô dâu chú rể cân đối hai dòng tránh rớt chữ */}
          <h2
            className="mt-2.5 flex flex-col items-center text-[30px] font-semibold leading-[1.22] tracking-wide text-[#FFFBF4] drop-shadow-[0_2px_10px_rgba(20,2,5,0.45)] sm:text-[32px]"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
          >
            <span>{firstName}</span>
            {secondName ? (
              <>
                <span
                  className="my-0.5 text-lg font-normal italic text-[#F5C26B]"
                  style={{ fontFamily: 'var(--font-cormorant), var(--font-lora), serif' }}
                >
                  &amp;
                </span>
                <span>{secondName}</span>
              </>
            ) : null}
          </h2>

          {/* Dấu tem ngày cưới kiểu bưu thiếp cổ điển */}
          <div className="mx-auto mt-3.5 inline-flex items-center gap-2 rounded-full border border-dashed border-[#F5C26B]/55 bg-[#530C15]/70 px-4 py-1 text-[11px] font-medium tracking-[0.22em] text-[#FFE8BC]">
            <span className="h-1 w-1 rounded-full bg-[#F5C26B]" aria-hidden="true" />
            <span>{weddingDate}</span>
            <span className="h-1 w-1 rounded-full bg-[#F5C26B]" aria-hidden="true" />
          </div>

          {/* Tờ giấy kem xé tay hiển thị tên khách mời */}
          <div className="relative mx-auto mt-5 max-w-[272px] -rotate-[0.8deg] rounded-sm bg-[#FBF7F0] px-5 py-3.5 text-[#5D101B] shadow-[0_12px_26px_rgba(20,2,5,0.42)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rotate-[2deg] bg-[#DFC9A4]/85 shadow-sm"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8F4A54]">
              Trân trọng kính mời
            </p>
            <p
              className="mt-1 break-words text-lg font-bold text-[#7A1421]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
            >
              {guestName}
            </p>
          </div>

          {/* Nút mở thiệp ánh vàng Champagne nổi bật */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            className="relative mt-6 inline-flex items-center justify-center overflow-hidden rounded-full border border-[#FFF2D0]/65 px-9 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#5B0D17] shadow-[0_10px_28px_rgba(245,194,107,0.34)] transition-transform duration-300 hover:scale-105 active:scale-95"
            style={{
              backgroundImage: 'linear-gradient(95deg, #E8B55B 0%, #FCE0A2 50%, #E8B55B 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="animate-gdx-shine pointer-events-none absolute -inset-y-2 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            <span className="relative z-10">Chạm để mở thiệp</span>
          </button>

          <p className="mt-3 text-[11px] italic text-[#F8E7D2]/75">
            Chạm mở thiệp để lắng nghe giai điệu kỷ niệm
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes gdxSealPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes gdxTwinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 0.85; transform: scale(1.25); }
        }
        @keyframes gdxShine {
          0% { left: -70px; }
          52%, 100% { left: 260px; }
        }
        .animate-gdx-seal {
          animation: gdxSealPulse 2.8s ease-in-out infinite;
        }
        .animate-gdx-twinkle {
          animation: gdxTwinkle 5.5s ease-in-out infinite;
        }
        .animate-gdx-shine {
          animation: gdxShine 3.6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-gdx-seal,
          .animate-gdx-twinkle,
          .animate-gdx-shine {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
