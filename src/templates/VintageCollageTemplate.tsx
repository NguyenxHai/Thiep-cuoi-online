'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import {
  BotanicalLineSprig,
  CurvedSketchArrow,
  DoubleHappinessClosingArt,
  FilmstripNegativeOverlay,
  KraftRulerColumn,
  KraftTapeHeading,
  MetalBinderClip,
  MetalPaperclip,
  RedPushpinSticker,
  TornPaperEdge,
  VintageMapCard,
  WatercolorHeartMark,
} from '@/components/wedding/VintageCollageArtwork';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type {
  RenderedWeddingPayload,
  ResolvedWeddingTheme,
} from '@/services/wedding-renderer.service';
import type { AlbumPhoto, PersonProfile, WeddingEventDetail } from '@/types/wedding.types';
import type { PublicWishDto } from '@/types/wish.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { PHOTO_SETS } from '@/utils/photo-sets';
import { isCustomCouplePhotoUrl } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface VintageCollageTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

interface BurstHeartItem {
  id: number;
  offsetX: number;
  size: number;
  delayMs: number;
}

const WEEKDAY_NAMES_VN = [
  'CHỦ NHẬT',
  'THỨ 2',
  'THỨ 3',
  'THỨ 4',
  'THỨ 5',
  'THỨ 6',
  'THỨ 7',
];

const FALLBACK_FLOAT_WISHES: Array<{ guest_name: string; message: string }> = [
  { guest_name: 'Chính', message: 'Chúc hai bạn trăm năm hạnh phúc!' },
  { guest_name: 'Linh', message: 'Đồng tâm đồng lòng, xây đắp tổ ấm thịnh vượng!' },
  { guest_name: 'Hà', message: 'Chúc mừng hạnh phúc đôi uyên ương!' },
  { guest_name: 'Huy', message: 'Chúc hai bạn trăm năm hạnh phúc viên mãn!' },
];

function formatParentNames(person: PersonProfile): string {
  const names = [person.father_name, person.mother_name].filter(
    (name): name is string => Boolean(name && name.trim()),
  );
  return names.join(' & ');
}

function formatDotDate(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`;
}

function getWeekdayUpper(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_NAMES_VN[dow] ?? 'CHỦ NHẬT';
}

function formatStartHourText(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}h${String(minute).padStart(2, '0')}`;
}

