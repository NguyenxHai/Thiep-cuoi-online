'use client';

import { useEffect, useRef, useState } from 'react';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import { GreenLoveFallingLeaves } from './GreenLoveArtwork';
import { GoldStar3D, WireframeStar } from './KoreanStarArtwork';
import { NightSkyParticleCanvas } from './NightSkyParticleCanvas';
import { BlackSatinBackdrop } from './RenTheuTrangArtwork';

type CoverStage = 'idle' | 'opening' | 'fading';

function useCoverTransition(onOpen: () => void, openMs = 960, fadeMs = 340) {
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

function getMonogramPair(groom: string, bride: string): string {
  const g = (groom.trim().split(/\s+/).pop() || 'H').charAt(0).toUpperCase();
  const b = (bride.trim().split(/\s+/).pop() || 'P').charAt(0).toUpperCase();
  return `${g} & ${b}`;
}

export interface StandardSignatureCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate?: string;
  coverPhotoUrl: string;
}

/* ============================================================================
 * 38. REN THÊU - TRẮNG: NỀN LỤA SATIN ĐEN & PHONG BÌ REN THÊU TRẮNG CÀI NGỌC TRAI
 * ========================================================================== */
export function RenTheuTrangLaceCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Ren Thêu Trắng"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: '#0D0E10' }}
    >
      <BlackSatinBackdrop />

      <div className="relative z-20 flex w-full max-w-[390px] flex-col items-center">
        <p
          className="mb-1 text-[11px] font-semibold tracking-[0.3em] text-[#D4AF37] uppercase"
          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
        >
          Thiệp Cưới Ren Thêu
        </p>
        <p className="mb-5 text-xs tracking-[0.22em] text-white/75">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Khung ảnh vuông viền vàng kim trượt lên khi mở nắp */}
          <div
            className={`pointer-events-none absolute inset-x-10 top-9 z-10 mx-auto h-[82%] rounded-xl border-2 border-[#D4AF37]/70 bg-white p-2 shadow-2xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 opacity-100'
                : 'translate-y-3 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-lg object-cover object-top"
            />
          </div>

          {/* Thân phong bì trắng viền đăng-ten thêu nổi trên nền satin đen */}
          <div className="relative z-20 overflow-hidden rounded-[22px] border-2 border-dashed border-white/85 bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#EFECE6] px-6 pb-7 pt-16 text-center text-[#181A1E] shadow-[0_26px_65px_rgba(0,0,0,0.72)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-[#D4AF37]/50"
            />

            {/* Họa tiết ren thêu bốn góc */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute top-3.5 left-3.5 h-7 w-7 text-[#B8973D]"
              fill="none"
            >
              <path d="M3 19C3 10 10 3 19 3" stroke="currentColor" strokeWidth="1.4" />
              <path d="M6 24C6 13 13 6 24 6" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
              <circle cx="8" cy="8" r="1.8" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute top-3.5 right-3.5 h-7 w-7 -scale-x-100 text-[#B8973D]"
              fill="none"
            >
              <path d="M3 19C3 10 10 3 19 3" stroke="currentColor" strokeWidth="1.4" />
              <path d="M6 24C6 13 13 6 24 6" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
              <circle cx="8" cy="8" r="1.8" fill="currentColor" />
            </svg>

            {/* Nắp phong bì viền sò đăng-ten trắng */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full drop-shadow-sm">
                <path
                  d="M0,0 L400,0 L218,104 Q200,115 182,104 Z"
                  fill="#F5F3EE"
                  stroke="#D4AF37"
                  strokeWidth="1.4"
                />
                <path
                  d="M16,6 L200,98 L384,6"
                  fill="none"
                  stroke="#B8973D"
                  strokeWidth="1.1"
                  strokeDasharray="4 3"
                />
              </svg>
            </div>

            {/* Khuy cài ngọc trai viền vàng kim */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm khuy ngọc trai để mở thiệp Ren Thêu"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-gradient-to-br from-[#FFFFFF] via-[#F7F3EA] to-[#E5DEC9] text-[#8E6F23] shadow-[0_10px_26px_rgba(0,0,0,0.22)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <span className="font-serif text-xs font-bold tracking-wider">
                  {getMonogramPair(groomName, brideName)}
                </span>
              </button>
            </div>

            <div className="relative z-20 space-y-1.5">
              <h1
                className="text-[28px] leading-tight font-bold text-[#141619] break-words sm:text-[32px]"
                style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), serif' }}
              >
                {groomName}
                <span className="mx-2 block text-lg font-normal italic text-[#B8973D] sm:inline">&amp;</span>
                {brideName}
              </h1>
              {lunarDate ? (
                <p className="text-[11px] text-[#666A73]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#D4AF37]/35 bg-[#141619] px-4 py-2.5 text-white">
              <span className="block text-[10px] tracking-[0.22em] text-[#D4AF37] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-semibold text-white break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full border border-[#D4AF37] bg-[#141619] px-6 py-2.5 text-xs font-medium tracking-[0.22em] text-[#F5E6B8] uppercase shadow-md transition hover:bg-[#23262C]"
              >
                Mở thiệp ren thêu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 39. MINIMALISM NÂU - TRÀ KHÔ & KEM NGÀ: NỀN NÂU TRÀ KHÔ, CÀNH LÁ KHÔ & DẤU SÁP
 * ========================================================================== */
export function MinimalismBrownBranchCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Minimalism Nâu"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 24%, #4E332B 0%, #38221D 58%, #241512 100%)',
      }}
    >
      {/* Nền kiến trúc cổ điển và hai cành lá khô ở góc */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <img
          src="/templates/minimalism-nau/palace-architecture-bg.webp"
          alt=""
          className="h-full w-full object-cover opacity-10"
        />
        <img
          src="/templates/minimalism-nau/vintage-dried-branch.webp"
          alt=""
          className="absolute -top-6 -right-8 w-[170px] object-contain opacity-88 drop-shadow-lg sm:w-[205px]"
        />
        <img
          src="/templates/minimalism-nau/vintage-dried-branch.webp"
          alt=""
          className="absolute -bottom-8 -left-8 w-[155px] rotate-180 object-contain opacity-75"
        />
      </div>

      <div className="relative z-20 flex w-full max-w-[385px] flex-col items-center">
        <p
          className="mb-1 text-xs tracking-[0.28em] text-[#E6D5C3] uppercase"
          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
        >
          Save The Date
        </p>
        <p className="mb-5 text-xs tracking-[0.2em] text-[#C8B29B]">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm ảnh kỷ niệm nghiêng nhẹ trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-10 top-9 z-10 mx-auto h-[82%] rounded-xl border-4 border-[#FFFDF9] bg-[#FFFDF9] shadow-2xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 -rotate-2 opacity-100'
                : 'translate-y-3 rotate-0 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-lg object-cover"
            />
          </div>

          {/* Thân phong bì giấy kem ngà mỹ thuật */}
          <div className="relative z-20 overflow-hidden rounded-[20px] border border-[#D7C4B0] bg-gradient-to-b from-[#FBF7F2] via-[#F6EFE6] to-[#EBE0D2] px-6 pb-7 pt-16 text-center text-[#3E2723] shadow-[0_26px_60px_rgba(15,8,5,0.55)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[14px] border border-[#8D6E63]/30"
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
                  fill="#E8DAC8"
                  stroke="#CBB69E"
                  strokeWidth="1.4"
                />
              </svg>
            </div>

            {/* Dấu sáp nâu socola dập nổi chữ lồng */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sáp nâu trầm để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D7C4B0] bg-gradient-to-br from-[#6D4C41] via-[#4E342E] to-[#321F1B] text-[#F5EBE0] shadow-[0_10px_24px_rgba(36,21,18,0.45)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <span className="font-serif text-xs font-semibold tracking-wider">
                  {getMonogramPair(groomName, brideName)}
                </span>
              </button>
            </div>

            <div className="relative z-20 space-y-1.5">
              <h1
                className="text-[28px] leading-tight font-semibold text-[#3E2723] break-words sm:text-[32px]"
                style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), serif' }}
              >
                {groomName}
                <span className="mx-2 block text-lg font-normal italic text-[#8D6E63] sm:inline">&amp;</span>
                {brideName}
              </h1>
              {lunarDate ? (
                <p className="text-[11px] text-[#795548]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#CBB69E] bg-[#FFFDF9]/90 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.22em] text-[#8D6E63] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#3E2723] break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#3E2723] px-6 py-2.5 text-xs font-medium tracking-[0.22em] text-[#F8F3EC] uppercase shadow-sm transition hover:bg-[#2C1B18]"
              >
                Chạm mở thiệp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 40. GREEN LOVE - OLIVE MỘC MẠC: VÒNG NGUYỆT QUẾ LÁ OLIVE & DẤU SÁP XANH RÊU
 * ========================================================================== */
export function GreenLoveOliveCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Green Love Olive"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 20%, #FCFDF9 0%, #EFF3E8 58%, #DFE7D4 100%)',
      }}
    >
      <GreenLoveFallingLeaves />

      <div className="relative z-20 flex w-full max-w-[385px] flex-col items-center">
        <span className="mb-1.5 rounded-full border border-[#5B6E47]/25 bg-white/80 px-3.5 py-1 text-[10px] font-semibold tracking-[0.26em] text-[#5B6E47] uppercase">
          Hôn Lễ Xanh Mộc Mạc
        </span>
        <p className="mb-5 text-xs tracking-[0.2em] text-[#4A5A3A]">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm ảnh thiên nhiên đồi cỏ trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-10 top-9 z-10 mx-auto h-[82%] rounded-2xl border-4 border-white bg-white shadow-xl transition-all duration-700 ease-out ${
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

          {/* Thân phong bì giấy mộc */}
          <div className="relative z-20 overflow-hidden rounded-[22px] border border-[#C8D3BC] bg-gradient-to-b from-[#FFFFFD] via-[#F9FAF5] to-[#EDF2E6] px-6 pb-7 pt-16 text-center text-[#2C3527] shadow-[0_22px_50px_rgba(44,53,39,0.15)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#5B6E47]/22"
            />

            {/* Nắp phong bì giấy olive nhạt */}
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
                  fill="#E4ECDA"
                  stroke="#C3D0B4"
                  strokeWidth="1.4"
                />
              </svg>
            </div>

            {/* Dấu sáp xanh olive cùng vòng nguyệt quế lá olive */}
            <div className="relative z-40 -mt-5 mb-3 flex flex-col items-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sáp lá olive để mở thiệp"
                className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#DCE5D1] bg-gradient-to-br from-[#6E8456] via-[#5B6E47] to-[#3E4D2F] text-[#F9FAF5] shadow-[0_10px_22px_rgba(62,77,47,0.34)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 44 44" className="h-9 w-9 fill-none stroke-current" strokeWidth="1.4">
                  <path d="M14 33C9 28 9 17 15 11" strokeLinecap="round" />
                  <path d="M30 33C35 28 35 17 29 11" strokeLinecap="round" />
                  <ellipse cx="11.5" cy="23" rx="2" ry="3.5" transform="rotate(-25 11.5 23)" fill="currentColor" fillOpacity="0.3" />
                  <ellipse cx="13" cy="16" rx="2" ry="3.5" transform="rotate(-15 13 16)" fill="currentColor" fillOpacity="0.3" />
                  <ellipse cx="32.5" cy="23" rx="2" ry="3.5" transform="rotate(25 32.5 23)" fill="currentColor" fillOpacity="0.3" />
                  <ellipse cx="31" cy="16" rx="2" ry="3.5" transform="rotate(15 31 16)" fill="currentColor" fillOpacity="0.3" />
                </svg>
                <span className="absolute font-serif text-[10px] font-bold tracking-tight">
                  {getMonogramPair(groomName, brideName)}
                </span>
              </button>
            </div>

            <div className="relative z-20 space-y-1.5">
              <h1 className="font-serif text-[27px] leading-tight font-semibold text-[#2C3527] break-words sm:text-[31px]">
                {groomName}
                <span className="mx-2 block text-base font-normal italic text-[#5B6E47] sm:inline">&amp;</span>
                {brideName}
              </h1>
              {lunarDate ? (
                <p className="text-[11px] text-[#667558]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#C8D3BC] bg-white/90 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#5B6E47] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#2C3527] break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#5B6E47] px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-white uppercase shadow-sm transition hover:bg-[#495938]"
              >
                Mở thiệp xanh olive
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 41. THIỆP CƯỚI 110 PRE - SAO ĐÊM LÃNG MẠN: BẦU TRỜI NGÀN SAO & BAO THƯ ÁNH BẠC
 * ========================================================================== */
export function ThiepCuoi110StarryCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 980, 350);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Sao Đêm Lãng Mạn"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 22%, #2B3148 0%, #191D2D 58%, #0F121D 100%)',
      }}
    >
      <NightSkyParticleCanvas />

      <div className="relative z-20 flex w-full max-w-[385px] flex-col items-center">
        <div className="mb-4 flex w-full items-center justify-between px-2 text-[11px] tracking-[0.16em] text-[#E8DFCE]/85">
          <span>#WeddingForever</span>
          <span>{formatVietnamSolarDateDisplay(solarDate)}</span>
        </div>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Các ngôi sao vàng kim và sao nét mảnh trang trí góc */}
          <div className="pointer-events-none absolute top-3 -left-2 z-40">
            <GoldStar3D size={30} />
          </div>
          <div className="pointer-events-none absolute top-14 -right-2 z-40">
            <WireframeStar size={24} />
          </div>
          <div className="pointer-events-none absolute -bottom-3 -right-1 z-40">
            <GoldStar3D size={32} />
          </div>

          {/* Tấm ảnh cặp đôi dưới ánh sao trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-10 top-9 z-10 mx-auto h-[82%] rounded-2xl border-4 border-white bg-white shadow-2xl transition-all duration-700 ease-out ${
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

          {/* Bao thư ánh bạc kem sang trọng */}
          <div className="relative z-20 overflow-hidden rounded-[24px] border border-[#DFD5C5] bg-gradient-to-b from-[#FAF8F5] via-[#F4EFE7] to-[#E8E0D4] px-6 pb-7 pt-16 text-center text-[#5A4F3F] shadow-[0_26px_64px_rgba(0,0,0,0.55)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#8A7B65]/25"
            />

            {/* Nắp bao thư ánh champagne */}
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
                  fill="#EAE2D5"
                  stroke="#CFC3B0"
                  strokeWidth="1.4"
                />
              </svg>
            </div>

            {/* Con dấu ngôi sao vàng champagne */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sao đêm để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F5EFE6] bg-gradient-to-br from-[#C8B28E] via-[#9E8866] to-[#736146] text-[#FFFDF9] shadow-[0_10px_24px_rgba(32,26,18,0.35)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 36 36" className="h-7 w-7 fill-current">
                  <path d="M18 4l3.6 9.2L31 16.8l-9.4 3.6L18 30l-3.6-9.6L5 16.8l9.4-3.6L18 4z" />
                </svg>
              </button>
            </div>

            <p className="text-[11px] tracking-[0.25em] text-[#8A7B65] uppercase">
              Welcome To Our Wedding
            </p>

            <h1 className="mt-2 font-serif text-[27px] leading-tight font-semibold text-[#4A4033] break-words sm:text-[31px]">
              {groomName}
              <span className="mx-2 block text-base font-normal text-[#9E8866] sm:inline">&amp;</span>
              {brideName}
            </h1>
            {lunarDate ? (
              <p className="mt-1 text-[11px] text-[#8A7B65]">{lunarDate}</p>
            ) : null}

            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-xl border border-[#D8CEBE] bg-white/90 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#8A7B65] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-bold text-[#4A4033] break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#736652] px-6 py-2.5 text-xs font-medium tracking-[0.2em] text-white uppercase shadow-sm transition hover:bg-[#5E5342]"
              >
                Mở thiệp ánh sao
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 52. HIỆN ĐẠI THANH LỊCH - ROSE GOLD: PHONG BÌ TẠP CHÍ HỒNG TRO & NHŨ VÀNG HỒNG
 * ========================================================================== */
export function ModernElegantRoseGoldCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Hiện Đại Thanh Lịch Rose Gold"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 18%, #FFFDFD 0%, #F9ECEF 56%, #F0D9DE 100%)',
      }}
    >
      <div className="relative z-20 flex w-full max-w-[390px] flex-col items-center">
        <p className="mb-1 text-[11px] font-medium tracking-[0.32em] text-[#B76E79] uppercase">
          Save The Date
        </p>
        <p className="mb-5 text-xs tracking-[0.22em] text-[#8E5A63]">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Khung ảnh tạp chí trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-10 top-9 z-10 mx-auto h-[82%] rounded-2xl border-4 border-white bg-white shadow-xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 opacity-100'
                : 'translate-y-3 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-xl object-cover object-top"
            />
          </div>

          {/* Thân phong bì biên tập Rose Gold */}
          <div className="relative z-20 overflow-hidden rounded-[24px] border border-[#E6C5CA] bg-gradient-to-b from-[#FFFFFF] via-[#FFF9FA] to-[#F8ECEE] px-6 pb-7 pt-16 text-center text-[#3D262A] shadow-[0_24px_54px_rgba(183,110,121,0.2)]">
            {/* Khung viền đôi ánh vàng hồng mảnh */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#B76E79]/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-[15px] border border-[#B76E79]/15"
            />

            {/* Nắp phong bì ánh nhũ hồng tro */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-28 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="h-full w-full">
                <defs>
                  <linearGradient id="rgFlapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F6E2E6" />
                    <stop offset="50%" stopColor="#EDD0D5" />
                    <stop offset="100%" stopColor="#E4BFC6" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,0 L400,0 L214,104 Q200,114 186,104 Z"
                  fill="url(#rgFlapGrad)"
                  stroke="#D5A6AE"
                  strokeWidth="1.4"
                />
              </svg>
            </div>

            {/* Huy hiệu chữ lồng kép nhũ vàng hồng */}
            <div className="relative z-40 -mt-5 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm huy hiệu Rose Gold để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FCEEF0] text-white shadow-[0_10px_24px_rgba(183,110,121,0.38)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
                style={{
                  background: 'linear-gradient(135deg, #D5949E 0%, #B76E79 52%, #8F4F59 100%)',
                }}
              >
                <span
                  className="text-xs font-semibold tracking-wider"
                  style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                >
                  {getMonogramPair(groomName, brideName)}
                </span>
              </button>
            </div>

            <div className="relative z-20 space-y-1">
              <h1
                className="text-[28px] leading-tight font-semibold text-[#3A2327] break-words sm:text-[33px]"
                style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
              >
                {groomName}
                <span className="my-0.5 block text-lg font-normal italic text-[#B76E79]">
                  &amp;
                </span>
                {brideName}
              </h1>
              {lunarDate ? (
                <p className="text-[11px] text-[#8E656C]">{lunarDate}</p>
              ) : null}
            </div>

            <div className="relative z-20 mx-auto mt-5 max-w-[260px] rounded-2xl border border-[#B76E79]/25 bg-white/90 px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.22em] text-[#9E6770] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 font-serif text-base font-semibold text-[#B76E79] break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full px-7 py-2.5 text-xs font-medium tracking-[0.22em] text-white uppercase shadow-sm transition hover:opacity-95"
                style={{
                  background: 'linear-gradient(90deg, #C7828D 0%, #B76E79 50%, #9E5863 100%)',
                }}
              >
                Mở thiệp mời
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 53. TRUYỀN THỐNG SON SẮC - SEN ĐỎ: CỔNG GẤM ĐỎ SON VIỀN KÉP VÀNG & ĐÀI SEN VÀNG
 * ========================================================================== */
export function TraditionalCrimsonLotusCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 1020, 340);

  if (isOpen) return null;

  const brocadeSurface = {
    background: 'linear-gradient(180deg, #7A1118 0%, #921820 50%, #630C12 100%)',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Truyền Thống Son Sắc Sen Đỏ"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(42, 4, 7, 0.72)' }}
    >
      <div className="relative flex h-full w-full max-w-[440px] items-center justify-center overflow-hidden bg-[#FFFDF8] sm:h-[92vh] sm:max-h-[820px] sm:rounded-[24px] sm:border-2 sm:border-[#D4AF37]/60 sm:shadow-2xl">
        {/* Khung ảnh cưới viền vàng đồng hiện ra khi hai cánh cổng gấm mở sang hai bên */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="w-[82%] max-w-[320px] border-2 border-[#D4AF37] bg-white p-2 shadow-xl">
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        {/* Cánh cổng gấm đỏ bên trái */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#D4AF37]/60 shadow-[10px_0_28px_rgba(0,0,0,0.45)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? '-translate-x-full' : 'translate-x-0'
          }`}
          style={brocadeSurface}
        >
          <div className="absolute inset-y-4 left-4 right-0 border-y-2 border-l-2 border-[#D4AF37]/65" />
          <div className="absolute inset-y-6 left-6 right-0 border-y border-l border-[#D4AF37]/35" />
        </div>

        {/* Cánh cổng gấm đỏ bên phải */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#D4AF37]/60 shadow-[-10px_0_28px_rgba(0,0,0,0.45)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? 'translate-x-full' : 'translate-x-0'
          }`}
          style={brocadeSurface}
        >
          <div className="absolute inset-y-4 right-4 left-0 border-y-2 border-r-2 border-[#D4AF37]/65" />
          <div className="absolute inset-y-6 right-6 left-0 border-y border-r border-[#D4AF37]/35" />
        </div>

        {/* Bài vị giấy kem viền kép vàng đồng trung tâm */}
        <div
          className={`relative z-30 mx-5 flex w-full max-w-[348px] flex-col items-center border-2 border-[#D4AF37] bg-[#FFFDF8] px-6 py-7 text-center shadow-[0_22px_55px_rgba(0,0,0,0.5)] transition-all duration-500 ${
            isOpeningOrLater ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 border border-[#9E1B24]/35"
          />

          {/* Đài sen vàng kim khắc nét nâng ấn triện Song Hỷ */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              trigger();
            }}
            aria-label="Chạm ấn triện Song Hỷ Sen Đỏ để mở thiệp"
            className="group relative flex flex-col items-center focus:outline-none"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-[#D4AF37] bg-[#9E1B24] text-[#F9E4A8] shadow-md transition-transform duration-300 group-hover:scale-105">
              <span className="font-serif text-3xl font-bold">囍</span>
            </div>
            <svg viewBox="0 0 130 34" className="-mt-1.5 h-8 w-28 fill-none stroke-[#B8860B]" strokeWidth="1.4">
              <path d="M65 4 C56 14 52 24 65 31 C78 24 74 14 65 4 Z" fill="#F5E4B3" />
              <path d="M65 10 C45 13 35 23 53 30" fill="#FAF0D2" />
              <path d="M65 10 C85 13 95 23 77 30" fill="#FAF0D2" />
              <path d="M46 19 C28 19 20 26 38 31" />
              <path d="M84 19 C102 19 110 26 92 31" />
            </svg>
          </button>

          <p className="mt-2 text-[10px] font-semibold tracking-[0.26em] text-[#9E1B24] uppercase">
            Trân Trọng Báo Tin Lễ Thành Hôn
          </p>

          <h1
            className="mt-3 text-[27px] leading-tight font-semibold text-[#7A131A] break-words sm:text-[31px]"
            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
          >
            {groomName}
            <span className="my-0.5 block text-lg font-normal italic text-[#B8860B]">
              &amp;
            </span>
            {brideName}
          </h1>

          <p className="mt-2 text-xs font-medium tracking-[0.18em] text-[#7A131A]">
            {formatVietnamSolarDateDisplay(solarDate)}
          </p>
          {lunarDate ? (
            <p className="mt-0.5 text-[11px] text-[#8C6D46]">{lunarDate}</p>
          ) : null}

          <div className="relative z-10 mt-4 w-full border border-[#D4AF37]/75 bg-[#FFF8EE] px-4 py-2.5">
            <span className="block text-[10px] tracking-[0.22em] text-[#9E1B24] uppercase">
              Trân trọng kính mời
            </span>
            <p className="mt-0.5 font-serif text-base font-bold text-[#5E0E14] break-words">
              {guestName || 'Quý Khách'}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              trigger();
            }}
            className="relative z-10 mt-5 border border-[#D4AF37] bg-[#9E1B24] px-7 py-2.5 text-xs font-semibold tracking-[0.22em] text-[#FFF8EE] uppercase shadow-sm transition hover:bg-[#7D141B]"
          >
            Mở thiệp son sắc
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 54. TỐI GIẢN TINH KHÔI - LỤA NGÀ: PHONG BÌ LỤA TRẮNG NGÀ DẬP NỔI & NƠ CHỈ MẢNH
 * ========================================================================== */
