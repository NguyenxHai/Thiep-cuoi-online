'use client';

import { useEffect, useRef, useState } from 'react';
import { JMII_DECOR_DIR, JMII_FONTS, formatJmiiDateDots } from './jmii-presets';

interface JmiiPeonyPeelCurtainProps {
  ready: boolean;
}

/**
 * Lớp phủ hoa mẫu đơn trắng tách mở tự động khi vào thiệp Royal Ivory (không khóa thao tác cuộn).
 */
export function JmiiPeonyPeelCurtain({ ready }: JmiiPeonyPeelCurtainProps) {
  const [hidden, setHidden] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!ready) {
      return undefined;
    }
    const fadeTimer = window.setTimeout(() => setFading(true), 1750);
    const removeTimer = window.setTimeout(() => setHidden(true), 2450);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [ready]);

  if (hidden) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 z-30 h-[660px] overflow-hidden transition-opacity duration-700 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={`${JMII_DECOR_DIR}/peony-open-curtain.gif`}
        alt=""
        className="h-full w-full object-cover"
      />
    </div>
  );
}

interface JmiiSealedEnvelopeCoverProps {
  variant: 'ruby' | 'olive' | 'lotus';
  guestName: string;
  weddingDate: string;
  isOpen: boolean;
  onOpen: () => void;
}

/**
 * Màn hình bìa phong bì đóng dấu sáp tương tác cho Ruby Calla, Olive Calla và Lotus Grace.
 */