function resolveMapUrl(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function VintageCalendarAndCountdown({
  event,
  showCountdown = true,
  countdownLabel = '',
}: {
  event: WeddingEventDetail;
  showCountdown?: boolean;
  countdownLabel?: string;
}) {
  const calendar = useWeddingCalendar(event.solar_date);
  const { countdown, hasMounted } = useCountdownTimer(event.solar_date, event.time_range);
  const { month, year } = parseVietnamDateParts(event.solar_date);

  return (
    <div className="mt-10 flex w-full flex-col items-center">
      {/* Tờ lịch giấy kraft xoay nghiêng đánh dấu ngày trọng đại */}
      <div
        className="relative mx-auto w-[305px] max-w-full bg-[#EFECE5] px-5 pb-6 pt-5 shadow-[0_18px_36px_rgba(74,25,25,0.2)]"
        style={{
          transform: 'rotate(-5deg)',
          backgroundImage:
            'radial-gradient(rgba(107,77,54,0.06) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
          clipPath: 'polygon(1% 0%, 99% 1%, 100% 98%, 95% 100%, 4% 99%, 0% 97%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-2.5 top-5 flex flex-col justify-between"
        >
          {Array.from({ length: 6 }, (_, idx) => (
            <span
              key={idx}
              className="h-3.5 w-1.5 rounded-sm bg-[#8C7A68]/55 shadow-inner"
            />
          ))}
        </div>

        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.26em] text-[#7A2929]">
          THÁNG {month} / {year}
        </p>

        <div className="grid grid-cols-7 gap-y-2.5 pl-4 text-center text-xs font-medium text-[#5B4540]">
          {calendar.weekdayHeaders.map((dayName) => (
            <span key={dayName} className="text-[10px] font-bold uppercase text-[#913636]/75">
              {dayName}
            </span>
          ))}

          {calendar.cells.map((cell, idx) => (
            <div
              key={`${idx}-${cell.day ?? 'e'}`}
              className="relative flex h-8 items-center justify-center"
            >
              {cell.isWeddingDay && cell.day !== null && (
                <WatercolorHeartMark className="pointer-events-none absolute left-1/2 top-1/2 h-9 w-10 -translate-x-1/2 -translate-y-1/2" />
              )}
              <span
                className={`relative z-10 text-xs ${
                  cell.isWeddingDay
                    ? 'font-extrabold text-white'
                    : cell.day !== null
                      ? 'text-[#3F312E]'
                      : ''
                }`}
              >
                {cell.day ?? ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4 ô đếm ngược đỏ thẫm tròn góc dưới tờ lịch */}
      {showCountdown && (
        <div className="mt-10 w-full max-w-[330px] px-2">
          {countdownLabel && (
            <p className="mb-3 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#913636]">
              {countdownLabel}
            </p>
          )}
          <div className="grid w-full grid-cols-4 gap-2.5">
            {[
              { label: 'ngày', value: hasMounted ? countdown.days : 0 },
              { label: 'giờ', value: hasMounted ? countdown.hours : 0 },
              { label: 'phút', value: hasMounted ? countdown.minutes : 0 },
              { label: 'giây', value: hasMounted ? countdown.seconds : 0 },
            ].map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center rounded-xl bg-[#913636] py-3.5 text-[#FFFDF9] shadow-[0_10px_22px_rgba(145,54,54,0.28)]"
              >
                <span className="text-xl font-bold tabular-nums leading-none">
                  {unit.value}
                </span>
                <span className="mt-1.5 text-[11px] font-normal tracking-wide text-[#F5EDED]/95">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AutoScrollActivationSync({
  isOpened,
  onOpenedOnce,
}: {
  isOpened: boolean;
  onOpenedOnce: () => void;
}) {
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (isOpened && !triggeredRef.current) {
      triggeredRef.current = true;
      onOpenedOnce();
    }
  }, [isOpened, onOpenedOnce]);

  return null;
}

export function VintageCollageTemplate({
  payload,
  guestName,
  preferredSide,
}: VintageCollageTemplateProps) {
  const { wedding, theme: baseTheme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const theme: ResolvedWeddingTheme = useMemo(
    () => ({
      ...baseTheme,
      primary_color: '#913636',
      secondary_color: '#F4ECE2',
      background_color: '#FFFDF9',
      text_color: '#5B1F1F',
      heading_font: baseTheme.heading_font || 'Cormorant Garamond',
      body_font: baseTheme.body_font || 'Be Vietnam Pro',
      layout_variant: 'vintage-collage',
    }),
    [baseTheme],
  );

  const [selectedSide, setSelectedSide] = useState<'groom' | 'bride'>(
    preferredSide === 'bride' ? 'bride' : 'groom',
  );
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [heartCount, setHeartCount] = useState(0);
  const [burstHearts, setBurstHearts] = useState<BurstHeartItem[]>([]);
  const [wishIndex, setWishIndex] = useState(0);
  const scrollHostRef = useRef<HTMLDivElement | null>(null);
  const heartSeqRef = useRef(0);

  const groomEvent = wedding.groom_event;
  const brideEvent = wedding.bride_event ?? groomEvent;
  const activeEvent: WeddingEventDetail =
    selectedSide === 'bride' ? brideEvent : groomEvent;

  const heroPhoto = isCustomCouplePhotoUrl(wedding.cover_image_url)
    ? wedding.cover_image_url
    : '/assets/templates/vintage-collage-hero.jpg';
  const bridePhoto = isCustomCouplePhotoUrl(wedding.bride_info.avatar_url)
    ? wedding.bride_info.avatar_url
    : PHOTO_SETS.crimson.bride;
  const groomPhoto = isCustomCouplePhotoUrl(wedding.groom_info.avatar_url)
    ? wedding.groom_info.avatar_url
    : PHOTO_SETS.crimson.groom;

  const customAlbum = useMemo(() => {
    if (!isCustomCouplePhotoUrl(wedding.cover_image_url)) {
      return [];
    }
    return sorted_album
      .map((item: AlbumPhoto) => item.full_url || item.url || item.thumb_url || '')
      .filter((url) => isCustomCouplePhotoUrl(url));
  }, [sorted_album, wedding.cover_image_url]);

  const photoHeart = customAlbum[0] ?? '/assets/templates/vintage-collage-heart.jpg';
  const photoPlayful = customAlbum[1] ?? '/assets/templates/vintage-collage-playful.jpg';
  const photoClose = customAlbum[2] ?? '/assets/templates/vintage-collage-close.jpg';
  const photoWide = customAlbum[3] ?? heroPhoto;
  const photoFinal = customAlbum[4] ?? photoHeart;

  const displayWishes = useMemo(() => {
    const approved = wishes
      .filter((item: PublicWishDto) => item.message.trim().length > 0)
      .map((item) => ({ guest_name: item.guest_name, message: item.message }));
    return approved.length >= 2 ? approved : [...approved, ...FALLBACK_FLOAT_WISHES];
  }, [wishes]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWishIndex((prev) => (prev + 1) % displayWishes.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [displayWishes.length]);

  const visibleFloatWishes = useMemo(() => {
    const first = displayWishes[wishIndex % displayWishes.length];
    const second = displayWishes[(wishIndex + 1) % displayWishes.length];
    return [first, second].filter((item): item is { guest_name: string; message: string } =>
      Boolean(item),
    );
  }, [displayWishes, wishIndex]);

  useEffect(() => {
    if (!isAutoScrolling) return;

    let rafId = 0;
    const step = () => {
      const scrollable = document.documentElement;
      const host = scrollHostRef.current;
      const target =
        host && host.scrollHeight > host.clientHeight + 20 ? host : scrollable;

      if (target.scrollTop + target.clientHeight < target.scrollHeight - 4) {
        if (target === scrollable) {
          window.scrollBy(0, 0.55);
        } else {
          target.scrollTop += 0.55;
        }
        rafId = window.requestAnimationFrame(step);
      } else {
        setIsAutoScrolling(false);
      }
    };

    const delayId = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(step);
    }, 1200);

    const stopOnUserAction = () => setIsAutoScrolling(false);
    window.addEventListener('wheel', stopOnUserAction, { passive: true });
    window.addEventListener('touchstart', stopOnUserAction, { passive: true });

    return () => {
      window.clearTimeout(delayId);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnUserAction);
      window.removeEventListener('touchstart', stopOnUserAction);
    };
  }, [isAutoScrolling]);

  const enableAutoScroll = useCallback(() => {
    setIsAutoScrolling(true);
  }, []);

  const triggerHeartBurst = useCallback(() => {
    setHeartCount((prev) => prev + 1);
    const created: BurstHeartItem[] = Array.from({ length: 7 }, (_, idx) => {
      heartSeqRef.current += 1;
      return {
        id: heartSeqRef.current,
        offsetX: -48 + idx * 16 + (idx % 2 === 0 ? -5 : 5),
        size: 16 + (idx % 3) * 5,
        delayMs: idx * 70,
      };
    });
    setBurstHearts((prev) => [...prev.slice(-14), ...created]);
  }, []);

  const scrollToSection = useCallback((id: string, focusWish = false) => {
    setIsAutoScrolling(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (focusWish) {
      window.setTimeout(() => {
        const input = document.querySelector<HTMLTextAreaElement>(
          '#so-luu-but textarea',
        );
        input?.focus();
      }, 450);
    }
  }, []);

  const quickSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Mở đầu' },
    { id: 've-doi-minh', label: 'Về đôi mình' },
    { id: 'thoi-gian', label: 'Thời gian & Bản đồ' },
    { id: 'album', label: 'Khoảnh khắc' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;
  const brideParentNames = formatParentNames(wedding.bride_info);
  const groomParentNames = formatParentNames(wedding.groom_info);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened, isIntroReady }) => {
        const displayEvent = activeEvent ?? primaryEvent;
        const mapHref = resolveMapUrl(displayEvent);
        const copy = resolveWeddingCopy(wedding);
        const timelineItems = copy.timelineItems([]);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');

        return (
          <DesktopSplitInvitationLayout
            groomShortName={wedding.groom_info.short_name}
            brideShortName={wedding.bride_info.short_name}
            solarDate={displayEvent.solar_date}
            lunarDate={displayEvent.lunar_date}
            timeRange={displayEvent.time_range}
            ceremonyName={displayEvent.ceremony_name}
            sections={quickSections}
            theme={theme}
          >
            <AutoScrollActivationSync
              isOpened={isOpened}
              onOpenedOnce={enableAutoScroll}
            />

            <div
              ref={scrollHostRef}
              className="relative mx-auto w-full max-w-[440px] bg-[#E6D9C7] text-[#7A2929] shadow-[0_24px_60px_rgba(32,8,8,0.4)]"
              style={
                {
                  overflowX: 'clip',
                  fontFamily: 'var(--font-be-vietnam), sans-serif',
                } as CSSProperties
              }
            >
              {/* ==================== 1. HERO ĐỎ SON & GIẤY KRAFT XÉ RÁCH ==================== */}
              <header id="mo-dau" className="relative bg-[#913636] text-[#FFFDF9]">
                <div
                  aria-hidden="true"
                  className="vc-halftone-cream pointer-events-none absolute right-0 top-0 h-44 w-52 opacity-80"
                />
                <BotanicalLineSprig className="pointer-events-none absolute right-1 top-1 z-10 h-44 w-28" />

                <div className="relative z-20 px-5 pt-14 sm:pt-12">
                  <ScrollReveal delayMs={40} requireScroll={false} ready={isIntroReady}>
                    <p
                      className="text-4xl text-[#F7ECE6]/90 sm:text-[42px]"
                      style={{
                        fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif',
                        transform: 'rotate(-4deg)',
                      }}
                    >
                      We&apos;re Married
                    </p>
                  </ScrollReveal>

                  <ScrollReveal delayMs={140} requireScroll={false} ready={isIntroReady}>
                    <div className="mt-1 flex flex-col items-end pr-6 text-right">
                      <h1 className="text-xl font-light tracking-wider text-[#FFFDF9] sm:text-2xl">
                        {wedding.groom_info.short_name}
                      </h1>
                      <span
                        className="-my-1 pr-6 text-lg italic text-[#F5EDED]/90"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        &amp;
                      </span>
                      <h2 className="text-xl font-light tracking-wider text-[#FFFDF9] sm:text-2xl">
                        {wedding.bride_info.short_name}
                      </h2>
                    </div>
                  </ScrollReveal>
                </div>

                <div className="relative mt-9">
                  <TornPaperEdge variant="crimson-to-kraft" />

                  <div className="relative bg-[#D8C5A8] pb-3 pt-1">
                    <KraftRulerColumn className="absolute bottom-2 left-0 top-1 z-10 w-6" />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-2 z-0 max-w-[140px] select-none text-right text-xs italic leading-relaxed text-[#6E4D37]/40"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      you make my heart smile every day &amp; always...
                    </div>

                    <div className="relative z-20 mx-auto -mt-12 w-[82%] max-w-[330px]">
                      <div
                        className="vc-sticker-cutout relative overflow-hidden rounded-[22px] bg-[#913636]"
                        onClick={() => setLightboxUrl(heroPhoto)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(heroPhoto);
                        }}
                        aria-label="Xem ảnh cưới chính cỡ lớn"
                      >
                        <img
                          src={heroPhoto}
                          alt={`Ảnh cưới ${coupleTitle}`}
                          className="aspect-[3/4] w-full object-cover object-top transition duration-500 hover:scale-[1.02]"
                        />

                        <div
                          className="absolute bottom-4 left-6 right-2 z-20 px-4 py-2 text-center shadow-lg"
                          style={{
                            backgroundColor: '#8B2626',
                            transform: 'rotate(-2.5deg)',
                            clipPath:
                              'polygon(2% 6%, 98% 0%, 100% 94%, 1% 100%, 0% 45%)',
                          }}
                        >
                          <p
                            className="text-base text-[#FFFDF9]"
                            style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                          >
                            Ngàn năm chung lối — Một đời yêu em
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <TornPaperEdge variant="kraft-to-crimson" />
                </div>

                {/* Lời ngỏ viết tay nghiêng với gạch chân trắng nổi bật trên nền đỏ */}
                <div className="relative bg-[#913636] px-6 pb-8 pt-6">
                  <div
                    aria-hidden="true"
                    className="vc-halftone-cream pointer-events-none absolute bottom-0 right-0 top-4 w-44 opacity-60"
                  />

                  <ScrollReveal delayMs={220} requireScroll={false} ready={isIntroReady}>
                    <div className="relative z-10 space-y-6">
                      <div className="inline-block max-w-full" style={{ transform: 'rotate(-4deg)' }}>
                        <p className="border-b-[1.5px] border-[#FFFDF9]/90 pb-1 text-xl font-light text-[#FFFDF9] sm:text-2xl">
                          Khi bạn nhận được chiếc thiệp này
                        </p>
                      </div>

                      <div className="flex justify-end">
                        <div className="inline-block" style={{ transform: 'rotate(-2deg)' }}>
                          <p className="border-b-[1.5px] border-[#FFFDF9]/90 pb-1 text-lg font-light text-[#FFFDF9] sm:text-xl">
                            Thì đám cưới của chúng tớ...
                          </p>
                        </div>
                      </div>

                      <div className="pl-8">
                        <div className="inline-block">
                          <p className="border-b-[1.5px] border-[#FFFDF9]/90 pb-1 text-xl font-normal text-[#FFFDF9] sm:text-2xl">
                            Đã đến rất gần rồiii
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 text-center">
                        <p className="inline-block border-b-[1.5px] border-[#FFFDF9]/95 pb-1.5 text-[22px] font-normal leading-snug text-[#FFFDF9]">
                          Và đây là một chiếc thiệp mời chân thành
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>

                  <div className="relative z-10 mt-6 space-y-4 text-center text-[13px] leading-relaxed text-[#F7ECE6]/95">
                    <p>
                      {copy.heroInvite('Trân trọng mời')}{' '}
                      <strong className="font-semibold text-white">{resolvedGuestName}</strong> và gia đình
                      đến dự lễ cưới của chúng tôi. Sự hiện diện của bạn là niềm hạnh phúc lớn lao của hai gia đình!
                    </p>
                    <div className="mx-auto w-40 border-t border-dotted border-[#FFFDF9]/55 pt-3 text-xs italic text-[#F7ECE6]/85">
                      {copy.quote(
                        '“To Our Family And Friends, Thank You For Celebrating Our Special Day, Supporting Us And Sharing Our Love.”',
                      )}
                    </div>
                  </div>
                </div>
              </header>

              <TornPaperEdge variant="crimson-to-kraft" />

              {/* ==================== 2. GIỚI THIỆU CÔ DÂU & CHÚ RỂ ("ABOUT US") ==================== */}
              <section id="ve-doi-minh" className="relative bg-[#E6D9C7] pb-6 pt-3">
                <div
                  aria-hidden="true"
                  className="vc-checker-strip pointer-events-none absolute right-2 top-0 h-20 w-52 opacity-75"
                />

                <div className="relative z-10 flex items-end justify-between px-6 pt-4">
                  <KraftTapeHeading topText="ABOUT" bottomText="US" />
                  <CurvedSketchArrow className="mb-1 mr-4 h-12 w-16" />
                </div>

                {/* Cô dâu */}
                <ScrollReveal>
                  <div className="mt-6 grid grid-cols-[44%_1fr] items-center gap-3 px-4">
                    <div
                      className="vc-crimson-cutout overflow-hidden rounded-[20px] bg-[#913636]"
                      style={{ transform: 'rotate(-2deg)' }}
                      onClick={() => setLightboxUrl(bridePhoto)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(bridePhoto);
                      }}
                      aria-label="Xem ảnh cô dâu"
                    >
                      <img
                        src={bridePhoto}
                        alt={`Cô dâu ${wedding.bride_info.full_name}`}
                        className="aspect-[3/4] w-full object-cover object-top"
                      />
                    </div>

                    <div className="space-y-2.5 text-center text-[13px] leading-relaxed">
                      <p className="font-light text-[#6E2626]">
                        Tình yêu tựa ngọn gió dài,
                        <br />
                        Cuốn anh về phía em.
                        <br />
                        Băng qua biển rộng vượt ngàn núi cao,
                        <br />
                        Nơi nào có em, nơi đó là bến đỗ bình yên.
                      </p>
                      {brideParentNames && (
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#913636]">
                          Con ông bà: {brideParentNames}
                        </p>
                      )}
                    </div>
                  </div>
                </ScrollReveal>

                <div className="relative mt-6 bg-[#913636] px-6 py-4 text-[#FFFDF9]">
                  <p className="text-xl font-light tracking-wide">
                    Cô dâu: <span className="font-medium">{wedding.bride_info.short_name}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#F5EDED]/85">{wedding.bride_info.full_name}</p>
                </div>

                {/* Chú rể */}
                <ScrollReveal>
                  <div className="grid grid-cols-[1fr_44%] items-center gap-3 bg-[#E6D9C7] px-4 py-6">
                    <div className="space-y-2.5 text-center text-[13px] leading-relaxed text-[#6E2626]">
                      <p className="font-light">
                        Em là bức thư tình của những ngày đã qua,
                        <br />
                        Là ánh hoàng hôn còn vương vấn chưa tàn,
                        <br />
                        Cũng là người anh nguyện nắm tay đi hết chặng đường dài.
                      </p>
                      {groomParentNames && (
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#913636]">
                          Con ông bà: {groomParentNames}
                        </p>
                      )}
                      <div className="pt-1 text-left">
                        <p className="text-lg font-light text-[#913636]">
                          Chú rể: <span className="font-semibold">{wedding.groom_info.short_name}</span>
                        </p>
                        <p className="text-[11px] text-[#7A2929]/80">{wedding.groom_info.full_name}</p>
                      </div>
                    </div>

                    <div
                      className="vc-crimson-cutout -mt-12 overflow-hidden rounded-[20px] bg-[#913636]"
                      style={{ transform: 'rotate(2deg)' }}
                      onClick={() => setLightboxUrl(groomPhoto)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(groomPhoto);
                      }}
                      aria-label="Xem ảnh chú rể"
                    >
                      <img
                        src={groomPhoto}
                        alt={`Chú rể ${wedding.groom_info.full_name}`}
                        className="aspect-[3/4] w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </ScrollReveal>

                <TornPaperEdge variant="white-divider" />
              </section>

              {/* ==================== 3. NHẬT KÝ CẮT DÁN & GHIM ĐỎ ==================== */}
              <section id="cau-chuyen" className="bg-[#E6D9C7] px-5 pb-8 pt-2">
                <ScrollReveal>
                  {sections.love_story && (
                    <p className="mx-auto max-w-[300px] text-center text-sm font-light leading-relaxed text-[#7A2929]">
                      {copy.story(
                        wedding.love_story?.[0]?.description ||
                          'Mưa khói tan vào nhân thế, trăng sao sáng vì em. Anh lang thang khắp núi sông biển rộng, nhưng trái tim vẫn chỉ hướng về ánh mắt và nụ cười của em.',
                      )}
                    </p>
                  )}

                  <div className="relative mx-auto mt-7 w-[90%] max-w-[320px]">
                    <div
                      className="relative border-[5px] border-[#C6B38B] bg-[#FAF7F3] shadow-lg"
                      onClick={() => setLightboxUrl(photoHeart)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoHeart);
                      }}
                      aria-label="Xem ảnh đôi ghép tim"
                    >
                      <img
                        src={photoHeart}
                        alt="Khoảnh khắc ghép tim"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-4 -top-5 z-20 flex flex-col items-center"
                    >
                      <RedPushpinSticker className="h-12 w-12" />
                      <div className="-mt-4 w-24 rotate-6 bg-[#EFE8DA]/90 p-1.5 text-[7px] leading-tight text-[#5E4E42] shadow">
                        Our precious memory saved on aged paper for eternity.
                      </div>
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal>
                  <div className="relative mt-12 flex flex-col items-center">
                    <KraftTapeHeading
                      topText="WELCOME"
                      middleWhisper="TO OUR"
                      bottomText="WEDDING"
                      align="center"
                    />
                    <p
                      className="mt-3 text-xs italic text-[#7A2929]/75"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      Brief is life, but love is long
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal>
                  <div className="relative mx-auto mt-7 w-[88%] max-w-[320px]">
                    <div
                      className="relative overflow-hidden rounded-t-[150px] border-4 border-[#913636] bg-[#913636] shadow-xl"
                      onClick={() => setLightboxUrl(photoWide)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoWide);
                      }}
                      aria-label="Xem ảnh cưới nghệ thuật"
                    >
                      <img
                        src={photoWide}
                        alt="Khoảnh khắc We got Married"
                        className="aspect-[3/4] w-full object-cover"
                      />
                      <span
                        className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-3xl text-[#FFFDF9]/95 drop-shadow"
                        style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                      >
                        We got Married
                      </span>
                    </div>

                    <FilmstripNegativeOverlay className="pointer-events-none absolute -left-8 bottom-12 z-20 w-36 -rotate-[18deg] opacity-90" />
                  </div>
                </ScrollReveal>

                <ScrollReveal>
                  <p className="mx-auto mt-10 max-w-[280px] text-center text-sm font-light leading-relaxed text-[#7A2929]">
                    Ánh sáng trời bừng xuống, hòa vào chốn nhân gian.
                    <br />
                    Ta vượt ngàn sông núi để cùng chung bốn mùa.
                  </p>

                  <div className="relative mx-auto mt-10 w-[86%] max-w-[310px]">
                    <MetalBinderClip className="pointer-events-none absolute -top-9 right-3 z-20 h-16 w-16" />
                    <div
                      className="relative overflow-hidden bg-[#913636] shadow-xl"
                      style={{ transform: 'rotate(-2.5deg)' }}
                      onClick={() => setLightboxUrl(photoPlayful)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoPlayful);
                      }}
                      aria-label="Xem ảnh cưới vui tươi"
                    >
                      <img
                        src={photoPlayful}
                        alt="Khoảnh khắc vui tươi bên nhau"
                        className="aspect-square w-full object-cover"
                      />
                      <span className="absolute left-4 top-3 text-xs tracking-widest text-[#FFFDF9]/85">
                        xi huan ni
                      </span>
                    </div>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 4. THỜI GIAN TỔ CHỨC, BẢN ĐỒ & ĐẾM NGƯỢC ==================== */}
              <section id="thoi-gian" className="scroll-mt-4 bg-[#E6D9C7] px-5 pb-10 pt-2">
                <ScrollReveal>
                  {groomEvent.address !== brideEvent.address && (
                    <div className="mb-4 flex justify-center gap-2">
                      {(['groom', 'bride'] as const).map((sideKey) => (
                        <button
                          key={sideKey}
                          type="button"
                          onClick={() => setSelectedSide(sideKey)}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                            selectedSide === sideKey
                              ? 'bg-[#913636] text-[#FFFDF9] shadow'
                              : 'border border-[#913636]/35 bg-[#FAF7F3]/75 text-[#7A2929]'
                          }`}
                        >
                          {sideKey === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="relative border border-[#913636]/20 bg-[#E6D9C7]/60 px-4 py-6 text-center">
                    <h2 className="text-base font-bold text-[#913636]">Thời gian tổ chức</h2>
                    <p className="mt-2 text-base font-semibold uppercase tracking-wide text-[#7A2929]">
                      {getWeekdayUpper(displayEvent.solar_date)},{' '}
                      {(() => {
                        const p = parseVietnamDateParts(displayEvent.solar_date);
                        return `NGÀY ${p.day} THÁNG ${p.month} NĂM ${p.year}`;
                      })()}
                    </p>
                    <p className="mt-1 text-xs text-[#7A2929]/90">
                      (Nhằm ngày {displayEvent.lunar_date} âm lịch vào lúc{' '}
                      {formatStartHourText(displayEvent.time_range)})
                    </p>

                    <h3 className="mt-5 text-sm font-bold text-[#913636]">
                      Địa chỉ tổ chức tiệc cưới
                    </h3>
                    <p className="mx-auto mt-1 max-w-[255px] text-xs font-semibold leading-snug text-[#5B1F1F] sm:text-sm">
                      {displayEvent.venue_name}
                    </p>
                    <p className="mx-auto mt-0.5 max-w-[255px] text-[11px] leading-relaxed text-[#7A2929]/90">
                      {displayEvent.address_text || displayEvent.address}
                    </p>
                  </div>

                  {sections.map && (
                    <>
                      <div className="my-2 pl-2">
                        <CurvedSketchArrow flipX className="h-10 w-14" />
                      </div>

                      <VintageMapCard
                        venueName={displayEvent.venue_name}
                        address={displayEvent.address_text || displayEvent.address}
                        mapUrl={mapHref}
                      />
                    </>
                  )}
                </ScrollReveal>

                <ScrollReveal>
                  <VintageCalendarAndCountdown
                    event={displayEvent}
                    showCountdown={sections.countdown}
                    countdownLabel={copy.title('countdown', '')}
                  />
                </ScrollReveal>

                {sections.timeline && timelineItems.length > 0 && (
                  <ScrollReveal>
                    <div className="mx-auto mt-10 max-w-[330px] rounded-xl border border-[#913636]/20 bg-[#FAF7F3]/75 px-4 py-5">
                      <h3 className="text-center text-sm font-bold uppercase tracking-[0.2em] text-[#913636]">
                        {copy.title('timeline', 'Lịch Trình Ngày Vui')}
                      </h3>
                      <div className="mt-4 space-y-3">
                        {timelineItems.map((item, idx) => (
                          <div
                            key={`${item.time}-${idx}`}
                            className="flex items-start gap-3 border-b border-[#913636]/15 pb-2.5 last:border-b-0 last:pb-0"
                          >
                            <span className="shrink-0 rounded bg-[#913636] px-2 py-0.5 text-[11px] font-bold text-[#FFFDF9]">
                              {item.time}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-[#5B1F1F]">{item.title}</p>
                              {item.description && (
                                <p className="mt-0.5 text-[11px] leading-snug text-[#7A2929]/80">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </ScrollReveal>
                )}

                {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                  <ScrollReveal>
                    <div className="mx-auto mt-8 max-w-[330px] rounded-xl border border-[#913636]/20 bg-[#FAF7F3]/75 px-4 py-5 text-center">
                      <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#913636]">
                        {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                      </h3>
                      {customDresscodeNote && (
                        <p className="mt-2 text-xs leading-relaxed text-[#7A2929]/90">{customDresscodeNote}</p>
                      )}
                      {dresscodeSwatches.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-4">
                          {dresscodeSwatches.map((swatch, idx) => (
                            <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                              <span
                                className="h-8 w-8 rounded-full border-2 border-white shadow ring-1 ring-[#913636]/25"
                                style={{ backgroundColor: swatch.hex }}
                              />
                              <span className="text-[11px] font-medium text-[#5B1F1F]">{swatch.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                )}
              </section>

              {/* ==================== 5. ALBUM KỶ NIỆM & TRANG SỔ KẸP GHIM ==================== */}
              {sections.album && (
                <section id="album" className="scroll-mt-4 bg-[#E6D9C7] pb-6">
                  {copy.title('album', '') && (
                    <p className="px-5 pb-4 text-center text-sm font-bold uppercase tracking-[0.2em] text-[#913636]">
                      {copy.title('album', '')}
                    </p>
                  )}
                <ScrollReveal>
                  <div className="px-5">
                    <div
                      className="mx-auto max-w-[340px] border border-[#913636]/75 bg-[#FAF7F3] p-1.5 shadow-md"
                      onClick={() => setLightboxUrl(photoClose)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoClose);
                      }}
                      aria-label="Xem ảnh album khung viền đỏ"
                    >
                      <img
                        src={photoClose}
                        alt="Tổ ấm yêu thương"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>

                    <p className="mx-auto mt-7 max-w-[300px] text-center text-sm font-light leading-relaxed text-[#7A2929]">
                      Có người nói, nơi trái tim bình yên chính là quê hương.
                      <br />
                      Từ giây phút ấy, ta chỉ muốn cùng em dựng nên một tổ ấm yêu thương.
                    </p>
                  </div>
                </ScrollReveal>

                <div className="relative mt-8 pt-6">
                  <div
                    aria-hidden="true"
                    className="vc-halftone-crimson pointer-events-none absolute right-2 top-0 h-56 w-56 opacity-75"
                  />
                  <div
                    className="relative z-10 mx-auto w-[80%] max-w-[300px] shadow-xl"
                    onClick={() => setLightboxUrl(photoPlayful)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoPlayful);
                    }}
                    aria-label="Xem ảnh kỷ niệm chấm bi"
                  >
                    <img
                      src={photoPlayful}
                      alt="Ảnh đôi kỷ niệm"
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                  <div className="-mt-6">
                    <TornPaperEdge variant="crimson-to-kraft" />
                  </div>
                </div>

                <ScrollReveal>
                  <div className="relative px-5 pt-4">
                    <div className="max-w-[230px] text-left text-xs leading-relaxed text-[#7A2929]">
                      <p>Với anh, em là ánh sáng rực rỡ,</p>
                      <p>Cũng là cơn gió lặng thầm rơi xuống nhân gian.</p>
                      <p className="font-medium text-[#913636]">
                        Điều duy nhất quan trọng là em.
                      </p>
                    </div>

                    <div className="relative mt-4 grid grid-cols-12 items-start">
                      <div
                        className="col-span-7 border-[6px] border-[#C9B393] bg-[#FAF7F3] shadow-lg"
                        onClick={() => setLightboxUrl(photoHeart)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoHeart);
                        }}
                        aria-label="Xem ảnh đôi cạnh trang vở"
                      >
                        <img
                          src={photoHeart}
                          alt="Ảnh đôi mùa xuân"
                          className="aspect-square w-full object-cover"
                        />
                      </div>

                      <div
                        className="relative col-span-6 -ml-4 -mt-8 rounded-sm bg-[#FAF7F3] px-4 py-6 text-right shadow-md"
                        style={{
                          transform: 'rotate(-6deg)',
                          backgroundImage:
                            'radial-gradient(rgba(145,54,54,0.14) 1px, transparent 1px)',
                          backgroundSize: '14px 14px',
                        }}
                      >
                        <MetalPaperclip className="pointer-events-none absolute -top-6 left-4 h-14 w-9" />
                        <p className="text-[11px] font-light leading-relaxed text-[#913636]">
                          Anh chỉ muốn bên em,
                          <br />
                          Dù là thu hay đông,
                          <br />
                          Chỉ cần có em,
                          <br />
                          Mọi mùa đều hóa thành xuân.
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal>
                  <div className="relative mt-14">
                    <p className="px-6 text-center text-sm font-light text-[#7A2929]">
                      Tên em, chính là bài thơ tình ngắn nhất mà anh từng thấy.
                    </p>

                    <div className="relative mt-5 pb-4">
                      <div className="absolute bottom-0 left-0 right-0 top-[44%] flex items-center justify-end bg-[#913636] px-5 text-right">
                        <p className="max-w-[140px] text-xs font-light leading-relaxed text-[#FFFDF9]/95">
                          the taste of love is sweet when hearts like ours meet
                        </p>
                      </div>

                      <div
                        className="relative z-10 ml-3 w-[60%] max-w-[235px] overflow-hidden rounded-2xl border-4 border-[#913636] bg-[#913636] shadow-xl"
                        onClick={() => setLightboxUrl(photoClose)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoClose);
                        }}
                        aria-label="Xem ảnh đôi kề vai"
                      >
                        <img
                          src={photoClose}
                          alt="Ảnh tình tứ bên nhau"
                          className="aspect-[3/4] w-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="mt-6 space-y-2.5 px-6 text-center text-sm font-light text-[#7A2929]">
                      <p>Tình yêu như hoa bay trong gió, chập chờn lay động.</p>
                      <p>Đêm dài chẳng còn tịch mịch,</p>
                      <p>Gặp được em, thế gian bỗng rực rỡ biết bao.</p>
                    </div>
                  </div>
                </ScrollReveal>
              </section>
              )}

              {/* ==================== 6. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT ==================== */}
              {sections.rsvp && (
                <section id="so-luu-but" className="scroll-mt-4 bg-[#E6D9C7] px-4 pb-6 pt-4">
                  <ScrollReveal>
                    <div className="relative mx-auto w-[86%] max-w-[320px]">
                      <RedPushpinSticker className="pointer-events-none absolute -left-4 -top-5 z-20 h-11 w-11" />
                      <div
                        className="relative border-[5px] border-[#C9B393] bg-[#FAF7F3] shadow-lg"
                        style={{ transform: 'rotate(-1.5deg)' }}
                        onClick={() => setLightboxUrl(photoFinal)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoFinal);
                        }}
                        aria-label="Xem ảnh cưới trước phần xác nhận"
                      >
                        <img
                          src={photoFinal}
                          alt="Khoảnh khắc mời cưới"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                    </div>

                    <div
                      className="relative -mt-4 rounded-xl bg-[#FAF7F3] px-1 py-2 shadow-[0_20px_42px_rgba(68,24,24,0.18)]"
                      style={{
                        borderBottomRightRadius: '34px',
                      }}
                    >
                      <RsvpWishSection
                        weddingId={wedding.id}
                        initialWishes={wishes}
                        initialPagination={wishes_pagination}
                        defaultGuestName={resolvedGuestName}
                        defaultEventSide={resolvedSide ?? 'both'}
                        canSubmit={sections.can_submit_rsvp}
                        theme={theme}
                        styleCategory="modern"
                        sectionTitle={copy.title('rsvp', 'XÁC NHẬN THAM DỰ')}
                        singleColumn
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 7. LỜI CẢM ƠN & BIỂU TƯỢNG SONG HỶ ==================== */}
              <footer className="bg-[#E6D9C7] px-6 pb-24 pt-6 text-center">
                <ScrollReveal>
                  <p className="text-xl font-light tracking-wide text-[#913636]">
                    {copy.thankYou('Rất hân hạnh được đón tiếp !')}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#7A2929]/75">
                    {coupleTitle} — {formatDotDate(displayEvent.solar_date)}
                  </p>
                  <div className="mt-4">
                    <DoubleHappinessClosingArt />
                  </div>
                </ScrollReveal>
              </footer>

              {/* ==================== 8. DÒNG CHÚC PHÚC NỔI & THANH ĐIỀU KHIỂN DƯỚI ==================== */}
              <div className="pointer-events-none sticky bottom-0 z-30 w-full px-2.5 pb-2.5">
                <div className="mb-2 flex max-w-[68%] flex-col gap-1.5">
                  {visibleFloatWishes.map((item, idx) => (
                    <div
                      key={`${wishIndex}-${idx}`}
                      className="flex items-center gap-1 overflow-hidden whitespace-nowrap rounded-full bg-[#913636]/75 px-3 py-1 text-[11px] text-[#FFFDF9] shadow-sm backdrop-blur-sm"
                    >
                      <strong className="shrink-0 font-semibold">{item.guest_name}:</strong>
                      <span className="truncate font-normal">{item.message}</span>
                    </div>
                  ))}
                </div>

                <div className="pointer-events-auto absolute bottom-16 right-3 flex flex-col items-center">
                  <div className="flex flex-col items-center rounded-full bg-[#F47280] p-1 shadow-lg">
                    <img
                      src={heroPhoto}
                      alt="Ảnh đại diện cặp đôi"
                      className="h-8 w-8 rounded-full border border-white/80 object-cover"
                      style={{
                        animation: isAutoScrolling ? 'spin 9s linear infinite' : 'none',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setIsAutoScrolling((prev) => !prev)}
                      aria-label={isAutoScrolling ? 'Tạm dừng tự cuộn' : 'Tự động cuộn'}
                      className="mt-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      {isAutoScrolling ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div aria-hidden="true" className="pointer-events-none absolute bottom-12 right-16 h-40 w-36 overflow-visible">
                  {burstHearts.map((heart) => (
                    <svg
                      key={heart.id}
                      viewBox="0 0 24 24"
                      fill="#FF4F79"
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: `calc(50% + ${heart.offsetX}px)`,
                        width: `${heart.size}px`,
                        height: `${heart.size}px`,
                        animation: `zen-heart-pop-up 1.5s ease-out ${heart.delayMs}ms forwards`,
                      }}
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ))}
                </div>

                <div
                  className="pointer-events-auto flex items-center gap-1.5 rounded-2xl px-2 py-1.5 shadow-xl backdrop-blur-md"
                  style={{ backgroundColor: 'rgba(61, 34, 33, 0.88)' }}
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection('so-luu-but')}
                    aria-label="Xác nhận tham dự RSVP"
                    className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-full bg-[#FFE099] text-[#913636] shadow transition hover:scale-105"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                    <span className="text-[7px] font-black leading-none">RSVP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('so-luu-but', true)}
                    className="flex h-9 flex-1 items-center justify-between rounded-full bg-white/15 px-3 text-left text-xs text-[#FFFDF9]/90 transition hover:bg-white/25"
                  >
                    <span className="truncate italic">Gửi lời chúc...</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="ml-1.5 h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={triggerHeartBurst}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 text-xs font-medium text-[#FFFDF9] transition hover:scale-105 active:scale-95"
                  >
                    <svg viewBox="0 0 24 24" fill="#FF92AA" className="h-4 w-4 shrink-0" aria-hidden="true">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span>Bắn tim</span>
                  </button>

                  {sections.bank_qr && wedding.bank_info.length > 0 && (
                    <GiftBoxModal
                      bankInfo={wedding.bank_info}
                      theme={theme}
                      styleCategory="modern"
                      preferredSide={resolvedSide}
                      renderTrigger={(openModal) => (
                        <button
                          type="button"
                          onClick={openModal}
                          aria-label="Mở hộp quà mừng cưới"
                          style={{ animation: 'zen-gift-jump 2.2s ease-in-out infinite' }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E45B5B] text-white shadow transition hover:scale-105"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
                            <rect x="3" y="8" width="18" height="4" rx="1" />
                            <path d="M12 8v13M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8" />
                          </svg>
                        </button>
                      )}
                    />
                  )}

                  <button
                    type="button"
                    onClick={triggerHeartBurst}
                    aria-label="Thả tim yêu thích thiệp"
                    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F04468] text-white shadow transition hover:scale-105"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span className="absolute -right-1 -top-1 flex min-w-[16px] items-center justify-center rounded-full bg-[#E11D48] px-1 text-[9px] font-bold text-white ring-1 ring-white">
                      {heartCount}
                    </span>
                  </button>
                </div>
              </div>

              {lightboxUrl && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                  onClick={() => setLightboxUrl(null)}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Xem ảnh phóng to"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(null)}
                    aria-label="Đóng ảnh phóng to"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-5 w-5" aria-hidden="true">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                  <img
                    src={lightboxUrl}
                    alt="Ảnh cưới phóng to"
                    className="max-h-[86vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              )}
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
