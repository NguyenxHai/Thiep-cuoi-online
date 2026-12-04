'use client';

import { useState } from 'react';
import { JMII_FONTS, JMII_NEXT6_DECOR_DIR } from './jmii-presets';

export interface JmiiVerticalLinenCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  linenBgSrc: string;
  waxSealSrc: string;
  textColor: string;
  subTextColor?: string;
  extraCordSrc?: string;
  daisyStemSrc?: string;
  showGuestLine?: boolean;
}

/**
 * Bìa gấp dọc vải lanh mở thiệp dùng cho Floral Garden, Autumn và Việt Hoàng.
 */
export function JmiiVerticalLinenCover({
  isOpen,
  onOpen,
  guestName,
  linenBgSrc,
  waxSealSrc,
  textColor,
  subTextColor,
  extraCordSrc,
  daisyStemSrc,
  showGuestLine = true,
}: JmiiVerticalLinenCoverProps) {
  const [closing, setClosing] = useState(false);

  if (isOpen) return null;

  const handleOpen = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onOpen();
    }, 340);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới"
      onClick={handleOpen}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-black/55 backdrop-blur-[2px] transition-opacity duration-300 sm:p-4 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col justify-between overflow-hidden px-7 py-12 sm:h-[92vh] sm:max-h-[840px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundImage: `url("${linenBgSrc}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: textColor,
        }}
      >
        {/* Phần chữ Save the date & Thân mời góc trái */}
        <div className="relative z-20 max-w-[240px] text-left">
          <p
            className="text-[64px] leading-[0.82]"
            style={{ fontFamily: JMII_FONTS.silenter, color: textColor }}
          >
            Save
          </p>
          <p
            className="mt-2 text-[25px] tracking-[0.14em]"
            style={{ fontFamily: JMII_FONTS.ergisa, color: textColor }}
          >
            THE DATE
          </p>

          {showGuestLine && (
            <div className="mt-5">
              <p
                className="text-[13px] tracking-[0.16em]"
                style={{ fontFamily: JMII_FONTS.lora, color: subTextColor || textColor }}
              >
                THÂN MỜI:
              </p>
              <p
                className="mt-1.5 min-h-[28px] border-b pb-1 text-[22px] leading-tight"
                style={{
                  fontFamily: JMII_FONTS.anisa,
                  color: subTextColor || textColor,
                  borderColor: `${textColor}99`,
                }}
              >
                {guestName || 'Quý Khách'}
              </p>
            </div>
          )}
        </div>

        {/* Dây thừng vàng ngang giữa (Floral Garden) hoặc hoa cúc khô (Autumn) */}
        {extraCordSrc && (
          <img
            src={extraCordSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[46%] z-10 w-full -translate-y-1/2 object-cover"
          />
        )}

        {daisyStemSrc && (
          <img
            src={daisyStemSrc}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-[29%] z-10 w-[190px] opacity-95"
          />
        )}

        {/* Dấu sáp niêm phong bấm mở */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpen();
          }}
          aria-label="Chạm vào dấu sáp để mở thiệp"
          className="absolute left-[61%] top-[46%] z-30 -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <img
            src={waxSealSrc}
            alt="Dấu sáp niêm phong"
            className="animate-jmii-pulse h-[96px] w-[96px] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
          />
          <img
            src={`${JMII_NEXT6_DECOR_DIR}/hand-pointer-white.png`}
            alt=""
            aria-hidden="true"
            className="animate-jmii-tap pointer-events-none absolute -bottom-3 -right-4 h-[46px] w-[46px] object-contain drop-shadow"
          />
        </button>

        <p
          className="relative z-20 self-center text-center text-[11px] uppercase tracking-[0.22em] opacity-75"
          style={{ fontFamily: JMII_FONTS.lora, color: textColor }}
        >
          Chạm vào dấu sáp để mở thiệp
        </p>
      </div>
    </div>
  );
}

export interface JmiiCottonEnvelopeCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  paperBgSrc: string;
  paperBgColor?: string;
  envelopeSrc: string;
  waxSealSrc: string;
  waxSealTopClassName?: string;
  accentColor: string;
  topLeftFlorals?: { src: string; className: string }[];
  bottomRightFlorals?: { src: string; className: string }[];
}

/**
 * Bìa giấy cotton dập nổi kèm phong bì đóng dấu sáp dùng cho Thành Đạt, Pearl Orchid và các mẫu đồng bộ phong bì Jmii.
 */
export function JmiiCottonEnvelopeCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  paperBgSrc,
  paperBgColor = '#FAF9F6',
  envelopeSrc,
  waxSealSrc,
  waxSealTopClassName = 'top-[60%]',
  accentColor,
  topLeftFlorals = [],
  bottomRightFlorals = [],
}: JmiiCottonEnvelopeCoverProps) {
  const [flashing, setFlashing] = useState(false);

  if (isOpen) return null;

  const handleOpen = () => {
    if (flashing) return;
    setFlashing(true);
    window.setTimeout(() => {
      onOpen();
    }, 360);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới"
      onClick={handleOpen}
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-black/55 backdrop-blur-[2px] sm:p-4"
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-6 py-12 sm:h-[92vh] sm:max-h-[820px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: paperBgColor,
          backgroundImage: `url("${paperBgSrc}")`,
          backgroundSize: 'cover',
          color: accentColor,
        }}
      >
        <div className="relative z-10 mt-6 w-full max-w-[300px] text-center">
          <p
            className="text-sm uppercase tracking-[0.2em]"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            TRÂN TRỌNG KÍNH MỜI:
          </p>
          <p
            className="mt-3 border-b pb-1.5 text-[28px] leading-tight"
            style={{
              fontFamily: JMII_FONTS.beyond,
              borderColor: `${accentColor}66`,
            }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Khối phong bì đóng + hoa hai góc */}
        <div className="relative z-10 my-auto flex w-full max-w-[340px] items-center justify-center">
          {topLeftFlorals.map((item, idx) => (
            <img
              key={idx}
              src={item.src}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute z-20 object-contain drop-shadow ${item.className}`}
            />
          ))}

          <div className="relative w-full">
            <img
              src={envelopeSrc}
              alt="Phong bì thiệp cưới"
              className="w-full select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.16)]"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              aria-label="Chạm vào dấu sáp để mở thiệp"
              className={`absolute left-1/2 ${waxSealTopClassName} z-30 -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700`}
            >
              <img
                src={waxSealSrc}
                alt="Dấu sáp niêm phong"
                className="animate-jmii-pulse h-[64px] w-[64px] object-contain drop-shadow-md"
              />
              <img
                src={`${JMII_NEXT6_DECOR_DIR}/hand-pointer-white.png`}
                alt=""
                aria-hidden="true"
                className="animate-jmii-tap pointer-events-none absolute -bottom-3 -right-4 h-[42px] w-[42px] object-contain drop-shadow"
              />
            </button>
          </div>

          {bottomRightFlorals.map((item, idx) => (
            <img
              key={idx}
              src={item.src}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute z-20 object-contain drop-shadow ${item.className}`}
            />
          ))}
        </div>

        <div className="relative z-10 mb-4 text-center">
          <p
            className="text-[26px] tracking-[0.16em]"
            style={{ fontFamily: JMII_FONTS.hastegi }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-1 text-[11px] uppercase tracking-[0.2em] opacity-70"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp để mở thiệp
          </p>
        </div>

        {flashing && (
          <div className="pointer-events-none absolute inset-0 z-40 animate-[jmii-flash-reveal_0.36s_ease-out_forwards] bg-white" />
        )}
      </div>
    </div>
  );
}