export function MinimalistIvorySilkCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 940, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới Tối Giản Tinh Khôi Lụa Ngà"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'linear-gradient(180deg, #FCFCFA 0%, #F5F3ED 55%, #EAE6DC 100%)',
      }}
    >
      <div className="relative z-20 flex w-full max-w-[390px] flex-col items-center">
        <p className="mb-1.5 text-[10px] tracking-[0.34em] text-[#6B705C] uppercase">
          Lễ Thành Hôn &amp; Vu Quy
        </p>
        <p className="mb-6 text-xs tracking-[0.22em] text-[#8C887E]">
          {formatVietnamSolarDateDisplay(solarDate)}
        </p>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm ảnh ngang tối giản trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-9 top-9 z-10 mx-auto h-[80%] border border-[#DCD8CF] bg-white p-2.5 shadow-lg transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 opacity-100'
                : 'translate-y-3 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full object-cover object-top"
            />
          </div>

          {/* Phong bì lụa trắng ngà kiến trúc tối giản */}
          <div className="relative z-20 overflow-hidden border border-[#DCD8CF] bg-[#FFFFFE] px-7 pb-8 pt-16 text-center text-[#2E2D2A] shadow-[0_20px_50px_rgba(60,56,48,0.1)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 border border-[#E8E4DC]"
            />

            {/* Nắp phong bì lụa ngà phẳng thanh khiết */}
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
                  d="M0,0 L400,0 L208,104 Q200,110 192,104 Z"
                  fill="#F6F4EE"
                  stroke="#DCD8CF"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Sợi chỉ mảnh và nút nơ tinh khôi ngang tâm dấu sáp */}
            <svg
              viewBox="0 0 400 56"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-[46px] z-30 h-12 w-full transition-opacity duration-500 ${
                isOpeningOrLater ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <line x1="16" y1="28" x2="384" y2="28" stroke="#C9C3B6" strokeWidth="1" />
              <path
                d="M168,28 C152,12 178,8 200,27 C222,8 248,12 232,28 C220,38 206,30 200,28 C194,30 180,38 168,28 Z"
                fill="none"
                stroke="#8B8F7A"
                strokeWidth="1.3"
              />
            </svg>

            {/* Dấu sáp ngà nhạt dập nổi đồng màu */}
            <div className="relative z-40 -mt-5 mb-6 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu sáp lụa ngà để mở thiệp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border border-[#D4CFC5] bg-gradient-to-br from-[#FAF8F3] via-[#EFECE3] to-[#E2DDD1] text-[#5C604D] shadow-[0_6px_18px_rgba(80,76,66,0.14)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <span className="font-serif text-xs font-medium tracking-wider">
                  {getMonogramPair(groomName, brideName)}
                </span>
              </button>
            </div>

            <h1
              className="text-[26px] leading-snug font-medium tracking-tight text-[#2B2A27] break-words sm:text-[30px]"
              style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
            >
              {groomName} — {brideName}
            </h1>
            {lunarDate ? (
              <p className="mt-1.5 text-[11px] tracking-wider text-[#8C887E]">{lunarDate}</p>
            ) : null}

            <div className="relative z-20 mx-auto mt-6 max-w-[250px] border-t border-b border-[#E4E0D8] py-3">
              <span className="block text-[10px] tracking-[0.26em] text-[#8C887E] uppercase">
                Kính mời trân trọng
              </span>
              <p
                className="mt-1 text-base font-medium text-[#5C604D] break-words"
                style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
              >
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-6">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="border border-[#6B705C] bg-[#6B705C] px-7 py-2.5 text-[11px] tracking-[0.26em] text-[#FAF9F6] uppercase transition hover:bg-[#575B4A]"
              >
                Mở thiệp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 55. CHIBI NGỌT NGÀO - KÝ ỨC ĐÔI MÌNH: BƯU THIẾP BO TRÒN HỒNG PASTEL & TEM THƯ
 * ========================================================================== */
export function ChibiSweetMemoryPostcardCover({
  isOpen,
  onOpen,
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  coverPhotoUrl,
}: StandardSignatureCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useCoverTransition(onOpen, 960, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở bưu thiếp cưới Chibi Ngọt Ngào"
      onClick={trigger}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 py-6 transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 20%, #FFFDFD 0%, #FFF0F3 56%, #FDE0E6 100%)',
      }}
    >
      <div className="relative z-20 flex w-full max-w-[390px] flex-col items-center">
        <span className="mb-4 rounded-full bg-[#FFE4E9] px-4 py-1 text-xs font-semibold tracking-wider text-[#D95B72] shadow-xs">
          Lời Mời Chung Đôi
        </span>

        <div className="relative w-full pt-8" style={{ perspective: '1100px' }}>
          {/* Tấm thiệp ảnh kỷ niệm bo tròn trượt lên khi mở */}
          <div
            className={`pointer-events-none absolute inset-x-9 top-9 z-10 mx-auto h-[82%] rounded-[24px] border-4 border-white bg-white p-2 shadow-xl transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-16 rotate-2 opacity-100'
                : 'translate-y-3 rotate-0 opacity-0'
            }`}
          >
            <img
              src={coverPhotoUrl}
              alt={`${groomName} và ${brideName}`}
              className="h-full w-full rounded-[18px] object-cover"
            />
          </div>

          {/* Thân bưu thiếp phong bì bo tròn ngọt ngào */}
          <div className="relative z-20 overflow-hidden rounded-[30px] border-2 border-[#F8C6D0] bg-gradient-to-b from-[#FFFFFF] via-[#FFF9FA] to-[#FFF0F3] px-6 pb-7 pt-16 text-center shadow-[0_22px_50px_rgba(217,91,114,0.18)]">
            {/* Viền sọc bưu thiếp kẹo ngọt trên mép dưới */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5"
              style={{
                background:
                  'repeating-linear-gradient(-45deg, #F7A8B8 0px, #F7A8B8 10px, #FFFFFF 10px, #FFFFFF 20px, #FAD2CC 20px, #FAD2CC 30px, #FFFFFF 30px, #FFFFFF 40px)',
              }}
            />

            {/* Tem thư kỷ niệm góc phải */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-6 z-20 rotate-6 rounded-lg border-2 border-dashed border-[#F2A7B5] bg-[#FFF8F9] px-2.5 py-1.5 text-center shadow-xs"
            >
              <span className="block text-[8px] font-bold tracking-widest text-[#D95B72] uppercase">
                Love Post
              </span>
              <span className="font-serif text-[11px] font-bold text-[#B8475C]">
                {getMonogramPair(groomName, brideName)}
              </span>
            </div>

            {/* Nắp phong bì bo tròn hồng phấn */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-26 origin-top transition-transform duration-700 ease-in-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: isOpeningOrLater ? 'rotateX(174deg)' : 'rotateX(0deg)',
              }}
            >
              <svg viewBox="0 0 400 112" preserveAspectRatio="none" className="h-full w-full">
                <path
                  d="M0,0 L400,0 L400,22 Q200,116 0,22 Z"
                  fill="#FDE2E7"
                  stroke="#F6BAC7"
                  strokeWidth="1.8"
                />
              </svg>
            </div>

            {/* Con dấu sáp trái tim hồng san hô */}
            <div className="relative z-40 -mt-6 mb-4 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                aria-label="Chạm dấu tim hồng để mở bưu thiếp"
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF2F4] bg-gradient-to-br from-[#F0788C] to-[#D95B72] text-white shadow-[0_10px_24px_rgba(217,91,114,0.35)] transition-all duration-500 ${
                  isOpeningOrLater ? 'scale-75 opacity-0' : 'hover:scale-105'
                }`}
              >
                <svg viewBox="0 0 32 32" className="h-7 w-7 fill-current">
                  <path d="M16 27s-9.5-5.8-11.8-12.1C2.7 10.7 5.6 6.5 9.9 6.5c2.5 0 4.6 1.4 6.1 3.4 1.5-2 3.6-3.4 6.1-3.4 4.3 0 7.2 4.2 5.7 8.4C25.5 21.2 16 27 16 27z" />
                </svg>
              </button>
            </div>

            <div className="relative z-20 space-y-1">
              <h1
                className="text-[28px] leading-tight font-bold text-[#D95B72] break-words sm:text-[32px]"
                style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
              >
                {groomName} &amp; {brideName}
              </h1>
              <p className="text-xs font-medium text-[#8C5B65]">
                {formatVietnamSolarDateDisplay(solarDate)}
                {lunarDate ? ` (${lunarDate})` : ''}
              </p>
            </div>

            <div className="relative z-20 mx-auto mt-5 max-w-[250px] rounded-2xl bg-[#FFF0F3] px-4 py-2.5">
              <span className="block text-[10px] tracking-[0.2em] text-[#9E6873] uppercase">
                Trân trọng kính mời
              </span>
              <p className="mt-0.5 text-base font-semibold text-[#D95B72] break-words">
                {guestName || 'Quý Khách'}
              </p>
            </div>

            <div className="relative z-20 mt-5 mb-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  trigger();
                }}
                className="rounded-full bg-[#D95B72] px-7 py-2.5 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-[0_8px_20px_rgba(217,91,114,0.28)] transition hover:bg-[#C64B62]"
              >
                Mở bưu thiếp hồng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