export function JmiiSealedEnvelopeCover({
  variant,
  guestName,
  weddingDate,
  isOpen,
  onOpen,
}: JmiiSealedEnvelopeCoverProps) {
  const [flashing, setFlashing] = useState(false);

  if (isOpen) {
    return null;
  }

  const formattedDate = weddingDate.includes('.') ? weddingDate : formatJmiiDateDots(weddingDate);

  const isRuby = variant === 'ruby';
  const isOlive = variant === 'olive';
  const textColor = isRuby ? '#7B1212' : '#FFFFFF';
  const envelopeSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-env-closed.png`
    : `${JMII_DECOR_DIR}/cream-lace-env-closed.png`;
  const waxSealSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-wax-seal.png`
    : isOlive
      ? `${JMII_DECOR_DIR}/olive-wax-seal.png`
      : `${JMII_DECOR_DIR}/lotus-wax-seal.png`;

  function handleTriggerOpen() {
    if (flashing) {
      return;
    }
    if (isOlive || variant === 'lotus') {
      setFlashing(true);
      window.setTimeout(() => {
        onOpen();
      }, 620);
      return;
    }
    onOpen();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở thiệp cưới"
      onClick={handleTriggerOpen}
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-black/55 p-0 sm:p-4 backdrop-blur-[2px]"
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-5 py-12 sm:h-[92vh] sm:max-h-[820px] sm:rounded-[28px] sm:shadow-2xl"
        style={
          isRuby
            ? {
                backgroundColor: '#F7F6F4',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
                backgroundSize: 'cover',
              }
            : isOlive
              ? {
                  backgroundColor: '#252E1E',
                  backgroundImage: `url("${JMII_DECOR_DIR}/olive-oil-cover.jpg")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : {
                  backgroundColor: '#1E3130',
                  backgroundImage: `linear-gradient(rgba(10,18,16,0.38), rgba(10,18,16,0.38)), url("${JMII_DECOR_DIR}/monet-lotus-pond.jpg")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
        }
      >
        {/* Viền ren dập nổi cho bìa Ruby Calla */}
        {isRuby && (
          <>
            <img
              src={`${JMII_DECOR_DIR}/emboss-corner-lace.png`}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-90"
            />
            <img
              src={`${JMII_DECOR_DIR}/emboss-corner-lace.png`}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full rotate-180 opacity-90"
            />
          </>
        )}

        {/* Dòng kính mời cá nhân hóa phía trên */}
        <div className="relative z-10 mt-6 text-center" style={{ color: textColor }}>
          <p
            className="text-[22px] tracking-[0.14em] sm:text-[26px]"
            style={{ fontFamily: JMII_FONTS.hastegi }}
          >
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <p
            className="mt-2 break-words text-[34px] leading-tight sm:text-[38px]"
            style={{ fontFamily: JMII_FONTS.hoaTay }}
          >
            {guestName || 'Quý Khách'}
          </p>
        </div>

        {/* Khối phong bì đóng nắp + dấu sáp + hoa trang trí */}
        <div className="relative z-10 my-auto flex w-full max-w-[350px] items-center justify-center">
          {/* Hoa góc trái dưới & phải trên */}
          {isRuby && (
            <>
              <img
                src={`${JMII_DECOR_DIR}/ruby-calla-bouquet-right.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -top-12 z-20 w-[112px] drop-shadow-md"
              />
              <img
                src={`${JMII_DECOR_DIR}/ruby-calla-bouquet-left.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-7 z-20 w-[140px] drop-shadow-lg"
              />
            </>
          )}

          {isOlive && (
            <>
              <img
                src={`${JMII_DECOR_DIR}/olive-calla-bouquet-left.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-6 -top-12 z-20 w-[135px] drop-shadow-lg"
              />
              <img
                src={`${JMII_DECOR_DIR}/olive-calla-bouquet-right.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-5 z-20 w-[145px] drop-shadow-lg"
              />
            </>
          )}

          {variant === 'lotus' && (
            <>
              <img
                src={`${JMII_DECOR_DIR}/pink-lotus-bud.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-5 -top-14 z-10 w-[116px] drop-shadow-md"
              />
              <img
                src={`${JMII_DECOR_DIR}/pink-lotus-pearl.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-4 z-20 w-[136px] drop-shadow-lg"
              />
            </>
          )}

          {/* Phong bì chính */}
          <div className="relative w-full">
            <img
              src={envelopeSrc}
              alt="Phong bì thiệp cưới"
              className="w-full select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
            />

            {/* Nút dấu sáp giữa phong bì */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleTriggerOpen();
              }}
              aria-label="Chạm vào dấu sáp để mở thiệp"
              className="absolute left-1/2 top-[53%] z-30 -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <img
                src={waxSealSrc}
                alt="Dấu sáp niêm phong"
                className="animate-jmii-pulse h-[66px] w-[66px] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]"
              />
              <img
                src={`${JMII_DECOR_DIR}/tap-hand.png`}
                alt=""
                aria-hidden="true"
                className="animate-jmii-tap pointer-events-none absolute -bottom-4 -right-5 h-[44px] w-[44px] object-contain drop-shadow"
              />
            </button>
          </div>
        </div>

        {/* Ngày cưới dưới cùng */}
        <div className="relative z-10 mb-6 text-center" style={{ color: textColor }}>
          <p
            className="text-[26px] tracking-[0.14em]"
            style={{ fontFamily: JMII_FONTS.hastegi }}
          >
            {formattedDate}
          </p>
        </div>

        {/* Lớp lóa sáng trắng chuyển trang */}
        {flashing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-50 bg-white"
            style={{ animation: 'jmii-flash-reveal 600ms ease-in forwards' }}
          />
        )}
      </div>
    </div>
  );
}

interface JmiiFrostedMirrorCoverProps {
  couplePhotoUrl: string;
  weddingDate: string;
  isOpen: boolean;
  onOpen: () => void;
}

interface SparkPoint {
  id: number;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

/**
 * Màn hình bìa gương đồng cổ điển phủ sương mờ tương tác "CHẠM & KÉO" cho Golden Hour.
 */
export function JmiiFrostedMirrorCover({
  couplePhotoUrl,
  weddingDate,
  isOpen,
  onOpen,
}: JmiiFrostedMirrorCoverProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mirrorBoxRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const completedRef = useRef(false);
  const sparkIdRef = useRef(0);

  const [isCleared, setIsCleared] = useState(false);
  const [touchHalo, setTouchHalo] = useState<{ x: number; y: number } | null>(null);
  const [sparks, setSparks] = useState<SparkPoint[]>([]);
  const [flashing, setFlashing] = useState(false);

  const formattedDate = formatJmiiDateDots(weddingDate);

  useEffect(() => {
    if (isOpen) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    canvas.width = 270;
    canvas.height = 350;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const grad = ctx.createRadialGradient(135, 165, 25, 135, 175, 200);
    grad.addColorStop(0, 'rgba(247, 244, 234, 0.56)');
    grad.addColorStop(1, 'rgba(232, 224, 204, 0.72)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Tạo hiệu ứng hơi sương li ti trên mặt gương
    for (let i = 0; i < 60; i += 1) {
      const px = (i * 53) % canvas.width;
      const py = (i * 97) % canvas.height;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, (i % 5) + 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [isOpen]);

  if (isOpen) {
    return null;
  }

  function triggerOpenSequence() {
    if (flashing) {
      return;
    }
    setFlashing(true);
    window.setTimeout(() => {
      onOpen();
    }, 600);
  }

  function spawnSpark(relX: number, relY: number) {
    sparkIdRef.current += 1;
    const id = sparkIdRef.current;
    const sx = ((id % 7) - 3) * 8;
    const sy = -10 - (id % 5) * 4;
    setSparks((prev) => [...prev.slice(-10), { id, x: relX, y: relY, sx, sy }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((item) => item.id !== id));
    }, 650);
  }

  function wipeAtClientPoint(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    const box = mirrorBoxRef.current;
    if (!canvas || !box) {
      return;
    }

    const rect = box.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    setTouchHalo({ x: relX, y: relY });

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const cx = (relX / rect.width) * canvas.width;
    const cy = (relY / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const brush = ctx.createRadialGradient(cx, cy, 8, cx, cy, 44);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(0.65, 'rgba(0,0,0,0.85)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 3 === 0) {
      spawnSpark(relX, relY);
    }

    if (!completedRef.current && strokeCountRef.current >= 28) {
      completedRef.current = true;
      setIsCleared(true);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lau sương trên gương để mở thiệp"
      onClick={() => {
        if (isCleared) {
          triggerOpenSequence();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/55 p-0 sm:p-4 backdrop-blur-[2px]"
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-5 py-11 sm:h-[92vh] sm:max-h-[820px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: '#F7F6F4',
          backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
          backgroundSize: 'cover',
        }}
      >
        <div className="relative z-10 mt-3 text-center" style={{ color: '#846B3E' }}>
          <p
            className="text-[35px] leading-tight sm:text-[38px]"
            style={{ fontFamily: JMII_FONTS.ecatherina }}
          >
            Celebrate Love
          </p>
          <p
            className="mt-0.5 text-[24px] tracking-[0.16em]"
            style={{ fontFamily: JMII_FONTS.hastegi }}
          >
            WITH US
          </p>
        </div>

        {/* Khung gương đồng oval tương tác */}
        <div
          ref={mirrorBoxRef}
          onPointerDown={(e) => {
            if (isCleared) {
              triggerOpenSequence();
              return;
            }
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            wipeAtClientPoint(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current || isCleared) {
              return;
            }
            wipeAtClientPoint(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
            setTouchHalo(null);
          }}
          className="relative z-10 my-auto h-[350px] w-[270px] cursor-grab select-none touch-none active:cursor-grabbing"
        >
          {/* Ảnh cặp đôi trong gương */}
          <div className="absolute inset-[22px] overflow-hidden rounded-[50%] bg-[#EAE4D8]">
            <img
              src={couplePhotoUrl}
              alt="Ảnh cặp đôi trong gương"
              className="h-full w-full object-cover"
            />
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
                isCleared ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            />
          </div>

          {/* Khung gương đồng cổ */}
          <img
            src={`${JMII_DECOR_DIR}/gold-oval-mirror.png`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none relative z-20 h-full w-full object-contain drop-shadow-[0_14px_22px_rgba(105,78,31,0.24)]"
          />

          {/* Vòng sáng khi chạm & hạt lấp lánh */}
          {touchHalo && !isCleared && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-30 h-16 w-16 rounded-full border border-white/80 bg-white/30 blur-[2px]"
              style={{
                left: touchHalo.x,
                top: touchHalo.y,
                animation: 'jmii-touch-pulse 0.8s ease-in-out infinite',
              }}
            />
          )}

          {sparks.map((spark) => (
            <span
              key={spark.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-30 h-2.5 w-2.5 rounded-full bg-[#FFFDF2] shadow-[0_0_8px_#FFD685]"
              style={{
                left: spark.x,
                top: spark.y,
                ['--sx' as string]: `${spark.sx}px`,
                ['--sy' as string]: `${spark.sy}px`,
                animation: 'jmii-sparkle-fade 650ms ease-out forwards',
              }}
            />
          ))}

          {/* Dòng hướng dẫn giữa gương */}
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-30 -translate-y-1/2 text-center">
            <span
              className="inline-block rounded-full bg-black/35 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-[2px]"
            >
              {isCleared ? 'Chạm để tiếp tục' : 'Chạm & kéo'}
            </span>
          </div>
        </div>

        {/* Ngày cưới & nút mở nhanh cho khách bấm trực tiếp */}
        <div className="relative z-10 mb-3 flex flex-col items-center gap-3 text-center">
          <p
            className="text-[26px] tracking-[0.14em]"
            style={{ fontFamily: JMII_FONTS.hastegi, color: '#907053' }}
          >
            {formattedDate}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerOpenSequence();
            }}
            className="rounded-full border border-[#8D8062]/45 bg-white/80 px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#694E1F] shadow-sm transition hover:bg-[#8D8062] hover:text-white"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            {isCleared ? 'Mở thiệp ngay' : 'Mở thiệp'}
          </button>
        </div>

        {flashing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-50 bg-white"
            style={{ animation: 'jmii-flash-reveal 600ms ease-in forwards' }}
          />
        )}
      </div>
    </div>
  );
}

export interface PinkLoveEnvelopeCoverProps {
  isOpen: boolean;
  onOpen: () => void;
  guestName: string;
  formattedDate: string;
  groomShort: string;
  brideShort: string;
  envPhotoL: string;
  envPhotoR: string;
}

/**
 * Phong bì mở thiệp tương tác thiết kế riêng cho Pink Love:
 * giữ nguyên nền giấy thạch cao, cành hoa lan hồng, phong bì nghiêng và dấu sáp hoa đồng bộ với thiệp bên trong.
 */
export function PinkLoveEnvelopeCover({
  isOpen,
  onOpen,
  guestName,
  formattedDate,
  groomShort,
  brideShort,
  envPhotoL,
  envPhotoR,
}: PinkLoveEnvelopeCoverProps) {
  const [stage, setStage] = useState<'idle' | 'opening' | 'fading'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  if (isOpen) {
    return null;
  }

  function handleOpen() {
    if (stage !== 'idle') {
      return;
    }
    setStage('opening');
    timersRef.current.push(
      window.setTimeout(() => setStage('fading'), 880),
      window.setTimeout(() => onOpen(), 1260),
    );
  }

  const isOpeningOrLater = stage !== 'idle';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-350 ${
        stage === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'rgba(28, 22, 24, 0.45)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-between overflow-hidden px-5 py-9 sm:h-[92vh] sm:max-h-[820px] sm:rounded-[28px] sm:shadow-2xl"
        style={{
          backgroundColor: '#F5F4F0',
          backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
          backgroundSize: 'cover',
          color: '#364619',
        }}
      >
        {/* Tiêu đề & tên khách mời */}
        <div className="relative z-20 mt-2 text-center">
          <p
            className="text-[11px] uppercase tracking-[0.24em] text-[#8F3A4E]"
            style={{ fontFamily: JMII_FONTS.ebGaramond }}
          >
            TRÂN TRỌNG KÍNH MỜI
          </p>
          <p
            className="mt-1.5 font-serif text-[26px] italic font-medium leading-tight text-[#364619]"
            style={{ fontFamily: JMII_FONTS.ebGaramond }}
          >
            {guestName || 'Quý khách'}
          </p>
          <p
            className="mt-1 text-[38px] leading-none text-[#364619] sm:text-[42px]"
            style={{ fontFamily: JMII_FONTS.bohemeFloral }}
          >
            For our special day!
          </p>
        </div>

        {/* Phong bì hoa lan hồng đóng kín có nắp gập 3D & dấu sáp hoa */}
        <div
          className="relative z-10 my-auto flex w-full max-w-[330px] -rotate-[1.5deg] items-end justify-center pt-16"
          style={{ perspective: '1000px' }}
        >
          {/* Hoa lan hồng trang trí hai bên phong bì */}
          <img
            src={`${JMII_DECOR_DIR}/pink-orchid-left.png`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 -left-5 z-30 w-[112px] drop-shadow-md"
          />
          <img
            src={`${JMII_DECOR_DIR}/pink-orchid-right.png`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-2 z-30 w-[84px] drop-shadow"
          />

          {/* Lòng phong bì vẽ bầu trời mây (lộ dần khi mở nắp) */}
          <img
            src={`${JMII_DECOR_DIR}/pink-env-back.png`}
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-0 w-full transition-all duration-700 ease-out ${
              isOpeningOrLater ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          />

          {/* Khung túi phong bì chính tỉ lệ chuẩn của pink-env-front */}
          <div className="relative w-full" style={{ aspectRatio: '785 / 550' }}>
            {/* Lớp nền sau khi chưa mở để giữ khối hộp đồng nhất */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-b-sm bg-[#DDD7C8] shadow-[0_18px_40px_rgba(68,52,42,0.18)]"
            />

            {/* Hai khung ảnh kỷ niệm trượt dần lên khi nắp phong bì bật mở */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-end justify-center transition-all duration-700 ease-out ${
                isOpeningOrLater
                  ? '-translate-y-12 scale-100 opacity-100'
                  : 'translate-y-6 scale-90 opacity-0'
              }`}
              style={{ transitionDelay: isOpeningOrLater ? '180ms' : '0ms' }}
            >
              <div className="-mr-4 -rotate-6 border-4 border-white bg-white shadow-lg">
                <img src={envPhotoL} alt="" className="h-[118px] w-[92px] object-cover" />
              </div>
              <div className="rotate-6 border-4 border-white bg-white shadow-xl">
                <img src={envPhotoR} alt="" className="h-[140px] w-[110px] object-cover" />
              </div>
            </div>

            {/* Thân trước phong bì giấy cotton vân nổi */}
            <img
              src={`${JMII_DECOR_DIR}/pink-env-front.png`}
              alt="Phong bì Pink Love"
              className="pointer-events-none relative z-20 h-full w-full object-fill"
            />

            {/* Nắp phong bì gập xuống khi đóng và lật ngược lên trên khi mở */}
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
                className="h-full w-full shadow-[0_6px_14px_rgba(74,58,48,0.16)]"
                style={{
                  clipPath: 'polygon(0% 0%, 100% 0%, 50% 96%)',
                  background: 'linear-gradient(170deg, #EBE6D9 0%, #DFD9C9 60%, #D5CEBC 100%)',
                  borderTop: '1px solid rgba(255,255,255,0.65)',
                }}
              />
            </div>

            {/* Nút dấu sáp hoa tương tác ở điểm gài phong bì */}
            <button
              type="button"
              onClick={handleOpen}
              aria-label="Chạm vào dấu sáp để mở thiệp"
              className={`absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F3A4E] ${
                isOpeningOrLater
                  ? 'pointer-events-none scale-125 opacity-0'
                  : 'hover:scale-105 active:scale-95'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-[#8F3A4E]/30 animate-ping"
              />
              <img
                src={`${JMII_DECOR_DIR}/pink-wax-olive.png`}
                alt="Dấu sáp niêm phong"
                className="relative h-[74px] w-[74px] object-contain drop-shadow-[0_6px_14px_rgba(72,22,34,0.34)] sm:h-[82px] sm:w-[82px]"
              />
            </button>
          </div>
        </div>

        {/* Tên cô dâu chú rể, ngày cưới & chỉ dẫn chạm */}
        <div className="relative z-20 mb-2 text-center">
          <p
            className="text-[22px] font-medium tracking-[0.04em] text-[#364619]"
            style={{ fontFamily: JMII_FONTS.ebGaramond }}
          >
            {groomShort} &amp; {brideShort}
          </p>
          <p
            className="mt-1 text-lg tracking-[0.2em] text-[#8F3A4E]"
            style={{ fontFamily: JMII_FONTS.ebGaramond }}
          >
            {formattedDate}
          </p>
          <p
            className="mt-2.5 text-[11px] uppercase tracking-[0.2em] text-[#5B564C]"
            style={{ fontFamily: JMII_FONTS.lora }}
          >
            Chạm vào dấu sáp để mở thiệp
          </p>
        </div>
      </div>
    </div>
  );
}
