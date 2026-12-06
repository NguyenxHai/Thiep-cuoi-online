'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  KoreanFloatingStars,
  GoldStar3D,
  WireframeStar,
  WashiTapeBadge,
  ChampagneToastIcon,
  ChairRibbonIcon,
  FloralArchIcon,
  CutleryRibbonIcon,
} from '@/components/wedding/KoreanStarArtwork';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { ThiepCuoi110StarryCover } from '@/components/wedding/SignatureBatch4Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ThiepCuoi110PreTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function formatTimeDigits(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function buildGoogleCalendarUrl(params: {
  coupleTitle: string;
  event: WeddingEventDetail;
}): string {
  const { year, month, day } = parseVietnamDateParts(params.event.solar_date);
  const { hour, minute } = extractStartTime(params.event.time_range);
  const startUtcMs = Date.UTC(year, month - 1, day, hour - 7, minute, 0);
  const endUtcMs = startUtcMs + 2 * 60 * 60 * 1000;

  const fmt = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';

  const location = `${params.event.venue_name}, ${params.event.address_text || params.event.address}`;
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Đám cưới ${params.coupleTitle}`,
    dates: `${fmt(startUtcMs)}/${fmt(endUtcMs)}`,
    ctz: 'Asia/Ho_Chi_Minh',
    details: `Tiệc cưới của ${params.coupleTitle} tại ${location}`,
    location,
  });
  return `https://www.google.com/calendar/render?${query.toString()}`;
}

function resolveMapsDirectionUrl(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  const dest = encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  );
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
}

