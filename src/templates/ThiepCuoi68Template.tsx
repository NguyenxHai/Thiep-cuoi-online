'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  SunbeamGoldParticles,
  SunCyanGoldEnvelopeVeil,
} from '@/components/wedding/ThiepCuoi68Artwork';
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

interface ThiepCuoi68TemplateProps {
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

export function ThiepCuoi68Template({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi68TemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Nguyễn Tuấn';
  const brideShortName = wedding.bride_info.short_name || 'Mai Anh';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const coupleTitle = `${groomShortName} & ${brideShortName}`;

  const normalizedAlbum = sorted_album.map((item: any) =>
    typeof item === 'string'
      ? item
      : item?.full_url || item?.photo_url || item?.url || item?.thumb_url || '',
  );
  const realAlbumUrls = resolveCuratedAlbumPhotos(wedding.cover_image_url, normalizedAlbum, []);

  const defaultPhotoCover =
    realAlbumUrls[0] ||
    resolveCuratedHeroPhoto(wedding.cover_image_url, '/templates/thiep-cuoi-68/images/photo_cover.jpg');
  const defaultPhotoStory1 =
    realAlbumUrls[1] || '/templates/thiep-cuoi-68/images/photo_story_1.jpg';
  const defaultPhotoStory2 =
    realAlbumUrls[2] || '/templates/thiep-cuoi-68/images/photo_story_2.jpg';
  const galleryPhotos =
    realAlbumUrls.length > 0
      ? realAlbumUrls.map((url, idx) => ({
          id: (sorted_album[idx] as any)?.id || String(idx + 1),
          url,
          caption: (sorted_album[idx] as any)?.caption || `Ảnh cưới ${idx + 1}`,
        }))
      : [
          { id: '1', url: defaultPhotoCover, caption: 'Ngọt ngào' },
          { id: '2', url: defaultPhotoStory1, caption: 'Sánh bước' },
          { id: '3', url: defaultPhotoStory2, caption: 'Nụ cười' },
          { id: '4', url: '/templates/thiep-cuoi-68/images/photo_gallery_1.jpg', caption: 'Yêu thương' },
          { id: '5', url: '/templates/thiep-cuoi-68/images/photo_gallery_2.jpg', caption: 'Ấm áp' },
          { id: '6', url: '/templates/thiep-cuoi-68/images/photo_gallery_3.jpg', caption: 'Hạnh phúc' },
        ];

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Lời ngỏ' },
    { id: 'gia-dinh', label: 'Gia đình' },
    { id: 'thoi-gian-dia-diem', label: 'Hôn lễ' },
    { id: 'lich-cuoi', label: 'Lịch cưới' },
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
      customEnvelope={({ primaryEvent: envelopeEvent, resolvedGuestName, isOpened, onOpen }) => {
        const envelopeParts = parseVietnamDateParts(envelopeEvent.solar_date);
        return (
          <SunCyanGoldEnvelopeVeil
            isOpen={isOpened}
            onOpen={onOpen}
            coupleTitle={coupleTitle}
            guestName={resolvedGuestName || guestName || 'Quý Khách'}
            weddingDate={`${String(envelopeParts.day).padStart(2, '0')}.${String(envelopeParts.month).padStart(2, '0')}.${envelopeParts.year}`}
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
        const targetDate = receptionEvent?.solar_date ?? '2026-11-28';
        const { countdown } = useCountdownTimer(targetDate);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);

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
            <div className="relative min-h-screen bg-[#F0F7F9] text-[#14373E] font-sans selection:bg-[#D4AF37] selection:text-[#14373E]">
              {/* Hiệu ứng hạt bụi nắng vàng lấp lánh */}
              <SunbeamGoldParticles />

              {/* HERO COVER SECTION - KHUNG NẮNG XANH CHỮ VÀNG */}
              <section id="mo-dau" className="relative px-4 pt-12 pb-8 text-center">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-[#C59B27] font-semibold">
                      INVITATION &bull; WEDDING
                    </p>
                    <h1 className="mt-2 font-serif text-3xl md:text-4xl font-normal text-[#14373E] tracking-wide">
                      {groomShortName} &amp; {brideShortName}
                    </h1>
                    <p className="mt-1 font-serif text-xs italic text-[#456B73] tracking-wider">
                      {copy.quote('- Tình yêu vĩnh cửu • Chung một nhịp đập -')}
                    </p>
                  </ScrollReveal>

                  {/* Ảnh cưới bìa khung nắng xanh chữ vàng */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="scale-pop" className="relative mx-auto mt-6 w-full max-w-[340px] aspect-[3/4] overflow-hidden rounded-2xl shadow-xl border-4 border-white bg-white">
                    <Image
                      src={defaultPhotoCover}
                      alt={coupleTitle}
                      fill
                      priority
                      className="object-cover object-center"
                      sizes="(max-width: 640px) 100vw, 340px"
                    />
                  </ScrollReveal>

                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={170} variant="slide-up">
                    {/* Ngày cưới lớn */}
                    <div className="mt-6 flex items-center justify-center gap-4 text-[#D4AF37]">
                      <div className="h-[1px] w-12 bg-[#D4AF37]/50" />
                      <span className="font-serif text-lg tracking-widest font-bold text-[#14373E]">
                        {String(receptionParts.day).padStart(2, '0')} . {String(receptionParts.month).padStart(2, '0')} . {receptionParts.year}
                      </span>
                      <div className="h-[1px] w-12 bg-[#D4AF37]/50" />
                    </div>

                    {/* Hộp mời trân trọng cá nhân hóa */}
                    <div className="mt-6 rounded-2xl bg-white/95 p-5 shadow-sm backdrop-blur-sm border border-[#D4AF37]/30">
                      <p className="text-xs tracking-wider text-[#C59B27] uppercase font-bold">
                        {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')}
                      </p>
                      <p className="mt-2 text-xl font-serif font-bold text-[#14373E]">
                        {displayGuestName}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#456B73]">
                        Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi tại lễ thành hôn của hai con
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* LỜI TÂM TÌNH & CHUYỆN TÌNH YÊU */}
              {sections.love_story && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                        OUR WEDDING STORY
                      </span>
                      <h2 className="mt-2 font-serif text-2xl font-normal text-[#14373E]">
                        {copy.title('our_story', 'Thì Thầm Dưới Nắng')}
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto mt-4 h-52 w-full overflow-hidden rounded-xl">
                      <Image
                        src={defaultPhotoStory1}
                        alt="Thì thầm dưới nắng"
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 380px"
                      />
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up">
                      <p className="mt-4 text-xs italic leading-relaxed text-[#456B73]">
                        {copy.story(
                          '“Em có rất nhiều điều ngọt ngào muốn thì thầm với anh khi gió thổi, khi mặt trời mọc, khi hoa nở, và khi em nhìn anh từ phía sau. Điều tuyệt vời nhất trên đời là mỗi ngày em yêu anh, anh cũng yêu em lại, và chúng ta cùng nhau đồng hành.”',
                        )}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* THÔNG TIN GIA ĐÌNH HAI BÊN */}
              <section id="gia-dinh" className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                      TWO FAMILIES
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#14373E]">
                      Đại Diện Hai Gia Đình
                    </h2>
                  </ScrollReveal>

                  <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl bg-[#EAF5F8] p-3 text-center border border-[#D4AF37]/20">
                      <p className="font-bold text-[#C59B27] uppercase tracking-wider">Nhà Trai</p>
                      <p className="mt-1.5 font-semibold text-[#14373E]">
                        {wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Ông: Thân sinh'}
                      </p>
                      <p className="text-[#456B73]">
                        {wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Bà: Thân sinh'}
                      </p>
                      <div className="mt-2 border-t border-[#D4AF37]/20 pt-1.5">
                        <p className="text-[11px] text-[#456B73]">Chú rể</p>
                        <p className="font-serif font-bold text-sm text-[#14373E]">{groomFullName}</p>
                      </div>
                    </ScrollReveal>
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl bg-[#EAF5F8] p-3 text-center border border-[#D4AF37]/20">
                      <p className="font-bold text-[#C59B27] uppercase tracking-wider">Nhà Gái</p>
                      <p className="mt-1.5 font-semibold text-[#14373E]">
                        {wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ông: Thân sinh'}
                      </p>
                      <p className="text-[#456B73]">
                        {wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Bà: Thân sinh'}
                      </p>
                      <div className="mt-2 border-t border-[#D4AF37]/20 pt-1.5">
                        <p className="text-[11px] text-[#456B73]">Cô dâu</p>
                        <p className="font-serif font-bold text-sm text-[#14373E]">{brideFullName}</p>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* THỜI GIAN & ĐỊA ĐIỂM (CÁC SỰ KIỆN - THIẾT KẾ GỌN GÀNG, CHỮ TO RÕ) */}
              <section id="thoi-gian-dia-diem" className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                      INVITATION EVENT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#14373E]">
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
                          className="overflow-hidden rounded-2xl bg-white p-5 shadow-sm border border-[#D4AF37]/30 text-center transition hover:shadow-md"
                        >
                          <span className="inline-block rounded-full bg-[#EAF5F8] px-3.5 py-1 text-xs font-semibold text-[#C59B27]">
                            {isGroomSide ? 'Gia đình Nhà Trai' : 'Gia đình Nhà Gái'}
                          </span>

                          <h3 className="mt-2.5 font-serif text-xl font-bold text-[#14373E]">
                            {evt.ceremony_name || (isGroomSide ? 'Lễ Thành Hôn (Nhà Trai)' : 'Lễ Vu Quy (Nhà Gái)')}
                          </h3>

                          {/* Thời gian & Ngày tháng rõ ràng */}
                          <div className="mt-3 rounded-xl bg-[#EAF5F8] py-2.5 px-4 text-center">
                            <p className="text-sm font-bold text-[#C59B27]">
                              {evt.time_range ? `Thời gian: ${evt.time_range}` : `Vào lúc ${timeStr}`}
                            </p>
                            <p className="mt-1 text-sm font-medium text-[#14373E]">
                              {evtWeekday}, Ngày {String(evtParts.day).padStart(2, '0')}/{String(evtParts.month).padStart(2, '0')}/{evtParts.year}
                            </p>
                            {evt.lunar_date && (
                              <p className="mt-0.5 text-xs text-[#456B73]">
                                ({evt.lunar_date})
                              </p>
                            )}
                          </div>

                          {/* Địa điểm */}
                          <div className="mt-3.5 text-center px-1">
                            <p className="mx-auto max-w-[260px] text-sm font-bold text-[#14373E] leading-snug">
                              {evt.venue_name}
                            </p>
                            <p className="mx-auto mt-1 max-w-[255px] text-[11px] leading-relaxed text-[#456B73]">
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
                                className="flex-1 rounded-full border border-[#D4AF37] bg-white py-2 text-xs font-semibold text-[#14373E] transition hover:bg-[#D4AF37] hover:text-[#14373E]"
                              >
                                Mở bản đồ chỉ đường
                              </a>
                            )}
                            <a
                              href={buildGoogleCalendarUrl({ coupleTitle, event: evt })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] py-2 text-xs font-bold text-[#14373E] transition hover:opacity-90"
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

              {/* LỊCH CƯỚI THÁNG (CALENDAR HIGHLIGHT) */}
              <section id="lich-cuoi" className="relative px-4 py-6">
                <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                      WEDDING CALENDAR
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#14373E]">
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
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto max-w-[420px] rounded-2xl bg-gradient-to-b from-[#1E4D56] to-[#14373E] p-6 text-center text-white shadow-lg border border-[#D4AF37]/30">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#FFD166] font-semibold">
                      COUNTDOWN TO THE BIG DAY
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal text-white">
                      {copy.title('countdown', 'Cùng Đếm Ngược')}
                    </h3>

                    <div className="mt-5 grid grid-cols-4 gap-2">
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm border border-[#D4AF37]/20">
                        <span className="block font-serif text-2xl font-bold text-[#FFD166]">
                          {String(countdown.days).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/80">Ngày</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm border border-[#D4AF37]/20">
                        <span className="block font-serif text-2xl font-bold text-[#FFD166]">
                          {String(countdown.hours).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/80">Giờ</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm border border-[#D4AF37]/20">
                        <span className="block font-serif text-2xl font-bold text-[#FFD166]">
                          {String(countdown.minutes).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/80">Phút</span>
                      </div>
                      <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm border border-[#D4AF37]/20">
                        <span className="block font-serif text-2xl font-bold text-[#FFD166]">
                          {String(countdown.seconds).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] uppercase text-white/80">Giây</span>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* LỊCH TRÌNH & TRANG PHỤC (KHI ĐƯỢC TÙY CHỈNH) */}
              {sections.timeline && customTimelineItems.length > 0 && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30">
                    <h2 className="text-center font-serif text-2xl font-normal text-[#14373E]">
                      {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                    </h2>
                    <div className="mt-4 space-y-3">
                      {customTimelineItems.map((item, idx) => (
                        <div key={`${item.time}-${idx}`} className="flex items-start gap-3 rounded-xl bg-[#EAF5F8] p-3">
                          <span className="shrink-0 font-semibold text-xs text-[#C59B27] min-w-[54px]">{item.time}</span>
                          <div className="text-xs leading-relaxed">
                            <p className="font-semibold text-[#14373E]">{item.title}</p>
                            {item.description && <p className="mt-0.5 text-[#456B73]">{item.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                <section className="relative px-4 py-6">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30 text-center">
                    <h2 className="font-serif text-2xl font-normal text-[#14373E]">
                      {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                    </h2>
                    {customDresscodeNote && (
                      <p className="mt-2 text-xs leading-relaxed text-[#456B73]">{customDresscodeNote}</p>
                    )}
                    {dresscodeSwatches.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-4">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                            <span
                              className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#D4AF37]/40"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#14373E]">{swatch.name}</span>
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
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                        WEDDING GALLERY
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-normal text-[#14373E]">
                        {copy.title('album', 'Khoảnh Khắc Nắng Ấm')}
                      </h2>
                    </ScrollReveal>

                    <div className="mt-6 grid grid-cols-2 gap-2.5">
                      {galleryPhotos.slice(0, 8).map((photo, index) => {
                        const url = photo.url;
                        return (
                          <ScrollReveal
                            key={photo.id || index}
                            ready={isIntroReady}
                            delayMs={(index % 2) * 90}
                            variant="scale-pop"
                          >
                            <div
                              onClick={() => setSelectedPhoto(url)}
                              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-white shadow-sm border border-[#D4AF37]/30 transition hover:shadow-md"
                            >
                              <Image
                                src={url}
                                alt={photo.caption || `Ảnh cưới ${index + 1}`}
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
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#D4AF37]/30 text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C59B27] font-semibold">
                      WEDDING GIFT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#14373E]">
                      Gửi Mừng Hạnh Phúc
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#456B73]">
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
              <footer className="px-4 py-10 text-center text-xs text-[#456B73] border-t border-[#D4AF37]/30 bg-white/60">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p className="font-serif text-base font-semibold text-[#14373E]">
                    {groomShortName} &amp; {brideShortName}
                  </p>
                  <p className="mt-1 text-[11px]">
                    {copy.thankYou('Cảm ơn quý khách đã đến và sẻ chia niềm vui cùng chúng tôi')}
                  </p>
                  <p className="mt-3 text-[10px] tracking-wider text-[#456B73]/70 uppercase">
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
