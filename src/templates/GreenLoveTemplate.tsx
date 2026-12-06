'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  GreenLoveFallingLeaves,
  GreenLoveHeartIcon,
  GreenLoveRingsIcon,
} from '@/components/wedding/GreenLoveArtwork';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { GreenLoveOliveCover } from '@/components/wedding/SignatureBatch4Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface GreenLoveTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const WEEKDAY_NAMES_VI = [
  'CHỦ NHẬT',
  'THỨ HAI',
  'THỨ BA',
  'THỨ TƯ',
  'THỨ NĂM',
  'THỨ SÁU',
  'THỨ BẢY',
];

function getWeekdayLabel(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_NAMES_VI[dayOfWeek] ?? 'CHỦ NHẬT';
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

export function GreenLoveTemplate({
  payload,
  guestName,
  preferredSide = null,
}: GreenLoveTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Anh Đức';
  const brideShortName = wedding.bride_info.short_name || 'Lan Ngọc';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  // Album ảnh cưới đồi cỏ thiên nhiên
  const natureGallery = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/green-love/images/gallery_01.webp',
    '/templates/green-love/images/gallery_02.webp',
    '/templates/green-love/images/gallery_03.webp',
    '/templates/green-love/images/gallery_04.webp',
    '/templates/green-love/images/gallery_05.webp',
    '/templates/green-love/images/gallery_06.webp',
  ]);

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'loi-mo-dau', label: 'Lời ngỏ' },
    { id: 'chuyen-tinh-yeu', label: 'Cặp đôi' },
    { id: 'thoi-gian-dia-diem', label: 'Sự kiện' },
    { id: 'album-anh-cuoi', label: 'Album ảnh' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'xac-nhan-tham-du', label: 'Lời chúc' },
  ];

  const heroCoverPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/green-love/images/hero_cover.webp',
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <GreenLoveOliveCover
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
            {/* Lớp lá olive rơi bồng bềnh */}
            <GreenLoveFallingLeaves />

            <div
              className="relative min-h-screen text-[#2C3527] selection:bg-[#5B6E47] selection:text-white"
              style={{
                backgroundColor: '#F7F6F2',
                fontFamily: 'var(--font-be-vietnam), system-ui, sans-serif',
              }}
            >
              {/* ==================== 1. HERO COVER ==================== */}
              <section className="relative flex flex-col items-center pt-8 pb-14 text-center px-4">
                {/* Ảnh cưới dọc lớn */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="scale-pop" className="relative mx-auto w-full max-w-[420px] aspect-[3/4] overflow-hidden rounded-2xl shadow-xl">
                  <Image
                    src={resolveCuratedHeroPhoto(
                      wedding.cover_image_url,
                      '/templates/green-love/images/hero_cover.webp',
                    )}
                    alt={coupleTitle}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 640px) 95vw, 420px"
                  />
                </ScrollReveal>

                {/* Chữ Wedding viết tay nghệ thuật */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="text-reveal" className="mt-6">
                  <span
                    className="text-4xl sm:text-5xl font-normal text-[#5B6E47] block"
                    style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                  >
                    Wedding
                  </span>
                </ScrollReveal>

                {/* Tên cặp đôi in hoa thanh thoát */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={150} variant="text-reveal">
                  <h1
                    className="mt-3 text-2xl sm:text-3xl font-light tracking-[0.25em] text-[#38472B] uppercase"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                  >
                    {groomFullName} &amp; {brideFullName}
                  </h1>

                  {/* Lời mở đầu & Ngày cưới */}
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#6B7A63]">
                    {copy.title('save_the_date', 'Save The Date')}
                  </p>
                  <p
                    className="mt-1 text-base tracking-[0.2em] font-medium text-[#5B6E47]"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                  >
                    {(() => {
                      const { day, month, year } = parseVietnamDateParts(receptionEvent.solar_date);
                      return `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`;
                    })()}
                  </p>
                </ScrollReveal>
              </section>

              {/* ==================== 2. LỜI ĐỀ TỪ & NHÀ TRAI - NHÀ GÁI ==================== */}
              <section id="loi-mo-dau" className="px-5 py-10 max-w-xl mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#5B6E47] font-semibold">
                    OUR SPECIAL DAY
                  </p>
                  <blockquote className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A5741] italic font-light px-2">
                    {copy.hasCustomQuote ? (
                      copy.quote('')
                    ) : (
                      <>
                        &ldquo;Hôn nhân là chuyện cả đời, yêu người vừa ý, cưới người mình thương.
                        Cảm ơn vì đã luôn đồng hành, cùng nhau đi qua những năm tháng thanh xuân rực rỡ nhất.&rdquo;
                      </>
                    )}
                  </blockquote>
                  {sections.love_story && copy.hasCustomStory && (
                    <div className="mt-5 rounded-2xl border border-[#5B6E47]/20 bg-white/80 p-4 text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#5B6E47] font-semibold">
                        {copy.title('our_story', 'Câu chuyện tình yêu')}
                      </p>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4A5741]">
                        {copy.story('')}
                      </p>
                    </div>
                  )}
                </ScrollReveal>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 items-center gap-6 pt-6 border-t border-[#5B6E47]/20">
                  {/* Cột Nhà Trai */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="text-center sm:text-right space-y-1">
                    <p className="text-xs tracking-wider uppercase font-semibold text-[#5B6E47]">
                      Nhà Trai
                    </p>
                    <p className="text-xs text-[#6B7A63]">
                      Bố: {wedding.groom_info.father_name || 'Hoàng Minh Đức'}
                    </p>
                    <p className="text-xs text-[#6B7A63]">
                      Mẹ: {wedding.groom_info.mother_name || 'Nguyễn Thu Lan'}
                    </p>
                    <p
                      className="pt-2 text-2xl font-normal text-[#38472B]"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      {groomShortName}
                    </p>
                  </ScrollReveal>

                  {/* Icon trái tim nét vẽ chì ở giữa */}
                  <ScrollReveal ready={isIntroReady} delayMs={60} variant="scale-pop" className="flex justify-center">
                    <GreenLoveHeartIcon className="h-10 w-10 text-[#5B6E47]" />
                  </ScrollReveal>

                  {/* Cột Nhà Gái */}
                  <ScrollReveal ready={isIntroReady} delayMs={120} variant="slide-right" className="text-center sm:text-left space-y-1">
                    <p className="text-xs tracking-wider uppercase font-semibold text-[#5B6E47]">
                      Nhà Gái
                    </p>
                    <p className="text-xs text-[#6B7A63]">
                      Bố: {wedding.bride_info.father_name || 'Trần Văn Hải'}
                    </p>
                    <p className="text-xs text-[#6B7A63]">
                      Mẹ: {wedding.bride_info.mother_name || 'Lê Thị Hồng'}
                    </p>
                    <p
                      className="pt-2 text-2xl font-normal text-[#38472B]"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      {brideShortName}
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* ==================== 3. CẶP ẢNH ĐỨNG KHUNG XANH RÊU ==================== */}
              <section id="chuyen-tinh-yeu" className="px-4 py-8 max-w-xl mx-auto">
                <div className="rounded-3xl bg-[#5B6E47] p-5 sm:p-7 shadow-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-md">
                      <Image
                        src="/templates/green-love/images/photo_left.webp"
                        alt={groomShortName}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 45vw, 220px"
                      />
                    </ScrollReveal>
                    <ScrollReveal ready={isIntroReady} delayMs={100} variant="slide-right" className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-md">
                      <Image
                        src="/templates/green-love/images/photo_right.webp"
                        alt={brideShortName}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 45vw, 220px"
                      />
                    </ScrollReveal>
                  </div>
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <p
                      className="mt-5 text-center text-xl font-normal text-white/90"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      Together is a wonderful place to be
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* ==================== 4. LỜI KÍNH MỜI & BỘ 3 ẢNH SO LE ==================== */}
              <section className="px-5 py-12 max-w-xl mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <span
                    className="text-3xl sm:text-4xl text-[#5B6E47]"
                    style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                  >
                    {copy.heroInvite('Trân trọng kính mời')}
                  </span>
                  <p className="mt-3 text-base sm:text-lg font-medium text-[#38472B]">
                    Quý khách: <span className="text-[#5B6E47] font-semibold">{displayGuestName}</span>
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-[#6B7A63] leading-relaxed max-w-md mx-auto">
                    Đến tham dự buổi tiệc chung vui và chia sẻ những khoảnh khắc hạnh phúc cùng gia đình chúng mình.
                  </p>
                </ScrollReveal>

                {/* Bộ 3 ảnh cưới so le */}
                <div className="mt-8 grid grid-cols-3 items-center gap-3">
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-md mt-6">
                    <Image
                      src="/templates/green-love/images/triple_01.webp"
                      alt="Khoảnh khắc 1"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 30vw, 150px"
                    />
                  </ScrollReveal>
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="scale-pop" className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-lg -mb-2">
                    <Image
                      src="/templates/green-love/images/triple_02.webp"
                      alt="Khoảnh khắc 2"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 33vw, 170px"
                    />
                  </ScrollReveal>
                  <ScrollReveal ready={isIntroReady} delayMs={180} variant="scale-pop" className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-md mt-6">
                    <Image
                      src="/templates/green-love/images/triple_03.webp"
                      alt="Khoảnh khắc 3"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 30vw, 150px"
                    />
                  </ScrollReveal>
                </div>
              </section>

              {/* ==================== 5. SỰ KIỆN: BỮA TIỆC CHUNG VUI ==================== */}
              <section id="thoi-gian-dia-diem" className="px-4 py-8 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#5B6E47]/25 bg-white p-6 sm:p-8 shadow-sm text-center">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#5B6E47] font-semibold">
                    TIỆC MỪNG CHUNG VUI
                  </p>
                  <h2
                    className="mt-2 text-2xl font-light tracking-wide text-[#38472B]"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                  >
                    {receptionEvent.venue_name || 'Bữa Tiệc Chung Vui'}
                  </h2>

                  {/* Bảng lịch 3 cột độc đáo */}
                  {(() => {
                    const dateParts = parseVietnamDateParts(receptionEvent.solar_date);
                    const weekday = getWeekdayLabel(receptionEvent.solar_date);
                    return (
                      <div className="mt-6 flex items-center justify-center gap-4 border-y border-[#5B6E47]/20 py-4 max-w-sm mx-auto">
                        <div className="flex-1 text-center">
                          <span className="block text-xs uppercase tracking-wider text-[#6B7A63] font-medium">
                            THÁNG
                          </span>
                          <span
                            className="text-xl font-bold text-[#38472B]"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {String(dateParts.month).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="flex-1 text-center border-x border-[#5B6E47]/20 px-3">
                          <span className="block text-xs uppercase tracking-widest text-[#5B6E47] font-semibold">
                            {weekday}
                          </span>
                          <span
                            className="text-4xl font-extrabold text-[#5B6E47] leading-none"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {dateParts.day}
                          </span>
                        </div>

                        <div className="flex-1 text-center">
                          <span className="block text-xs uppercase tracking-wider text-[#6B7A63] font-medium">
                            NĂM
                          </span>
                          <span
                            className="text-xl font-bold text-[#38472B]"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {dateParts.year}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {receptionEvent.lunar_date && (
                    <p className="mt-3 text-xs text-[#6B7A63]">
                      (Tức ngày {receptionEvent.lunar_date})
                    </p>
                  )}

                  <p className="mt-4 text-sm font-semibold text-[#38472B]">
                    Vào lúc {formatTimeDigits(receptionEvent.time_range)}
                  </p>
                  <p className="mx-auto mt-1 max-w-[265px] text-xs font-medium leading-snug text-[#5B6E47] sm:text-sm">
                    {receptionEvent.venue_name}
                  </p>
                  <p className="mx-auto mt-1 max-w-[265px] text-[11px] leading-relaxed text-[#6B7A63]">
                    {receptionEvent.address_text || receptionEvent.address}
                  </p>

                  {/* 2 nút thao tác */}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {sections.map && (
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-full bg-[#5B6E47] px-6 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-[#4A5741]"
                      >
                        Xem chỉ đường
                      </a>
                    )}
                    <a
                      href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full border border-[#5B6E47] px-6 py-2.5 text-xs font-semibold text-[#5B6E47] transition hover:bg-[#5B6E47]/10"
                    >
                      Thêm vào lịch
                    </a>
                  </div>
                </ScrollReveal>

                {/* Phân cách nhẫn cưới */}
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="my-8 flex justify-center">
                  <GreenLoveRingsIcon className="h-10 w-10 text-[#5B6E47]" />
                </ScrollReveal>

                {/* Sự kiện 2: Lễ Thành Hôn */}
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#5B6E47]/25 bg-white p-6 sm:p-8 shadow-sm text-center">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#5B6E47] font-semibold">
                    NGHI THỨC TRỌNG ĐẠI
                  </p>
                  <h2
                    className="mt-2 text-2xl font-light tracking-wide text-[#38472B]"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                  >
                    {ceremonyEvent.ceremony_name || 'Lễ Thành Hôn'}
                  </h2>

                  {(() => {
                    const dateParts = parseVietnamDateParts(ceremonyEvent.solar_date);
                    const weekday = getWeekdayLabel(ceremonyEvent.solar_date);
                    return (
                      <div className="mt-6 flex items-center justify-center gap-4 border-y border-[#5B6E47]/20 py-4 max-w-sm mx-auto">
                        <div className="flex-1 text-center">
                          <span className="block text-xs uppercase tracking-wider text-[#6B7A63] font-medium">
                            THÁNG
                          </span>
                          <span
                            className="text-xl font-bold text-[#38472B]"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {String(dateParts.month).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="flex-1 text-center border-x border-[#5B6E47]/20 px-3">
                          <span className="block text-xs uppercase tracking-widest text-[#5B6E47] font-semibold">
                            {weekday}
                          </span>
                          <span
                            className="text-4xl font-extrabold text-[#5B6E47] leading-none"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {dateParts.day}
                          </span>
                        </div>

                        <div className="flex-1 text-center">
                          <span className="block text-xs uppercase tracking-wider text-[#6B7A63] font-medium">
                            NĂM
                          </span>
                          <span
                            className="text-xl font-bold text-[#38472B]"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                          >
                            {dateParts.year}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {ceremonyEvent.lunar_date && (
                    <p className="mt-3 text-xs text-[#6B7A63]">
                      (Tức ngày {ceremonyEvent.lunar_date})
                    </p>
                  )}

                  <p className="mt-4 text-sm font-semibold text-[#38472B]">
                    Vào lúc {formatTimeDigits(ceremonyEvent.time_range)}
                  </p>
                  <p className="mx-auto mt-1 max-w-[270px] text-xs font-medium text-[#5B6E47] leading-snug">
                    {ceremonyEvent.venue_name}
                  </p>
                  <p className="mx-auto mt-1 max-w-[265px] text-[11px] text-[#6B7A63] leading-relaxed">
                    {ceremonyEvent.address_text || ceremonyEvent.address}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {sections.map && (
                      <a
                        href={resolveMapsDirectionUrl(ceremonyEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center rounded-full bg-[#5B6E47] px-6 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-[#4A5741]"
                      >
                        Xem chỉ đường
                      </a>
                    )}
                    <a
                      href={buildGoogleCalendarUrl({ coupleTitle, event: ceremonyEvent })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full border border-[#5B6E47] px-6 py-2.5 text-xs font-semibold text-[#5B6E47] transition hover:bg-[#5B6E47]/10"
                    >
                      Thêm vào lịch
                    </a>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 5B & 5C. LỊCH TRÌNH & DRESS CODE (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.timeline && customTimelineItems.length > 0 && (
                <section className="px-4 py-8 max-w-xl mx-auto">
                  <div className="rounded-3xl border border-[#5B6E47]/20 bg-white p-6 shadow-sm">
                    <p className="text-center text-xs uppercase tracking-[0.25em] text-[#5B6E47] font-semibold">
                      {copy.title('timeline', 'Lịch trình ngày cưới')}
                    </p>
                    <div className="mt-5 space-y-3">
                      {customTimelineItems.map((item, idx) => (
                        <div key={`${item.time}-${idx}`} className="flex items-start gap-3 rounded-xl bg-[#F7F6F2] p-3">
                          <span className="shrink-0 font-semibold text-xs text-[#5B6E47] min-w-[52px]">
                            {item.time}
                          </span>
                          <div className="text-xs text-[#38472B]">
                            <p className="font-semibold">{item.title}</p>
                            {item.description && <p className="mt-0.5 text-[#6B7A63]">{item.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="px-4 py-8 max-w-xl mx-auto text-center">
                  <div className="rounded-3xl border border-[#5B6E47]/20 bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#5B6E47] font-semibold">
                      {copy.title('dress_code', 'Trang phục dự tiệc')}
                    </p>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs text-[#6B7A63]">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#5B6E47]/20"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#38472B]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 6. GOLDEN HOUR OF LOVE & ALBUM ẢNH ==================== */}
              {sections.album && (
                <section id="album-anh-cuoi" className="py-12">
                  {/* Banner xanh rêu thơ mộng */}
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="bg-[#5B6E47] px-6 py-10 text-center text-white">
                    <p className="text-xs tracking-[0.3em] uppercase opacity-80 font-medium">
                      SWEET MOMENTS
                    </p>
                    <h2
                      className="mt-2 text-2xl sm:text-3xl font-light tracking-[0.2em] uppercase"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                    >
                      {copy.title('album', 'GOLDEN HOUR OF LOVE')}
                    </h2>
                    <p
                      className="mt-3 text-base sm:text-lg text-white/90 max-w-md mx-auto"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      &ldquo;You are my today and all of my tomorrows. Every love story is beautiful, but ours is my favorite.&rdquo;
                    </p>
                  </ScrollReveal>

                  {/* Ảnh ngang rộng đồi cỏ */}
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-full aspect-[16/9] max-w-3xl mx-auto overflow-hidden shadow-md">
                    <Image
                      src="/templates/green-love/images/gallery_wide.webp"
                      alt="Đồi cỏ thiên nhiên"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 768px"
                    />
                  </ScrollReveal>

                  {/* Lưới ảnh 2 cột album cưới */}
                  <div className="mt-4 px-4 max-w-xl mx-auto grid grid-cols-2 gap-3">
                    {natureGallery.map((imgSrc, idx) => (
                      <ScrollReveal
                        key={idx}
                        ready={isIntroReady}
                        delayMs={(idx % 2) * 90}
                        variant="scale-pop"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedPhoto(imgSrc)}
                          className="group relative w-full aspect-[3/4] overflow-hidden rounded-2xl shadow-sm transition hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[#5B6E47]"
                        >
                          <Image
                            src={imgSrc}
                            alt={`Ảnh cưới ${idx + 1}`}
                            fill
                            className="object-cover transition duration-300 group-hover:scale-105"
                            sizes="(max-width: 640px) 48vw, 240px"
                          />
                        </button>
                      </ScrollReveal>
                    ))}
                  </div>
                </section>
              )}

              {/* ==================== 7. HỘP MỪNG CƯỚI ==================== */}
              {sections.bank_qr && (
                <section id="hop-mung-cuoi" className="px-4 py-8 max-w-xl mx-auto text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#5B6E47]/20 bg-white p-6 sm:p-8 shadow-sm">
                    <span
                      className="text-3xl text-[#5B6E47] block"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      Gửi Quà Chúc Phúc
                    </span>
                    <p className="mt-2 text-xs sm:text-sm text-[#6B7A63] max-w-md mx-auto">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà trân quý nhất. Nếu quý khách ở xa muốn gửi quà mừng cưới, có thể mừng qua số tài khoản tại đây.
                    </p>

                    <div className="mt-6 flex justify-center">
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
                            className="inline-flex items-center justify-center rounded-full bg-[#5B6E47] px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#4A5741]"
                          >
                            Mở Hộp Mừng Cưới
                          </button>
                        )}
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 8. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT ==================== */}
              {sections.rsvp && (
                <section id="xac-nhan-tham-du" className="max-w-xl mx-auto">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={displayGuestName}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    singleColumn={true}
                    sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút & Xác Nhận Tham Dự')}
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </section>
              )}

              {/* ==================== 9. ĐẾM NGƯỢC (COUNTDOWN) ==================== */}
              {sections.countdown && (
                <section className="px-4 py-12 text-center max-w-xl mx-auto">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span
                      className="text-4xl text-[#5B6E47] block"
                      style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                    >
                      {copy.title('countdown', 'Countdown')}
                    </span>
                    <p className="mt-1 text-xs uppercase tracking-[0.25em] text-[#6B7A63]">
                      CÙNG ĐÓN CHỜ NGÀY CHUNG ĐÔI
                    </p>
                  </ScrollReveal>

                  <ScrollReveal ready={isIntroReady} delayMs={80} variant="scale-pop" className="mt-6 grid grid-cols-4 gap-3 max-w-sm mx-auto">
                    <div className="rounded-2xl bg-[#5B6E47] p-3 text-white shadow">
                      <span
                        className="block text-2xl sm:text-3xl font-bold"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {String(countdown.days).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-white/80">
                        NGÀY
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#5B6E47] p-3 text-white shadow">
                      <span
                        className="block text-2xl sm:text-3xl font-bold"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-white/80">
                        GIỜ
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#5B6E47] p-3 text-white shadow">
                      <span
                        className="block text-2xl sm:text-3xl font-bold"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-white/80">
                        PHÚT
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#5B6E47] p-3 text-white shadow">
                      <span
                        className="block text-2xl sm:text-3xl font-bold"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-white/80">
                        GIÂY
                      </span>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 10. LỜI CẢM ƠN (THANK YOU) ==================== */}
              <section className="relative px-4 pt-4 pb-20 text-center max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-xl mx-auto">
                  <Image
                    src="/templates/green-love/images/thank_you.webp"
                    alt="Thank You"
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 95vw, 550px"
                  />
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} delayMs={90} variant="text-reveal" className="mt-8">
                  <span
                    className="text-4xl sm:text-5xl text-[#5B6E47] block"
                    style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                  >
                    {copy.title('thank_you', 'Thank you!')}
                  </span>
                  <p className="mt-3 text-xs sm:text-sm text-[#4A5741] leading-relaxed max-w-md mx-auto">
                    {copy.thankYou(
                      'Cảm ơn bạn đã luôn là một phần ý nghĩa trong hành trình yêu thương của chúng mình. Sự hiện diện và chúc phúc của bạn là niềm vinh hạnh lớn lao nhất đối với hai gia đình.',
                    )}
                  </p>
                  <p
                    className="mt-4 text-xl text-[#38472B]"
                    style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                  >
                    {groomShortName} &amp; {brideShortName}
                  </p>
                </ScrollReveal>
              </section>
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
