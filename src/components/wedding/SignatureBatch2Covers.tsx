'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import { LongPhungWatermarkBackdrop } from './LongPhungArtwork';

type CoverStage = 'idle' | 'opening' | 'fading';

function useCoverTransition(onOpen: () => void, openMs = 920, fadeMs = 340) {
  const [stage, setStage] = useState<CoverStage>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const trigger = () => {
    if (stage !== 'idle') return;
    setStage('opening');
    timersRef.current.push(
      window.setTimeout(() => setStage('fading'), openMs),
      window.setTimeout(() => onOpen(), openMs + fadeMs),
    );
  };

  return { stage, isOpeningOrLater: stage !== 'idle', trigger };
}

function getCoupleInitialsText(groom: string, bride: string): string {
  const g = (groom.trim().split(/\s+/).pop() || 'H').charAt(0).toUpperCase();
  const b = (bride.trim().split(/\s+/).pop() || 'P').charAt(0).toUpperCase();
  return `${g} & ${b}`;
}

/* ============================================================================
 * 17. LONG PHỤNG - ĐỎ: CỔNG CUNG ĐÌNH ĐỎ SON MẠ VÀNG & ẤN SONG HỶ MỞ ĐÔI
 * ========================================================================== */
export interface LongPhungDoGateCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
}

