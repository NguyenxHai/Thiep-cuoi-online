'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DaisyFallingPetals,
  DaisyVeilEnvelope,
} from '@/components/wedding/ThiepCuoi44Artwork';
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

interface ThiepCuoi44TemplateProps {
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

export function ThiepCuoi44Template({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi44TemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Minh Tùng';
  const brideShortName = wedding.bride_info.short_name || 'Thanh Thuý';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const curatedPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/thiep-cuoi-44/images/photo_cover.jpg',
    '/templates/thiep-cuoi-44/images/photo_1.jpeg',
    '/templates/thiep-cuoi-44/images/photo_2.jpeg',
  ]);
  const defaultPhotoCover = curatedPhotos[0] || '/templates/thiep-cuoi-44/images/photo_cover.jpg';
  const defaultPhotoStory = curatedPhotos[1] || '/templates/thiep-cuoi-44/images/photo_1.jpeg';
  const defaultPhotoGallery = curatedPhotos[2] || '/templates/thiep-cuoi-44/images/photo_2.jpeg';

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'loi-ngo', label: 'Lời ngỏ' },
    { id: 'chuyen-tinh-yeu', label: 'Tình yêu' },
    { id: 'thoi-gian-dia-diem', label: 'Hôn lễ' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'album-anh-cuoi', label: 'Album' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'so-luu-but', label: 'Lời chúc' },
  ];

  const defaultTimelineItems = [
    { time: '16:00', title: 'Đón tiếp khách quý', desc: 'Chào đón quý khách & chụp ảnh lưu niệm cùng hai bên gia đình' },
    { time: '17:30', title: 'Nghi thức Thành Hôn', desc: 'Nghi thức trao nhẫn, rót rượu hạnh phúc và cắt bánh cưới' },
    { time: '18:00', title: 'Khai tiệc mừng', desc: 'Nâng ly chúc phúc và cùng thưởng thức tiệc cưới ấm cúng' },
    { time: '19:30', title: 'Giao lưu & Âm nhạc', desc: 'Hòa mình vào những điệu nhạc lãng mạn cùng bạn bè' },
    { time: '20:30', title: 'Lời cảm ơn', desc: 'Gia đình gửi lời cảm ơn sâu sắc đến toàn thể quan khách' },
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
          <DaisyVeilEnvelope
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
        const customTimelineItems = copy.timelineItems([]);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-25';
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
            {/* Lớp cánh hoa cúc trắng rơi bay bổng nhẹ nhàng */}
            <DaisyFallingPetals />

            {/* Khung thiệp chính phong cách Phong bì kem hoa cúc */}
            <div
              id="thiep-cuoi-44-template"
              className="relative min-h-screen text-[#3C3630] selection:bg-[#B89B72] selection:text-white"
              style={{
                backgroundColor: '#F8F5EE',
                backgroundImage: "url('/templates/thiep-cuoi-44/images/bg_paper.jpg')",
                backgroundRepeat: 'repeat',
                backgroundSize: '360px auto',
                fontFamily: 'var(--font-lora), var(--font-be-vietnam), Georgia, serif',
              }}
            >
              {/* ==================== 1. HERO COVER PHONG BÌ KEM HOA CÚC ==================== */}
              <header className="relative flex flex-col items-center justify-start text-center z-10 px-5 pt-16 pb-12 overflow-hidden">
                {/* Cành hoa cúc viền góc trên */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 110 110"
                  className="pointer-events-none absolute -top-2 -right-3 w-28 h-28 opacity-80 z-0 -scale-x-100"
                >
                  <g fill="none" stroke="#8C997A" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.65">
                    <path d="M12 102 C26 70 46 46 76 24" />
                    <path d="M24 78 C12 72 14 56 26 56" fill="#A6B494" fillOpacity="0.3" />
                    <path d="M40 62 C54 64 60 52 52 44" fill="#A6B494" fillOpacity="0.3" />
                  </g>
                  <g transform="translate(58,34)">
                    {Array.from({ length: 10 }).map((_, p) => (
                      <ellipse key={p} cx="0" cy="-11" rx="3.4" ry="8.5" fill="#FFFFFF" stroke="#D9CEBC" strokeWidth="0.6" transform={`rotate(${p * 36})`} />
                    ))}
                    <circle cx="0" cy="0" r="5" fill="#E0B85A" />
                    <circle cx="-1.2" cy="-1.2" r="2" fill="#F2D785" />
                  </g>
                  <g transform="translate(28,54) scale(0.7)">
                    {Array.from({ length: 8 }).map((_, p) => (
                      <ellipse key={p} cx="0" cy="-10" rx="3.3" ry="7.5" fill="#FFFFFF" stroke="#D9CEBC" strokeWidth="0.6" transform={`rotate(${p * 45})`} />
                    ))}
                    <circle cx="0" cy="0" r="4.6" fill="#E0B85A" />
                  </g>
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 110 110"
                  className="pointer-events-none absolute -top-2 -left-3 w-28 h-28 opacity-80 z-0"
                >
                  <g fill="none" stroke="#8C997A" strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.65">
                    <path d="M12 102 C26 70 46 46 76 24" />
                    <path d="M24 78 C12 72 14 56 26 56" fill="#A6B494" fillOpacity="0.3" />
                    <path d="M40 62 C54 64 60 52 52 44" fill="#A6B494" fillOpacity="0.3" />
                  </g>
                  <g transform="translate(58,34)">
                    {Array.from({ length: 10 }).map((_, p) => (
                      <ellipse key={p} cx="0" cy="-11" rx="3.4" ry="8.5" fill="#FFFFFF" stroke="#D9CEBC" strokeWidth="0.6" transform={`rotate(${p * 36})`} />
                    ))}
                    <circle cx="0" cy="0" r="5" fill="#E0B85A" />
                    <circle cx="-1.2" cy="-1.2" r="2" fill="#F2D785" />
                  </g>
                  <g transform="translate(28,54) scale(0.7)">
                    {Array.from({ length: 8 }).map((_, p) => (
                      <ellipse key={p} cx="0" cy="-10" rx="3.3" ry="7.5" fill="#FFFFFF" stroke="#D9CEBC" strokeWidth="0.6" transform={`rotate(${p * 45})`} />
                    ))}
                    <circle cx="0" cy="0" r="4.6" fill="#E0B85A" />
                  </g>
                </svg>

                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#8C7B6A] font-semibold">
                    {copy.title('save_the_date', 'Save The Date • Wedding')}
                  </p>

                  <p className="mt-2 text-xs italic text-[#7E7468]">
                    {copy.quote('“You are the love of my life”')}
                  </p>

                  {/* Tên dâu rể thanh thoát */}
                  <h1
                    className="mt-3 text-3xl sm:text-4xl md:text-5xl font-serif tracking-tight text-[#3C3630]"
                    style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                  >
                    {groomShortName}
                    <span className="mx-2 text-2xl sm:text-3xl font-light text-[#B89B72]">&amp;</span>
                    {brideShortName}
                  </h1>
                </ScrollReveal>

                {/* Khung ảnh cưới phong bì kem */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={110} variant="scale-pop" className="relative mt-7 w-full max-w-sm mx-auto aspect-[3/4] rounded-2xl overflow-hidden p-2 bg-white/80 shadow-[0_12px_32px_rgba(110,95,78,0.12)] border border-[#DAD3C8]">
                  <div className="relative w-full h-full rounded-xl overflow-hidden">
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

                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="slide-up">
                  {/* Họa tiết dải hoa cúc trang trí */}
                  <div className="mt-6 flex items-center justify-center gap-3 mx-auto w-44 opacity-85" aria-hidden="true">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B89B72]/70" />
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#B89B72]" fill="none" stroke="currentColor" strokeWidth="1.2">
                      <path d="M12 3 L14.2 9.8 L21 12 L14.2 14.2 L12 21 L9.8 14.2 L3 12 L9.8 9.8 Z" fill="#E0B85A" fillOpacity="0.28" />
                    </svg>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B89B72]/70" />
                  </div>

                  {/* Ngày tháng cưới trang nhã */}
                  <div className="mt-4 flex items-center justify-center gap-3 text-center">
                    <span className="text-xs uppercase tracking-widest text-[#7E7468]">
                      {receptionWeekday}
                    </span>
                    <span className="h-4 w-[1px] bg-[#B89B72]/50" />
                    <span className="text-3xl font-serif font-bold text-[#3C3630]">
                      {String(receptionParts.day).padStart(2, '0')}
                    </span>
                    <span className="h-4 w-[1px] bg-[#B89B72]/50" />
                    <span className="text-xs uppercase tracking-widest text-[#7E7468]">
                      {receptionMonthEn} {receptionParts.year}
                    </span>
                  </div>

                  {/* Lời gửi trao khách mời */}
                  <div className="mt-6 rounded-2xl border border-[#DAD3C8] bg-white/80 backdrop-blur-sm px-6 py-3.5 shadow-sm">
                    <p className="text-xs text-[#8C7B6A]">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p className="mt-0.5 text-base sm:text-lg font-serif font-bold text-[#3C3630]">
                      {displayGuestName}
                    </p>
                  </div>
                </ScrollReveal>
              </header>

              {/* ==================== 2. LỜI NGỎ & TÌNH CẢM GIA ĐÌNH ==================== */}
              <section id="loi-ngo" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#DAD3C8] bg-white/85 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                  <div className="mx-auto mb-3 relative h-12 w-12">
                    <Image
                      src="/templates/thiep-cuoi-44/images/daisy_wreath.png"
                      alt=""
                      fill
                      className="object-contain"
                    />
                  </div>
                  <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                    Dear Family &amp; Friends
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#3C3630]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    Lời ngỏ yêu thương
                  </h2>

                  <p className="mt-4 text-xs sm:text-sm text-[#5C5349] leading-relaxed">
                    Gửi đến bạn tấm thiệp cưới đầy yêu thương. Những ai nhận được lời mời này đều là những người đặc biệt với bọn mình. Mong bạn và gia đình sẽ đến chung vui, cùng chứng kiến khoảnh khắc hạnh phúc nhất của hai đứa.
                  </p>
                  <p className="mt-3 text-xs italic text-[#8C7B6A]">
                    Bọn mình rất mong được gặp bạn trong ngày vui này!
                  </p>
                </ScrollReveal>
              </section>

              {/* ==================== 3. CHUYỆN TÌNH YÊU (OUR LOVE STORY) ==================== */}
              {sections.love_story && (
                <section id="chuyen-tinh-yeu" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                  <div className="rounded-3xl border border-[#DAD3C8] bg-white/85 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                        Sweet Love
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#3C3630]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {copy.title('our_story', 'Chuyện chúng mình')}
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mt-6 aspect-[4/3] rounded-2xl overflow-hidden border border-[#DAD3C8] shadow-sm">
                      <Image
                        src={defaultPhotoStory}
                        alt="Chuyện tình yêu"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 90vw, 420px"
                      />
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up">
                      <p className="mt-5 text-sm text-[#5C5349] leading-relaxed italic">
                        {copy.story(
                          '“Trái tim em, tựa cánh chim nhỏ giữa đồng hoang, đã tìm thấy bầu trời của riêng mình trong đôi mắt anh.”',
                        )}
                      </p>
                      {!copy.hasCustomStory && (
                        <p className="mt-1 text-xs text-[#8C7B6A]">
                          My heart, the bird of the wilderness has found its sky in your eye.
                        </p>
                      )}
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* ==================== 4. ĐỒNG HỒ ĐẾM NGƯỢC (COUNTDOWN) ==================== */}
              {sections.countdown && (
                <section className="px-5 py-6 max-w-lg mx-auto relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="rounded-3xl border border-[#DAD3C8] bg-white/80 p-6 backdrop-blur-sm shadow-sm text-center">
                    <span className="text-xs uppercase tracking-[0.2em] text-[#8C7B6A] font-semibold">
                      Counting Down
                    </span>
                    <p className="mt-1 text-sm font-serif italic text-[#3C3630]">
                      {copy.title('countdown', 'Cùng đếm ngược ngày chung đôi')}
                    </p>

                    <div className="mt-5 grid grid-cols-4 gap-2.5">
                      <div className="rounded-2xl bg-[#F8F5EE] border border-[#DAD3C8] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#3C3630]">{countdown.days}</span>
                        <p className="text-[10px] text-[#7E7468] uppercase font-medium">Ngày</p>
                      </div>
                      <div className="rounded-2xl bg-[#F8F5EE] border border-[#DAD3C8] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#3C3630]">{countdown.hours}</span>
                        <p className="text-[10px] text-[#7E7468] uppercase font-medium">Giờ</p>
                      </div>
                      <div className="rounded-2xl bg-[#F8F5EE] border border-[#DAD3C8] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#3C3630]">{countdown.minutes}</span>
                        <p className="text-[10px] text-[#7E7468] uppercase font-medium">Phút</p>
                      </div>
                      <div className="rounded-2xl bg-[#F8F5EE] border border-[#DAD3C8] py-2.5 shadow-sm">
                        <span className="text-xl sm:text-2xl font-serif font-bold text-[#3C3630]">{countdown.seconds}</span>
                        <p className="text-[10px] text-[#7E7468] uppercase font-medium">Giây</p>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 5. THỜI GIAN & ĐỊA ĐIỂM TỔ CHỨC ==================== */}
              <section id="thoi-gian-dia-diem" className="px-5 py-8 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#DAD3C8] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                  <div className="mx-auto mb-2 relative h-10 w-10">
                    <Image
                      src="/templates/thiep-cuoi-44/images/daisy_single_1.png"
                      alt=""
                      fill
                      className="object-contain"
                    />
                  </div>

                  <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                    Wedding Invitation
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#3C3630]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {receptionEvent.ceremony_name || 'Lễ Vu Quy & Tiệc Cưới'}
                  </h2>

                  <p className="mt-3 text-xs text-[#5C5349] leading-relaxed">
                    Trân trọng kính mời quý khách đến dự buổi tiệc chung vui cùng gia đình chúng tôi vào lúc:
                  </p>

                  <div className="mt-4 rounded-2xl bg-[#F8F5EE] border border-[#DAD3C8] p-4 text-center">
                    <p className="text-xl sm:text-2xl font-serif font-bold text-[#B89B72]">
                      {formatTimeDigits(receptionEvent.time_range)} | {receptionWeekday}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#3C3630]">
                      {String(receptionParts.day).padStart(2, '0')} Tháng {String(receptionParts.month).padStart(2, '0')} Năm {receptionParts.year}
                    </p>
                    <p className="mt-0.5 text-xs text-[#7E7468]">
                      ({receptionEvent.lunar_date || 'Tức ngày 22 tháng 11 năm Bính Ngọ'})
                    </p>
                  </div>

                  {/* Địa điểm tổ chức */}
                  <div className="mt-6 pt-6 border-t border-[#DAD3C8]">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#8C7B6A] font-semibold">
                      Địa điểm tổ chức
                    </span>
                    <p className="mx-auto mt-1 max-w-[270px] text-sm font-serif font-bold text-[#3C3630] leading-snug">
                      {receptionEvent.venue_name}
                    </p>
                    <p className="mx-auto mt-1 max-w-[265px] text-[11px] text-[#5C5349] leading-relaxed">
                      {receptionEvent.address_text || receptionEvent.address}
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      {sections.map && (
                        <a
                          href={resolveMapsDirectionUrl(receptionEvent)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#B89B72] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#A8885C]"
                        >
                          <span>Mở bản đồ chỉ đường</span>
                        </a>
                      )}
                      <a
                        href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[#B89B72] bg-white px-5 py-2.5 text-xs font-semibold text-[#B89B72] shadow-sm transition hover:bg-[#F8F5EE]"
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
                  <div className="rounded-3xl border border-[#DAD3C8] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                        Wedding Program
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#3C3630]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {copy.title('timeline', 'Lịch trình hôn lễ')}
                      </h2>
                    </ScrollReveal>

                    <div className="mt-6 flex flex-col gap-3">
                      {(customTimelineItems.length > 0
                        ? customTimelineItems
                        : copy.timelineItems(defaultTimelineItems)
                      ).map(
                        (item: any, idx: number) => (
                          <ScrollReveal
                            key={idx}
                            ready={isIntroReady}
                            delayMs={idx * 70}
                            variant="slide-up"
                            className="flex items-center gap-3.5 rounded-2xl border border-[#DAD3C8] bg-[#FAF8F5] p-3.5 text-left transition hover:border-[#B89B72]"
                          >
                            <div className="shrink-0 rounded-xl bg-white border border-[#B89B72]/40 px-3 py-1.5 text-center min-w-[64px] shadow-sm">
                              <span className="text-xs font-bold text-[#B89B72]">
                                {item.time}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#3C3630]">
                                {item.title}
                              </p>
                              {(item.description || item.desc) && (
                                <p className="mt-0.5 text-xs text-[#7E7468] leading-relaxed">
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
                  <div className="rounded-3xl border border-[#DAD3C8] bg-white/90 p-6 shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                      Dress Code
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#3C3630]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('dress_code', 'Trang phục dự tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs text-[#5C5349] leading-relaxed">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#B89B72]/25"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#3C3630]">{swatch.name}</span>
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
                    <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                      Sweet Moments
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#3C3630]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('album', 'Khoảnh khắc ngọt ngào')}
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
                            className="group relative w-full aspect-[3/4] overflow-hidden rounded-2xl border border-[#DAD3C8] bg-white shadow-sm transition hover:shadow-md"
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
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#DAD3C8] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                      Wishing Well
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#3C3630]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      Hộp mừng cưới
                    </h2>
                    <p className="mt-2 text-xs text-[#5C5349] leading-relaxed max-w-sm mx-auto">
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
                  <div className="rounded-3xl border border-[#DAD3C8] bg-white/90 p-6 sm:p-8 backdrop-blur-sm shadow-sm text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#8C7B6A] font-semibold">
                        Guestbook &amp; RSVP
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#3C3630]"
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

              {/* ==================== 10. CHÂN TRANG HOA CÚC ==================== */}
              <footer className="px-5 pt-8 pb-16 text-center relative z-10 border-t border-[#DAD3C8]">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto mb-2 relative h-10 w-10 opacity-80">
                  <Image
                    src="/templates/thiep-cuoi-44/images/daisy_wreath.png"
                    alt=""
                    fill
                    className="object-contain"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3
                    className="text-xl font-serif text-[#3C3630]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {coupleTitle}
                  </h3>
                  <p className="mt-1 text-xs text-[#8C7B6A]">
                    {copy.thankYou('Thank you for celebrating with us!')}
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
