'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  FallingRosePetals,
  WeddingCarBanner,
  WeddingCardEnvelope,
} from '@/components/wedding/ThiepCuoi47Artwork';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ThiepCuoi47TemplateProps {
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

export function ThiepCuoi47Template({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi47TemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Vinh Quang';
  const brideShortName = wedding.bride_info.short_name || 'Thuý Vân';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const curatedPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/thiep-cuoi-47/images/photo_cover.jpg',
    '/templates/thiep-cuoi-47/images/photo_story.jpg',
  ]);
  const defaultPhotoCover = curatedPhotos[0] || '/templates/thiep-cuoi-47/images/photo_cover.jpg';
  const defaultPhotoGroom = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    '/templates/thiep-cuoi-47/images/photo_groom.jpg',
  );
  const defaultPhotoBride = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    '/templates/thiep-cuoi-47/images/photo_bride.jpg',
  );
  const defaultPhotoStory = curatedPhotos[1] || '/templates/thiep-cuoi-47/images/photo_story.jpg';

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Lời ngỏ' },
    { id: 'gia-dinh', label: 'Gia đình' },
    { id: 'thoi-gian-dia-diem', label: 'Hôn lễ' },
    { id: 'xe-hoa', label: 'Rước dâu' },
    { id: 'album-anh-cuoi', label: 'Album' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'so-luu-but', label: 'Lời chúc' },
  ];

  const eventList: WeddingEventDetail[] = [wedding.groom_event, wedding.bride_event];

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => {
        const receptionParts = parseVietnamDateParts(primaryEvent.solar_date);
        return (
          <WeddingCardEnvelope
            isOpen={isOpened}
            onOpen={onOpen}
            coupleTitle={coupleTitle}
            guestName={resolvedGuestName || guestName || 'Quý Khách'}
            weddingDate={`${String(receptionParts.day).padStart(2, '0')}.${String(receptionParts.month).padStart(2, '0')}.${receptionParts.year}`}
          />
        );
      }}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuestName = resolvedGuestName || guestName || 'Quý Khách';
        const copy = resolveWeddingCopy(wedding);
        const customTimelineItems = copy.timelineItems([]);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-20';
        const { countdown } = useCountdownTimer(targetDate);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const receptionWeekday = getWeekdayLabel(receptionEvent.solar_date);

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
            <div className="relative min-h-screen bg-[#FCF6F6] text-[#331A1A] font-sans selection:bg-[#8A0D0D] selection:text-white">
              {/* Hiệu ứng cánh hoa hồng rơi bồng bềnh */}
              <FallingRosePetals />

              {/* HERO COVER SECTION */}
              <section id="mo-dau" className="relative px-4 pt-12 pb-8 text-center">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="scale-pop">
                    {/* Con dấu Song Hỷ đỏ rượu */}
                    <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#DDAA12] bg-[#8A0D0D] shadow-md">
                      <Image
                        src="/templates/thiep-cuoi-47/images/double_happiness.png"
                        alt="Song Hỷ"
                        width={30}
                        height={30}
                        className="object-contain brightness-110"
                      />
                    </div>
                  </ScrollReveal>

                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={70} variant="text-reveal">
                    <p className="mt-4 text-xs uppercase tracking-[0.3em] text-[#8A0D0D] font-bold">
                      {copy.title('save_the_date', 'SAVE OUR DATE')}
                    </p>
                    <h1 className="mt-2 font-serif text-3xl md:text-4xl font-normal text-[#331A1A] tracking-wide">
                      {groomShortName} &amp; {brideShortName}
                    </h1>
                    {copy.hasCustomQuote && (
                      <p className="mt-2 text-xs italic text-[#7D4E4E]">
                        {copy.quote('')}
                      </p>
                    )}
                  </ScrollReveal>

                  {/* Ảnh cưới bìa */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={130} variant="scale-pop" className="relative mx-auto mt-6 w-full max-w-[340px] aspect-[3/4] overflow-hidden rounded-2xl shadow-xl border-4 border-white bg-white">
                    <Image
                      src={defaultPhotoCover}
                      alt={coupleTitle}
                      fill
                      priority
                      className="object-cover object-center"
                      sizes="(max-width: 640px) 100vw, 340px"
                    />
                  </ScrollReveal>

                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={200} variant="slide-up">
                    {/* Ngày cưới */}
                    <div className="mt-5 flex items-center justify-center gap-4 text-[#8A0D0D]">
                      <div className="h-[1px] w-12 bg-[#8A0D0D]/30" />
                      <span className="font-serif text-lg tracking-widest font-semibold">
                        {String(receptionParts.day).padStart(2, '0')} . {String(receptionParts.month).padStart(2, '0')} . {receptionParts.year}
                      </span>
                      <div className="h-[1px] w-12 bg-[#8A0D0D]/30" />
                    </div>

                    {/* Lời mời trân trọng */}
                    <div className="mt-6 rounded-2xl bg-white/90 p-5 shadow-sm backdrop-blur-sm border border-[#8A0D0D]/15">
                      <p className="text-xs tracking-wider text-[#7D4E4E] uppercase font-semibold">
                        {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')}
                      </p>
                      <p className="mt-2 text-xl font-serif font-bold text-[#8A0D0D]">
                        {displayGuestName}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#7D4E4E]">
                        Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi tại lễ thành hôn của hai con
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* XE HOA MINH HOẠ & THÔNG ĐIỆP */}
              <section id="xe-hoa" className="relative px-4 py-6">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15 text-center">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-bold">
                    JUST MARRIED
                  </span>
                  <WeddingCarBanner />
                </ScrollReveal>
              </section>

              {/* LỜI TÂM TÌNH & CHUYỆN TÌNH YÊU */}
              {sections.love_story && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                        LOVE STORY
                      </span>
                      <h2 className="mt-2 font-serif text-2xl font-normal text-[#331A1A]">
                        {copy.title('our_story', 'Hạnh Phúc Đong Đầy')}
                      </h2>
                    </ScrollReveal>
                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto mt-4 h-48 w-full overflow-hidden rounded-xl">
                      <Image
                        src={defaultPhotoStory}
                        alt="Chuyện tình yêu"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 380px"
                      />
                    </ScrollReveal>
                    <ScrollReveal ready={isIntroReady} variant="slide-up">
                      <p className="mt-4 text-xs italic leading-relaxed text-[#7D4E4E]">
                        {copy.story(
                          '“Duyên phận đưa chúng ta gặp gỡ, sự thấu hiểu giúp ta bước cùng nhau. Từ ngày hôm nay, chúng ta chính thức nên duyên vợ chồng, cùng xây đắp mái ấm yêu thương.”',
                        )}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* THÔNG TIN GIA ĐÌNH HAI BÊN */}
              <section id="gia-dinh" className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px] text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                      FAMILY
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#331A1A]">
                      Đại Diện Hai Gia Đình
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {/* Nhà trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-2xl bg-white p-4 shadow-sm border border-[#8A0D0D]/15 text-center">
                      <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#8A0D0D]/30">
                        <Image
                          src={defaultPhotoGroom}
                          alt={groomFullName}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <span className="mt-3 inline-block rounded-full bg-[#FDE8E8] px-3 py-0.5 text-[10px] font-bold text-[#8A0D0D]">
                        NHÀ TRAI
                      </span>
                      <p className="mt-2 text-xs font-semibold text-[#331A1A]">
                        {wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Trưởng nam'}
                      </p>
                      {wedding.groom_info.mother_name && (
                        <p className="text-xs text-[#7D4E4E]">
                          Bà: {wedding.groom_info.mother_name}
                        </p>
                      )}
                      <div className="mt-3 border-t border-[#8A0D0D]/10 pt-2">
                        <p className="text-[11px] text-[#7D4E4E]">Chú rể</p>
                        <p className="text-sm font-serif font-bold text-[#8A0D0D]">
                          {groomFullName}
                        </p>
                      </div>
                    </ScrollReveal>

                    {/* Nhà gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-2xl bg-white p-4 shadow-sm border border-[#8A0D0D]/15 text-center">
                      <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#8A0D0D]/30">
                        <Image
                          src={defaultPhotoBride}
                          alt={brideFullName}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <span className="mt-3 inline-block rounded-full bg-[#FDE8E8] px-3 py-0.5 text-[10px] font-bold text-[#8A0D0D]">
                        NHÀ GÁI
                      </span>
                      <p className="mt-2 text-xs font-semibold text-[#331A1A]">
                        {wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ái nữ'}
                      </p>
                      {wedding.bride_info.mother_name && (
                        <p className="text-xs text-[#7D4E4E]">
                          Bà: {wedding.bride_info.mother_name}
                        </p>
                      )}
                      <div className="mt-3 border-t border-[#8A0D0D]/10 pt-2">
                        <p className="text-[11px] text-[#7D4E4E]">Cô dâu</p>
                        <p className="text-sm font-serif font-bold text-[#8A0D0D]">
                          {brideFullName}
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* THỜI GIAN & ĐỊA ĐIỂM (CÁC SỰ KIỆN - THIẾT KẾ GỌN GÀNG, CHỮ TO RÕ) */}
              <section id="thoi-gian-dia-diem" className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                      INVITATION EVENT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#331A1A]">
                      Sự Kiện Hôn Lễ
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 space-y-4">
                    {eventList.map((evt, idx) => {
                      const evtParts = parseVietnamDateParts(evt.solar_date);
                      const evtWeekday = getWeekdayLabel(evt.solar_date);
                      const timeStr = formatTimeDigits(evt.time_range);
                      const isGroomSide = idx === 0;

                      return (
                        <ScrollReveal
                          key={idx}
                          ready={isIntroReady}
                          delayMs={idx * 90}
                          variant={idx === 0 ? 'slide-left' : 'slide-right'}
                          className="overflow-hidden rounded-2xl bg-white p-5 shadow-sm border border-[#8A0D0D]/15 text-center transition hover:shadow-md"
                        >
                          <span className="inline-block rounded-full bg-[#FDE8E8] px-3.5 py-1 text-xs font-bold text-[#8A0D0D]">
                            {isGroomSide ? 'Gia đình Nhà Trai' : 'Gia đình Nhà Gái'}
                          </span>

                          <h3 className="mt-2.5 font-serif text-xl font-bold text-[#331A1A]">
                            {evt.ceremony_name || (isGroomSide ? 'Lễ Thành Hôn (Nhà Trai)' : 'Lễ Vu Quy (Nhà Gái)')}
                          </h3>

                          {/* Thời gian & Ngày tháng rõ ràng */}
                          <div className="mt-3 rounded-xl bg-[#FCF6F6] py-2.5 px-4 text-center">
                            <p className="text-sm font-bold text-[#8A0D0D]">
                              {evt.time_range ? `Thời gian: ${evt.time_range}` : `Vào lúc ${timeStr}`}
                            </p>
                            <p className="mt-1 text-sm font-medium text-[#331A1A]">
                              {evtWeekday}, Ngày {String(evtParts.day).padStart(2, '0')}/{String(evtParts.month).padStart(2, '0')}/{evtParts.year}
                            </p>
                            {evt.lunar_date && (
                              <p className="mt-0.5 text-xs text-[#7D4E4E]">
                                ({evt.lunar_date})
                              </p>
                            )}
                          </div>

                          {/* Địa điểm */}
                          <div className="mt-3.5 text-center px-1">
                            <p className="mx-auto max-w-[260px] text-sm font-bold text-[#331A1A] leading-snug">
                              {evt.venue_name}
                            </p>
                            <p className="mx-auto mt-1 max-w-[255px] text-[11px] leading-relaxed text-[#7D4E4E]">
                              {evt.address_text || evt.address}
                            </p>
                          </div>

                          {/* Nút hành động */}
                          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                            {sections.map && (
                              <a
                                href={resolveMapsDirectionUrl(evt)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 rounded-full border border-[#8A0D0D] bg-white py-2 text-xs font-semibold text-[#8A0D0D] transition hover:bg-[#8A0D0D] hover:text-white"
                              >
                                Mở bản đồ chỉ đường
                              </a>
                            )}
                            <a
                              href={buildGoogleCalendarUrl({ coupleTitle, event: evt })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 rounded-full bg-[#8A0D0D] py-2 text-xs font-semibold text-white transition hover:bg-[#680808]"
                            >
                              Thêm vào lịch Google
                            </a>
                          </div>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* LỊCH NGÀY CƯỚI (CALENDAR HIGHLIGHT) */}
              <section className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                      WEDDING CALENDAR
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#331A1A]">
                      Tháng Hạnh Phúc
                    </h2>
                  </ScrollReveal>
                  <div className="mt-4">
                    <CalendarHighlight
                      solarDate={receptionEvent.solar_date}
                      lunarDate={receptionEvent.lunar_date || ''}
                      ceremonyTitle={receptionEvent.ceremony_name || 'Lễ Cưới'}
                      theme={theme}
                      styleCategory={template.style_category}
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                </div>
              </section>

              {/* ĐẾM NGƯỢC (COUNTDOWN TIMER) */}
              {sections.countdown && (
                <section className="relative px-4 py-6">
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto max-w-[420px] rounded-2xl bg-gradient-to-b from-[#8A0D0D] to-[#611010] p-6 text-center text-white shadow-lg">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#DDAA12] font-semibold">
                      COUNTDOWN TO THE BIG DAY
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal">
                      {copy.title('countdown', 'Cùng Đếm Ngược')}
                    </h3>

                    <div className="mt-5 grid grid-cols-4 gap-2">
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
                        <span className="block font-serif text-2xl font-bold">
                          {String(countdown.days).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/75">Ngày</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
                        <span className="block font-serif text-2xl font-bold">
                          {String(countdown.hours).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/75">Giờ</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
                        <span className="block font-serif text-2xl font-bold">
                          {String(countdown.minutes).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/75">Phút</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm">
                        <span className="block font-serif text-2xl font-bold">
                          {String(countdown.seconds).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/75">Giây</span>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* LỊCH TRÌNH & TRANG PHỤC (KHI ĐƯỢC TÙY CHỈNH) */}
              {sections.timeline && customTimelineItems.length > 0 && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15">
                    <h2 className="text-center font-serif text-2xl font-normal text-[#331A1A]">
                      {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                    </h2>
                    <div className="mt-4 space-y-3">
                      {customTimelineItems.map((item, idx) => (
                        <div key={`${item.time}-${idx}`} className="flex items-start gap-3 rounded-xl bg-[#FCF6F6] p-3">
                          <span className="shrink-0 font-semibold text-xs text-[#8A0D0D] min-w-[54px]">{item.time}</span>
                          <div className="text-xs leading-relaxed">
                            <p className="font-semibold text-[#331A1A]">{item.title}</p>
                            {item.description && <p className="mt-0.5 text-[#7D4E4E]">{item.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15 text-center">
                    <h2 className="font-serif text-2xl font-normal text-[#331A1A]">
                      {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs leading-relaxed text-[#7D4E4E]">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#8A0D0D]/25"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#331A1A]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ALBUM ẢNH CƯỚI */}
              {sections.album && (
                <section id="album-anh-cuoi" className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px]">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                        WEDDING GALLERY
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-normal text-[#331A1A]">
                        {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
                      </h2>
                    </ScrollReveal>

                    <div className="mt-6 grid grid-cols-2 gap-2.5">
                      {resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
                        defaultPhotoCover,
                        defaultPhotoStory,
                        defaultPhotoGroom,
                        defaultPhotoBride,
                      ]).slice(0, 8).map((url, index) => {
                        return (
                          <ScrollReveal
                            key={url + index}
                            ready={isIntroReady}
                            delayMs={(index % 2) * 90}
                            variant="scale-pop"
                          >
                            <div
                              onClick={() => setSelectedPhoto(url)}
                              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-white shadow-sm border border-[#8A0D0D]/15 transition hover:shadow-md"
                            >
                              <Image
                                src={url}
                                alt={`Ảnh cưới ${index + 1}`}
                                fill
                                className="object-cover transition duration-300 group-hover:scale-105"
                                sizes="(max-width: 640px) 50vw, 200px"
                              />
                            </div>
                          </ScrollReveal>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* HỘP MỪNG CƯỚI (GIFT BOX MODAL) */}
              {sections.bank_qr && (
                <section id="hop-mung-cuoi" className="relative px-4 py-6">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#8A0D0D]/15 text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#8A0D0D] font-semibold">
                      WEDDING GIFT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#331A1A]">
                      Gửi Mừng Hạnh Phúc
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#7D4E4E]">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà quý giá nhất đối với chúng tôi.
                    </p>

                    <div className="mt-5 flex justify-center">
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory={template.style_category}
                        preferredSide={resolvedSide}
                        revealOnScroll
                        revealReady={isIntroReady}
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
              {sections.rsvp && (
                <section id="so-luu-but" className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px]">
                    <RsvpWishSection
                      weddingId={wedding.id}
                      initialWishes={wishes}
                      initialPagination={wishes_pagination}
                      defaultGuestName={displayGuestName}
                      defaultEventSide={resolvedSide ?? 'both'}
                      canSubmit={sections.can_submit_rsvp}
                      theme={theme}
                      sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút & Xác Nhận Tham Dự')}
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                </section>
              )}

              {/* CHÂN TRANG */}
              <footer className="px-4 py-10 text-center text-xs text-[#7D4E4E] border-t border-[#8A0D0D]/15 bg-white/50">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p className="font-serif text-base font-semibold text-[#8A0D0D]">
                    {groomShortName} &amp; {brideShortName}
                  </p>
                  <p className="mt-1 text-[11px]">
                    {copy.thankYou('Cảm ơn quý khách đã đến và sẻ chia niềm vui cùng chúng tôi')}
                  </p>
                  <p className="mt-3 text-[10px] tracking-wider text-[#7D4E4E]/70 uppercase">
                    Chạm Studio - Thiệp Cưới Online
                  </p>
                </ScrollReveal>
              </footer>

              {/* LIGHTBOX MODAL */}
              {selectedPhoto && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
                  onClick={() => setSelectedPhoto(null)}
                >
                  <div className="relative max-h-[90vh] max-w-[90vw] aspect-[3/4] h-[650px]">
                    <Image
                      src={selectedPhoto}
                      alt="Ảnh cưới xem lớn"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              )}
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
