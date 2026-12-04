'use client';

import { useEffect, useRef, useState } from 'react';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import { NightSkyParticleCanvas } from './NightSkyParticleCanvas';

type CoverStage = 'idle' | 'opening' | 'fading';

function useCoverTransition(onOpen: () => void, openMs = 940, fadeMs = 340) {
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

function getInitialsPair(groom: string, bride: string): string {
  const g = (groom.trim().split(/\s+/).pop() || 'H').charAt(0).toUpperCase();
  const b = (bride.trim().split(/\s+/).pop() || 'P').charAt(0).toUpperCase();
  return `${g} & ${b}`;
}

/* ============================================================================
 * 24. CHIBI - CHỮ HỶ CAM: PHONG BÌ KEM CAM TƯƠI VUI, MINH HỌA CHIBI & ẤN HỶ CAM
 * ========================================================================== */
export interface ChibiChuHyCamCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

export function ChibiChuHyCamCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: ChibiChuHyCamCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 320);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Chibi Chữ Hỷ Cam"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 22%, #FFFDF9 0%, #FEEACA 58%, #FDD8A8 100%)',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes cb-cover-bob {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
            @keyframes cb-cover-pulse {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.06); }
            }
          `,
        }}
      />

      {/* Hình trang trí nhỏ hai góc trên */}
      <img
        src="/templates/chibi-chu-hy-cam/images/asset_5.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-5 top-8 h-12 w-12 object-contain opacity-85 sm:left-12"
        style={{ animation: 'cb-cover-bob 3.2s ease-in-out infinite' }}
      />
      <img
        src="/templates/chibi-chu-hy-cam/images/asset_18.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-10 h-12 w-12 object-contain opacity-85 sm:right-12"
        style={{ animation: 'cb-cover-bob 3.6s ease-in-out 0.5s infinite' }}
      />

      <div className="relative flex w-full max-w-[390px] flex-col items-center">
        {/* Dải hoa văn cam đỏ đặc trưng đầu thiệp */}
        <img
          src="/templates/chibi-chu-hy-cam/images/asset_12.png"
          alt=""
          aria-hidden="true"
          className="mb-3 h-auto w-[84%] max-w-[310px] object-contain drop-shadow-sm"
        />

        <span className="mb-4 rounded-full border border-[#FFCC80] bg-white/90 px-4 py-1 text-[11px] font-semibold tracking-[0.22em] text-[#E64A19] uppercase shadow-sm">
          Thiệp Báo Hỷ
        </span>

        {/* Khối phong bì kem viền cam bo tròn */}
        <div
          className="relative w-full pt-8"
          style={{ perspective: '1100px' }}
        >
          {/* Thiệp ảnh bên trong trượt lên khi mở nắp (ẩn hoàn toàn khi đóng) */}
          <div
            className={`pointer-events-none absolute inset-x-7 top-9 z-10 mx-auto h-[84%] rounded-2xl border-4 border-white bg-white p-2 shadow-xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 scale-100 opacity-100'
                : 'translate-y-3 scale-95 opacity-0'
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#FFF3E0]">
              <img
                src={coverPhotoUrl}
                alt={`${groomName} và ${brideName}`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#4A2810]/75 via-transparent to-transparent px-3 py-2.5 text-center text-white">
                <p className="font-serif text-sm font-semibold">
                  {groomName} &amp; {brideName}
                </p>
              </div>
            </div>
          </div>

          {/* Thân phong bì chính */}
          <div className="relative z-20 overflow-hidden rounded-[26px] border-2 border-[#FFCC80] bg-gradient-to-b from-[#FFFDF9] via-[#FFF8EE] to-[#FFEBD0] px-5 pb-6 pt-16 text-center shadow-[0_22px_50px_rgba(230,74,25,0.18)]">
            {/* Đường chỉ khâu viền trong */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-dashed border-[#FFAB66]/60"
            />

            {/* Nắp phong bì hình vòng cung mềm lật mở */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-24 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(172deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 110" preserveAspectRatio="none" className="h-full w-full drop-shadow-sm">
                <path
                  d="M0,0 L400,0 L400,26 Q200,116 0,26 Z"
                  fill="#FFE0B2"
                  stroke="#FFB74D"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Con dấu Chữ Hỷ Cam trung tâm */}
            <div className="relative z-40 -mt-7 mb-3 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm mở thiệp Chữ Hỷ Cam"
                className={`group relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#FFE0B2] bg-gradient-to-br from-[#FF7043] to-[#E64A19] p-2.5 shadow-[0_10px_24px_rgba(230,74,25,0.38)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
                style={!isOpeningOrLater ? { animation: 'cb-cover-pulse 2.4s ease-in-out infinite' } : undefined}
              >
                <img
                  src="/templates/chibi-chu-hy-cam/images/asset_7.png"
                  alt="Chữ Hỷ Cam"
                  className="h-full w-full object-contain brightness-0 invert"
                />
              </button>
            </div>

            {/* Tên cặp đôi */}
            <div className="relative z-20 space-y-1 px-2">
              <h1 className="font-serif text-[26px] leading-tight font-bold text-[#BF360C] break-words sm:text-[30px]">
                {groomName}
                <span className="mx-2 font-normal text-[#FF7A30]">&amp;</span>
                {brideName}
              </h1>
              <p className="text-xs font-medium tracking-[0.18em] text-[#8D6E63] uppercase">
                {formatVietnamSolarDateDisplay(solarDate)}
              </p>
              {lunarDate ? (
                <p className="text-[11px] text-[#A1887F]">{lunarDate}</p>
              ) : null}
            </div>

            {/* Hộp tên khách mời */}
            <div className="relative z-20 mx-auto mt-4 max-w-[260px] rounded-2xl border border-[#FFE0B2] bg-white/90 px-4 py-2.5 shadow-sm">
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-[#8D6E63] uppercase">
                Trân trọng kính mời
              </span>
              <span className="mt-0.5 block text-sm font-bold text-[#E64A19] break-words">
                {guestName || 'Quý Khách & Gia Đình'}
              </span>
            </div>

            {/* Nút mở thiệp */}
            <div className="relative z-20 mt-5 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#E64A19] px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-[0_8px_20px_rgba(230,74,25,0.32)] transition hover:bg-[#D84315]"
              >
                <span>Mở thiệp hỷ</span>
              </button>
            </div>

            {/* Minh họa chú rể và cô dâu Chibi hai góc phong bì */}
            <img
              src="/templates/chibi-chu-hy-cam/images/asset_14.png"
              alt="Minh họa chú rể Chibi"
              className="pointer-events-none absolute left-2.5 bottom-2 z-30 h-16 w-16 object-contain drop-shadow-md"
              style={{ animation: 'cb-cover-bob 2.8s ease-in-out infinite' }}
            />
            <img
              src="/templates/chibi-chu-hy-cam/images/asset_13.png"
              alt="Minh họa cô dâu Chibi"
              className="pointer-events-none absolute right-2.5 bottom-2 z-30 h-16 w-16 object-contain drop-shadow-md"
              style={{ animation: 'cb-cover-bob 2.8s ease-in-out 0.35s infinite' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 25. ANH ĐÀO - HỒNG: PHONG BÌ HỒNG PHẤN, CÀNH ĐÀO ĐUNG ĐƯA & DẤU SÁP HOA ĐÀO
 * ========================================================================== */
export interface AnhDaoHongSakuraCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

const SAKURA_PETALS = [
  { left: '12%', delay: '0s', duration: '7.5s', size: 13 },
  { left: '28%', delay: '1.8s', duration: '8.4s', size: 10 },
  { left: '52%', delay: '0.9s', duration: '7.8s', size: 12 },
  { left: '74%', delay: '2.6s', duration: '8.8s', size: 14 },
  { left: '88%', delay: '1.2s', duration: '7.2s', size: 11 },
];

export function AnhDaoHongSakuraCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: AnhDaoHongSakuraCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Anh Đào Hồng"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'linear-gradient(180deg, #FFFDFD 0%, #FFF4F5 52%, #FCE6E8 100%)',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes adh-petal-drift {
              0% { transform: translateY(-8vh) translateX(0) rotate(0deg); opacity: 0; }
              15% { opacity: 0.75; }
              55% { transform: translateY(48vh) translateX(22px) rotate(160deg); opacity: 0.7; }
              100% { transform: translateY(104vh) translateX(-10px) rotate(320deg); opacity: 0; }
            }
            @keyframes adh-cover-sway {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(2.4deg); }
            }
          `,
        }}
      />

      {/* Cánh hoa anh đào rơi dịu nhẹ */}
      {SAKURA_PETALS.map((petal, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 z-10"
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.25,
            animation: `adh-petal-drift ${petal.duration} linear ${petal.delay} infinite`,
          }}
        >
          <svg viewBox="0 0 24 30" className="h-full w-full fill-[#F4B4BE]/75">
            <path d="M12 1C6 7 2 14 4 21c2 5 6 8 8 8s6-3 8-8c2-7-2-14-8-20z" />
          </svg>
        </span>
      ))}

      {/* Cành hoa anh đào nở rộ hai góc */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <img
          src="/templates/anh-dao-hong/images/img_18.webp"
          alt=""
          className="absolute -top-8 -right-12 w-[215px] max-w-[56vw] origin-top-right object-contain opacity-90 drop-shadow-sm sm:w-[270px]"
          style={{ animation: 'adh-cover-sway 7s ease-in-out infinite' }}
        />
        <img
          src="/templates/anh-dao-hong/images/img_18.webp"
          alt=""
          className="absolute -bottom-6 -left-10 w-[185px] rotate-180 object-contain opacity-65"
        />
      </div>

      <div className="relative z-20 flex w-full max-w-[385px] flex-col items-center">
        <p className="mb-1 text-[11px] font-semibold tracking-[0.28em] text-[#C96868] uppercase">
          Mùa Hoa Anh Đào Nở
        </p>
        <p className="mb-5 font-serif text-xs italic text-[#8C5E64]">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        {/* Khối phong bì giấy hồng phấn */}
        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm ảnh Polaroid nghiêng nhẹ trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-9 top-9 z-10 mx-auto h-[84%] rounded-xl border border-[#F5DADA] bg-white p-2.5 pb-7 shadow-xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 rotate-[3deg] opacity-100'
                : 'translate-y-3 rotate-0 opacity-0'
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#FFF8F8]">
              <img
                src={coverPhotoUrl}
                alt={`${groomName} và ${brideName}`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Thân phong bì */}
          <div className="relative z-20 overflow-hidden rounded-[22px] border border-[#F0C8CC] bg-gradient-to-b from-[#FFFFFF] via-[#FFF9FA] to-[#FCECEF] px-6 pb-7 pt-16 text-center shadow-[0_22px_52px_rgba(201,104,104,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#C96868]/20"
            />

            {/* Nắp phong bì tam giác bo mềm */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full">
                <path
                  d="M0,0 L400,0 L216,104 Q200,114 184,104 Z"
                  fill="#FADCE0"
                  stroke="#EAB8BF"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Con dấu sáp hoa anh đào 5 cánh */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sáp hoa anh đào để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F9E3E5] bg-gradient-to-br from-[#D87A7E] to-[#B45056] text-[#FFF8F8] shadow-[0_10px_24px_rgba(180,80,86,0.35)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 40 40" className="h-8 w-8 fill-current">
                  <path d="M20 6c2.5 0 4.4 2.6 4.4 5.5 0 1.6-.6 3.1-1.6 4.1 1.4-.5 3-.6 4.5-.1 2.7.9 4.4 3.5 3.6 5.9-.8 2.4-3.7 3.4-6.4 2.5-1.4-.5-2.6-1.4-3.3-2.6.4 1.5.3 3.1-.4 4.5-1.3 2.5-4.2 3.7-6.4 2.5-2.2-1.1-2.9-4.1-1.6-6.6.7-1.3 1.8-2.3 3.1-2.8-1.5.1-3.1-.3-4.3-1.2-2.3-1.7-2.9-4.7-1.4-6.7 1.5-2 4.6-2.2 6.9-.5 1.2.9 2 2.2 2.3 3.6-.8-1.1-1.3-2.5-1.3-4.1C18.1 8.6 18.8 6 20 6z" />
                  <circle cx="20" cy="20" r="2.6" fill="#FCE8EA" />
                </svg>
              </button>
            </div>

            {/* Tên cô dâu chú rể */}
            <div className="relative z-20 space-y-1.5">
              <h1 className="font-serif text-[28px] leading-tight font-bold text-[#4A1D24] break-words sm:text-[32px]">
                {groomName}
              </h1>
              <div className="flex items-center justify-center gap-3 text-sm font-serif italic text-[#C96868]">
                <span className="h-px w-8 bg-[#C96868]/35" />
                <span>&amp;</span>
                <span className="h-px w-8 bg-[#C96868]/35" />
              </div>
              <h2 className="font-serif text-[28px] leading-tight font-bold text-[#C96868] break-words sm:text-[32px]">
                {brideName}
              </h2>
            </div>

            {/* Lời mời khách quý */}
            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#C96868]/20 bg-white/85 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#8C5E64] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#4A1D24] break-words">
                {guestName || 'Quý Khách'}
              </p>
              {lunarDate ? (
                <p className="mt-0.5 text-[11px] text-[#8C5E64]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#C96868] px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-white uppercase shadow-sm transition hover:bg-[#B55757]"
              >
                Chạm mở thiệp hồng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 26. HOA LỤA - NÂU: PHONG BÌ KEM MỘC THẮT DẢI LỤA NÂU TRÀ & DẤU SÁP ĐỒNG NÂU
 * ========================================================================== */
export interface HoaLuaNauSilkCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

export function HoaLuaNauSilkCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: HoaLuaNauSilkCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Hoa Lụa Nâu"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 18%, #FFFDF9 0%, #FAF3EA 56%, #EDE0D1 100%)',
      }}
    >
      {/* Dải hoa lụa nâu óng ả vắt góc trên phải */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <img
          src="/templates/hoa-lua-nau/images/img_27.webp"
          alt=""
          className="absolute -top-6 -right-12 w-[215px] max-w-[56vw] object-contain opacity-88 drop-shadow-md sm:w-[275px]"
        />
      </div>

      <div className="relative z-20 flex w-full max-w-[385px] flex-col items-center">
        <span className="mb-1.5 rounded-full border border-[#996247]/25 bg-[#996247]/10 px-3.5 py-1 text-[10px] font-bold tracking-[0.24em] text-[#7A4A33] uppercase">
          Thiệp Mời Hôn Lễ
        </span>
        <p className="mb-5 text-xs tracking-[0.2em] text-[#996247] uppercase">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm ảnh chân dung viền lụa kem trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-9 top-9 z-10 mx-auto h-[84%] rounded-2xl border-4 border-white bg-white shadow-xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 opacity-100'
                : 'translate-y-3 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>

          {/* Thân phong bì giấy kem mộc thắt dải lụa nâu */}
          <div className="relative z-20 overflow-hidden rounded-[22px] border border-[#DFCBB8] bg-gradient-to-b from-[#FFFDF9] via-[#FAF3EA] to-[#F2E5D5] px-6 pb-7 pt-16 text-center shadow-[0_24px_54px_rgba(62,39,29,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#996247]/22"
            />

            {/* Nắp phong bì giấy kem trầm */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full">
                <path
                  d="M0,0 L400,0 L214,104 Q200,114 186,104 Z"
                  fill="#EFE1D1"
                  stroke="#D5BDA6"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Dải ruy-băng lụa nâu trà ngang thân thiệp */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-[76px] z-30 h-7 transition-all duration-500 ${
                isOpeningOrLater ? 'scale-x-110 opacity-0' : 'opacity-100'
              }`}
              style={{
                background:
                  'linear-gradient(90deg, #5E3624 0%, #8E583E 32%, #A97155 50%, #8E583E 68%, #5E3624 100%)',
                boxShadow: '0 4px 12px rgba(62,39,29,0.22)',
              }}
            />

            {/* Dấu sáp đồng nâu khắc cành hoa mảnh */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sáp nâu đồng để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EAD9C7] bg-gradient-to-br from-[#8D583F] via-[#7A4A33] to-[#4E2D1E] text-[#FAF3EA] shadow-[0_10px_24px_rgba(62,39,29,0.38)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 40 40" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.5">
                  <circle cx="20" cy="20" r="14" strokeOpacity="0.45" />
                  <path d="M20 29V11" strokeLinecap="round" />
                  <path d="M20 22c-4-1-6-4-6-7 3 0 6 2 6 7z" fill="currentColor" fillOpacity="0.25" />
                  <path d="M20 18c4-1 6-4 6-7-3 0-6 2-6 7z" fill="currentColor" fillOpacity="0.25" />
                  <circle cx="20" cy="10" r="2" fill="currentColor" />
                </svg>
              </button>
            </div>

            {/* Tên cô dâu chú rể */}
            <div className="relative z-20 space-y-1.5">
              <p className="text-[11px] font-medium tracking-[0.26em] text-[#996247] uppercase">
                {getInitialsPair(groomName, brideName)}
              </p>
              <h1 className="font-serif text-[27px] leading-tight font-bold text-[#3E271D] break-words sm:text-[31px]">
                {groomName}
              </h1>
              <div className="flex items-center justify-center gap-3 font-serif text-sm italic text-[#996247]">
                <span className="h-px w-8 bg-[#996247]/35" />
                <span>&amp;</span>
                <span className="h-px w-8 bg-[#996247]/35" />
              </div>
              <h2 className="font-serif text-[27px] leading-tight font-bold text-[#7A4A33] break-words sm:text-[31px]">
                {brideName}
              </h2>
            </div>

            {/* Khách mời */}
            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#996247]/20 bg-white/85 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#996247] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#3E271D] break-words">
                {guestName || 'Quý Khách'}
              </p>
              {lunarDate ? (
                <p className="mt-0.5 text-[11px] text-[#8D6E63]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#7A4A33] px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-white uppercase shadow-sm transition hover:bg-[#633B28]"
              >
                Mở thiệp lụa nâu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 27. TƠ DUYÊN - XANH: PHONG BÌ XANH DỊU, SỢI TƠ HỒNG KẾT DUYÊN & HOA RUM TRẮNG
 * ========================================================================== */
export interface ToDuyenXanhLilyCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  photoUrl1: string;
  photoUrl2: string;
}

export function ToDuyenXanhLilyCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  photoUrl1,
  photoUrl2,
}: ToDuyenXanhLilyCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Tơ Duyên Xanh"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 16%, #FFFFFF 0%, #F3F7EA 58%, #E4ECD6 100%)',
      }}
    >
      {/* Dải lụa xanh rêu và hoa rum trắng góc trên phải */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <img
          src="/templates/to-duyen-xanh/images/img_18.webp"
          alt=""
          className="absolute -top-4 -right-8 w-[215px] max-w-[56vw] object-contain drop-shadow-md sm:w-[260px]"
        />
      </div>

      <div className="relative z-20 flex w-full max-w-[390px] flex-col items-center">
        <span className="mb-1.5 rounded-full border border-[#D4DFA0] bg-[#F3F7EA] px-3.5 py-1 text-[10px] font-semibold tracking-[0.25em] text-[#5E813C] uppercase">
          Tơ Duyên Trăm Năm
        </span>
        <p className="mb-5 text-xs font-medium tracking-[0.2em] text-[#4E6E30] uppercase">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Hai tấm ảnh tạp chí đôi trượt chéo lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-8 top-9 z-10 flex h-[82%] items-start justify-center gap-2 transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 opacity-100'
                : 'translate-y-3 opacity-0'
            }`}
          >
            <div className="h-[88%] w-[48%] -rotate-3 overflow-hidden rounded-xl border-4 border-white bg-white shadow-lg">
              <img src={photoUrl1} alt={groomName} className="h-full w-full object-cover" />
            </div>
            <div className="mt-3 h-[88%] w-[48%] rotate-3 overflow-hidden rounded-xl border-4 border-white bg-white shadow-lg">
              <img src={photoUrl2} alt={brideName} className="h-full w-full object-cover" />
            </div>
          </div>

          {/* Thân phong bì xanh lá non dịu */}
          <div className="relative z-20 overflow-hidden rounded-[22px] border border-[#CFE0B8] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDF6] to-[#EDF4E3] px-6 pb-7 pt-16 text-center shadow-[0_22px_52px_rgba(26,53,0,0.14)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#5E813C]/22"
            />

            {/* Nắp phong bì xanh cốm nhạt */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full">
                <path
                  d="M0,0 L400,0 L214,104 Q200,114 186,104 Z"
                  fill="#E4EED4"
                  stroke="#C4D6AA"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Sợi tơ hồng uốn lượn kết duyên vắt ngang ấn ngọc xanh */}
            <svg
              viewBox="0 0 400 70"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-[62px] z-30 h-16 w-full transition-opacity duration-500 ${
                isOpeningOrLater ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <path
                d="M-10,38 C65,8 130,62 200,34 C270,6 335,58 410,28"
                fill="none"
                stroke="#C23B43"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M168,34 C154,18 182,12 200,32 C218,12 246,18 232,34 C220,46 206,38 200,34 C194,38 180,46 168,34 Z"
                fill="none"
                stroke="#C23B43"
                strokeWidth="1.8"
              />
            </svg>

            {/* Ấn ngọc bích xanh rêu trung tâm */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm ấn ngọc xanh để mở thiệp Tơ Duyên"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E6F0D8] bg-gradient-to-br from-[#6F9648] via-[#5E813C] to-[#3B5720] text-[#FAFDF6] shadow-[0_10px_24px_rgba(62,94,32,0.34)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 40 40" className="h-8 w-8 fill-none stroke-current" strokeWidth="1.5">
                  <circle cx="20" cy="20" r="13.5" strokeOpacity="0.45" />
                  <path
                    d="M13 24c4-8 10-11 15-11-1 6-5 11-12 13-1 .3-2.2-.6-3-2z"
                    fill="currentColor"
                    fillOpacity="0.22"
                  />
                  <path d="M12 26c5-4 10-7 16-13" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Tên cô dâu chú rể kiểu tạp chí */}
            <div className="relative z-20 space-y-1.5">
              <h1 className="font-serif text-[27px] leading-tight font-bold text-[#1A3500] break-words sm:text-[31px]">
                {groomName}
              </h1>
              <div className="flex items-center justify-center gap-3 font-serif text-sm italic text-[#5E813C]">
                <span className="h-px w-8 bg-[#5E813C]/35" />
                <span>&amp;</span>
                <span className="h-px w-8 bg-[#5E813C]/35" />
              </div>
              <h2 className="font-serif text-[27px] leading-tight font-bold text-[#3D5E1E] break-words sm:text-[31px]">
                {brideName}
              </h2>
            </div>

            {/* Khách mời */}
            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#D4DFA0] bg-[#F8FBF2] px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#5E813C] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#1A3500] break-words">
                {guestName || 'Quý Khách'}
              </p>
              {lunarDate ? (
                <p className="mt-0.5 text-[11px] text-[#6B8253]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#4A6B2C] px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-white uppercase shadow-sm transition hover:bg-[#3A5620]"
              >
                Mở thiệp tơ duyên
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 28. SONG HỶ - HỒNG LIÊN: CỔNG BÌA KEM HỒNG Á ĐÔNG, ĐÀI SEN HỒNG NÂNG ẤN SONG HỶ
 * ========================================================================== */
export interface SongHyHongLienArchCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

export function SongHyHongLienArchCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: SongHyHongLienArchCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 1020, 340);

  if (isOpen) return null;

  const panelSurface = {
    background: 'linear-gradient(180deg, #FAF2EC 0%, #FFFDF9 50%, #F7EAE4 100%)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Song Hỷ Hồng Liên"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(64, 8, 12, 0.62)' }}
    >
      <div className="relative flex h-full w-full max-w-[440px] items-center justify-center overflow-hidden bg-[#FFFDF9] sm:h-[92vh] sm:max-h-[820px] sm:rounded-[26px] sm:border sm:border-[#800001]/25 sm:shadow-2xl">
        {/* Khung ảnh vòm đỏ son phía sau hai cánh cửa */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="aspect-[3/4.1] w-[78%] max-w-[310px] overflow-hidden rounded-t-[150px] rounded-b-2xl border-2 border-[#800001]/30 bg-[#FAF4EE] p-2 shadow-xl">
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-t-[142px] rounded-b-xl object-cover"
            />
          </div>
        </div>

        {/* Cánh cửa trái nền kem hồng viền triện son */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#800001]/25 shadow-[8px_0_24px_rgba(128,0,1,0.12)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? '-translate-x-full' : 'translate-x-0'
          }`}
          style={panelSurface}
        >
          <div className="absolute inset-y-5 left-4 right-0 rounded-l-2xl border-y border-l border-[#800001]/28" />
          <div className="absolute top-7 left-6 h-7 w-7 border-t-2 border-l-2 border-[#800001]/55" />
          <div className="absolute bottom-7 left-6 h-7 w-7 border-b-2 border-l-2 border-[#800001]/55" />
        </div>

        {/* Cánh cửa phải nền kem hồng viền triện son */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#800001]/25 shadow-[-8px_0_24px_rgba(128,0,1,0.12)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? 'translate-x-full' : 'translate-x-0'
          }`}
          style={panelSurface}
        >
          <div className="absolute inset-y-5 right-4 left-0 rounded-r-2xl border-y border-r border-[#800001]/28" />
          <div className="absolute top-7 right-6 h-7 w-7 border-t-2 border-r-2 border-[#800001]/55" />
          <div className="absolute bottom-7 right-6 h-7 w-7 border-b-2 border-r-2 border-[#800001]/55" />
        </div>

        {/* Bài vị vòm trung tâm: Đóa Hồng Liên nâng ấn Song Hỷ son đỏ */}
        <div
          className={`relative z-30 mx-5 flex w-full max-w-[350px] flex-col items-center rounded-t-[165px] rounded-b-[26px] border border-[#800001]/25 bg-[#FFFDF9]/96 px-6 pb-7 pt-10 text-center shadow-[0_20px_50px_rgba(128,0,1,0.16)] transition-all duration-500 ${
            isOpeningOrLater ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Đóa sen hồng nâng ấn Song Hỷ */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              trigger();
            }}
            aria-label="Chạm ấn Song Hỷ Hồng Liên để mở thiệp"
            className="group relative flex flex-col items-center focus:outline-none"
          >
            <div className="flex h-18 w-18 items-center justify-center rounded-full border-2 border-[#E7B98A] bg-gradient-to-b from-[#9B0B0D] to-[#740001] text-[#FCEAD2] shadow-[0_10px_24px_rgba(128,0,1,0.32)] transition-transform duration-300 group-hover:scale-105">
              <span className="font-serif text-3xl font-bold">囍</span>
            </div>
            {/* Đài cánh sen hồng bên dưới ấn */}
            <svg viewBox="0 0 140 38" className="-mt-2.5 h-9 w-32">
              <path
                d="M70 4 C60 16 54 26 70 35 C86 26 80 16 70 4 Z"
                fill="#E88DA2"
              />
              <path
                d="M70 10 C48 14 36 25 56 34 C64 31 67 24 70 10 Z"
                fill="#F2AEBE"
              />
              <path
                d="M70 10 C92 14 104 25 84 34 C76 31 73 24 70 10 Z"
                fill="#F2AEBE"
              />
              <path
                d="M52 20 C30 20 20 28 42 35 C50 33 52 28 52 20 Z"
                fill="#F8CAD5"
              />
              <path
                d="M88 20 C110 20 120 28 98 35 C90 33 88 28 88 20 Z"
                fill="#F8CAD5"
              />
            </svg>
          </button>

          <p className="mt-2 text-[11px] font-semibold tracking-[0.28em] text-[#800001] uppercase">
            Lễ Thành Hôn
          </p>

          <h1 className="mt-3 font-serif text-[26px] leading-snug font-bold text-[#800001] break-words sm:text-[30px]">
            {groomName}
            <span className="mx-2 block text-base font-normal text-[#B85C6B] sm:inline">&amp;</span>
            {brideName}
          </h1>

          <div className="my-3.5 flex items-center justify-center gap-3 text-xs font-medium tracking-[0.2em] text-[#800001]">
            <span className="h-px w-8 bg-[#800001]/30" />
            <span>{formatVietnamSolarDateDisplay(solarDate)}</span>
            <span className="h-px w-8 bg-[#800001]/30" />
          </div>
          {lunarDate ? (
            <p className="-mt-2 mb-3 text-[11px] text-[#7A625C]">{lunarDate}</p>
          ) : null}

          <div className="w-full rounded-xl border border-[#800001]/18 bg-[#FAF4EE] px-4 py-2.5">
            <span className="block text-[10px] tracking-[0.2em] text-[#800001]/80 uppercase">
              Trân trọng kính mời
            </span>
            <p className="mt-0.5 font-serif text-base font-bold text-[#2C2320] break-words">
              {guestName || 'Quý Khách'}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              trigger();
            }}
            className="mt-5 rounded-full bg-[#800001] px-7 py-2.5 text-xs font-semibold tracking-[0.2em] text-[#FFFDF9] uppercase shadow-[0_8px_20px_rgba(128,0,1,0.28)] transition hover:bg-[#660001]"
          >
            Chạm mở cổng sen hồng
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 30. KHUNG ĐÊM DỊU ÊM: MÀN ĐÊM XANH THẪM ĐOM ĐÓM SÁNG & KHUNG BẦU DỤC MỜ SƯƠNG
 * ========================================================================== */
export interface KhungDemDiuEmNightCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

export function KhungDemDiuEmNightCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: KhungDemDiuEmNightCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 360);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Khung Đêm Dịu Êm"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-5 py-6 transition-opacity duration-400 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 30%, #243830 0%, #182721 58%, #0F1915 100%)',
      }}
    >
      {/* Hạt bụi đêm đom đóm lơ lửng đặc trưng của mẫu Khung Đêm Dịu Êm */}
      <NightSkyParticleCanvas />

      <div className="relative z-20 flex w-full max-w-[380px] flex-col items-center text-center text-[#FAF9F6]">
        <p className="font-serif text-xl tracking-[0.3em] text-[#E2ECE7] uppercase sm:text-2xl">
          Two Of Us
        </p>
        <div className="my-2.5 h-px w-12 bg-[#8CA499]/45" />

        {/* Khung vòm bầu dục mờ sương mở sáng khi chạm */}
        <div
          className={`relative mt-1 flex aspect-[9/13.5] w-[88%] max-w-[325px] flex-col items-center justify-between overflow-hidden rounded-[165px] border border-[#9EB6AB]/55 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] transition-transform duration-900 ease-out ${
            isOpeningOrLater ? 'scale-105' : 'scale-100'
          }`}
        >
          {/* Ảnh đôi phía sau lớp sương đêm */}
          <img
            src={coverPhotoUrl}
            alt={`${groomName} và ${brideName}`}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-900 ease-out ${
              isOpeningOrLater ? 'scale-105 blur-0 brightness-100' : 'scale-100 blur-[5px] brightness-50'
            }`}
          />

          {/* Lớp phủ sương rừng đêm tan dần khi mở */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-700 ${
              isOpeningOrLater ? 'opacity-25' : 'opacity-90'
            }`}
            style={{
              background:
                'linear-gradient(180deg, rgba(20,32,27,0.78) 0%, rgba(26,42,35,0.68) 48%, rgba(16,26,22,0.88) 100%)',
            }}
          />

          {/* Viền mảnh bên trong khung oval */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[155px] border border-[#DCE8E2]/25"
          />

          {/* Nội dung trên mặt sương khung đêm */}
          <div
            className={`relative z-10 mt-5 transition-opacity duration-500 ${
              isOpeningOrLater ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <p className="text-[10px] tracking-[0.28em] text-[#B8CCC3] uppercase">
              Lễ Thành Hôn
            </p>
            <p className="mt-1.5 text-xs tracking-[0.2em] text-[#DCE8E2]">
              {formatVietnamSolarDateDisplay(solarDate)}
            </p>
          </div>

          <div
            className={`relative z-10 my-auto px-2 transition-all duration-500 ${
              isOpeningOrLater ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            <h1 className="font-serif text-[28px] leading-tight font-normal text-[#FAF9F6] break-words sm:text-[32px]">
              {groomName}
              <span className="mx-2 block font-light text-[#9EB6AB]">&amp;</span>
              {brideName}
            </h1>

            <div className="mx-auto mt-4 max-w-[230px] rounded-2xl border border-[#9EB6AB]/30 bg-[#14201B]/55 px-4 py-2 backdrop-blur-sm">
              <span className="block text-[10px] tracking-[0.2em] text-[#A6BCB2] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-sm font-medium text-[#FAF9F6] break-words">
                {guestName || 'Quý Khách'}
              </p>
              {lunarDate ? (
                <p className="mt-0.5 text-[10px] text-[#9EB6AB]">{lunarDate}</p>
              ) : null}
            </div>
          </div>

          <div
            className={`relative z-10 mb-3 transition-all duration-500 ${
              isOpeningOrLater ? 'translate-y-3 opacity-0' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                trigger();
              }}
              className="rounded-full border border-[#C8D6D0]/55 bg-[#E2ECE7]/15 px-6 py-2.5 text-xs font-medium tracking-[0.22em] text-[#FAF9F6] uppercase backdrop-blur-md transition hover:bg-[#E2ECE7]/25"
            >
              Chạm mở khung đêm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
