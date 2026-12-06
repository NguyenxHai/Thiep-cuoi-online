'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  GrasslandFallingLeaves,
  GrasslandVeilEnvelope,
} from '@/components/wedding/ThiepCuoi2Artwork';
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
import { resolveCuratedAlbumPhotos } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ThiepCuoi2TemplateProps {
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

export function ThiepCuoi2Template({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi2TemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hồng Đăng';
  const brideShortName = wedding.bride_info.short_name || 'Thu Nhi';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const curatedPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/thiep-cuoi-2/images/photo_cover.webp',
    '/templates/thiep-cuoi-2/images/photo_1.jpeg',
    '/templates/thiep-cuoi-2/images/photo_2.jpeg',
  ]);
  const defaultPhotoCover = curatedPhotos[0] || '/templates/thiep-cuoi-2/images/photo_cover.webp';
  const defaultPhotoStory1 = curatedPhotos[1] || '/templates/thiep-cuoi-2/images/photo_1.jpeg';
  const defaultPhotoStory2 = curatedPhotos[2] || '/templates/thiep-cuoi-2/images/photo_2.jpeg';

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Lời ngỏ' },
    { id: 'chuyen-tinh-yeu', label: 'Tình yêu' },
    { id: 'thoi-gian-dia-diem', label: 'Hôn lễ' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'album-anh-cuoi', label: 'Album' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'so-luu-but', label: 'Lời chúc' },
  ];

  const defaultTimelineItems = [
    { time: '11:00', title: 'Đón tiếp quan khách', desc: 'Chào đón gia đình, người thân và bạn bè chụp ảnh kỷ niệm' },
    { time: '11:30', title: 'Hôn lễ tác thành', desc: 'Nghi thức trao nhẫn, rót rượu mừng và tuyên bố thành đôi' },
    { time: '12:00', title: 'Khai tiệc chung vui', desc: 'Thưởng thức tiệc mừng ấm cúng và nâng ly chúc phúc' },
    { time: '13:30', title: 'Chụp ảnh & Tri ân', desc: 'Lưu giữ những bức ảnh đẹp nhất cùng cô dâu chú rể' },
  ];

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => {
        const receptionParts = parseVietnamDateParts(primaryEvent.solar_date);
        const receptionWeekday = getWeekdayLabel(primaryEvent.solar_date);
        return (
          <GrasslandVeilEnvelope
            isOpen={isOpened}
            onOpen={onOpen}
            guestName={resolvedGuestName || guestName || 'Quý Khách'}
            coupleTitle={coupleTitle}
            weddingDate={`${receptionWeekday}, ${String(receptionParts.day).padStart(2, '0')}/${String(receptionParts.month).padStart(2, '0')}/${receptionParts.year}`}
          />
        );
      }}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuestName = resolvedGuestName || guestName || 'Quý Khách';
        const copy = resolveWeddingCopy(wedding);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-20';
        const { countdown } = useCountdownTimer(targetDate);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const receptionWeekday = getWeekdayLabel(receptionEvent.solar_date);
        const receptionMonthEn = MONTH_NAMES_EN[receptionParts.month - 1] ?? 'December';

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
            {/* Lớp lá cỏ xanh bay bổng nhẹ nhàng trong gió */}
            <GrasslandFallingLeaves />

            {/* Khung thiệp chính phong cách Đồng cỏ Fall in love */}
            <div
              id="thiep-cuoi-2-template"
              className="relative min-h-screen text-[#26322A] selection:bg-[#4E6E56] selection:text-white"
              style={{
                backgroundColor: '#F4F6F3',
                fontFamily: 'var(--font-be-vietnam), system-ui, sans-serif',
              }}
            >
              {/* ==================== 1. HERO COVER ĐỒNG CỎ LÃNG MẠN ==================== */}
              <header className="relative flex flex-col items-center justify-start text-center z-10 px-5 pt-14 pb-12 overflow-hidden">
                {/* Họa tiết nhánh cỏ xanh */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 -right-4 w-36 h-36 opacity-75 z-0"
                >
                  <Image
                    src="/templates/thiep-cuoi-2/images/grass_decor.png"
                    alt=""
                    fill
                    priority
                    className="object-contain"
                  />
                </div>

                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#556B5B] font-semibold">
                    Welcome to our wedding • Fall In Love
                  </p>

                  <p className="mt-2 text-xs italic text-[#6B7D70]">
                    {copy.quote('“Sun for morning, moon for night, and you forever.”')}
                  </p>

                  {/* Tên cô dâu chú rể */}
                  <h1
                    className="mt-3 text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-[#26322A]"
                    style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                  >
                    {groomShortName}
                    <span className="mx-2 text-2xl sm:text-3xl font-light text-[#4E6E56]">&amp;</span>
                    {brideShortName}
                  </h1>
                </ScrollReveal>

                {/* Khung ảnh cưới chính đồng cỏ */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={110} variant="scale-pop" className="relative mt-7 w-full max-w-sm mx-auto aspect-[3/4] rounded-3xl overflow-hidden p-2 bg-white shadow-[0_16px_40px_rgba(60,80,65,0.14)] border border-[#D5DDD6]">
                  <div className="relative w-full h-full rounded-2xl overflow-hidden">
                    <Image
                      src={defaultPhotoCover}
                      alt={coupleTitle}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 380px"
                    />
                  </div>
                </ScrollReveal>

                {/* Con dấu Hỷ đỏ may mắn */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="scale-pop" className="relative -mt-6 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md border border-[#D5DDD6]">
                  <div className="relative h-8 w-8">
                    <Image
                      src="/templates/thiep-cuoi-2/images/red_happiness_seal.png"
                      alt="Song Hỷ"
                      fill
                      className="object-contain"
                    />
                  </div>
                </ScrollReveal>

                {/* Ngày tháng cưới đồng cỏ */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={230} variant="slide-up" className="flex flex-col items-center">
                  <div className="mt-5 flex items-center justify-center gap-3 text-center">
                    <span className="text-xs uppercase tracking-widest text-[#556B5B] font-semibold">
                      {receptionWeekday}
                    </span>
                    <span className="h-4 w-[1px] bg-[#4E6E56]/40" />
                    <span className="text-3xl font-serif font-bold text-[#26322A]">
                      {String(receptionParts.day).padStart(2, '0')}
                    </span>
                    <span className="h-4 w-[1px] bg-[#4E6E56]/40" />
                    <span className="text-xs uppercase tracking-widest text-[#556B5B] font-semibold">
                      {receptionMonthEn} {receptionParts.year}
                    </span>
                  </div>

                  {/* Lời gửi trao khách mời */}
                  <div className="mt-6 rounded-2xl border border-[#D5DDD6] bg-white/90 backdrop-blur-sm px-6 py-3.5 shadow-sm">
                    <p className="text-xs text-[#6B7D70]">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p className="mt-0.5 text-base sm:text-lg font-serif font-bold text-[#26322A]">
                      {displayGuestName}
                    </p>
                  </div>
                </ScrollReveal>
              </header>

              {/* ==================== 2. LỜI TỰ TÌNH & HỌP MẶT GIA ĐÌNH ==================== */}
              <section id="mo-dau" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#D5DDD6] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                    Our Story • Right For You
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#26322A]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    Ngày chung đôi
                  </h2>

                  <p className="mt-4 text-xs sm:text-sm text-[#4A574E] leading-relaxed">
                    Trước đây cứ nghĩ đám cưới chỉ là một thông báo chính thức, giờ mới hiểu đó là một dịp hiếm hoi để mọi người tụ họp. Là những chuyến đi xa chỉ để có mặt bên nhau, là sự ủng hộ vô điều kiện từ những người thương yêu.
                  </p>
                  <p className="mt-3 text-xs italic text-[#556B5B]">
                    Cảm ơn gia đình, bạn bè đã luôn đồng hành. Chúng mình, hẹn gặp nhau trong ngày cưới nhé!
                  </p>
                </ScrollReveal>
              </section>

              {/* ==================== 3. CHUYỆN TÌNH YÊU (OUR LOVE STORY) ==================== */}
              {sections.love_story && (
                <section id="chuyen-tinh-yeu" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                  <div className="rounded-3xl border border-[#D5DDD6] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                        Love Story
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#26322A]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {copy.title('our_story', 'Khoảnh khắc bình yên')}
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mt-6 aspect-[4/3] rounded-2xl overflow-hidden border border-[#D5DDD6] shadow-sm">
                      <Image
                        src={defaultPhotoStory1}
                        alt="Khoảnh khắc tình yêu"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 90vw, 420px"
                      />
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up">
                      <p className="mt-5 text-sm text-[#4A574E] leading-relaxed italic">
                        {copy.story(
                          '“Núi biếc rừng xanh vang vọng tiếng lòng, giữa thế gian rộng lớn, người chung nhịp vẫn tìm thấy nhau. Tình yêu đến như một lẽ tự nhiên, và chúng ta nắm tay nhau đi đến trọn đời.”',
                        )}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* ==================== 4. ĐỒNG HỒ ĐẾM NGƯỢC (COUNTDOWN) ==================== */}
              {sections.countdown && (
                <section className="px-5 py-6 max-w-lg mx-auto relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="rounded-3xl border border-[#D5DDD6] bg-white/85 p-6 backdrop-blur-sm shadow-sm text-center">
                    <span className="text-xs uppercase tracking-[0.2em] text-[#556B5B] font-semibold">
                      {copy.title('save_the_date', 'Save The Date')}
                    </span>
                    <p className="mt-1 text-sm font-serif italic text-[#26322A]">
                      {copy.title('countdown', 'Cùng đếm ngược ngày hạnh phúc')}
                    </p>

                    <div className="mt-5 grid grid-cols-4 gap-2.5">
                      <div className="rounded-2xl bg-[#F4F6F3] border border-[#D5DDD6] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#26322A]">{countdown.days}</span>
                        <p className="text-[10px] text-[#6B7D70] uppercase font-semibold">Ngày</p>
                      </div>
                      <div className="rounded-2xl bg-[#F4F6F3] border border-[#D5DDD6] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#26322A]">{countdown.hours}</span>
                        <p className="text-[10px] text-[#6B7D70] uppercase font-semibold">Giờ</p>
                      </div>
                      <div className="rounded-2xl bg-[#F4F6F3] border border-[#D5DDD6] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#26322A]">{countdown.minutes}</span>
                        <p className="text-[10px] text-[#6B7D70] uppercase font-semibold">Phút</p>
                      </div>
                      <div className="rounded-2xl bg-[#F4F6F3] border border-[#D5DDD6] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#26322A]">{countdown.seconds}</span>
                        <p className="text-[10px] text-[#6B7D70] uppercase font-semibold">Giây</p>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 5. THỜI GIAN & ĐỊA ĐIỂM TỔ CHỨC ==================== */}
              <section id="thoi-gian-dia-diem" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#D5DDD6] bg-white/95 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                    Wedding Information
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#26322A]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {receptionEvent.ceremony_name || 'Lễ Cưới & Tiệc Mừng'}
                  </h2>

                  <p className="mt-3 text-xs text-[#4A574E] leading-relaxed">
                    Trân trọng kính mời quý khách đến dự buổi tiệc chung vui cùng hai bên gia đình vào lúc:
                  </p>

                  <div className="mt-4 rounded-2xl bg-[#F4F6F3] border border-[#D5DDD6] p-4 text-center">
                    <p className="text-xl sm:text-2xl font-serif font-bold text-[#4E6E56]">
                      {formatTimeDigits(receptionEvent.time_range)} | {receptionWeekday}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#26322A]">
                      {String(receptionParts.day).padStart(2, '0')} Tháng {String(receptionParts.month).padStart(2, '0')} Năm {receptionParts.year}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7D70]">
                      ({receptionEvent.lunar_date || 'Tức ngày 12 tháng 11 năm Bính Ngọ'})
                    </p>
                  </div>

                  {/* Địa điểm tổ chức */}
                  <div className="mt-6 pt-6 border-t border-[#D5DDD6]">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#556B5B] font-semibold">
                      Địa điểm tổ chức
                    </span>
                    <p className="mx-auto mt-1 max-w-[270px] text-sm font-serif font-bold text-[#26322A] leading-snug">
                      {receptionEvent.venue_name}
                    </p>
                    <p className="mx-auto mt-1 max-w-[265px] text-[11px] text-[#4A574E] leading-relaxed">
                      {receptionEvent.address_text || receptionEvent.address}
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      {sections.map && (
                        <a
                          href={resolveMapsDirectionUrl(receptionEvent)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#4E6E56] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3F5B46]"
                        >
                          <span>Mở bản đồ chỉ đường</span>
                        </a>
                      )}
                      <a
                        href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#4E6E56] bg-white px-5 py-2.5 text-xs font-semibold text-[#4E6E56] shadow-sm transition hover:bg-[#F4F6F3]"
                      >
                        <span>Lưu vào lịch Google</span>
                      </a>
                    </div>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 6. LỊCH TRÌNH NGÀY CƯỚI ==================== */}
              {sections.timeline && (
                <section id="lich-trinh" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                  <div className="rounded-3xl border border-[#D5DDD6] bg-white/95 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                        Wedding Program
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#26322A]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {copy.title('timeline', 'Lịch trình hôn lễ')}
                      </h2>
                    </ScrollReveal>

                    <div className="mt-6 flex flex-col gap-3">
                      {copy.timelineItems(
                        defaultTimelineItems.map((s) => ({ time: s.time, title: s.title, description: s.desc })),
                      ).map(
                        (item: any, idx: number) => (
                          <ScrollReveal
                            key={idx}
                            ready={isIntroReady}
                            delayMs={idx * 70}
                            variant="slide-up"
                            className="flex items-center gap-3.5 rounded-2xl border border-[#D5DDD6] bg-[#FAFBF9] p-3.5 text-left transition hover:border-[#4E6E56]"
                          >
                            <div className="shrink-0 rounded-xl bg-white border border-[#4E6E56]/40 px-3 py-1.5 text-center min-w-[64px] shadow-sm">
                              <span className="text-xs font-bold text-[#4E6E56]">
                                {item.time}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#26322A]">
                                {item.title}
                              </p>
                              {(item.description || item.desc) && (
                                <p className="mt-0.5 text-xs text-[#6B7D70] leading-relaxed">
                                  {item.description || item.desc}
                                </p>
                              )}
                            </div>
                          </ScrollReveal>
                        ),
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== 6B. TRANG PHỤC DỰ TIỆC (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="px-5 py-8 max-w-lg mx-auto text-center relative z-10">
                  <div className="rounded-3xl border border-[#D5DDD6] bg-white/95 p-6 shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                      Dress Code
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#26322A]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('dress_code', 'Trang phục dự tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs text-[#4A574E] leading-relaxed">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#4E6E56]/25"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#26322A]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 7. ALBUM ẢNH CƯỚI ==================== */}
              {sections.album && curatedPhotos.length > 0 && (
                <section id="album-anh-cuoi" className="px-5 py-8 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                      Sweet Gallery
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#26322A]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('album', 'Khoảnh khắc đồng cỏ')}
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {curatedPhotos.slice(0, 12).map((photoUrl, idx) => {
                      if (!photoUrl) return null;
                      return (
                        <ScrollReveal
                          key={photoUrl + idx}
                          ready={isIntroReady}
                          delayMs={(idx % 2) * 90}
                          variant="scale-pop"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedPhoto(photoUrl)}
                            className="group relative w-full aspect-[3/4] overflow-hidden rounded-2xl border border-[#D5DDD6] bg-white shadow-sm transition hover:shadow-md"
                          >
                            <Image
                              src={photoUrl}
                              alt={`Ảnh cưới ${idx + 1}`}
                              fill
                              className="object-cover transition duration-300 group-hover:scale-105"
                              sizes="(max-width: 640px) 45vw, 240px"
                            />
                          </button>
                        </ScrollReveal>
                      );
                    })}
                  </div>

                  {/* Lightbox phóng to ảnh */}
                  {selectedPhoto && (
                    <div
                      role="dialog"
                      aria-modal="true"
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
                      onClick={() => setSelectedPhoto(null)}
                    >
                      <div className="relative max-h-[85vh] max-w-[90vw] aspect-[3/4]">
                        <Image
                          src={selectedPhoto}
                          alt="Ảnh phóng to"
                          fill
                          className="object-contain"
                          sizes="90vw"
                        />
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* ==================== 8. HỘP MỪNG CƯỚI (WISHING WELL) ==================== */}
              {sections.bank_qr && (
                <section id="hop-mung-cuoi" className="px-5 py-8 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#D5DDD6] bg-white/95 p-6 sm:p-8 backdrop-blur-sm shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                      Wishing Well
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#26322A]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      Hộp mừng cưới
                    </h2>
                    <p className="mt-2 text-xs text-[#4A574E] leading-relaxed max-w-sm mx-auto">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà quý giá nhất dành cho hai chúng mình.
                    </p>

                    <div className="mt-6 flex justify-center">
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

              {/* ==================== 9. SỔ LƯU BÚT & LỜI CHÚC (RSVP) ==================== */}
              {sections.rsvp && (
                <section id="so-luu-but" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                  <div className="rounded-3xl border border-[#D5DDD6] bg-white/95 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#556B5B] font-semibold">
                        Guestbook &amp; RSVP
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#26322A]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {copy.title('rsvp', 'Sổ lưu bút & Xác nhận tham dự')}
                      </h2>
                    </ScrollReveal>

                    <div className="mt-6 text-left">
                      <RsvpWishSection
                        weddingId={wedding.id}
                        initialWishes={wishes}
                        initialPagination={wishes_pagination}
                        defaultGuestName={displayGuestName}
                        defaultEventSide={resolvedSide ?? 'both'}
                        canSubmit={sections.can_submit_rsvp}
                        theme={theme}
                        revealOnScroll
                        revealReady={isIntroReady}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* ==================== 10. CHÂN TRANG ĐỒNG CỎ ==================== */}
              <footer className="px-5 pt-8 pb-16 text-center relative z-10 border-t border-[#D5DDD6]">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto mb-2 relative h-8 w-8 opacity-75">
                  <Image
                    src="/templates/thiep-cuoi-2/images/grass_decor.png"
                    alt=""
                    fill
                    className="object-contain"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3
                    className="text-xl font-serif text-[#26322A]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {coupleTitle}
                  </h3>
                  <p className="mt-1 text-xs text-[#556B5B]">
                    {copy.thankYou('Hẹn gặp lại quý khách trong ngày hạnh phúc nhất của chúng tôi!')}
                  </p>
                </ScrollReveal>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
