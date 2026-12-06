'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  LongPhungGoldenDustParticles,
  LongPhungVeilEnvelope,
} from '@/components/wedding/LongPhungHuyenArtwork';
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

interface LongPhungHuyenTemplateProps {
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
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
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

export function LongPhungHuyenTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LongPhungHuyenTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hồng Đăng';
  const brideShortName = wedding.bride_info.short_name || 'Thu Nhi';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const curatedPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/long-phung-huyen/images/photo_1.webp',
    '/templates/long-phung-huyen/images/photo_2.webp',
    '/templates/long-phung-huyen/images/photo_3.webp',
  ]);
  const defaultPhotoGroom = curatedPhotos[0] || '/templates/long-phung-huyen/images/photo_1.webp';
  const defaultPhotoBride = curatedPhotos[1] || '/templates/long-phung-huyen/images/photo_2.webp';
  const defaultPhotoStory = curatedPhotos[2] || '/templates/long-phung-huyen/images/photo_3.webp';

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'thong-tin-le-cuoi', label: 'Lễ cưới' },
    { id: 'chuyen-chung-minh', label: 'Chuyện tình yêu' },
    { id: 'tiec-cuoi', label: 'Tiệc cưới' },
    { id: 'dia-diem', label: 'Địa điểm' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'album-anh-cuoi', label: 'Album ảnh' },
    { id: 'so-luu-but', label: 'Sổ lưu bút' },
  ];

  const defaultTimelineItems = [
    { time: '17:30', title: 'Đón khách', desc: 'Chào đón quý khách & chụp ảnh lưu niệm' },
    { time: '18:30', title: 'Lễ Thành Hôn', desc: 'Nghi thức trao nhẫn & thắp nến thề nguyền' },
    { time: '19:00', title: 'Khai tiệc mừng', desc: 'Nâng ly chúc phúc và thưởng thức tiệc cưới' },
    { time: '20:30', title: 'Lời triân', desc: 'Lưu giữ những khoảnh khắc ấm áp và chụp ảnh kỷ niệm' },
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
          <LongPhungVeilEnvelope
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
        const ceremonyEvent = wedding.groom_event;
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-20';
        const { countdown } = useCountdownTimer(targetDate);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const receptionWeekday = getWeekdayLabel(receptionEvent.solar_date);
        const receptionMonthEn = MONTH_NAMES_EN[receptionParts.month - 1] ?? 'DECEMBER';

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
            {/* Lớp bụi vàng hoàng kim bay lấp lánh */}
            <LongPhungGoldenDustParticles />

            {/* Khung thiệp chính phong cách Long Phụng Huyền */}
            <div
              id="long-phung-huyen-template"
              className="relative min-h-screen text-[#FFC662] selection:bg-[#FFC662] selection:text-[#120B02]"
              style={{
                backgroundColor: '#050505',
                backgroundImage: "url('/templates/long-phung-huyen/images/bg-main.webp')",
                backgroundRepeat: 'repeat',
                backgroundSize: '400px auto',
                fontFamily: 'var(--font-cormorant), "Times New Roman", serif',
              }}
            >
              {/* ==================== 1. HERO COVER CẶP RỒNG PHƯỢNG HOÀNG GIA ==================== */}
              <header className="relative flex flex-col items-center justify-start text-center z-10 px-4 sm:px-6 pt-16 md:pt-20 pb-16 overflow-hidden">
                {/* Cặp Rồng Phượng uốn lượn chầu về nhau ở đỉnh */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 flex w-full max-w-[500px] justify-between px-2 opacity-25 z-0"
                >
                  <div className="relative h-44 w-44 -scale-x-100">
                    <Image
                      src="/templates/long-phung-huyen/images/rong.webp"
                      alt=""
                      fill
                      priority
                      className="object-contain"
                    />
                  </div>
                  <div className="relative h-44 w-44">
                    <Image
                      src="/templates/long-phung-huyen/images/phuong.webp"
                      alt=""
                      fill
                      priority
                      className="object-contain"
                    />
                  </div>
                </div>

                {/* Con dấu Song Hỷ mạ vàng kim ở trung tâm đỉnh đầu */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="scale-pop" className="relative z-10 mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE494] via-[#FFC662] to-[#B98A2C] shadow-[0_0_20px_rgba(255,198,98,0.55)]">
                  <div className="relative h-9 w-9">
                    <Image
                      src="/templates/long-phung-huyen/images/chinese_happiness.webp"
                      alt="Song Hỷ"
                      fill
                      className="object-contain"
                    />
                  </div>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={70} variant="text-reveal" className="relative z-10">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#E2C799] font-medium">
                    The Wedding of
                  </p>

                  {/* Tên cô dâu chú rể chữ to vàng kim sang trọng */}
                  <h1
                    className="mt-3 text-3xl sm:text-4xl md:text-5xl font-normal tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FFE494] via-[#FFC662] to-[#D4A559]"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    {groomFullName}
                    <span className="mx-2 font-serif text-2xl sm:text-3xl text-[#FFC662]/70">&amp;</span>
                    {brideFullName}
                  </h1>
                </ScrollReveal>

                {/* Khung ảnh cưới chính viền vàng kim hào quang */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={140} variant="scale-pop" className="relative z-10 mt-8 w-full max-w-sm sm:max-w-md mx-auto aspect-[3/4] rounded-2xl overflow-hidden p-1.5 bg-gradient-to-b from-[#FFC662]/60 via-[#FFC662]/20 to-[#FFC662]/60 shadow-[0_16px_40px_rgba(0,0,0,0.95)]">
                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#0A0A0A]">
                    <Image
                      src={defaultPhotoGroom}
                      alt={coupleTitle}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 640px) 90vw, 420px"
                    />
                  </div>
                </ScrollReveal>

                {/* Ngày tháng cưới hoàng gia */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={210} variant="slide-up" className="relative z-10 flex flex-col items-center">
                  <div className="mt-8 flex items-center justify-center gap-4 text-center">
                    <span className="text-xs sm:text-sm tracking-widest text-[#E2C799]">
                      {receptionWeekday}
                    </span>
                    <div className="relative h-6 w-1">
                      <Image
                        src="/templates/long-phung-huyen/images/line6.svg"
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-3xl sm:text-4xl font-serif font-bold text-[#FFC662]">
                      {String(receptionParts.day).padStart(2, '0')}
                    </span>
                    <div className="relative h-6 w-1">
                      <Image
                        src="/templates/long-phung-huyen/images/line6.svg"
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-xs sm:text-sm tracking-widest text-[#E2C799]">
                      {receptionMonthEn}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#E2C799]/80 tracking-widest">
                    NĂM {receptionParts.year} • {receptionEvent.lunar_date || 'Âm Lịch Bính Ngọ'}
                  </p>

                  {/* Lời gửi trao khách mời */}
                  <div className="mt-6 rounded-xl border border-[#FFC662]/25 bg-[#0F0F0F]/80 backdrop-blur-sm px-6 py-3 shadow-lg">
                    <span className="text-xs text-[#CFCFCF] tracking-wide">
                      {copy.heroInvite('Trân trọng kính mời:')}
                    </span>
                    <p className="mt-0.5 text-base sm:text-lg font-semibold text-[#FFE494]">
                      {displayGuestName}
                    </p>
                  </div>
                  {copy.hasCustomQuote && (
                    <p className="mt-4 max-w-sm text-xs italic leading-relaxed text-[#E2C799]">
                      &ldquo;{copy.quote('')}&rdquo;
                    </p>
                  )}
                </ScrollReveal>
              </header>

              {/* ==================== 2. THÔNG TIN GIA ĐÌNH HAI BÊN ==================== */}
              <section id="thong-tin-le-cuoi" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                <div className="rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/85 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                      Nhà Trai &amp; Nhà Gái
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#FFC662]"
                      style={{ fontFamily: 'var(--font-cormorant), serif' }}
                    >
                      Thông tin hai gia đình
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-center">
                    {/* Nhà Trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="border-r border-[#FFC662]/20 pr-3">
                      <p className="text-xs uppercase tracking-wider text-[#FFC662] font-semibold">
                        Nhà Trai
                      </p>
                      <p className="mt-2 text-xs text-[#CFCFCF]">
                        {wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Thân phụ Chú rể'}
                      </p>
                      <p className="text-xs text-[#CFCFCF]">
                        {wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Thân mẫu Chú rể'}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[#FFC662]/15">
                        <p className="text-xs text-[#E2C799]">Chú rể</p>
                        <p className="mt-0.5 text-base font-serif font-bold text-[#FFE494]">
                          {groomFullName}
                        </p>
                      </div>
                    </ScrollReveal>

                    {/* Nhà Gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="pl-3">
                      <p className="text-xs uppercase tracking-wider text-[#FFC662] font-semibold">
                        Nhà Gái
                      </p>
                      <p className="mt-2 text-xs text-[#CFCFCF]">
                        {wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Thân phụ Cô dâu'}
                      </p>
                      <p className="text-xs text-[#CFCFCF]">
                        {wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Thân mẫu Cô dâu'}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[#FFC662]/15">
                        <p className="text-xs text-[#E2C799]">Cô dâu</p>
                        <p className="mt-0.5 text-base font-serif font-bold text-[#FFE494]">
                          {brideFullName}
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* ==================== 3. CHUYỆN CHÚNG MÌNH (OUR STORY) ==================== */}
              {sections.love_story && (
                <section id="chuyen-chung-minh" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                  <div className="relative rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl overflow-hidden text-center">
                    {/* Họa tiết Rồng in chìm góc trên bên trái */}
                    <div className="pointer-events-none absolute -top-4 -left-6 w-36 h-36 opacity-20">
                      <Image
                        src="/templates/long-phung-huyen/images/rong.webp"
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </div>
                    {/* Họa tiết Phượng in chìm góc dưới bên phải */}
                    <div className="pointer-events-none absolute -bottom-4 -right-6 w-36 h-36 opacity-20">
                      <Image
                        src="/templates/long-phung-huyen/images/phuong.webp"
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </div>

                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="relative z-10">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                        Love Story
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#FFC662]"
                        style={{ fontFamily: 'var(--font-cormorant), serif' }}
                      >
                        {copy.title('our_story', 'Chuyện chúng mình')}
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative z-10 mt-6 aspect-[4/3] rounded-xl overflow-hidden border border-[#FFC662]/30 shadow-md">
                      <Image
                        src={defaultPhotoStory}
                        alt="Chuyện chúng mình"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 90vw, 420px"
                      />
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative z-10">
                      <p className="mt-5 text-sm text-[#E2C799] leading-relaxed italic">
                        {copy.story(
                          '“Gặp gỡ là duyên, đồng hành là nợ, cùng nhau đi trọn cuộc đời là lời hẹn ước thiêng liêng nhất của hai ta.”',
                        )}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* ==================== 4. THÔNG TIN TIỆC CƯỚI & SỰ KIỆN ==================== */}
              <section id="tiec-cuoi" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#FFC662]/30 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                    Wedding Reception
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#FFC662]"
                    style={{ fontFamily: 'var(--font-cormorant), serif' }}
                  >
                    {receptionEvent.ceremony_name || 'Tiệc Cưới'}
                  </h2>

                  {/* Thời gian chi tiết */}
                  <div className="mt-6 flex flex-col items-center">
                    <p className="text-xs text-[#CFCFCF] uppercase tracking-wider">Đón khách vào lúc</p>
                    <p className="mt-1 text-3xl font-serif font-bold text-[#FFE494]">
                      {formatTimeDigits(receptionEvent.time_range)}
                    </p>
                    <p className="mt-2 text-sm text-[#E2C799]">
                      {receptionWeekday}, Ngày {receptionParts.day} Tháng {receptionParts.month} Năm {receptionParts.year}
                    </p>
                    <p className="text-xs text-[#A0A0A0]">
                      ({receptionEvent.lunar_date || 'Tức ngày 12 tháng 11 năm Bính Ngọ'})
                    </p>
                  </div>

                  {/* Đồng hồ đếm ngược ngày hạnh phúc */}
                  {sections.countdown && (
                    <div className="mt-6 grid grid-cols-4 gap-2 pt-6 border-t border-[#FFC662]/20">
                      <div className="rounded-xl bg-[#141414] border border-[#FFC662]/20 py-2">
                        <span className="text-xl font-bold text-[#FFC662]">{countdown.days}</span>
                        <p className="text-[10px] text-[#A0A0A0] uppercase">Ngày</p>
                      </div>
                      <div className="rounded-xl bg-[#141414] border border-[#FFC662]/20 py-2">
                        <span className="text-xl font-bold text-[#FFC662]">{countdown.hours}</span>
                        <p className="text-[10px] text-[#A0A0A0] uppercase">Giờ</p>
                      </div>
                      <div className="rounded-xl bg-[#141414] border border-[#FFC662]/20 py-2">
                        <span className="text-xl font-bold text-[#FFC662]">{countdown.minutes}</span>
                        <p className="text-[10px] text-[#A0A0A0] uppercase">Phút</p>
                      </div>
                      <div className="rounded-xl bg-[#141414] border border-[#FFC662]/20 py-2">
                        <span className="text-xl font-bold text-[#FFC662]">{countdown.seconds}</span>
                        <p className="text-[10px] text-[#A0A0A0] uppercase">Giây</p>
                      </div>
                    </div>
                  )}

                  {/* Nút thêm vào Google Calendar */}
                  <a
                    href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#FFC662]/40 bg-[#161410] px-5 py-2.5 text-xs font-semibold text-[#FFE494] shadow-md transition hover:bg-[#FFC662]/20"
                  >
                    <span>Lưu vào lịch Google</span>
                  </a>
                </ScrollReveal>
              </section>

              {/* ==================== 5. ĐỊA ĐIỂM TỔ CHỨC & BẢN ĐỒ ==================== */}
              <section id="dia-diem" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                    Location &amp; Venue
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#FFC662]"
                    style={{ fontFamily: 'var(--font-cormorant), serif' }}
                  >
                    Địa điểm hôn lễ
                  </h2>

                  <p className="mx-auto mt-4 max-w-[270px] text-sm font-semibold leading-snug text-[#FFE494] sm:text-base">
                    {receptionEvent.venue_name}
                  </p>
                  <p className="mx-auto mt-1 max-w-[270px] text-[11px] text-[#CFCFCF] leading-relaxed">
                    {receptionEvent.address_text || receptionEvent.address}
                  </p>

                  {sections.map && (
                    <div className="mt-6 flex justify-center">
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FFC662] to-[#B98A2C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#140D02] shadow-[0_0_16px_rgba(255,198,98,0.4)] transition hover:scale-105"
                      >
                        <span>Mở bản đồ chỉ đường</span>
                      </a>
                    </div>
                  )}
                </ScrollReveal>
              </section>

              {/* ==================== 6. LỊCH TRÌNH NGÀY CƯỚI ==================== */}
              {sections.timeline && (
                <section id="lich-trinh" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                  <div className="rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                        Wedding Program
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#FFC662]"
                        style={{ fontFamily: 'var(--font-cormorant), serif' }}
                      >
                        {copy.title('timeline', 'Lịch trình ngày cưới')}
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
                            className="flex items-center gap-4 rounded-xl border border-[#FFC662]/15 bg-[#141414] p-3 text-left transition hover:border-[#FFC662]/35"
                          >
                            <div className="shrink-0 rounded-lg bg-[#241F16] border border-[#FFC662]/30 px-3 py-1.5 text-center min-w-[62px]">
                              <span className="text-xs font-bold text-[#FFE494]">
                                {item.time}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#FFC662]">
                                {item.title}
                              </p>
                              {(item.description || item.desc) && (
                                <p className="mt-0.5 text-xs text-[#A0A0A0]">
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

              {/* ==================== 6B. TRANG PHỤC GỢI Ý (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="px-5 py-8 max-w-lg mx-auto relative z-10">
                  <div className="rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                      Dress Code
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#FFC662]"
                      style={{ fontFamily: 'var(--font-cormorant), serif' }}
                    >
                      {copy.title('dress_code', 'Trang phục dự tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs text-[#CFCFCF] leading-relaxed">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border border-[#FFC662]/60 shadow"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] text-[#E2C799]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 7. ALBUM ẢNH CƯỚI ==================== */}
              {sections.album && curatedPhotos.length > 0 && (
                <section id="album-anh-cuoi" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                      Photo Gallery
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#FFC662]"
                      style={{ fontFamily: 'var(--font-cormorant), serif' }}
                    >
                      {copy.title('album', 'Khoảnh khắc hạnh phúc')}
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
                            className="group relative w-full aspect-[3/4] overflow-hidden rounded-xl border border-[#FFC662]/25 bg-[#121212] shadow-md transition hover:border-[#FFC662]/60 hover:shadow-xl"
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
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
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
                <section id="hop-mung-cuoi" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#FFC662]/30 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                      Wishing Well
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#FFC662]"
                      style={{ fontFamily: 'var(--font-cormorant), serif' }}
                    >
                      Hộp mừng cưới
                    </h2>
                    <p className="mt-2 text-xs text-[#CFCFCF] leading-relaxed">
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

              {/* ==================== 9. SỔ LƯU BÚT & LỜI CHÚC PHÚC ==================== */}
              {sections.rsvp && (
                <section id="so-luu-but" className="px-5 py-10 max-w-lg mx-auto relative z-10">
                  <div className="rounded-2xl border border-[#FFC662]/25 bg-[#0C0C0C]/90 p-6 sm:p-8 backdrop-blur-sm shadow-xl text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-xs uppercase tracking-[0.25em] text-[#E2C799] font-medium">
                        Guestbook
                      </span>
                      <h2
                        className="mt-1 text-2xl font-serif text-[#FFC662]"
                        style={{ fontFamily: 'var(--font-cormorant), serif' }}
                      >
                        {copy.title('rsvp', 'Sổ lưu bút')}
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

              {/* ==================== 10. CHÂN TRANG KỶ NIỆM ==================== */}
              <footer className="px-5 pt-10 pb-16 text-center relative z-10 border-t border-[#FFC662]/15">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFC662]/15 border border-[#FFC662]/30">
                  <div className="relative h-6 w-6">
                    <Image
                      src="/templates/long-phung-huyen/images/chinese_happiness.webp"
                      alt="Song Hỷ"
                      fill
                      className="object-contain"
                    />
                  </div>
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3
                    className="text-xl font-serif text-[#FFC662]"
                    style={{ fontFamily: 'var(--font-cormorant), serif' }}
                  >
                    {coupleTitle}
                  </h3>
                  <p className="mt-1 text-xs text-[#E2C799]/70">
                    {copy.thankYou('Cảm ơn quý khách đã chung vui cùng gia đình chúng tôi!')}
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