export function LongPhungDoGateCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
}: LongPhungDoGateCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 320);

  if (isOpen) return null;

  const doorSurface = {
    background: 'linear-gradient(180deg, #5A0909 0%, #680E0E 52%, #470606 100%)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở cổng hỷ sự Long Phụng Đỏ"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(32, 3, 3, 0.72)',
        fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", serif',
      }}
    >
      <div className="relative flex h-full w-full max-w-[440px] items-center justify-center overflow-hidden sm:h-[92vh] sm:max-h-[830px] sm:rounded-[26px] sm:border sm:border-[#E9CE9E]/35 sm:shadow-2xl">
        {/* Cánh cổng trái khắc chìm Rồng Phượng */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#E9CE9E]/45 shadow-[12px_0_30px_rgba(0,0,0,0.55)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? '-translate-x-full' : 'translate-x-0'
          }`}
          style={doorSurface}
        >
          <div className="absolute inset-3 rounded-l-xl border border-[#E9CE9E]/30" />
          <LongPhungWatermarkBackdrop />
        </div>

        {/* Cánh cổng phải khắc chìm Rồng Phượng */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#E9CE9E]/45 shadow-[-12px_0_30px_rgba(0,0,0,0.55)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? 'translate-x-full' : 'translate-x-0'
          }`}
          style={doorSurface}
        >
          <div className="absolute inset-3 rounded-r-xl border border-[#E9CE9E]/30" />
          <LongPhungWatermarkBackdrop />
        </div>

        {/* Khung lệnh bài hỷ sự trung tâm */}
        <div
          className={`relative z-20 mx-5 flex w-full max-w-[336px] flex-col items-center rounded-2xl border-2 border-[#E9CE9E]/55 bg-[#520A0A]/95 px-6 py-8 text-center text-[#E9CE9E] shadow-[0_24px_60px_rgba(0,0,0,0.68)] transition-all duration-500 ${
            isOpeningOrLater ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Tiêu đề song ngữ */}
          <div className="flex w-full items-center justify-between border-b border-[#E9CE9E]/30 pb-2.5 text-[10px] uppercase tracking-[0.22em] text-[#E9CE9E]/80">
            <span>Long Phụng Trình Tường</span>
            <span>龍鳳呈祥</span>
          </div>

          {/* Hoa văn quạt ngọc mạ vàng */}
          <svg
            viewBox="0 0 80 34"
            aria-hidden="true"
            className="mt-4 h-7 w-16 text-[#FFE8B8]/85"
            fill="none"
          >
            <path
              d="M10 30 C20 10 60 10 70 30"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M18 30 C26 16 54 16 62 30"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <line x1="40" y1="14" x2="40" y2="31" stroke="currentColor" strokeWidth="1.2" />
            <line x1="27" y1="18" x2="35" y2="31" stroke="currentColor" strokeWidth="1" />
            <line x1="53" y1="18" x2="45" y2="31" stroke="currentColor" strokeWidth="1" />
            <circle cx="40" cy="30" r="2.2" fill="currentColor" />
          </svg>

          <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#FFE8B8]/80">
            Trân Trọng Kính Mời
          </p>
          <p className="mt-1 text-xl font-bold text-[#FFE8B8]">
            {guestName || 'Quý Khách'}
          </p>

          <div className="my-4 h-px w-28 bg-gradient-to-r from-transparent via-[#E9CE9E]/60 to-transparent" />

          <h1 className="text-[28px] font-bold leading-tight text-[#FFE8B8]">
            {groomName}
          </h1>
          <span className="my-0.5 text-base italic text-[#E9CE9E]/80">&amp;</span>
          <h2 className="text-[28px] font-bold leading-tight text-[#FFE8B8]">
            {brideName}
          </h2>

          <p className="mt-3 text-sm tracking-[0.2em] text-[#E9CE9E]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          {lunarDate && (
            <p className="mt-0.5 text-[11px] text-[#E9CE9E]/70">{lunarDate}</p>
          )}

          {/* Ấn Song Hỷ dát vàng chạm mở hai cánh cổng */}
          <button
            type="button"
            onClick={trigger}
            aria-label="Chạm ấn Song Hỷ để mở cổng thiệp"
            className="group mt-6 flex flex-col items-center focus:outline-none"
          >
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#FFE8B8] bg-gradient-to-b from-[#9E1616] via-[#7B1111] to-[#4A0707] shadow-[0_0_26px_rgba(233,206,158,0.45)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
              <span
                aria-hidden="true"
                className="absolute inset-1.5 rounded-full border border-[#FFE8B8]/45"
              />
              <span className="relative font-serif text-3xl font-bold text-[#FFE8B8] drop-shadow">
                囍
              </span>
            </span>
            <span className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFE8B8]">
              Chạm ấn vàng mở thiệp
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 18. TRẮNG XÁM - NƠ ĐỎ: PHONG BÌ STUDIO HÀN QUỐC THẮT DẢI RUY-BĂNG & NƠ ĐỎ
 * ========================================================================== */
export interface TrangXamNoDoRibbonCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  heroImage: string;
}

export function TrangXamNoDoRibbonCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  heroImage,
}: TrangXamNoDoRibbonCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 940, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Trắng Xám Nơ Đỏ"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(33, 37, 41, 0.45)',
        backdropFilter: 'blur(4px)',
        fontFamily: '"Playfair Display", "Times New Roman", "Be Vietnam Pro", serif',
      }}
    >
      <div className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden bg-[#F4F5F7] px-6 py-10 text-[#212529] sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl">
        {/* Khung viền xám mảnh thanh lịch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[22px] border border-[#DEE2E6]"
        />

        {/* Lời kính mời đầu trang */}
        <div className="relative z-20 mt-2 text-center">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.32em] text-[#6C757D]">
            The Wedding Of
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#868E96]">
            Thư mời tiệc cưới
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#D32F2F]">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì trắng xám thắt ruy-băng lụa đỏ & khung ảnh vòm trượt lên */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[320px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          <div className="relative w-full" style={{ aspectRatio: '4 / 2.85' }}>
            {/* Lòng phong bì xám bạc */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-lg border border-[#DEE2E6] bg-[#E9ECEF] shadow-[0_22px_48px_rgba(33,37,41,0.14)]"
            />

            {/* Tấm ảnh cưới vòm Studio gắn nơ góc trượt lên khi tháo nơ */}
            <div
              className={`pointer-events-none absolute inset-x-8 bottom-3 z-10 overflow-hidden rounded-t-[88px] border-4 border-white bg-white shadow-xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-2 opacity-0'
              }`}
              style={{
                height: '104%',
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <img src={heroImage} alt="" className="h-full w-full object-cover object-top" />
              <img
                src="/templates/trang-xam-no-do/images/img_07.png"
                alt=""
                className="absolute right-3 top-3 w-8 object-contain drop-shadow"
              />
            </div>

            {/* Túi phong bì giấy mỹ thuật trắng kem */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-lg border border-[#E2E6EA]"
            >
              <svg viewBox="0 0 320 228" preserveAspectRatio="none" className="h-full w-full">
                <polygon points="0,0 162,120 0,228" fill="#F8F9FA" stroke="#E2E6EA" strokeWidth="1" />
                <polygon points="320,0 158,120 320,228" fill="#F8F9FA" stroke="#E2E6EA" strokeWidth="1" />
                <polygon points="0,228 160,104 320,228" fill="#FFFFFF" stroke="#DEE2E6" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Nắp phong bì trắng gập 3D */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '62%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(33,37,41,0.08)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #F1F3F5 100%)',
                }}
              />
            </div>

            {/* Dải ruy-băng đỏ ngang phong bì tự bung sang hai bên khi mở */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-[55%] z-30 flex -translate-y-1/2 items-center transition-all duration-500 ${
                isOpeningOrLater ? 'scale-x-125 opacity-0' : 'opacity-100'
              }`}
            >
              <div className="h-3.5 w-full bg-gradient-to-b from-[#E03131] via-[#C92A2A] to-[#A61E1E] shadow-sm" />
            </div>

            {/* Chiếc nơ lụa đỏ trung tâm bấm tháo mở thiệp */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào chiếc nơ đỏ để mở thiệp"
              className={`absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full p-2 transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D32F2F] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-108 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-2 rounded-full bg-[#D32F2F]/25 animate-ping"
              />
              <div className="relative flex h-20 w-24 items-center justify-center rounded-full bg-white/90 px-2.5 py-2 shadow-[0_10px_24px_rgba(211,47,47,0.25)] ring-1 ring-[#D32F2F]/20">
                <img
                  src="/templates/trang-xam-no-do/images/img_06.png"
                  alt="Nơ đỏ mở thiệp"
                  className="h-full w-full object-contain drop-shadow-sm"
                />
              </div>
            </button>
          </div>
        </div>

        {/* Chân trang: Tên cặp đôi & ngày cưới */}
        <div className="relative z-20 mb-2 text-center">
          <h1 className="text-2xl font-normal tracking-wider text-[#212529]">
            {groomName} <span className="italic text-[#D32F2F]">&amp;</span> {brideName}
          </h1>
          <p className="mt-1.5 text-xs tracking-[0.26em] text-[#495057]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          <p className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-[#868E96]">
            Chạm vào chiếc nơ đỏ để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 19. PHONG BÌ XANH RÊU - ẢNH POLAROID: TÚI RÊU RỪNG SÂU & ẢNH POLAROID TRƯỢT LÊN
 * ========================================================================== */
export interface PhongBiXanhReuPolaroidCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  heroImage: string;
}

export function PhongBiXanhReuPolaroidCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  heroImage,
}: PhongBiXanhReuPolaroidCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 950, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở phong bì xanh rêu Polaroid"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(20, 28, 20, 0.55)',
        backdropFilter: 'blur(4px)',
        fontFamily: '"EB Garamond", "Cormorant Garamond", "Times New Roman", serif',
      }}
    >
      <div className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden bg-[#FAF7F2] px-6 py-9 text-[#1C261C] sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl">
        {/* Nhành lá xanh rêu hai góc */}
        <img
          src="/templates/phong-bi-xanh-reu/images/img_23.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 -top-8 w-40 opacity-55"
        />
        <img
          src="/templates/phong-bi-xanh-reu/images/img_24.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 -right-8 w-44 opacity-45"
        />

        {/* Lời kính mời */}
        <div className="relative z-20 mt-3 text-center">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#556B55]">
            Save The Date · Lễ Thành Hôn
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#6B7B6B]">
            Trân trọng kính mời
          </p>
          <p className="mt-1 text-2xl font-bold text-[#2E3D2E]">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì xanh rêu rừng sâu đóng dấu sáp vàng cổ */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[322px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          <div className="relative w-full" style={{ aspectRatio: '4 / 2.85' }}>
            {/* Lòng phong bì xanh rêu đậm */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-md border border-[#D4AF37]/35 bg-[#1F2B1F] shadow-[0_24px_52px_rgba(28,38,28,0.34)]"
            />

            {/* Khung ảnh Polaroid trắng nghiêng nhẹ trượt từ trong phong bì lên */}
            <div
              className={`pointer-events-none absolute left-1/2 bottom-3 z-10 w-[196px] -translate-x-1/2 -rotate-2 rounded-xs bg-white p-2.5 pb-6 shadow-2xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-3 opacity-0'
              }`}
              style={{ transitionDelay: isOpeningOrLater ? '160ms' : '0ms' }}
            >
              <div className="aspect-[4/4.4] w-full overflow-hidden bg-stone-100">
                <img src={heroImage} alt="" className="h-full w-full object-cover object-top" />
              </div>
              <p className="mt-2 text-center text-[11px] font-semibold tracking-wider text-[#2E3D2E]">
                {groomName} &amp; {brideName}
              </p>
            </div>

            {/* Thân trước phong bì xanh rêu viền chỉ vàng mảnh */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-md border border-[#D4AF37]/40"
            >
              <svg viewBox="0 0 320 228" preserveAspectRatio="none" className="h-full w-full">
                <polygon points="0,0 162,122 0,228" fill="#2A382A" stroke="rgba(212,175,55,0.28)" strokeWidth="1" />
                <polygon points="320,0 158,122 320,228" fill="#2A382A" stroke="rgba(212,175,55,0.28)" strokeWidth="1" />
                <polygon points="0,228 160,104 320,228" fill="#324232" stroke="rgba(212,175,55,0.38)" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Nắp phong bì xanh rêu gập xuống */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '63%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full drop-shadow-[0_8px_16px_rgba(12,18,12,0.4)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #394B39 0%, #2E3D2E 68%, #233023 100%)',
                }}
              />
            </div>

            {/* Dấu sáp vàng đồng nguyên bản của mẫu Phong Bì Xanh Rêu */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào dấu sáp đồng để mở phong bì xanh rêu"
              className={`absolute left-1/2 top-[57%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-[#D4AF37]/40 animate-ping"
              />
              <img
                src="/templates/phong-bi-xanh-reu/images/img_05.png"
                alt="Con dấu sáp vàng đồng"
                className="relative h-[72px] w-[72px] object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
              />
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <h1 className="text-2xl font-bold tracking-wide text-[#2E3D2E]">
            {groomName} <span className="font-normal italic text-[#9C7B38]">&amp;</span> {brideName}
          </h1>
          <p className="mt-1 text-sm tracking-[0.22em] text-[#4C5C4C]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          <p className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-[#6B7B6B]">
            Chạm vào dấu sáp để mở phong bì
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 20. HOÀNG KIM II - TÍM: CỔNG CUNG ĐÌNH TÍM HOÀNG GIA & HUY HIỆU HOÀNG KIM MỞ ĐÔI
 * ========================================================================== */
export interface HoangKimIiTimRoyalCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
}

const ROYAL_PURPLE_DUST_SPECKS = [
  { left: '10%', top: '16%', size: '2.5px', alpha: 0.55, sway: '10px', dur: '8.4s', delay: '-1.2s' },
  { left: '18%', top: '44%', size: '2px', alpha: 0.45, sway: '-9px', dur: '9.6s', delay: '-3.8s' },
  { left: '12%', top: '78%', size: '3px', alpha: 0.5, sway: '12px', dur: '9s', delay: '-5.4s' },
  { left: '26%', top: '88%', size: '2px', alpha: 0.42, sway: '-8px', dur: '10.2s', delay: '-2.5s' },
  { left: '78%', top: '22%', size: '2.5px', alpha: 0.52, sway: '-11px', dur: '8.8s', delay: '-4.1s' },
  { left: '88%', top: '52%', size: '2px', alpha: 0.44, sway: '10px', dur: '9.8s', delay: '-1.9s' },
  { left: '82%', top: '82%', size: '3px', alpha: 0.55, sway: '-10px', dur: '8.6s', delay: '-6s' },
  { left: '66%', top: '12%', size: '2px', alpha: 0.46, sway: '9px', dur: '10s', delay: '-3s' },
];

export function HoangKimIiTimRoyalCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
}: HoangKimIiTimRoyalCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 320);

  if (isOpen) return null;

  const initials = getCoupleInitialsText(groomName, brideName);
  const royalPanelStyle = {
    background: 'linear-gradient(180deg, #271232 0%, #1B0C23 55%, #110617 100%)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở cổng cung đình Hoàng Kim II Tím"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(14, 6, 18, 0.8)',
        fontFamily: '"EB Garamond", "Cormorant Garamond", "Times New Roman", serif',
      }}
    >
      <div className="relative flex h-full w-full max-w-[440px] items-center justify-center overflow-hidden sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:border sm:border-[#D4A45B]/55 sm:shadow-2xl">
        {/* Cánh cổng Hoàng Gia Tím bên trái */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#FFE491]/45 shadow-[12px_0_32px_rgba(0,0,0,0.68)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? '-translate-x-full' : 'translate-x-0'
          }`}
          style={royalPanelStyle}
        >
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_03.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(40,16,54,0.42) 0%, rgba(22,9,30,0.58) 55%, rgba(12,4,17,0.86) 100%)',
            }}
          />
          {/* Đường viền chỉ vàng đôi tinh tế */}
          <div className="absolute inset-y-3 left-3 right-0 rounded-l-2xl border-y border-l border-[#D6A65C]/50" />
          <div className="absolute inset-y-4.5 left-4.5 right-0 rounded-l-xl border-y border-l border-[#FFE491]/20" />

          {/* Hoa văn góc Baroque vàng 24K trên trái & dưới trái */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            className="pointer-events-none absolute left-3 top-3 w-20 object-contain opacity-90 drop-shadow-[0_2px_10px_rgba(255,228,145,0.28)] sm:w-24"
          />
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            className="pointer-events-none absolute bottom-3 left-3 w-20 -scale-y-100 object-contain opacity-90 drop-shadow-[0_2px_10px_rgba(255,228,145,0.28)] sm:w-24"
          />

          {/* Cụm hoa mẫu đơn tím bổ trợ góc dưới bên trái tạo thế cân đối chéo */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_01.webp"
            alt=""
            className="pointer-events-none absolute -bottom-6 -left-6 w-36 object-contain opacity-85 drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]"
          />
        </div>

        {/* Cánh cổng Hoàng Gia Tím bên phải */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#FFE491]/45 shadow-[-12px_0_32px_rgba(0,0,0,0.68)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? 'translate-x-full' : 'translate-x-0'
          }`}
          style={royalPanelStyle}
        >
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_03.webp"
            alt=""
            className="absolute inset-0 h-full w-full -scale-x-100 object-cover opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(40,16,54,0.42) 0%, rgba(22,9,30,0.58) 55%, rgba(12,4,17,0.86) 100%)',
            }}
          />
          {/* Đường viền chỉ vàng đôi tinh tế */}
          <div className="absolute inset-y-3 left-0 right-3 rounded-r-2xl border-y border-r border-[#D6A65C]/50" />
          <div className="absolute inset-y-4.5 left-0 right-4.5 rounded-r-xl border-y border-r border-[#FFE491]/20" />

          {/* Hoa văn góc Baroque vàng 24K trên phải & dưới phải */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            className="pointer-events-none absolute right-3 top-3 w-20 -scale-x-100 object-contain opacity-90 drop-shadow-[0_2px_10px_rgba(255,228,145,0.28)] sm:w-24"
          />
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            className="pointer-events-none absolute bottom-3 right-3 w-20 -scale-x-100 -scale-y-100 object-contain opacity-90 drop-shadow-[0_2px_10px_rgba(255,228,145,0.28)] sm:w-24"
          />

          {/* Giữ nguyên cụm hoa tím góc trên bên phải */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_04.webp"
            alt=""
            className="pointer-events-none absolute -right-5 -top-5 w-44 object-contain opacity-95 drop-shadow-[0_10px_22px_rgba(0,0,0,0.55)]"
          />
        </div>

        {/* Khe ghép giữa hai cánh cổng ánh vàng dịu */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#FFE491]/55 to-transparent transition-opacity duration-500 ${
            isOpeningOrLater ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Bụi vàng hoàng gia lơ lửng dịu mắt trên mặt cổng */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ${
            isOpeningOrLater ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {ROYAL_PURPLE_DUST_SPECKS.map((speck, idx) => (
            <span
              key={`rpd-${idx}`}
              className="lp-emerald-anim absolute rounded-full"
              style={
                {
                  left: speck.left,
                  top: speck.top,
                  width: speck.size,
                  height: speck.size,
                  background:
                    'radial-gradient(circle, #FFF4D4 15%, #E7BE73 70%, rgba(231, 190, 115, 0) 100%)',
                  boxShadow: '0 0 6px rgba(255, 228, 145, 0.5)',
                  '--ed-alpha': speck.alpha,
                  '--ed-sway': speck.sway,
                  animation: `lp-emerald-dust-rise ${speck.dur} ease-in-out ${speck.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* Tấm phù điêu vòm Hoàng Kim Tím đa tầng ở tâm hai cánh cổng */}
        <div
          className={`relative z-20 mx-5 flex w-full max-w-[338px] flex-col items-center overflow-hidden rounded-t-[138px] rounded-b-3xl border-2 border-[#D4A45B]/85 px-6 pb-7 pt-9 text-center text-white shadow-[0_0_55px_rgba(196,143,72,0.32),inset_0_0_26px_rgba(255,228,145,0.1)] transition-all duration-500 ${
            isOpeningOrLater ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
          style={{ backgroundColor: '#17091F' }}
        >
          {/* Lớp gấm hoa tím chìm & ánh spotlight nhung-vàng bên trong vòm */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_03.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 24%, rgba(132,66,162,0.32) 0%, rgba(24,10,33,0.92) 68%, rgba(16,6,22,0.98) 100%)',
            }}
          />

          {/* Hai lớp viền trong điêu khắc tinh xảo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-t-[128px] rounded-b-2xl border border-[#FFE491]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-t-[118px] rounded-b-xl border border-[#B1804C]/25"
          />

          {/* Hai góc hoa văn Baroque vàng nhỏ đối xứng ở đáy trong vòm */}
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 w-11 -scale-y-100 object-contain opacity-75"
          />
          <img
            src="/templates/hoang-kim-ii-tim/images/asset_08.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 w-11 -scale-x-100 -scale-y-100 object-contain opacity-75"
          />

          {/* Nội dung chính bên trong tấm phù điêu */}
          <div className="relative z-10 flex w-full flex-col items-center">
            {/* Họa tiết trái tim vàng ở đỉnh vòm */}
            <img
              src="/templates/hoang-kim-ii-tim/images/asset_05.webp"
              alt="Save Our Date"
              className="w-40 object-contain drop-shadow-[0_4px_12px_rgba(255,228,145,0.32)]"
            />

            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
              <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#FFE491]">
                Hoàng Gia Chi Lễ
              </p>
              <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
            </div>

            <h1 className="mt-3.5 bg-gradient-to-b from-[#FFFDF7] via-[#FBF0D9] to-[#E5C180] bg-clip-text py-0.5 text-[32px] font-bold leading-[1.22] tracking-wide text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              {groomName}
            </h1>

            <div className="my-1 flex flex-col items-center">
              <div className="flex items-center justify-center gap-2.5">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#E5C180]" />
                <span className="text-base italic text-[#FFE491]">&amp;</span>
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#E5C180]" />
              </div>
              <img
                src="/templates/hoang-kim-ii-tim/images/asset_09.webp"
                alt=""
                aria-hidden="true"
                className="-mt-0.5 w-32 object-contain opacity-90 drop-shadow-[0_2px_6px_rgba(255,228,145,0.28)]"
              />
            </div>

            <h2 className="bg-gradient-to-b from-[#FFFDF7] via-[#FBF0D9] to-[#E5C180] bg-clip-text py-0.5 text-[32px] font-bold leading-[1.22] tracking-wide text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              {brideName}
            </h2>

            {/* Bảng danh dự khách mời kiểu dải lụa Hoàng Gia */}
            <div className="mt-4 w-full">
              <div className="flex items-center">
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
                <span className="h-px flex-1 bg-gradient-to-r from-[#D4A45B]/75 via-[#FFE491]/85 to-[#D4A45B]/75" />
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
              </div>
              <div className="bg-gradient-to-r from-transparent via-[#2F163D]/95 to-transparent px-4 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#D7C5E1]">
                  Trân trọng kính mời
                </p>
                <p className="mt-1 text-xl font-bold text-[#FFE491] drop-shadow-[0_2px_12px_rgba(255,228,145,0.28)]">
                  {guestName || 'Quý Khách'}
                </p>
              </div>
              <div className="flex items-center">
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
                <span className="h-px flex-1 bg-gradient-to-r from-[#D4A45B]/75 via-[#FFE491]/85 to-[#D4A45B]/75" />
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
              </div>
            </div>

            <p className="mt-3.5 text-sm font-semibold tracking-[0.22em] text-[#F5E7FA]">
              {formatVietnamSolarDateDisplay(solarDate)}
            </p>
            {lunarDate && <p className="mt-0.5 text-xs text-[#C9B8D2]/85">{lunarDate}</p>}

            {/* Khóa ấn Hoàng Kim đa tầng lấp lánh mở cổng */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm huy hiệu Hoàng Kim để mở thiệp"
              className="group mt-5 flex flex-col items-center focus:outline-none"
            >
              <span className="relative flex h-[70px] w-[70px] items-center justify-center">
                <span
                  aria-hidden="true"
                  className="lp-emerald-anim absolute -inset-3 rounded-full bg-[#FFE491]/25 blur-lg"
                  style={{ animation: 'lp-emerald-halo-pulse 4s ease-in-out infinite' }}
                />
                <span
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-full border border-dashed border-[#FFE491]/55"
                />
                <span className="relative flex h-[66px] w-[66px] items-center justify-center overflow-hidden rounded-full border-2 border-[#FFF1C4] bg-gradient-to-br from-[#F3D190] via-[#C6934B] to-[#7D5327] text-[#190C1F] shadow-[0_0_28px_rgba(255,228,145,0.45)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
                  <span
                    aria-hidden="true"
                    className="lp-emerald-anim pointer-events-none absolute -inset-y-2 left-0 w-9 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    style={{ animation: 'lp-emerald-sheen 4.4s ease-in-out infinite' }}
                  />
                  <span className="relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-[#190C1F]/40 text-sm font-bold tracking-wider">
                    {initials}
                  </span>
                </span>
              </span>
              <span className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FFE491]">
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
                <span>Chạm ấn Hoàng Kim mở thiệp</span>
                <span className="h-1 w-1 rotate-45 bg-[#FFE491]/85" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 21. HOÀNG KIM II - ĐỎ: PHONG BÌ NHUNG ĐỎ DÁT VÀNG 24K & THẺ ẢNH HOÀNG TỘC
 * ========================================================================== */
export interface HoangKimIiDoImperialCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  heroImage: string;
}

export function HoangKimIiDoImperialCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  heroImage,
}: HoangKimIiDoImperialCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở phong bì Hoàng Kim II Đỏ"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: 'rgba(22, 1, 3, 0.72)',
        backdropFilter: 'blur(4px)',
        fontFamily: 'var(--font-playfair), var(--font-cormorant), "Times New Roman", serif',
      }}
    >
      <div className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#380508] via-[#280204] to-[#1A0102] px-6 py-9 text-white sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:border sm:border-[#D4AF37]/50 sm:shadow-2xl">
        {/* Hoa lá hoàng kim nền */}
        <img
          src="/templates/hoang-kim-ii-do/images/asset_02.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <img
          src="/templates/hoang-kim-ii-do/images/asset_04.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-6 w-40 object-contain opacity-85"
        />

        {/* Khung tiêu đề Hoàng Kim Đỏ */}
        <div className="relative z-20 mt-2 flex flex-col items-center text-center">
          <img
            src="/templates/hoang-kim-ii-do/images/asset_05.webp"
            alt="Save Our Date"
            className="w-40 object-contain drop-shadow"
          />
          <p className="mt-3 text-[10.5px] uppercase tracking-[0.26em] text-[#FFE491]">
            Trân Trọng Kính Mời
          </p>
          <p className="mt-1 text-2xl font-bold text-[#FFE491]">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì nhung đỏ viền kim tuyến vàng 24K & thẻ ảnh Hoàng Gia trồi lên */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[324px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          <div className="relative w-full" style={{ aspectRatio: '4 / 2.85' }}>
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-lg border-2 border-[#D4AF37]/60 bg-[#220204] shadow-[0_24px_54px_rgba(0,0,0,0.65)]"
            />

            {/* Thẻ ảnh chân dung cặp đôi viền vàng 24K trượt lên */}
            <div
              className={`pointer-events-none absolute inset-x-9 bottom-3 z-10 overflow-hidden rounded-t-2xl border-2 border-[#D4AF37] bg-[#360508] p-1.5 shadow-2xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-2 opacity-0'
              }`}
              style={{
                height: '106%',
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <img src={heroImage} alt="" className="h-full w-full rounded-t-xl object-cover object-top" />
            </div>

            {/* Thân túi phong bì nhung đỏ viền mạ vàng */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-lg border border-[#D4AF37]/65"
            >
              <svg viewBox="0 0 320 228" preserveAspectRatio="none" className="h-full w-full">
                <polygon points="0,0 162,122 0,228" fill="#46070B" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
                <polygon points="320,0 158,122 320,228" fill="#46070B" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
                <polygon points="0,228 160,102 320,228" fill="#58090E" stroke="#FFE491" strokeOpacity="0.55" strokeWidth="1.4" />
              </svg>
            </div>

            {/* Nắp phong bì nhung đỏ nẹp chỉ vàng */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '63%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #6E0D14 0%, #4D070C 65%, #380408 100%)',
                  borderTop: '1.5px solid rgba(255, 228, 145, 0.65)',
                }}
              />
            </div>

            {/* Ấn vàng Hoàng Gia chữ Hỷ tròn */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm ấn vàng để mở thiệp Hoàng Kim Đỏ"
              className={`absolute left-1/2 top-[57%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE491] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute -inset-1 rounded-full bg-[#FFE491]/35 animate-ping"
              />
              <span className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-[#FFF2BE] bg-gradient-to-br from-[#F7DC88] via-[#D4AF37] to-[#9A7418] text-2xl font-bold text-[#380508] shadow-[0_8px_24px_rgba(212,175,55,0.5)]">
                囍
              </span>
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <h1 className="text-2xl font-bold tracking-wide text-white">
            {groomName} <span className="italic text-[#FFE491]">&amp;</span> {brideName}
          </h1>
          <p className="mt-1 text-sm tracking-[0.22em] text-[#F5E6CC]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          {lunarDate && <p className="mt-0.5 text-[11px] text-[#F5E6CC]/70">{lunarDate}</p>}
          <p className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-[#FFE491]/85">
            Chạm ấn vàng để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 23. PHÔNG ĐỎ - I LOVE YOU: BÌA THƯ ĐỎ NGỌT NGÀO IN CHÌM I LOVE YOU & DẤU TIM
 * ========================================================================== */
export interface PhongDoILoveYouCinemaCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  couplePhoto: string;
}

export function PhongDoILoveYouCinemaCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  couplePhoto,
}: PhongDoILoveYouCinemaCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 940, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Phông Đỏ I Love You"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(54, 4, 20, 0.65)', backdropFilter: 'blur(4px)' }}
    >
      <div className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#7A0C2E] via-[#900C3F] to-[#680826] px-6 py-9 text-white sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl">
        {/* Chấm sao vàng lấp lánh & Chữ I LOVE YOU chìm điện ảnh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#FFE082_1px,transparent_1px)] [background-size:18px_18px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-serif text-[58px] font-black uppercase leading-none tracking-widest text-white/[0.07]"
        >
          I LOVE YOU
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-20 select-none text-center font-serif text-[54px] font-black uppercase leading-none tracking-widest text-white/[0.06]"
        >
          FOREVER
        </div>

        {/* Huy hiệu 100% Độ Ngọt Ngào & Khách mời */}
        <div className="relative z-20 mt-2 flex flex-col items-center text-center">
          <span className="rounded-full border border-[#FFD54F]/50 bg-black/25 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD54F]">
            I Love You · 100% Độ Ngọt Ngào
          </span>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#FFE082]/90">
            Trân trọng kính mời
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-white">
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì kem hồng viền vàng kim mở lộ tấm thiệp đôi ngọt ngào */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[322px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          <div className="relative w-full" style={{ aspectRatio: '4 / 2.85' }}>
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-xl border border-[#FFD54F]/50 bg-[#FFF5F7] shadow-[0_24px_54px_rgba(32,2,12,0.5)]"
            />

            {/* Tấm ảnh đôi lồng chữ Love trượt lên */}
            <div
              className={`pointer-events-none absolute inset-x-7 bottom-3 z-10 overflow-hidden rounded-t-2xl border-2 border-[#FFD54F] bg-white p-1.5 shadow-2xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-2 opacity-0'
              }`}
              style={{
                height: '104%',
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-t-xl">
                <img src={couplePhoto} alt="" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#900C3F]/85 to-transparent py-2 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFE082]">
                  We Are Getting Married
                </div>
              </div>
            </div>

            {/* Thân túi phong bì kem hồng */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl border border-[#F8BBD0]"
            >
              <svg viewBox="0 0 320 228" preserveAspectRatio="none" className="h-full w-full">
                <polygon points="0,0 162,122 0,228" fill="#FFF0F3" stroke="#F48FB1" strokeOpacity="0.35" strokeWidth="1" />
                <polygon points="320,0 158,122 320,228" fill="#FFF0F3" stroke="#F48FB1" strokeOpacity="0.35" strokeWidth="1" />
                <polygon points="0,228 160,104 320,228" fill="#FFF9FA" stroke="#F48FB1" strokeOpacity="0.45" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Nắp phong bì đỏ ruby viền vàng */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '63%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full drop-shadow-[0_8px_16px_rgba(122,12,46,0.3)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #B5124B 0%, #900C3F 70%, #730830 100%)',
                }}
              />
            </div>

            {/* Dấu sáp Trái Tim Đỏ Ánh Vàng */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm trái tim để mở thiệp"
              className={`absolute left-1/2 top-[57%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD54F] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-108 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute -inset-1 rounded-full bg-[#FFD54F]/40 animate-ping"
              />
              <span className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-[#FFE082] bg-gradient-to-br from-[#D81B60] via-[#AD1457] to-[#780835] text-[#FFE082] shadow-[0_8px_22px_rgba(144,12,63,0.5)]">
                <svg viewBox="0 0 24 22" fill="currentColor" className="h-7 w-7" aria-hidden="true">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white">
            {groomName} <span className="text-[#FFD54F]">&amp;</span> {brideName}
          </h1>
          <p className="mt-1 text-xs font-semibold tracking-[0.24em] text-[#FFE082]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          <p className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-white/80">
            Chạm dấu tim để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}