export function ThiepCuoi110PreTemplate({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi110PreTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hồng Đăng';
  const brideShortName = wedding.bride_info.short_name || 'Thu Nhi';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Lời ngỏ' },
    { id: 'chuyen-tinh-yeu', label: 'Tình yêu' },
    { id: 'ngay-cuoi', label: 'Ngày cưới' },
    { id: 'dia-diem', label: 'Địa chỉ' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'xac-nhan-tham-du', label: 'Lời chúc' },
  ];

  const heroCoverPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/thiep-cuoi-110-pre/images/couple_smile.webp',
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <ThiepCuoi110StarryCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={heroCoverPhoto}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuestName = resolvedGuestName || guestName || 'Quý Khách';
        const copy = resolveWeddingCopy(wedding);
        const customTimelineItems = copy.timelineItems([]);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');
        const ceremonyEvent = wedding.groom_event;
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-29';
        const { countdown } = useCountdownTimer(targetDate);

        const dateParts = parseVietnamDateParts(receptionEvent.solar_date);
        const monthEn = MONTH_NAMES_EN[dateParts.month - 1] ?? 'May';
        const dayOrdinal = getOrdinalSuffix(dateParts.day);

        return (
          <DesktopSplitInvitationLayout
            groomShortName={groomShortName}
            brideShortName={brideShortName}
            solarDate={receptionEvent.solar_date}
            lunarDate={receptionEvent.lunar_date}
            timeRange={receptionEvent.time_range}
            ceremonyName={receptionEvent.ceremony_name}
            sections={quickTocItems}
            theme={theme}
          >
            {/* Lớp sao lấp lánh bay lượn */}
            <KoreanFloatingStars />

            <div
              className="relative min-h-screen text-[#80735E] selection:bg-[#8A7B65] selection:text-white"
              style={{
                backgroundColor: '#FAF8F5',
                fontFamily: 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
              }}
            >
              {/* ==================== 1. HERO COVER: HASHTAGS & BAO THƯ SAO ==================== */}
              <header id="mo-dau" className="relative px-5 pt-10 pb-8 text-center max-w-lg mx-auto">
                {/* 2 Hashtag phong cách Hàn Quốc */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="flex items-center justify-between text-xs sm:text-sm font-medium tracking-wide text-[#8A7B65]/90 mb-8">
                  <span>#WeddingForever</span>
                  <span>#{groomShortName} &amp; #{brideShortName}</span>
                </ScrollReveal>

                {/* Bao thư lãng mạn chứa ảnh cưới nhô lên */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="scale-pop" className="relative mx-auto w-full max-w-[360px] aspect-[4/5] flex items-center justify-center">
                  {/* Ngôi sao trang trí góc bao thư */}
                  <div className="absolute -top-4 -left-2 z-20">
                    <GoldStar3D size={32} />
                  </div>
                  <div className="absolute top-12 -right-3 z-20">
                    <WireframeStar size={26} />
                  </div>
                  <div className="absolute -bottom-3 -left-3 z-20">
                    <WireframeStar size={24} />
                  </div>
                  <div className="absolute -bottom-4 -right-2 z-20">
                    <GoldStar3D size={36} />
                  </div>

                  {/* Toàn bộ khối bao thư ảnh */}
                  <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-lg border border-[#8A7B65]/15">
                    <Image
                      src="/templates/thiep-cuoi-110-pre/images/hero_envelope_full.webp"
                      alt={coupleTitle}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 360px"
                    />
                  </div>
                </ScrollReveal>
              </header>

              {/* ==================== 2. WELCOME TO OUR WEDDING ==================== */}
              <section className="px-5 py-8 text-center max-w-lg mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h1 className="text-xl sm:text-2xl font-normal tracking-wide text-[#736652]">
                    {copy.heroInvite('Welcome to our wedding')}
                  </h1>
                  <p className="mt-2 text-base sm:text-lg font-medium tracking-[0.15em] text-[#8A7B65]">
                    {dateParts.year}.{String(dateParts.month).padStart(2, '0')}.{String(dateParts.day).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-normal text-[#736652]">
                    {groomFullName} &amp; {brideFullName}
                  </p>
                  {copy.hasCustomQuote && (
                    <p className="mt-3 text-xs italic leading-relaxed text-[#736652]/90">
                      &ldquo;{copy.quote('')}&rdquo;
                    </p>
                  )}
                </ScrollReveal>

                {/* Ảnh cưới cặp đôi đứng cười */}
                {sections.album && (
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mt-8 mx-auto w-full max-w-[380px] aspect-[3/4] overflow-hidden rounded-2xl shadow-md border border-[#8A7B65]/15">
                    <Image
                      src="/templates/thiep-cuoi-110-pre/images/couple_smile.webp"
                      alt={`Ảnh cưới ${coupleTitle}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 380px"
                    />
                    <div className="absolute -bottom-2 -right-2 z-10">
                      <GoldStar3D size={30} />
                    </div>
                  </ScrollReveal>
                )}
              </section>

              {/* ==================== 3. LOVE IS LOVE & BỨC THƠ 1 ==================== */}
              {sections.love_story && (
                <section id="chuyen-tinh-yeu" className="px-5 py-10 max-w-lg mx-auto">
                  {sections.album && (
                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto w-full max-w-[340px] aspect-[2/3] overflow-hidden rounded-2xl shadow-md border border-[#8A7B65]/15">
                      <Image
                        src="/templates/thiep-cuoi-110-pre/images/bride_solo.webp"
                        alt={brideFullName}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 85vw, 340px"
                      />
                      <div className="absolute -top-3 -left-3 z-10">
                        <GoldStar3D size={28} />
                      </div>
                    </ScrollReveal>
                  )}

                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-6 text-center">
                    <p className="text-xl sm:text-2xl font-normal text-[#8A7B65]">
                      {copy.title('our_story', 'Love is love')}
                    </p>
                    {!copy.title('our_story', '') && (
                      <p className="text-xl sm:text-2xl font-normal text-[#8A7B65]">
                        Feeling love
                      </p>
                    )}

                    <div className="mt-8 space-y-2 text-xs sm:text-sm text-[#736652]/90 leading-relaxed font-light px-2">
                      {copy.hasCustomStory ? (
                        <p>{copy.story('')}</p>
                      ) : (
                        <>
                          <p>Ta gặp nhau giữa những vì sao,</p>
                          <p>nhịp tim rung động, ánh mắt giao nhau,</p>
                          <p>sánh bước bên nhau qua dòng chảy thời gian.</p>
                          <p>Mỗi khoảnh khắc đều được khắc ghi vào các chòm sao;</p>
                          <p>những lời thì thầm tan biến trong màn sương mai cuối cùng</p>
                          <p>sẽ hóa thành dấu ấn vĩnh cửu màu hổ phách.</p>
                        </>
                      )}
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 4. ẢNH NẾN BÁNH KEM BĂNG DÍNH & LỜI THƠ 2 ==================== */}
              <section className="px-5 py-10 max-w-lg mx-auto text-center">
                {sections.album && (
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto w-full max-w-[380px] aspect-[4/3]">
                    {/* Băng dính dán mép trên ảnh */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                      <WashiTapeBadge />
                    </div>
                    <div className="absolute -bottom-3 -left-2 z-20">
                      <GoldStar3D size={32} />
                    </div>

                    <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-md border border-[#8A7B65]/15">
                      <Image
                        src="/templates/thiep-cuoi-110-pre/images/cake_candle.webp"
                        alt="Khoảnh khắc lung linh"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 90vw, 380px"
                      />
                    </div>
                  </ScrollReveal>
                )}

                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <p className="mt-6 text-2xl font-normal text-[#8A7B65]">
                    Forever
                  </p>

                  <div className="mt-6 space-y-2 text-xs sm:text-sm text-[#736652]/90 leading-relaxed font-light px-2">
                    <p>Khi cộng tất cả những điều nhỏ nhặt</p>
                    <p>không thể đếm xuể giữa chúng ta lại,</p>
                    <p>điều đó có nghĩa là chúng ta sinh ra là để dành cho nhau.</p>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 5. WEDDING DATE & TIMELINE ==================== */}
              <section id="ngay-cuoi" className="px-5 py-12 max-w-lg mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="scale-pop">
                  <div className="flex items-center justify-center gap-2">
                    <WireframeStar size={18} />
                    <h2 className="text-2xl font-normal tracking-wide text-[#736652]">
                      {copy.title('save_the_date', 'Wedding Date')}
                    </h2>
                    <GoldStar3D size={20} />
                  </div>

                  {/* Ngày tháng to nổi bật */}
                  <div className="mt-6">
                    <span className="block text-xl font-normal text-[#8A7B65]">
                      {monthEn}
                    </span>
                    <span className="text-5xl sm:text-6xl font-light text-[#8A7B65] leading-none inline-block mt-1">
                      {dayOrdinal}
                    </span>
                  </div>

                  {/* Hình chạm cốc rượu vang */}
                  <div className="mt-6 flex justify-center">
                    <ChampagneToastIcon className="h-12 w-12 text-[#8A7B65]" />
                  </div>
                </ScrollReveal>

                {/* 3 mốc thời gian */}
                {sections.timeline && (
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-up" className="mt-10 max-w-md mx-auto">
                    {copy.title('timeline', '') && (
                      <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#8A7B65]">
                        {copy.title('timeline', '')}
                      </p>
                    )}
                    {customTimelineItems.length > 0 ? (
                      <div className="space-y-3 text-left">
                        {customTimelineItems.map((item, idx) => (
                          <div key={`${item.time}-${idx}`} className="flex items-start gap-3 rounded-xl border border-[#8A7B65]/20 bg-white/80 p-3">
                            <span className="shrink-0 text-xs font-semibold text-[#8A7B65] min-w-[54px]">{item.time}</span>
                            <div className="text-xs leading-relaxed text-[#736652]">
                              <p className="font-semibold">{item.title}</p>
                              {item.description && <p className="mt-0.5 text-[#8A7B65]">{item.description}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 divide-x divide-[#8A7B65]/20">
                        <div className="flex flex-col items-center px-2">
                          <ChairRibbonIcon className="h-8 w-8 text-[#8A7B65]" />
                          <span className="mt-3 text-xs sm:text-sm font-medium text-[#736652]">
                            Check-in
                          </span>
                          <span className="mt-1 text-xs text-[#8A7B65]">
                            {formatTimeDigits(ceremonyEvent?.time_range ?? '12:00')}
                          </span>
                        </div>

                        <div className="flex flex-col items-center px-2">
                          <FloralArchIcon className="h-8 w-8 text-[#8A7B65]" />
                          <span className="mt-3 text-xs sm:text-sm font-medium text-[#736652]">
                            Lễ cưới
                          </span>
                          <span className="mt-1 text-xs text-[#8A7B65]">
                            {formatTimeDigits(receptionEvent?.time_range ?? '13:00')}
                          </span>
                        </div>

                        <div className="flex flex-col items-center px-2">
                          <CutleryRibbonIcon className="h-8 w-8 text-[#8A7B65]" />
                          <span className="mt-3 text-xs sm:text-sm font-medium text-[#736652]">
                            Tiệc cưới
                          </span>
                          <span className="mt-1 text-xs text-[#8A7B65]">
                            15:00
                          </span>
                        </div>
                      </div>
                    )}
                  </ScrollReveal>
                )}
              </section>

              {/* ==================== 6. ĐỒNG HỒ ĐẾM NGƯỢC (COUNTDOWN) ==================== */}
              {sections.countdown && (
                <section className="px-5 py-8 max-w-lg mx-auto text-center">
                  {copy.title('countdown', '') && (
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#8A7B65]">
                      {copy.title('countdown', '')}
                    </p>
                  )}
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="grid grid-cols-4 gap-3 max-w-xs mx-auto">
                    <div className="rounded-2xl bg-[#8A7B65] p-3 text-white shadow-sm">
                      <span className="block text-2xl font-light">
                        {countdown.days}
                      </span>
                      <span className="text-[11px] font-light italic">
                        ngày
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#8A7B65] p-3 text-white shadow-sm">
                      <span className="block text-2xl font-light">
                        {countdown.hours}
                      </span>
                      <span className="text-[11px] font-light italic">
                        giờ
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#8A7B65] p-3 text-white shadow-sm">
                      <span className="block text-2xl font-light">
                        {countdown.minutes}
                      </span>
                      <span className="text-[11px] font-light italic">
                        phút
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#8A7B65] p-3 text-white shadow-sm">
                      <span className="block text-2xl font-light">
                        {countdown.seconds}
                      </span>
                      <span className="text-[11px] font-light italic">
                        giây
                      </span>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 6B. TRANG PHỤC DỰ TIỆC (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="px-5 py-6 max-w-lg mx-auto text-center">
                  <div className="rounded-2xl border border-[#8A7B65]/20 bg-white/85 p-5 shadow-sm">
                    <p className="text-lg font-normal text-[#736652]">
                      {copy.title('dress_code', 'Dress Code')}
                    </p>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs leading-relaxed text-[#8A7B65]">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-8 w-8 rounded-full border-2 border-white shadow ring-1 ring-[#8A7B65]/30"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#736652]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 7. ẢNH NỤ HÔN BÁNH KEM & LỜI THƠ 3 ==================== */}
              <section className="px-5 py-10 max-w-lg mx-auto text-center">
                {sections.album && (
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto w-full max-w-[380px] aspect-[4/3] overflow-hidden rounded-2xl shadow-md border border-[#8A7B65]/15">
                    <Image
                      src="/templates/thiep-cuoi-110-pre/images/kiss_cake.webp"
                      alt="Nụ hôn ngọt ngào"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 380px"
                    />
                    <div className="absolute top-1/2 -left-2 -translate-y-1/2 z-10">
                      <GoldStar3D size={28} />
                    </div>
                  </ScrollReveal>
                )}

                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-8 space-y-2 text-xs sm:text-sm text-[#736652]/90 leading-relaxed font-light px-2">
                  <p>Ngoài ánh nắng mặt trời,</p>
                  <p>ngoài những nụ hôn,</p>
                  <p>ngoài hương thơm của đồng ruộng,</p>
                  <p>mọi thứ khác đều không quan trọng đối với chúng ta.</p>
                </ScrollReveal>
              </section>

              {/* ==================== 8. WEDDING ADDRESS & MAP ==================== */}
              <section id="dia-diem" className="px-5 py-10 max-w-lg mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="flex items-center justify-center gap-2">
                  <WireframeStar size={18} />
                  <h2 className="text-2xl font-normal tracking-wide text-[#736652]">
                    Wedding Address
                  </h2>
                  <GoldStar3D size={20} />
                </ScrollReveal>

                {/* Bức ảnh khung uốn lượn hình đám mây */}
                {sections.album && (
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mt-8 mx-auto w-full max-w-[360px] aspect-[4/3] overflow-hidden rounded-[40px] shadow-md border border-[#8A7B65]/15">
                    <Image
                      src="/templates/thiep-cuoi-110-pre/images/cloud_kiss.webp"
                      alt="Bên nhau trọn đời"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 360px"
                    />
                    <div className="absolute -bottom-2 right-4 z-10">
                      <GoldStar3D size={32} />
                    </div>
                  </ScrollReveal>
                )}

                {/* Khung địa chỉ và bản đồ */}
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-8 rounded-2xl border border-[#8A7B65]/20 bg-white/80 p-5 shadow-sm text-left max-w-md mx-auto">
                  <p className="text-xs font-semibold leading-snug text-[#736652] sm:text-sm">
                    {receptionEvent.venue_name || 'Khách sạn ZenLove'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8A7B65] leading-relaxed">
                    {receptionEvent.address_text || receptionEvent.address || 'Hoàng Mai, Tp Hà Nội'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {sections.map && (
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-full bg-[#8A7B65] px-6 py-2 text-xs font-semibold text-white shadow transition hover:bg-[#736652]"
                      >
                        Mở Google Maps
                      </a>
                    )}
                    <a
                      href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full border border-[#8A7B65] px-5 py-2 text-xs font-semibold text-[#8A7B65] transition hover:bg-[#8A7B65]/10"
                    >
                      Thêm vào lịch
                    </a>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 9. TRAO NHẪN CƯỚI & LỜI THƠ 4 ==================== */}
              <section className="px-5 py-8 max-w-lg mx-auto text-center">
                {sections.album && (
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto w-full max-w-[400px] aspect-[4/3]">
                    {/* Băng dính mép trên */}
                    <div className="absolute -top-3 left-1/3 z-20">
                      <WashiTapeBadge />
                    </div>
                    <div className="absolute -top-2 right-4 z-20">
                      <GoldStar3D size={30} />
                    </div>

                    <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-md border border-[#8A7B65]/15">
                      <Image
                        src="/templates/thiep-cuoi-110-pre/images/rings_couple.webp"
                        alt="Trao nhau hẹn ước"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 95vw, 400px"
                      />
                    </div>
                  </ScrollReveal>
                )}

                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-8 space-y-2 text-xs sm:text-sm text-[#736652]/90 leading-relaxed font-light px-2">
                  <p>Khi những nguyên tắc gặp gỡ tia lửa tình yêu,</p>
                  <p>những ngoại lệ sẽ được tạo ra hết lần này đến lần khác.</p>
                  <p>Em chỉ cần đứng đó, em không cần làm gì cả,</p>
                  <p>anh sẽ yêu em.</p>
                </ScrollReveal>
              </section>

              {/* ==================== 10. HỘP MỪNG CƯỚI ==================== */}
              {sections.bank_qr && (
                <section id="hop-mung-cuoi" className="px-5 py-8 max-w-lg mx-auto text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#8A7B65]/20 bg-white/90 p-6 shadow-sm">
                    <h3 className="text-xl font-normal text-[#736652]">
                      Gửi Quà Mừng Cưới
                    </h3>
                    <p className="mt-2 text-xs text-[#8A7B65] max-w-xs mx-auto">
                      Sự hiện diện và lời chúc phúc của quý khách là niềm hạnh phúc lớn nhất đối với chúng mình.
                    </p>

                    <div className="mt-5 flex justify-center">
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        preferredSide={preferredSide ?? resolvedSide}
                        revealOnScroll
                        revealReady={isIntroReady}
                        renderTrigger={(openModal) => (
                          <button
                            type="button"
                            onClick={openModal}
                            className="inline-flex items-center justify-center rounded-full bg-[#8A7B65] px-8 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-[#736652]"
                          >
                            Mở Hộp Mừng Cưới
                          </button>
                        )}
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 11. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT ==================== */}
              {sections.rsvp && (
                <section id="xac-nhan-tham-du" className="max-w-lg mx-auto">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={displayGuestName}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    singleColumn={true}
                    sectionTitle={copy.title('rsvp', 'Xác Nhận Tham Dự')}
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </section>
              )}

              {/* ==================== 12. THANK YOU ==================== */}
              <footer className="px-5 pt-6 pb-20 text-center max-w-lg mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p className="text-3xl sm:text-4xl font-normal text-[#8A7B65]">
                    {copy.title('thank_you', 'Thank you')}
                  </p>
                  <p className="mt-3 text-xs sm:text-sm text-[#736652]/80 font-light">
                    {copy.thankYou('Rất mong được gặp bạn tại đám cưới của chúng mình.')}
                  </p>
                  <p className="mt-3 text-base font-normal text-[#8A7B65]">
                    {groomShortName} &amp; {brideShortName}
                  </p>
                </ScrollReveal>
              </footer>
            </div>

            {/* Modal xem ảnh phóng to */}
            {selectedPhoto && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                onClick={() => setSelectedPhoto(null)}
              >
                <div className="relative max-h-[90vh] max-w-[90vw] aspect-[3/4]">
                  <Image
                    src={selectedPhoto}
                    alt="Phóng to ảnh cưới"
                    fill
                    className="object-contain"
                    sizes="90vw"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 rounded-full bg-white/20 p-2 text-white hover:bg-white/40"
                >
                  Đóng
                </button>
              </div>
            )}
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
