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
  BotanicalWaxEnvelopeArtwork,
  DoubleHappinessCrest,
  RoyalDragonGoldBand,
  SolidHeartCalendarBadge,
} from '@/components/wedding/CrimsonDoubleHappinessArtwork';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type {
  RenderedWeddingPayload,
  ResolvedWeddingTheme,
} from '@/services/wedding-renderer.service';
import type { AlbumPhoto, TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import type { PublicWishDto } from '@/types/wish.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { isCustomCouplePhotoUrl } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface CrimsonDoubleHappinessTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

interface FloatingHeartBurst {
  id: number;
  offsetX: number;
  size: number;
  delayMs: number;
}

const WEEKDAY_VN_UPPER = [
  'CHỦ NHẬT',
  'THỨ HAI',
  'THỨ BA',
  'THỨ TƯ',
  'THỨ NĂM',
  'THỨ SÁU',
  'THỨ BẢY',
];

const FALLBACK_FLOAT_WISHES: Array<{ guest_name: string; message: string }> = [
  {
    guest_name: 'Hoàng Dũng',
    message: 'Chúc hai bạn luôn vui vẻ, thấu hiểu và nâng đỡ nhau!',
  },
  {
    guest_name: 'Cô Lan – bạn mẹ',
    message: 'Cô mừng cho hai con. Sống với nhau nhớ nhường nhịn nhau nhé.',
  },
  {
    guest_name: 'Tuấn (cùng phòng ĐH)',
    message: 'Cuối cùng cũng cưới! Hạnh phúc nha hai đứa!',
  },
];

const DEFAULT_CEREMONY_TIMELINE: TimelineItem[] = [
  { time: '18:00', title: 'Đón khách' },
  { time: '18:45', title: 'Khai tiệc' },
  { time: '20:00', title: 'Lễ Thành Hôn' },
  { time: '20:00', title: 'Giao lưu' },
];

function getWeekdayUpper(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_VN_UPPER[dow] ?? 'CHỦ NHẬT';
}

function formatHourColon(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function resolveMapUrl(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function SectionBanner({ title }: { title: string }) {
  return (
    <div className="w-full bg-[#882925] py-3.5 text-center shadow-sm">
      <h2
        className="text-lg font-medium uppercase tracking-[0.16em] text-white sm:text-xl"
        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
      >
        {title}
      </h2>
    </div>
  );
}

function RoyalCountdownAndCalendar({
  event,
  onConfirmClick,
}: {
  event: WeddingEventDetail;
  onConfirmClick: () => void;
}) {
  const { countdown, hasMounted } = useCountdownTimer(event.solar_date, event.time_range);
  const calendar = useWeddingCalendar(event.solar_date);
  const { month, year } = parseVietnamDateParts(event.solar_date);

  return (
    <div className="px-5 py-9 text-center">
      {/* Đếm ngược chữ đỏ lớn thoáng nhẹ giống KIM_HY_01 */}
      <div className="mx-auto grid max-w-[300px] grid-cols-4 gap-2">
        {[
          { label: 'NGÀY', value: hasMounted ? countdown.days : 0 },
          { label: 'GIỜ', value: hasMounted ? countdown.hours : 0 },
          { label: 'PHÚT', value: hasMounted ? countdown.minutes : 0 },
          { label: 'GIÂY', value: hasMounted ? countdown.seconds : 0 },
        ].map((unit) => (
          <div key={unit.label} className="flex flex-col items-center">
            <span
              className="text-3xl font-bold tabular-nums leading-none text-[#680E0E]"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
            >
              {unit.value}
            </span>
            <span className="mt-2 text-[11px] font-medium uppercase tracking-widest text-[#680E0E]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      {/* Khung lịch tháng bo góc mảnh với biểu tượng trái tim đánh dấu ngày cưới */}
      <div className="mx-auto mt-8 max-w-[332px] rounded-2xl border border-[#882925]/35 bg-[#FDF9F6]/45 px-5 py-6">
        <p
          className="text-xl font-semibold text-[#680E0E]"
          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
        >
          Tháng {month} &nbsp; {year}
        </p>

        <div className="mt-5 grid grid-cols-7 gap-y-3 text-center text-xs text-[#680E0E]">
          {calendar.weekdayHeaders.map((day) => (
            <span key={day} className="text-[11px] font-medium text-[#7D423E]">
              {day}
            </span>
          ))}

          {calendar.cells.map((cell, idx) => (
            <div
              key={`${idx}-${cell.day ?? 'empty'}`}
              className="relative flex h-7 items-center justify-center"
            >
              {cell.isWeddingDay && cell.day !== null && (
                <SolidHeartCalendarBadge className="pointer-events-none absolute left-1/2 top-1/2 h-7 w-8 -translate-x-1/2 -translate-y-1/2" />
              )}
              <span
                className={`relative z-10 text-xs ${
                  cell.isWeddingDay ? 'font-bold text-white' : 'font-normal text-[#680E0E]'
                }`}
              >
                {cell.day ?? ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onConfirmClick}
        className="mt-8 inline-flex items-center justify-center rounded-full bg-[#680E0E] px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_8px_20px_rgba(104,14,14,0.28)] transition hover:scale-105 hover:bg-[#882925]"
      >
        XÁC NHẬN THAM DỰ
      </button>
    </div>
  );
}

function AutoScrollTrigger({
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

export function CrimsonDoubleHappinessTemplate({
  payload,
  guestName,
  preferredSide,
}: CrimsonDoubleHappinessTemplateProps) {
  const { wedding, theme: baseTheme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const theme: ResolvedWeddingTheme = useMemo(
    () => ({
      ...baseTheme,
      primary_color: '#882925',
      secondary_color: '#ECDFD6',
      background_color: '#FDFCFC',
      text_color: '#680E0E',
      heading_font: baseTheme.heading_font || 'Playfair Display',
      body_font: baseTheme.body_font || 'Lora',
      layout_variant: 'crimson-double-happiness',
    }),
    [baseTheme],
  );

  const [selectedSide, setSelectedSide] = useState<'groom' | 'bride'>(
    preferredSide === 'bride' ? 'bride' : 'groom',
  );
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [heartCount, setHeartCount] = useState(94);
  const [burstHearts, setBurstHearts] = useState<FloatingHeartBurst[]>([]);
  const [wishIndex, setWishIndex] = useState(0);
  const heartSeqRef = useRef(0);

  const groomEvent = wedding.groom_event;
  const brideEvent = wedding.bride_event ?? groomEvent;
  const activeEvent: WeddingEventDetail =
    selectedSide === 'bride' ? brideEvent : groomEvent;

  const customPhotos = useMemo(() => {
    if (!isCustomCouplePhotoUrl(wedding.cover_image_url)) return [];
    return sorted_album
      .map((item: AlbumPhoto) => item.full_url || item.url || item.thumb_url || '')
      .filter((url) => isCustomCouplePhotoUrl(url));
  }, [sorted_album, wedding.cover_image_url]);

  const photoWhiteRobe = customPhotos[0] ?? '/assets/templates/crimson-hy-white.jpg';
  const photoRedCutout = customPhotos[1] ?? '/assets/templates/crimson-hy-red.jpg';
  const photoFoldingFan = customPhotos[2] ?? '/assets/templates/crimson-hy-fan.jpg';
  const photoLantern = customPhotos[3] ?? '/assets/templates/crimson-hy-lantern.jpg';

  const gallerySquares = [photoFoldingFan, photoWhiteRobe, photoRedCutout, photoLantern];

  const groomInitial = (wedding.groom_info.short_name.trim().split(/\s+/).pop() || 'A')
    .charAt(0)
    .toUpperCase();
  const brideInitial = (wedding.bride_info.short_name.trim().split(/\s+/).pop() || 'T')
    .charAt(0)
    .toUpperCase();

  const copy = resolveWeddingCopy(wedding);

  const timelineItems = copy.timelineItems(DEFAULT_CEREMONY_TIMELINE).slice(0, 5);
  const dresscodeSwatches = copy.dresscodeSwatches([]);
  const customDresscodeNote = copy.dresscodeNote('');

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
      if (scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 4) {
        window.scrollBy(0, 0.55);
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
    const created: FloatingHeartBurst[] = Array.from({ length: 7 }, (_, idx) => {
      heartSeqRef.current += 1;
      return {
        id: heartSeqRef.current,
        offsetX: -46 + idx * 15 + (idx % 2 === 0 ? -4 : 4),
        size: 16 + (idx % 3) * 5,
        delayMs: idx * 70,
      };
    });
    setBurstHearts((prev) => [...prev.slice(-14), ...created]);
  }, []);

  const scrollToRsvp = useCallback((focusWish = false) => {
    setIsAutoScrolling(false);
    const target = document.getElementById('so-luu-but');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (focusWish) {
      window.setTimeout(() => {
        const input = document.querySelector<HTMLTextAreaElement>('#so-luu-but textarea');
        input?.focus();
      }, 450);
    }
  }, []);

  const quickSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Song Hỷ mở đầu' },
    { id: 'thong-tin-le', label: 'Thông tin lễ cưới' },
    { id: 'khoanh-khac', label: 'Khoảnh khắc' },
    { id: 'dem-nguoc', label: 'Đếm ngược & Lịch' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened, isIntroReady }) => {
        const displayEvent = activeEvent ?? primaryEvent;
        const dateParts = parseVietnamDateParts(displayEvent.solar_date);
        const mapHref = resolveMapUrl(displayEvent);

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
            <AutoScrollTrigger isOpened={isOpened} onOpenedOnce={enableAutoScroll} />

            <div
              className="kh-dragon-silk-bg relative mx-auto w-full max-w-[440px] text-[#680E0E] shadow-[0_24px_60px_rgba(40,6,6,0.42)]"
              style={
                {
                  overflowX: 'clip',
                  fontFamily: 'var(--font-lora), "Times New Roman", Times, serif',
                } as CSSProperties
              }
            >
              {/* ==================== 1. DẢI RỒNG PHƯỢNG ĐẦU TRANG & KHỐI SONG HỶ ==================== */}
              <header id="mo-dau" className="relative">
                <RoyalDragonGoldBand />

                {/* Dải ngang đỏ son kết nối hai ảnh tròn & chữ Song Hỷ ở chính giữa */}
                <div className="relative pb-7 pt-7">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-[76px] h-[68px] bg-[#882925]"
                  />

                  <ScrollReveal delayMs={60} requireScroll={false} ready={isIntroReady}>
                    <div className="relative z-10 grid grid-cols-[1fr_64px_1fr] items-center px-3.5">
                      {/* Chú rể & ảnh cưới trắng */}
                      <div className="flex flex-col items-center">
                        <div
                          className="h-36 w-36 overflow-hidden rounded-full border-2 border-[#FDF7F2] bg-[#7D1412] shadow-lg sm:h-40 sm:w-40"
                          onClick={() => setLightboxUrl(photoWhiteRobe)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoWhiteRobe);
                          }}
                          aria-label="Xem ảnh cưới áo dài trắng"
                        >
                          <img
                            src={photoWhiteRobe}
                            alt={`Ảnh cưới ${coupleTitle}`}
                            className="h-full w-full object-cover object-top transition duration-500 hover:scale-105"
                          />
                        </div>
                        <p className="mt-4 text-xs text-[#4F4F4F]">Chú rể</p>
                        <p
                          className="mt-1 text-xl font-medium text-[#882925] sm:text-2xl"
                          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                        >
                          {wedding.groom_info.short_name}
                        </p>
                      </div>

                      {/* Chữ Song Hỷ chính giữa */}
                      <div className="flex flex-col items-center justify-center pb-14">
                        <DoubleHappinessCrest className="h-14 w-14" />
                      </div>

                      {/* Cô dâu & ảnh đôi áo đỏ */}
                      <div className="flex flex-col items-center">
                        <div
                          className="h-36 w-36 overflow-hidden rounded-full border-2 border-[#FDF7F2] bg-[#8D1111] shadow-lg sm:h-40 sm:w-40"
                          onClick={() => setLightboxUrl(photoRedCutout)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(photoRedCutout);
                          }}
                          aria-label="Xem ảnh đôi áo dài đỏ Song Hỷ"
                        >
                          <img
                            src={photoRedCutout}
                            alt={`Cô dâu ${wedding.bride_info.short_name}`}
                            className="h-full w-full object-cover object-top transition duration-500 hover:scale-105"
                          />
                        </div>
                        <p className="mt-4 text-xs text-[#4F4F4F]">Cô dâu</p>
                        <p
                          className="mt-1 text-xl font-medium text-[#882925] sm:text-2xl"
                          style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                        >
                          {wedding.bride_info.short_name}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </header>

              {/* ==================== 2. THÔNG TIN LỄ CƯỚI & GIA ĐÌNH HAI HỌ ==================== */}
              <section id="thong-tin-le" className="scroll-mt-4">
                <SectionBanner title="THÔNG TIN LỄ CƯỚI" />

                <div className="px-5 py-9 text-center">
                  <ScrollReveal>
                    {/* Hai cột Nhà Trai | Nhà Gái ngăn cách bằng nét gạch dọc thanh */}
                    <div className="relative grid grid-cols-2 gap-4 text-center">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-2 left-1/2 top-2 w-px -translate-x-1/2 bg-[#882925]/35"
                      />

                      <div className="space-y-2 pr-2">
                        <p className="text-xs font-medium text-[#680E0E]/80">Nhà Trai</p>
                        <p className="text-sm font-medium text-[#680E0E]">
                          {wedding.groom_info.father_name}
                        </p>
                        <p className="text-sm font-medium text-[#680E0E]">
                          {wedding.groom_info.mother_name}
                        </p>
                        <p className="pt-1 text-xs leading-snug text-[#680E0E]/85">
                          {wedding.groom_info.family_address || 'Địa Chỉ Nhà Trai'}
                        </p>
                      </div>

                      <div className="space-y-2 pl-2">
                        <p className="text-xs font-medium text-[#680E0E]/80">Nhà Gái</p>
                        <p className="text-sm font-medium text-[#680E0E]">
                          {wedding.bride_info.father_name}
                        </p>
                        <p className="text-sm font-medium text-[#680E0E]">
                          {wedding.bride_info.mother_name}
                        </p>
                        <p className="pt-1 text-xs leading-snug text-[#680E0E]/85">
                          {wedding.bride_info.family_address || 'Địa Chỉ Nhà Gái'}
                        </p>
                      </div>
                    </div>

                    {/* Huy hiệu tròn viết tắt hai tên */}
                    <div className="mx-auto mt-9 flex h-14 w-14 items-center justify-center rounded-full border border-[#680E0E]/75 bg-[#FDF9F6]/40">
                      <span
                        className="text-base font-medium italic text-[#680E0E]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {groomInitial} &amp; {brideInitial}
                      </span>
                    </div>

                    <p className="mt-7 text-xs uppercase tracking-[0.22em] text-[#680E0E]/85">
                      {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')}
                    </p>
                    <p
                      className="mt-3 text-2xl font-bold text-[#680E0E]"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {resolvedGuestName}
                    </p>
                    <div className="mx-auto mt-2.5 h-px w-48 bg-[#882925]/35" />

                    <p className="mx-auto mt-4 max-w-[290px] text-xs leading-relaxed text-[#680E0E]/90">
                      Đến dự bữa tiệc thân mật mừng ngày hạnh phúc của hai gia đình chúng tôi
                    </p>
                    {copy.hasCustomQuote && (
                      <p className="mx-auto mt-3 max-w-[290px] text-xs italic leading-relaxed text-[#680E0E]/85">
                        &ldquo;{copy.quote('')}&rdquo;
                      </p>
                    )}
                    {sections.love_story && copy.hasCustomStory && (
                      <div className="mx-auto mt-4 max-w-[300px] rounded-xl border border-[#882925]/25 bg-[#FDF9F6]/75 p-3 text-left">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#882925]">
                          {copy.title('our_story', 'Chuyện tình yêu')}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#680E0E]/90">
                          {copy.story('')}
                        </p>
                      </div>
                    )}

                    <div
                      className="mt-8 space-y-1.5 uppercase tracking-wide text-[#680E0E]"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      <p className="text-2xl font-medium">{wedding.groom_info.full_name}</p>
                      <p className="text-base italic text-[#882925]">&amp;</p>
                      <p className="text-2xl font-medium">{wedding.bride_info.full_name}</p>
                    </div>
                  </ScrollReveal>

                  {/* Thời gian & Địa điểm tổ chức */}
                  <ScrollReveal>
                    {groomEvent.address !== brideEvent.address && (
                      <div className="mt-7 flex justify-center gap-2">
                        {(['groom', 'bride'] as const).map((sideKey) => (
                          <button
                            key={sideKey}
                            type="button"
                            onClick={() => setSelectedSide(sideKey)}
                            className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                              selectedSide === sideKey
                                ? 'bg-[#680E0E] text-white shadow'
                                : 'border border-[#882925]/35 bg-[#FDF9F6]/70 text-[#680E0E]'
                            }`}
                          >
                            {sideKey === 'groom' ? 'Tiệc Nhà Trai' : 'Tiệc Nhà Gái'}
                          </button>
                        ))}
                      </div>
                    )}

                    <p
                      className="mt-8 text-lg font-bold tracking-wider text-[#680E0E]"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {formatHourColon(displayEvent.time_range)}, {getWeekdayUpper(displayEvent.solar_date)}
                    </p>

                    {/* Bố cục THÁNG | NGÀY CỠ LỚN | NĂM */}
                    <div className="mx-auto mt-4 flex max-w-[280px] items-center justify-center gap-4">
                      <span className="border-y border-[#680E0E]/65 px-3 py-1.5 text-sm font-medium uppercase tracking-wider text-[#680E0E]">
                        THÁNG {dateParts.month}
                      </span>
                      <span
                        className="text-5xl font-bold leading-none text-[#680E0E]"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                      >
                        {dateParts.day}
                      </span>
                      <span className="border-y border-[#680E0E]/65 px-3 py-1.5 text-sm font-medium uppercase tracking-wider text-[#680E0E]">
                        NĂM {dateParts.year}
                      </span>
                    </div>

                    <p className="mt-4 text-sm italic text-[#680E0E]/90">
                      ({displayEvent.lunar_date})
                    </p>

                    <p className="mt-8 text-sm text-[#680E0E]/90">Tổ chức tại</p>
                    <p
                      className="mx-auto mt-1.5 max-w-[265px] text-sm font-bold uppercase leading-snug tracking-wide text-[#680E0E] sm:text-base"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {displayEvent.venue_name}
                    </p>
                    <p className="mx-auto mt-1.5 max-w-[265px] text-[11.5px] italic leading-relaxed text-[#680E0E]/90 sm:text-xs">
                      {displayEvent.address_text || displayEvent.address}
                    </p>

                    {sections.map && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center justify-center rounded-full bg-[#680E0E] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-md transition hover:scale-105 hover:bg-[#882925]"
                      >
                        XEM BẢN ĐỒ
                      </a>
                    )}
                  </ScrollReveal>
                </div>
              </section>

              {/* ==================== 3. KHOẢNH KHẮC (LƯỚI ẢNH 2x2) ==================== */}
              {sections.album && (
                <section id="khoanh-khac" className="scroll-mt-4">
                  <SectionBanner title={copy.title('album', 'KHOẢNH KHẮC')} />

                  <div className="px-4 py-8">
                    <ScrollReveal>
                      <div className="grid grid-cols-2 gap-3.5">
                        {gallerySquares.map((src, idx) => (
                          <div
                            key={`${src}-${idx}`}
                            onClick={() => setLightboxUrl(src)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') setLightboxUrl(src);
                            }}
                            aria-label={`Xem ảnh khoảnh khắc ${idx + 1}`}
                            className="overflow-hidden rounded-xl border border-[#882925]/25 bg-[#7D1412] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                          >
                            <img
                              src={src}
                              alt={`Khoảnh khắc ${coupleTitle} ${idx + 1}`}
                              className="aspect-square w-full object-cover object-top transition duration-500 hover:scale-105"
                            />
                          </div>
                        ))}
                      </div>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* ==================== 4. ĐẾM NGƯỢC & LỊCH THÁNG CƯỚI ==================== */}
              {sections.countdown && (
                <section id="dem-nguoc" className="scroll-mt-4">
                  <SectionBanner title={copy.title('countdown', 'ĐẾM NGƯỢC NGÀY CƯỚI')} />
                  <ScrollReveal>
                    <RoyalCountdownAndCalendar
                      event={displayEvent}
                      onConfirmClick={() => scrollToRsvp(false)}
                    />
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 5. LỊCH TRÌNH NGHI LỄ (TIMELINE) ==================== */}
              {sections.timeline && (
                <section className="px-6 py-8">
                  <ScrollReveal>
                    <h2
                      className="text-center text-2xl font-medium uppercase tracking-[0.2em] text-[#680E0E]"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('timeline', 'TIMELINE')}
                    </h2>

                    <div className="relative mx-auto mt-8 max-w-[320px]">
                      {/* Trục dọc thanh ở chính giữa */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-[#882925]/35"
                      />

                      <div className="space-y-6">
                        {timelineItems.map((item, idx) => (
                          <div
                            key={`${item.time}-${idx}`}
                            className="relative grid grid-cols-[1fr_28px_1fr] items-center gap-3"
                          >
                            <span className="pr-2 text-right text-sm font-bold text-[#680E0E]">
                              {item.time}
                            </span>

                            <div className="relative z-10 flex justify-center">
                              <span className="h-5 w-5 rounded-full border-2 border-[#680E0E] bg-[#ECDFD6]" />
                            </div>

                            <span className="pl-2 text-left text-sm font-medium text-[#680E0E]">
                              {item.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 5B. TRANG PHỤC GỢI Ý (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="scroll-mt-4">
                  <SectionBanner title={copy.title('dress_code', 'TRANG PHỤC DỰ TIỆC')} />
                  <div className="px-6 py-6 text-center">
                    {customDresscodeNote && (
                      <p className="mx-auto max-w-[300px] text-xs leading-relaxed text-[#680E0E]/90">
                        {customDresscodeNote}
                      </p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-[#FDF9F6] shadow-md ring-1 ring-[#680E0E]/20"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#680E0E]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 6. HỘP QUÀ MỪNG (PHONG BÌ SÁP ĐỎ CÀNH HOA) ==================== */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section id="hop-mung-cuoi" className="scroll-mt-4">
                  <SectionBanner title="HỘP QUÀ MỪNG" />

                  <div className="px-5 pb-6 pt-5 text-center">
                    <ScrollReveal>
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory="traditional"
                        preferredSide={resolvedSide}
                        renderTrigger={(openModal) => (
                          <button
                            type="button"
                            onClick={openModal}
                            aria-label="Mở phong bì hộp quà mừng cưới"
                            className="mx-auto block cursor-pointer rounded-2xl transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
                            style={{ animation: 'kh-wax-float 4.2s ease-in-out infinite' }}
                          >
                            <BotanicalWaxEnvelopeArtwork />
                          </button>
                        )}
                      />

                      <p className="mx-auto mt-2 max-w-[290px] text-sm leading-relaxed text-[#680E0E]/90">
                        Cảm ơn bạn đã chia sẻ niềm vui cùng chúng mình.
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* ==================== 7. FORM XÁC NHẬN THAM DỰ & SỔ LƯU BÚT ==================== */}
              {sections.rsvp && (
                <section id="so-luu-but" className="scroll-mt-4 px-4 pb-8 pt-2">
                  <ScrollReveal>
                    <div className="overflow-hidden rounded-2xl border border-[#882925]/25 bg-[#FDFCFC]/95 shadow-[0_16px_36px_rgba(104,14,14,0.12)]">
                      <RsvpWishSection
                        weddingId={wedding.id}
                        initialWishes={wishes}
                        initialPagination={wishes_pagination}
                        defaultGuestName={resolvedGuestName}
                        defaultEventSide={resolvedSide ?? 'both'}
                        canSubmit={sections.can_submit_rsvp}
                        theme={theme}
                        styleCategory="traditional"
                        sectionTitle={copy.title('rsvp', 'XÁC NHẬN & LỜI CHÚC PHÚC')}
                        singleColumn
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 8. DẢI RỒNG PHƯỢNG CUỐI TRANG ==================== */}
              <footer className="pb-16">
                {copy.thankYou('') && (
                  <p className="mx-auto mb-5 max-w-[300px] px-4 text-center text-xs leading-relaxed text-[#680E0E]/90">
                    {copy.thankYou('')}
                  </p>
                )}
                <RoyalDragonGoldBand flipped />
              </footer>

              {/* ==================== 9. DÒNG LỜI CHÚC NỔI & THANH ĐIỀU KHIỂN DƯỚI ==================== */}
              <div className="pointer-events-none sticky bottom-0 z-30 w-full px-3 pb-3">
                {/* Hai bong bóng lời chúc 1 dòng gọn bên trái */}
                <div className="mb-2 flex max-w-[68%] flex-col gap-1.5">
                  {visibleFloatWishes.map((item, idx) => (
                    <div
                      key={`${wishIndex}-${idx}`}
                      className="flex items-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-3 py-1 text-[11px] text-white shadow-sm backdrop-blur-sm"
                      style={{ backgroundColor: 'rgba(136, 41, 37, 0.78)' }}
                    >
                      <strong className="shrink-0 font-semibold">{item.guest_name}:</strong>
                      <span className="truncate font-normal">{item.message}</span>
                    </div>
                  ))}
                </div>

                {/* Đĩa ảnh đôi & nút bật/tắt tự cuộn bên phải */}
                <div className="pointer-events-auto absolute bottom-16 right-3 flex flex-col items-center">
                  <div className="flex flex-col items-center rounded-full bg-[#FF5E7E] p-1 shadow-lg">
                    <img
                      src={photoWhiteRobe}
                      alt="Ảnh đại diện cặp đôi"
                      className="h-8 w-8 rounded-full border border-white/80 object-cover object-top"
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

                {/* Tim bay khi chạm nút Thả tim */}
                <div aria-hidden="true" className="pointer-events-none absolute bottom-12 right-8 h-40 w-36 overflow-visible">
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

                {/* Thanh tương tác cuối màn hình giống KIM_HY_01 */}
                <div className="pointer-events-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToRsvp(true)}
                    className="flex h-10 flex-1 items-center justify-between rounded-full px-4 text-left text-xs text-white/95 shadow-lg backdrop-blur-md transition hover:opacity-95"
                    style={{ backgroundColor: 'rgba(68, 47, 43, 0.86)' }}
                  >
                    <span className="truncate italic">Gửi lời chúc...</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="ml-2 h-4 w-4 shrink-0" aria-hidden="true">
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                  </button>

                  {sections.bank_qr && wedding.bank_info.length > 0 && (
                    <GiftBoxModal
                      bankInfo={wedding.bank_info}
                      theme={theme}
                      styleCategory="traditional"
                      preferredSide={resolvedSide}
                      renderTrigger={(openModal) => (
                        <button
                          type="button"
                          onClick={openModal}
                          aria-label="Mở hộp quà mừng cưới"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-lg transition hover:scale-105"
                          style={{ backgroundColor: 'rgba(92, 62, 58, 0.88)', color: '#FACC15' }}
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                            <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 00-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
                          </svg>
                        </button>
                      )}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToRsvp(false)}
                    aria-label="Đi tới xác nhận tham dự"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-lg transition hover:scale-105"
                    style={{ backgroundColor: 'rgba(92, 62, 58, 0.88)', color: '#FDE047' }}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 000-1.42l-2.34-2.34a1.003 1.003 0 00-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={triggerHeartBurst}
                    aria-label="Thả tim yêu thích thiệp"
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF4D79] text-white shadow-lg transition hover:scale-105 active:scale-95"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span className="absolute -right-1 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-[#ED5566] px-1 text-[10px] font-bold text-white ring-1 ring-white">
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
