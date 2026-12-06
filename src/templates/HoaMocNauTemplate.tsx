'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  HoaMocFallingPetals,
  HoaMocVeilEnvelope,
} from '@/components/wedding/HoaMocArtwork';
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

interface HoaMocNauTemplateProps {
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

export function HoaMocNauTemplate({
  payload,
  guestName,
  preferredSide = null,
}: HoaMocNauTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hồng Đăng';
  const brideShortName = wedding.bride_info.short_name || 'Thu Nhi';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const curatedPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    '/templates/hoa-moc-nau/images/5259a042-f30a-40cd-a68c-9740fb06c6f9.webp',
    '/templates/hoa-moc-nau/images/d07629fb-8fe7-4944-8981-1322c2106d2e.webp',
    '/templates/hoa-moc-nau/images/e65e3427-167a-4b11-b672-52902ca0b521.webp',
  ]);
  const defaultPhotoGroom = curatedPhotos[0] || '/templates/hoa-moc-nau/images/5259a042-f30a-40cd-a68c-9740fb06c6f9.webp';
  const defaultPhotoBride = curatedPhotos[1] || '/templates/hoa-moc-nau/images/d07629fb-8fe7-4944-8981-1322c2106d2e.webp';
  const defaultPhotoStory = curatedPhotos[2] || '/templates/hoa-moc-nau/images/e65e3427-167a-4b11-b672-52902ca0b521.webp';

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
    { time: '18:30', title: 'Lễ Thành Hôn', desc: 'Nghi thức trao nhẫn & cắt bánh cưới' },
    { time: '19:00', title: 'Khai tiệc', desc: 'Thưởng thức tiệc mừng & hòa mình cùng âm nhạc' },
    { time: '20:30', title: 'Lời cảm ơn', desc: 'Lưu lại những khoảnh khắc ấm áp cùng bạn bè' },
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
          <HoaMocVeilEnvelope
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
            {/* Lớp cánh hoa mộc bay bổng nhẹ nhàng */}
            <HoaMocFallingPetals />

            {/* Khung thiệp chính */}
            <div
              id="boho-floral-brown-template"
              className="relative min-h-screen text-[#4A2816] selection:bg-[#A9553D] selection:text-white"
              style={{
                backgroundColor: '#FFFAF7',
                fontFamily: 'var(--font-lora), Georgia, "Times New Roman", serif',
              }}
            >
              {/* ==================== 1. HERO COVER CẶP ẢNH NGHIÊNG NGHỆ THUẬT ==================== */}
              <header className="relative flex flex-col items-center justify-start text-center z-10 px-4 sm:px-6 pt-[140px] md:pt-[160px] pb-[120px] overflow-hidden">
                {/* Chùm hoa mộc đỉnh đầu */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[720px] md:w-[960px] z-0 opacity-95"
                >
                  <Image
                    src="/templates/hoa-moc-nau/images/flower_top.webp"
                    alt=""
                    width={960}
                    height={400}
                    priority
                    className="w-full h-auto object-contain"
                  />
                </div>

                {/* Khung ảnh lồng ghép Chú Rể & Cô Dâu */}
                <div className="relative z-10 mx-auto mt-6 w-full max-w-[360px] sm:max-w-[440px] h-[410px] sm:h-[460px]">
                  {/* Dải băng trang trí vắt ngang */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-[175px] sm:top-[200px] -translate-x-1/2 -translate-y-1/2 w-[130%] z-[5]"
                  >
                    <Image
                      src="/templates/hoa-moc-nau/images/decoration_bar.webp"
                      alt=""
                      width={500}
                      height={120}
                      className="w-full h-auto object-cover opacity-75"
                    />
                  </div>

                  {/* Ảnh Chú Rể nghiêng -17deg */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="slide-left" className="absolute left-[4%] sm:left-[8%] top-0 z-20 flex items-start gap-2.5 sm:gap-3">
                    <div className="rotate-[-17deg] w-[144px] sm:w-[185px] shrink-0 shadow-xl transition-transform duration-300 hover:rotate-[-14deg]">
                      <div className="border-[5px] border-[#846758] overflow-hidden aspect-[2/3] relative rounded-sm bg-white">
                        <Image
                          src={defaultPhotoGroom}
                          alt={groomFullName}
                          fill
                          className="object-cover"
                          sizes="185px"
                          priority
                        />
                      </div>
                    </div>
                    <div className="relative z-30 flex max-w-[145px] sm:max-w-none flex-col items-start pt-3 sm:pt-5 text-left">
                      <span className="text-[10px] tracking-widest uppercase text-[#846758] font-semibold">
                        Chú rể
                      </span>
                      <h3
                        className="text-2xl sm:text-3xl font-serif leading-snug text-[#4A2816]"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {groomShortName}
                      </h3>
                    </div>
                  </ScrollReveal>

                  {/* Ảnh Cô Dâu nghiêng 13deg */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={120} variant="slide-right" className="absolute right-[4%] sm:right-[8%] top-[155px] sm:top-[180px] z-30 flex flex-row-reverse items-start gap-2.5 sm:gap-3">
                    <div className="rotate-[13deg] w-[144px] sm:w-[185px] shrink-0 shadow-xl transition-transform duration-300 hover:rotate-[10deg]">
                      <div className="border-[5px] border-[#846758] overflow-hidden aspect-[2/3] relative rounded-sm bg-white">
                        <Image
                          src={defaultPhotoBride}
                          alt={brideFullName}
                          fill
                          className="object-cover"
                          sizes="185px"
                          priority
                        />
                      </div>
                    </div>
                    <div className="relative z-30 flex max-w-[145px] sm:max-w-none flex-col items-end pt-14 sm:pt-16 text-right">
                      <span className="text-[10px] tracking-widest uppercase text-[#846758] font-semibold">
                        Cô dâu
                      </span>
                      <h3
                        className="text-2xl sm:text-3xl font-serif leading-snug text-[#4A2816]"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                      >
                        {brideShortName}
                      </h3>
                    </div>
                  </ScrollReveal>

                  {/* Cành hoa mộc cố định góc trái */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -left-14 w-[135px] sm:w-[190px] z-0 -rotate-[70deg] opacity-65"
                  >
                    <Image
                      src="/templates/hoa-moc-nau/images/fixed_flower.webp"
                      alt=""
                      width={220}
                      height={200}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>

                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={200} variant="text-reveal" className="mt-10 sm:mt-8 text-center relative z-30">
                  <p
                    className="text-sm tracking-[0.25em] uppercase text-[#846758]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {copy.title('save_the_date', 'Save Our Date')}
                  </p>
                  <p className="mt-1 text-base font-serif text-[#4A2816]">
                    {formatVietnamDateDisplay(receptionEvent.solar_date)}
                  </p>
                </ScrollReveal>
              </header>

              {/* ==================== 2. THÔNG TIN LỄ CƯỚI & GIA ĐÌNH HAI BÊN ==================== */}
              <section id="thong-tin-le-cuoi" className="px-5 py-12 max-w-lg mx-auto text-center relative z-10">
                <div className="rounded-3xl border border-[#A9553D]/20 bg-white/80 p-6 sm:p-8 shadow-sm backdrop-blur-sm">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="inline-block rounded-full bg-[#A9553D]/10 px-4 py-1 text-xs font-semibold text-[#A9553D] tracking-wider uppercase">
                      Thông Tin Lễ Cưới
                    </span>

                    <h2
                      className="mt-4 text-xl sm:text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", serif' }}
                    >
                      Trân trọng báo tin lễ thành hôn của
                    </h2>

                    {/* Tên cặp đôi lồng chữ nghệ thuật */}
                    <div className="mt-6 flex flex-col items-center justify-center gap-1">
                      <span
                        className="text-2xl sm:text-3xl font-serif text-[#4A2816]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {groomFullName}
                      </span>
                      <span className="text-3xl font-serif italic text-[#A9553D] my-0.5">
                        &amp;
                      </span>
                      <span
                        className="text-2xl sm:text-3xl font-serif text-[#4A2816]"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {brideFullName}
                      </span>
                    </div>
                  </ScrollReveal>

                  {/* Thông tin bố mẹ hai bên */}
                  <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#A9553D]/15 pt-6 text-left sm:text-center text-xs leading-relaxed text-[#6E4B3B]">
                    <ScrollReveal ready={isIntroReady} variant="slide-left">
                      <p className="font-semibold text-[#A9553D] uppercase tracking-wider text-[11px]">
                        Nhà Trai
                      </p>
                      <p className="mt-1 font-medium text-[#4A2816]">
                        {wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Thân phụ Chú rể'}
                      </p>
                      <p className="text-[#6E4B3B]">
                        {wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Thân mẫu Chú rể'}
                      </p>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right">
                      <p className="font-semibold text-[#A9553D] uppercase tracking-wider text-[11px]">
                        Nhà Gái
                      </p>
                      <p className="mt-1 font-medium text-[#4A2816]">
                        {wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Thân phụ Cô dâu'}
                      </p>
                      <p className="text-[#6E4B3B]">
                        {wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Thân mẫu Cô dâu'}
                      </p>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* ==================== 3. CHUYỆN CHÚNG MÌNH (OUR LOVE STORY) ==================== */}
              {sections.love_story && (
                <section id="chuyen-chung-minh" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                      Sweet Memories
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('our_story', 'Chuyện chúng mình')}
                    </h2>
                  </ScrollReveal>

                  {/* Khung ảnh Polaroid lãng mạn */}
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mt-6 mx-auto w-full max-w-[340px] bg-white p-4 pb-8 rounded-xl shadow-lg border border-[#846758]/15 rotate-[-2deg] hover:rotate-0 transition-transform duration-300">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#F5EFEA]">
                      <Image
                        src={defaultPhotoStory}
                        alt="Khoảnh khắc tình yêu"
                        fill
                        className="object-cover"
                        sizes="340px"
                      />
                    </div>
                    <p
                      className="mt-4 text-center font-serif text-sm italic text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.hasCustomQuote ? copy.quote('') : '“Gặp gỡ là duyên, ở bên nhau là định mệnh.”'}
                    </p>
                  </ScrollReveal>

                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-6 space-y-1.5 text-xs sm:text-sm text-[#6E4B3B] leading-relaxed font-light px-4">
                    {copy.hasCustomStory ? (
                      <p>{copy.story('')}</p>
                    ) : (
                      <>
                        <p>Từ những buổi hò hẹn đầu tiên cho đến lời hẹn ước trăm năm,</p>
                        <p>chúng mình vô cùng hạnh phúc khi được cùng nhau bước sang trang mới.</p>
                      </>
                    )}
                  </ScrollReveal>
                </section>
              )}

              {/* ==================== 4. THÔNG TIN TIỆC CƯỚI & LỊCH NGÀY CƯỚI ==================== */}
              <section id="tiec-cuoi" className="px-5 py-12 max-w-lg mx-auto text-center relative z-10">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#A9553D]/25 bg-white p-6 sm:p-8 shadow-md">
                  <span className="inline-block rounded-full bg-[#A9553D]/10 px-4 py-1 text-xs font-semibold text-[#A9553D] tracking-wider uppercase">
                    Thông Tin Tiệc Cưới
                  </span>

                  <h2
                    className="mt-3 text-lg sm:text-xl font-serif text-[#4A2816]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {copy.heroInvite('Trân trọng kính mời quý khách đến chung vui cùng chúng tôi')}
                  </h2>

                  {/* Khung ngày tháng số to ấn tượng */}
                  <div className="mt-6 flex items-center justify-center gap-6 border-y border-[#A9553D]/15 py-5 text-[#4A2816]">
                    <div className="flex flex-col items-center">
                      <span className="text-xs uppercase tracking-wider text-[#846758]">
                        {receptionWeekday}
                      </span>
                      <span className="text-xs text-[#846758]">
                        Vào lúc {formatTimeDigits(receptionEvent.time_range)}
                      </span>
                    </div>

                    <div className="h-10 w-px bg-[#A9553D]/20" />

                    <div className="flex flex-col items-center">
                      <span
                        className="text-4xl sm:text-5xl font-serif font-bold text-[#A9553D] leading-none"
                        style={{ fontFamily: 'var(--font-playfair), serif' }}
                      >
                        {String(receptionParts.day).padStart(2, '0')}
                      </span>
                      <span className="mt-1 text-xs tracking-wider uppercase text-[#4A2816] font-semibold">
                        Tháng {String(receptionParts.month).padStart(2, '0')} · {receptionParts.year}
                      </span>
                    </div>
                  </div>

                  {receptionEvent.lunar_date && (
                    <p className="mt-3 text-xs italic text-[#846758]">
                      (Tức ngày {receptionEvent.lunar_date})
                    </p>
                  )}

                  {/* Đồng hồ đếm ngược */}
                  {sections.countdown && (
                    <div className="mt-6 grid grid-cols-4 gap-2.5 max-w-xs mx-auto">
                      <div className="rounded-xl bg-[#FCF0E7] border border-[#A9553D]/20 p-2.5 text-center">
                        <span className="block text-xl font-serif font-semibold text-[#A9553D]">
                          {countdown.days}
                        </span>
                        <span className="text-[10px] text-[#846758] uppercase tracking-wider">
                          ngày
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#FCF0E7] border border-[#A9553D]/20 p-2.5 text-center">
                        <span className="block text-xl font-serif font-semibold text-[#A9553D]">
                          {countdown.hours}
                        </span>
                        <span className="text-[10px] text-[#846758] uppercase tracking-wider">
                          giờ
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#FCF0E7] border border-[#A9553D]/20 p-2.5 text-center">
                        <span className="block text-xl font-serif font-semibold text-[#A9553D]">
                          {countdown.minutes}
                        </span>
                        <span className="text-[10px] text-[#846758] uppercase tracking-wider">
                          phút
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#FCF0E7] border border-[#A9553D]/20 p-2.5 text-center">
                        <span className="block text-xl font-serif font-semibold text-[#A9553D]">
                          {countdown.seconds}
                        </span>
                        <span className="text-[10px] text-[#846758] uppercase tracking-wider">
                          giây
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildGoogleCalendarUrl({ coupleTitle, event: receptionEvent })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full border border-[#A9553D] px-5 py-2 text-xs font-semibold text-[#A9553D] transition hover:bg-[#A9553D]/10"
                    >
                      Thêm vào lịch
                    </a>
                  </div>
                </ScrollReveal>
              </section>

              {/* ==================== 5. ĐỊA ĐIỂM TIỆC CƯỚI & BẢN ĐỒ ==================== */}
              <section id="dia-diem" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                    Location
                  </span>
                  <h2
                    className="mt-1 text-2xl font-serif text-[#4A2816]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    Địa điểm tiệc cưới
                  </h2>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-6 rounded-2xl border border-[#A9553D]/20 bg-white p-6 shadow-sm text-center">
                  <p className="mx-auto max-w-[270px] text-sm font-semibold leading-snug text-[#4A2816] sm:text-base">
                    {receptionEvent.venue_name || 'Trung tâm Tiệc cưới'}
                  </p>
                  <p className="mx-auto mt-1.5 max-w-[270px] text-[11px] sm:text-xs text-[#6E4B3B] leading-relaxed">
                    {receptionEvent.address_text || receptionEvent.address}
                  </p>

                  {sections.map && (
                    <div className="mt-5">
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A2816] px-6 py-2.5 text-xs font-semibold text-[#FFFAF7] shadow transition hover:bg-[#381E10]"
                      >
                        MỞ BẢN ĐỒ CHỈ ĐƯỜNG
                      </a>
                    </div>
                  )}
                </ScrollReveal>
              </section>

              {/* ==================== 6. LỊCH TRÌNH NGÀY CƯỚI (TIMELINE) ==================== */}
              {sections.timeline && (
                <section id="lich-trinh" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                      Wedding Schedule
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('timeline', 'Lịch trình ngày cưới')}
                    </h2>
                  </ScrollReveal>

                  <div className="mt-8 space-y-4 text-left">
                    {copy.timelineItems(defaultTimelineItems).map(
                      (item, idx) => (
                        <ScrollReveal
                          key={idx}
                          ready={isIntroReady}
                          delayMs={idx * 70}
                          variant="slide-up"
                          className="flex items-start gap-4 rounded-2xl border border-[#A9553D]/15 bg-white/80 p-4 shadow-sm"
                        >
                          <div className="shrink-0 rounded-xl bg-[#FCF0E7] border border-[#A9553D]/25 px-3 py-2 text-center min-w-[64px]">
                            <span className="text-sm font-semibold text-[#A9553D]">
                              {item.time}
                            </span>
                          </div>
                          <div className="flex-1 pt-0.5">
                            <p className="text-sm font-semibold text-[#4A2816]">
                              {item.title}
                            </p>
                            {((item as any).description || (item as any).desc) && (
                              <p className="mt-0.5 text-xs text-[#6E4B3B] leading-relaxed">
                                {(item as any).description || (item as any).desc}
                              </p>
                            )}
                          </div>
                        </ScrollReveal>
                      ),
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 6B. TRANG PHỤC GỢI Ý (KHI ĐƯỢC TÙY CHỈNH) ==================== */}
              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="px-5 py-8 max-w-lg mx-auto text-center relative z-10">
                  <div className="rounded-3xl border border-[#A9553D]/20 bg-white/85 p-6 shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                      Dress Code
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      {copy.title('dress_code', 'Trang phục dự tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs text-[#6E4B3B] leading-relaxed">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#A9553D]/25"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#4A2816]">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* ==================== 7. ALBUM ẢNH CƯỚI ==================== */}
              {sections.album && curatedPhotos.length > 0 && (
                <section id="album-anh-cuoi" className="px-5 py-12 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                      Photo Gallery
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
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
                            className="group relative w-full aspect-[3/4] overflow-hidden rounded-xl border border-[#846758]/20 bg-white shadow-sm transition hover:shadow-md"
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
                <section id="hop-mung-cuoi" className="px-5 py-10 max-w-lg mx-auto text-center relative z-10">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-3xl border border-[#A9553D]/25 bg-white p-6 sm:p-8 shadow-sm">
                    <span className="text-xs uppercase tracking-[0.25em] text-[#846758] font-semibold">
                      Wishing Well
                    </span>
                    <h2
                      className="mt-1 text-2xl font-serif text-[#4A2816]"
                      style={{ fontFamily: 'var(--font-playfair), serif' }}
                    >
                      Hộp mừng cưới
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E4B3B] max-w-sm mx-auto">
                      Sự hiện diện và lời chúc phúc của quý khách là niềm vinh hạnh lớn nhất của gia đình chúng tôi.
                    </p>

                    <div className="mt-5">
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
                <section id="so-luu-but" className="px-5 py-12 max-w-lg mx-auto relative z-10">
                  <div className="rounded-3xl border border-[#A9553D]/20 bg-white/90 p-6 sm:p-8 shadow-sm">
                    <RsvpWishSection
                      weddingId={wedding.id}
                      initialWishes={wishes}
                      initialPagination={wishes_pagination}
                      defaultGuestName={resolvedGuestName}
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

              {/* Chùm hoa trang trí chân thiệp */}
              <footer className="relative pt-6 pb-16 text-center overflow-hidden">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="pointer-events-none mx-auto w-full max-w-[360px] opacity-80">
                  <Image
                    src="/templates/hoa-moc-nau/images/flower_bottom.webp"
                    alt=""
                    width={360}
                    height={120}
                    className="w-full h-auto object-contain"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p
                    className="mt-4 text-xs tracking-widest uppercase text-[#846758]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    {copy.thankYou('Thank You For Celebrating With Us')}
                  </p>
                  <p className="mt-1 text-sm font-serif text-[#4A2816]">
                    {coupleTitle}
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

function formatVietnamDateDisplay(solarDate: string): string {
  const { day, month, year } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`;
}
