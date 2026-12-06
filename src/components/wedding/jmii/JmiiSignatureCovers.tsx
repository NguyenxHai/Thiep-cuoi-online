'use client';

import { useEffect, useRef, useState } from 'react';
import { JMII_DECOR_DIR, JMII_FONTS, JMII_NEXT6_DECOR_DIR } from './jmii-presets';

type CoverStage = 'idle' | 'opening' | 'fading';

function useStagedOpen(onOpen: () => void, openMs = 900, fadeMs = 340) {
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

/* ============================================================================
 * 01. ROYAL IVORY — VÒM LA MÃ, HOA MẪU ĐƠN TRẮNG DẬP NỔI & PHONG BÌ REN KEM
 * ========================================================================== */
export interface RoyalIvoryArchCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  initials: string;
  heroPhoto: string;
}

export function RoyalIvoryArchCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  initials,
  heroPhoto,
}: RoyalIvoryArchCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useStagedOpen(onOpen, 920, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Royal Ivory"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(34, 28, 18, 0.52)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-6 py-9 sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: '#F5F4F0',
          backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
          backgroundSize: '430px auto',
          color: '#705628',
        }}
      >
        {/* Vòm La Mã nền cổ điển */}
        <img
          src={`${JMII_DECOR_DIR}/roman-arch.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto w-[94%] opacity-85"
        />

        {/* Phù điêu hoa mẫu đơn trắng hai góc */}
        <img
          src={`${JMII_DECOR_DIR}/peony-left-relief.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 -top-6 z-20 w-[138px] opacity-95 drop-shadow-sm"
        />
        <img
          src={`${JMII_DECOR_DIR}/peony-corner-relief.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-6 z-20 w-[150px] opacity-95 drop-shadow-sm"
        />

        {/* Khối chữ kính mời phía trên vòm */}
        <div className="relative z-20 mt-4 flex flex-col items-center text-center">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#705628]/35 bg-white/75 text-sm tracking-[0.18em] shadow-xs"
            style={{ fontFamily: JMII_FONTS.braven }}
          >
            {initials}
          </div>
          <p
            className="mt-3 text-[10.5px] uppercase tracking-[0.26em] text-[#705628]/80"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <p
            className="mt-1 text-[28px] leading-tight text-[#5D451C]"
            style={{ fontFamily: JMII_FONTS.thei }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì ren kem Hoàng Gia kèm thiệp vòm trồi lên khi mở */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[326px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          <img
            src={`${JMII_DECOR_DIR}/cream-lace-env-back.png`}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-1/2 w-[92%] -translate-x-1/2 transition-all duration-700 ease-out ${
              isOpeningOrLater ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          />

          <div className="relative w-full" style={{ aspectRatio: '885 / 550' }}>
            <div
              aria-hidden="true"
              className="absolute inset-x-2 inset-y-1 rounded-sm bg-[#E8E2D4] shadow-[0_20px_44px_rgba(88,66,28,0.22)]"
            />

            {/* Tấm thiệp vòm La Mã có ảnh cặp đôi trượt lên khi mở nắp */}
            <div
              className={`pointer-events-none absolute inset-x-9 bottom-3 z-10 overflow-hidden rounded-t-[90px] border-2 border-[#D5BB91] bg-[#FAF7F2] p-2 text-center shadow-xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-14 opacity-100'
                  : 'translate-y-2 opacity-0'
              }`}
              style={{
                height: '104%',
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-t-[82px]">
                <img src={heroPhoto} alt="" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <p
                  className="absolute inset-x-2 bottom-2.5 text-[11px] uppercase tracking-[0.2em] text-[#FAF7F2]"
                  style={{ fontFamily: JMII_FONTS.britishGreen }}
                >
                  SAVE THE DATE
                </p>
              </div>
            </div>

            {/* Thân trước phong bì viền ren kem */}
            <img
              src={`${JMII_DECOR_DIR}/cream-lace-env-front.png`}
              alt=""
              className="pointer-events-none relative z-20 h-full w-full object-fill"
            />

            {/* Nắp phong bì viền vàng nhạt gập 3D */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '64%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full shadow-[0_8px_16px_rgba(92,70,30,0.16)]"
                style={{
                  clipPath: 'polygon(1% 0%, 99% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #FBF9F4 0%, #EFE9DA 68%, #E2D9C3 100%)',
                  borderTop: '1px solid rgba(213, 187, 145, 0.6)',
                }}
              />
            </div>

            {/* Dấu sáp vàng Hoàng Gia */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào dấu sáp để mở thiệp"
              className={`absolute left-1/2 top-[58%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#705628] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-[#D5BB91]/45 animate-ping"
              />
              <img
                src={`${JMII_DECOR_DIR}/gold-wax-seal.png`}
                alt="Dấu sáp mở thiệp"
                className="relative h-[74px] w-[74px] object-contain drop-shadow-[0_8px_16px_rgba(70,50,15,0.38)]"
              />
            </button>
          </div>
        </div>

        {/* Chân trang: Tên cặp đôi & ngày cưới */}
        <div className="relative z-20 mb-1 text-center">
          <p
            className="text-[22px] uppercase tracking-[0.08em] text-[#705628]"
            style={{ fontFamily: JMII_FONTS.britishGreen }}
          >
            {groomShort}{' '}
            <span className="text-[20px] normal-case" style={{ fontFamily: JMII_FONTS.newYork }}>
              &amp;
            </span>{' '}
            {brideShort}
          </p>
          <p
            className="mt-1 text-base tracking-[0.22em] text-[#705628]/90"
            style={{ fontFamily: JMII_FONTS.oranienbaum }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-[#705628]/70"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 02. NAVY ROMANCE — PHONG BÌ NAVY RUY-BĂNG LỤA, SÁP BẠC & CÁNH BƯỚM XANH
 * ========================================================================== */
export interface NavyRomanceRibbonCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  envPhotoA: string;
  envPhotoB: string;
}

export function NavyRomanceRibbonCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  envPhotoA,
  envPhotoB,
}: NavyRomanceRibbonCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useStagedOpen(onOpen, 940, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Navy Romance"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(10, 24, 38, 0.6)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-6 py-9 sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: '#F5F5F4',
          backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
          backgroundSize: '430px auto',
          color: '#1A3E59',
        }}
      >
        {/* Ren phác thảo xanh Navy đầu & chân màn bìa */}
        <img
          src={`${JMII_DECOR_DIR}/navy-lace-sketch-top.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-75"
        />
        <img
          src={`${JMII_DECOR_DIR}/navy-lace-sketch-bottom.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-75"
        />

        {/* Tiêu đề Save The Date & Khách mời */}
        <div className="relative z-20 mt-4 text-center">
          <div className="flex items-center justify-center">
            <span className="-mr-1 text-[48px] leading-none" style={{ fontFamily: JMII_FONTS.desirable }}>
              S
            </span>
            <div className="text-left leading-tight" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
              <p className="text-[19px] tracking-[0.1em]">AVE</p>
              <p className="text-[19px] tracking-[0.1em]">THE DATE</p>
            </div>
          </div>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.24em] text-[#1A3E59]/75"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <p
            className="mt-1 font-serif text-[25px] italic font-medium leading-tight text-[#1A3E59]"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì xanh Navy thắt ruy-băng & cánh bướm xanh */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[326px] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          {/* Hai cánh bướm xanh vỗ nhẹ */}
          <img
            src={`${JMII_DECOR_DIR}/blue-butterfly-1.png`}
            alt=""
            aria-hidden="true"
            className="animate-jmii-swing pointer-events-none absolute -left-3 top-2 z-40 w-[74px] drop-shadow"
          />
          <img
            src={`${JMII_DECOR_DIR}/blue-butterfly-2.png`}
            alt=""
            aria-hidden="true"
            className="animate-jmii-swing pointer-events-none absolute -bottom-6 -right-2 z-40 w-[56px] drop-shadow"
            style={{ animationDelay: '0.7s' }}
          />

          {/* Lòng phong bì Navy mở phía sau */}
          <img
            src={`${JMII_DECOR_DIR}/navy-env-back.png`}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-1/2 w-[94%] -translate-x-1/2 transition-all duration-700 ease-out ${
              isOpeningOrLater ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          />

          <div className="relative w-full" style={{ aspectRatio: '793 / 500' }}>
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-sm bg-[#143147] shadow-[0_22px_48px_rgba(16,42,64,0.34)]"
            />

            {/* Hai khung ảnh kỷ niệm trượt lên từ túi phong bì Navy */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-end justify-center transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-12 scale-100 opacity-100'
                  : 'translate-y-5 scale-90 opacity-0'
              }`}
              style={{ transitionDelay: isOpeningOrLater ? '170ms' : '0ms' }}
            >
              <div className="-mr-4 -rotate-6 border-4 border-white bg-white shadow-lg">
                <img src={envPhotoA} alt="" className="h-[114px] w-[88px] object-cover" />
              </div>
              <div className="rotate-6 border-4 border-white bg-white shadow-xl">
                <img src={envPhotoB} alt="" className="h-[136px] w-[106px] object-cover" />
              </div>
            </div>

            {/* Thân trước phong bì xanh Navy */}
            <img
              src={`${JMII_DECOR_DIR}/navy-env-front.png`}
              alt=""
              className="pointer-events-none relative z-20 h-full w-full object-fill"
            />

            {/* Nắp phong bì xanh Navy gập xuống khi niêm phong */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '64%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full shadow-[0_8px_18px_rgba(8,22,36,0.38)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(175deg, #244F70 0%, #1A3E59 62%, #122D42 100%)',
                  borderTop: '1px solid rgba(202, 214, 223, 0.35)',
                }}
              />
            </div>

            {/* Dải ruy-băng lụa vắt ngang phong bì */}
            <img
              src={`${JMII_DECOR_DIR}/navy-ribbon.png`}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-[55%] z-30 w-full -translate-y-1/2 object-contain transition-all duration-500 ${
                isOpeningOrLater ? 'scale-x-110 opacity-0' : 'opacity-95'
              }`}
            />

            {/* Dấu sáp bạc niêm phong */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào dấu sáp bạc để mở thiệp"
              className={`absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3E59] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-white/45 animate-ping"
              />
              <img
                src={`${JMII_DECOR_DIR}/silver-wax-seal.png`}
                alt="Dấu sáp bạc mở thiệp"
                className="relative h-[72px] w-[72px] object-contain drop-shadow-[0_8px_18px_rgba(7,18,30,0.48)]"
              />
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <p
            className="text-[22px] uppercase tracking-[0.06em] text-[#1A3E59]"
            style={{ fontFamily: JMII_FONTS.britishGreen }}
          >
            {groomShort}{' '}
            <span className="text-[20px] normal-case" style={{ fontFamily: JMII_FONTS.newYork }}>
              &amp;
            </span>{' '}
            {brideShort}
          </p>
          <p
            className="mt-1 text-base tracking-[0.24em] text-[#1A3E59]/85"
            style={{ fontFamily: JMII_FONTS.britishGreen }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.22em] text-[#1A3E59]/70"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp bạc để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 05. VELVET ROMANCE — RÈM NHUNG ĐỎ XẾP LY MỞ ĐÔI & PHÙ ĐIÊU VÀNG CHAMPAGNE
 * ========================================================================== */
export interface VelvetRomanceCurtainCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  initials: string;
}

export function VelvetRomanceCurtainCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  initials,
}: VelvetRomanceCurtainCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useStagedOpen(onOpen, 980, 320);

  if (isOpen) return null;

  const velvetPleatStyle = {
    backgroundColor: '#520101',
    backgroundImage: `repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0px, rgba(255,225,195,0.06) 18px, rgba(0,0,0,0.34) 38px), url("${JMII_DECOR_DIR}/velvet-curtain-bg.png")`,
    backgroundSize: 'auto, cover',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở màn nhung thiệp Velvet Romance"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(24, 2, 2, 0.62)' }}
    >
      <div className="relative flex h-full w-full max-w-[430px] items-center justify-center overflow-hidden sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl">
        {/* Cánh rèm nhung đỏ bên trái */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 border-r border-[#DCCCB8]/30 shadow-[12px_0_32px_rgba(0,0,0,0.55)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? '-translate-x-full' : 'translate-x-0'
          }`}
          style={velvetPleatStyle}
        />

        {/* Cánh rèm nhung đỏ bên phải */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-1/2 border-l border-[#DCCCB8]/30 shadow-[-12px_0_32px_rgba(0,0,0,0.55)] transition-transform duration-900 ease-in-out ${
            isOpeningOrLater ? 'translate-x-full' : 'translate-x-0'
          }`}
          style={velvetPleatStyle}
        />

        {/* Phù điêu nhung cổ điển viền vàng Champagne ở trung tâm */}
        <div
          className={`relative z-20 mx-auto flex w-[84%] max-w-[330px] flex-col items-center justify-center px-7 py-12 text-center text-[#DCCCB8] transition-all duration-500 ${
            isOpeningOrLater ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <img
            src={`${JMII_DECOR_DIR}/velvet-plaque-card.png`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_22px_40px_rgba(0,0,0,0.65)]"
          />

          <div className="relative z-10 mx-auto max-w-[202px] space-y-2">
            <p className="text-2xl tracking-[0.2em] text-[#F5ECE0]" style={{ fontFamily: JMII_FONTS.desirable }}>
              {initials}
            </p>
            <p
              className="text-[10px] uppercase tracking-[0.2em] text-[#DCCCB8]/85"
              style={{ fontFamily: JMII_FONTS.lora }}
            >
              TRÂN TRỌNG KÍNH MỜI
            </p>
            <p
              className="font-serif text-[20px] italic font-medium text-[#F5ECE0]"
              style={{ fontFamily: JMII_FONTS.lora }}
            >
              {guestName || 'Quý Khách'}
            </p>

            <div className="pt-1.5">
              <p
                className="text-[20px] uppercase leading-[1.1] tracking-[0.02em] text-[#F5ECE0]"
                style={{ fontFamily: JMII_FONTS.braven }}
              >
                {groomShort}
              </p>
              <img
                src={`${JMII_DECOR_DIR}/velvet-heart-flourish.png`}
                alt=""
                aria-hidden="true"
                className="mx-auto my-1 h-5 w-auto opacity-85"
              />
              <p
                className="text-[20px] uppercase leading-[1.1] tracking-[0.02em] text-[#F5ECE0]"
                style={{ fontFamily: JMII_FONTS.braven }}
              >
                {brideShort}
              </p>
            </div>

            <p
              className="pt-1 text-sm tracking-[0.22em] text-[#DCCCB8]"
              style={{ fontFamily: JMII_FONTS.braven }}
            >
              {formattedDate}
            </p>

            <div className="pt-3">
              <button
                type="button"
                onClick={trigger}
                aria-label="Chạm dấu sáp vàng để mở màn nhung"
                className="group relative inline-flex flex-col items-center focus:outline-none"
              >
                <span className="relative inline-flex items-center justify-center rounded-full">
                  <span
                    aria-hidden="true"
                    className="absolute inset-1 rounded-full bg-[#DCCCB8]/35 animate-ping"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/gold-wax-seal.png`}
                    alt="Mở màn nhung"
                    className="relative h-[66px] w-[66px] object-contain transition-transform duration-300 group-hover:scale-105 group-active:scale-95 drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
                  />
                </span>
                <span
                  className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[#F5ECE0]/85"
                  style={{ fontFamily: JMII_FONTS.lora }}
                >
                  Chạm mở màn nhung
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 09 & 10. HỒNG LIÊN & BẠCH LIÊN — PHONG BÌ Á ĐÔNG HOA SEN, CHIM HẠC & BƯỚM
 * ========================================================================== */
export interface JmiiLotusCraneCoverProps {
  variant: 'hong-lien' | 'bach-lien';
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  primaryColor: string;
  bgColor: string;
  bgTextureUrl: string;
  insertCardBgUrl: string;
  mainFlowerSrc: string;
  secondaryFlowerSrc: string;
  butterflyCssFilter?: string;
  cloudCssFilter?: string;
}

export function JmiiLotusCraneCover({
  variant,
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  primaryColor,
  bgColor,
  bgTextureUrl,
  insertCardBgUrl,
  mainFlowerSrc,
  secondaryFlowerSrc,
  butterflyCssFilter,
  cloudCssFilter,
}: JmiiLotusCraneCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useStagedOpen(onOpen, 960, 340);

  if (isOpen) return null;

  const isHongLien = variant === 'hong-lien';
  const waxSealSrc = `${JMII_DECOR_DIR}/${isHongLien ? 'gold-hy-wax-seal.png' : 'lotus-wax-seal.png'}`;
  const flapGradient = isHongLien
    ? 'linear-gradient(175deg, #8E1B1B 0%, #6F1010 68%, #540909 100%)'
    : 'linear-gradient(175deg, #F5F2EA 0%, #E7E2D4 68%, #D8D1C0 100%)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isHongLien ? 'Mở thiệp Hồng Liên' : 'Mở thiệp Bạch Liên'}
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(26, 20, 18, 0.52)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-6 py-9 sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: bgColor,
          backgroundImage: `url("${bgTextureUrl}")`,
          backgroundSize: '430px auto',
          color: primaryColor,
        }}
      >
        {/* Mây Á Đông trôi nhẹ hai góc */}
        <img
          src={`${JMII_DECOR_DIR}/cloud-cream-1.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-1 top-4 w-44 opacity-85"
          style={{ filter: cloudCssFilter }}
        />
        <img
          src={`${JMII_DECOR_DIR}/cloud-cream-2.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-1 w-44 opacity-85"
          style={{ filter: cloudCssFilter }}
        />

        {/* Phần đầu: Lời kính mời trang trọng */}
        <div className="relative z-20 mt-3 text-center">
          <p
            className="text-[10.5px] uppercase tracking-[0.26em] opacity-80"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {isHongLien ? 'SONG HỶ LÂM MÔN · TRÂN TRỌNG KÍNH MỜI' : 'THANH LIÊN CÁT TƯỜNG · KÍNH MỜI'}
          </p>
          <p
            className="mt-2 text-[28px] leading-tight"
            style={{ fontFamily: JMII_FONTS.ecatherina }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Cụm phong bì lụa Á Đông kèm chim hạc, hoa sen & thiệp thuỷ mặc trượt lên */}
        <div
          className="relative z-20 my-auto flex w-full max-w-[330px] items-end justify-center pt-20"
          style={{ perspective: '1000px' }}
        >
          {/* Chim hạc bay góc trên phải */}
          <img
            src={`${JMII_DECOR_DIR}/flying-crane-top.png`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-2 z-40 w-[108px] drop-shadow"
          />

          {/* Cánh bướm vỗ nhẹ */}
          <img
            src={`${JMII_DECOR_DIR}/${isHongLien ? 'butterfly-flap-emerald.gif' : 'butterfly-flap-white-l.gif'}`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -left-2 top-16 z-40 w-11"
            style={{ filter: butterflyCssFilter }}
          />

          {/* Hoa sen nở ôm hai góc đáy phong bì */}
          <img
            src={mainFlowerSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -left-5 z-40 w-[126px] drop-shadow"
          />
          <img
            src={secondaryFlowerSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 bottom-12 z-10 w-[96px] drop-shadow"
          />

          {/* Lòng sau phong bì linen */}
          <img
            src={`${JMII_DECOR_DIR}/linen-env-back.png`}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-1/2 w-[94%] -translate-x-1/2 transition-all duration-700 ease-out ${
              isOpeningOrLater ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          />

          <div className="relative w-full" style={{ aspectRatio: '871 / 550' }}>
            <div
              aria-hidden="true"
              className="absolute inset-x-1 inset-y-0 rounded-sm bg-[#E5DEC9] shadow-[0_20px_44px_rgba(62,32,24,0.22)]"
            />

            {/* Tấm thiệp thuỷ mặc bên trong trượt lên khi mở nắp */}
            <div
              className={`pointer-events-none absolute inset-x-10 bottom-3 z-10 flex flex-col items-center justify-center px-4 py-4 text-center shadow-xl transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-16 opacity-100'
                  : 'translate-y-2 opacity-0'
              }`}
              style={{
                height: '108%',
                backgroundImage: `url("${insertCardBgUrl}")`,
                backgroundSize: 'cover',
                color: primaryColor,
                transitionDelay: isOpeningOrLater ? '160ms' : '0ms',
              }}
            >
              <p className="text-[9px] uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                THIỆP BÁO HỶ
              </p>
              <p className="mt-2 text-[20px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                {brideShort}
              </p>
              <p className="my-1 text-base leading-none" style={{ fontFamily: JMII_FONTS.arcittya }}>
                &amp;
              </p>
              <p className="text-[20px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                {groomShort}
              </p>
            </div>

            {/* Thân trước phong bì linen */}
            <img
              src={`${JMII_DECOR_DIR}/linen-env-front.png`}
              alt=""
              className="pointer-events-none relative z-20 h-full w-full object-fill"
            />

            {/* Nắp phong bì lụa đỏ son (Hồng Liên) hoặc ngà thanh tịnh (Bạch Liên) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 origin-top transition-all duration-700 ease-out ${
                isOpeningOrLater ? 'z-10 opacity-0' : 'z-30 opacity-100'
              }`}
              style={{
                height: '64%',
                transform: isOpeningOrLater ? 'rotateX(170deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className="h-full w-full shadow-[0_8px_18px_rgba(48,20,16,0.24)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: flapGradient,
                }}
              />
            </div>

            {/* Ấn sáp chữ Hỷ vàng (Hồng Liên) hoặc Hoa Sen xanh ngọc (Bạch Liên) */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào dấu sáp để mở thiệp"
              className={`absolute left-1/2 top-[57%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-amber-200/45 animate-ping"
              />
              <img
                src={waxSealSrc}
                alt="Dấu sáp mở thiệp"
                className="relative h-[72px] w-[72px] object-contain drop-shadow-[0_8px_16px_rgba(32,16,12,0.38)]"
              />
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <p
            className="text-[26px] leading-tight"
            style={{ fontFamily: JMII_FONTS.ecatherina }}
          >
            {brideShort} &amp; {groomShort}
          </p>
          <p
            className="mt-1 text-xs font-semibold tracking-[0.24em] opacity-85"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.2em] opacity-70"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. RED WINE — LỤA TRẮNG KIM TUYẾN RƠI, PHONG BÌ ĐỎ RƯỢU BẠCH QUẢ & PHOTOBOOTH
 * ========================================================================== */
export interface RedWineGinkgoCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  photoboothA: string;
  photoboothB: string;
}

export function RedWineGinkgoCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  photoboothA,
  photoboothB,
}: RedWineGinkgoCoverProps) {
  const { stage, isOpeningOrLater, trigger } = useStagedOpen(onOpen, 960, 340);

  if (isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp Red Wine"
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(34, 4, 8, 0.58)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-6 py-9 sm:h-[92vh] sm:max-h-[830px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: '#FAF7F5',
          backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
          backgroundSize: 'cover',
          color: '#670202',
        }}
      >
        {/* Hiệu ứng kim tuyến rơi dịu nhẹ trên nền lụa */}
        <img
          src={`${JMII_NEXT6_DECOR_DIR}/sparkle-fall.gif`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-multiply"
        />

        {/* Họa tiết lá bạch quả nét mảnh hai góc */}
        <img
          src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-outline.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-4 w-[195px] opacity-60"
        />
        <img
          src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-corner.png`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 w-[195px] opacity-45"
        />

        {/* Cụm tiêu đề Save the Date & Khách mời */}
        <div className="relative z-20 mt-3 text-center">
          <div className="inline-flex items-baseline gap-2">
            <span className="text-[32px] leading-none" style={{ fontFamily: JMII_FONTS.britishGreen }}>
              SAVE
            </span>
            <span className="text-[30px] leading-none" style={{ fontFamily: JMII_FONTS.bengoda }}>
              the
            </span>
            <span className="text-[32px] leading-none" style={{ fontFamily: JMII_FONTS.britishGreen }}>
              DATE
            </span>
          </div>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.24em] text-[#670202]/75"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            THÂN MỜI KHÁCH QUÝ
          </p>
          <p
            className="mt-1 text-[28px] leading-tight text-[#670202]"
            style={{ fontFamily: JMII_FONTS.ecatherina }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Phong bì đỏ rượu dập nổi lá bạch quả & dải ảnh đen trắng trượt ra */}
        <div className="relative z-20 my-auto flex w-full max-w-[332px] items-center justify-center py-8">
          {/* Dải ảnh photobooth đen trắng trượt chéo lên khi mở */}
          <div
            className={`pointer-events-none absolute left-6 top-0 z-10 w-[124px] -rotate-6 bg-white p-1.5 shadow-[0_16px_32px_rgba(0,0,0,0.28)] transition-all duration-700 ease-out ${
              isOpeningOrLater
                ? '-translate-y-8 opacity-100'
                : 'translate-y-10 scale-90 opacity-0'
            }`}
          >
            <div className="space-y-1">
              <img src={photoboothA} alt="" className="aspect-square w-full object-cover grayscale" />
              <img src={photoboothB} alt="" className="aspect-square w-full object-cover grayscale" />
            </div>
          </div>

          <div
            className={`relative z-20 w-full transition-transform duration-700 ease-out ${
              isOpeningOrLater ? 'translate-y-3 rotate-1' : 'rotate-0'
            }`}
          >
            <img
              src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-env.png`}
              alt="Phong bì đỏ rượu dập nổi lá bạch quả"
              className="w-full object-contain drop-shadow-[0_22px_38px_rgba(74,4,10,0.38)]"
            />

            {/* Dấu sáp vàng ở tâm nắp phong bì đỏ rượu */}
            <button
              type="button"
              onClick={trigger}
              aria-label="Chạm vào dấu sáp vàng để mở thiệp"
              className={`absolute left-1/2 top-[54%] z-30 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#670202] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-amber-200/45 animate-ping"
              />
              <img
                src={`${JMII_DECOR_DIR}/gold-wax-seal.png`}
                alt="Dấu sáp mở thiệp"
                className="relative h-[70px] w-[70px] object-contain drop-shadow-[0_8px_18px_rgba(20,0,2,0.52)]"
              />
            </button>
          </div>
        </div>

        {/* Chân trang */}
        <div className="relative z-20 mb-2 text-center">
          <p
            className="text-[28px] leading-tight text-[#670202]"
            style={{ fontFamily: JMII_FONTS.ecatherina }}
          >
            {groomShort} &amp; {brideShort}
          </p>
          <p
            className="mt-1 text-sm tracking-[0.24em] text-[#670202]/85"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-2.5 text-[10.5px] uppercase tracking-[0.2em] text-[#670202]/70"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}
