'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  BlueStarDustParticles,
  BlueEnvelopeVeil,
} from '@/components/wedding/ThiepCuoi53Artwork';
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

interface ThiepCuoi53TemplateProps {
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

export function ThiepCuoi53Template({
  payload,
  guestName,
  preferredSide = null,
}: ThiepCuoi53TemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hải Đăng';
  const brideShortName = wedding.bride_info.short_name || 'Mai Phương';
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
    resolveCuratedHeroPhoto(wedding.cover_image_url, '/templates/thiep-cuoi-53/images/photo_cover.jpg');
  const defaultPhotoGroom = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    '/templates/thiep-cuoi-53/images/photo_groom.jpg',
  );
  const defaultPhotoBride = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    '/templates/thiep-cuoi-53/images/photo_bride.jpg',
  );
  const defaultPhotoStory =
    realAlbumUrls[1] || '/templates/thiep-cuoi-53/images/photo_story.jpg';
  const galleryPhotos =
    realAlbumUrls.length > 0
      ? realAlbumUrls.map((url, idx) => ({
          id: (sorted_album[idx] as any)?.id || String(idx + 1),
          url,
          caption: (sorted_album[idx] as any)?.caption || `Ảnh cưới ${idx + 1}`,
        }))
      : [
          { id: '1', url: '/templates/thiep-cuoi-53/images/photo_album_1.jpg', caption: 'Ngọt ngào' },
          { id: '2', url: '/templates/thiep-cuoi-53/images/photo_album_2.jpg', caption: 'Sánh bước' },
          { id: '3', url: '/templates/thiep-cuoi-53/images/photo_album_3.jpg', caption: 'Nụ cười' },
          { id: '4', url: '/templates/thiep-cuoi-53/images/photo_album_4.jpg', caption: 'Yêu thương' },
          { id: '5', url: '/templates/thiep-cuoi-53/images/photo_album_5.jpg', caption: 'Hạnh phúc' },
          { id: '6', url: defaultPhotoCover, caption: 'Trọn vẹn' },
        ];

  const quickTocItems: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Lời ngỏ' },
    { id: 'gia-dinh', label: 'Gia đình' },
    { id: 'thoi-gian-dia-diem', label: 'Hôn lễ' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'album-anh-cuoi', label: 'Album' },
    { id: 'hop-mung-cuoi', label: 'Mừng cưới' },
    { id: 'so-luu-but', label: 'Lời chúc' },
  ];

  const defaultTimelineItems = [
    {
      time: '11:00',
      title: 'Đón khách & Check-in',
      desc: 'Chào đón gia đình, người thân và bạn bè chụp ảnh kỷ niệm',
      icon: '/templates/thiep-cuoi-53/images/icon_timeline_camera.png',
    },
    {
      time: '11:30',
      title: 'Làm lễ thành hôn',
      desc: 'Nghi thức trao nhẫn, rót rượu mừng và trao lời hẹn ước',
      icon: '/templates/thiep-cuoi-53/images/icon_timeline_rings.png',
    },
    {
      time: '12:00',
      title: 'Khai tiệc mừng',
      desc: 'Thưởng thức tiệc mừng ấm cúng và nâng ly chúc phúc',
      icon: '/templates/thiep-cuoi-53/images/icon_timeline_champagne.png',
    },
    {
      time: '13:00',
      title: 'Chụp ảnh & Tri ân',
      desc: 'Lưu giữ những khoảnh khắc đẹp nhất cùng cô dâu chú rể',
      icon: '/templates/thiep-cuoi-53/images/icon_timeline_dress.png',
    },
  ];

  const dresscodeColors = [
    { name: 'Trắng', hex: '#FFFFFF', border: true },
    { name: 'Xanh nhạt', hex: '#B8D0EC', border: false },
    { name: 'Xanh Navy', hex: '#325C93', border: false },
    { name: 'Be', hex: '#EBE5DC', border: false },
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
          <BlueEnvelopeVeil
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
        const timelineItems = copy.timelineItems(defaultTimelineItems);
        const dresscodeSwatches = copy.dresscodeSwatches(
          dresscodeColors.map((c) => ({ name: c.name, hex: c.hex })),
        );
        const customDresscodeNote = copy.dresscodeNote('');
        const receptionEvent = primaryEvent;
        const targetDate = receptionEvent?.solar_date ?? '2026-12-20';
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
            <div className="relative min-h-screen bg-[#F4F7FB] text-[#1C2C42] font-sans selection:bg-[#325C93] selection:text-white">
              {/* Hiệu ứng hạt bụi sao xanh lấp lánh */}
              <BlueStarDustParticles />

              {/* HERO COVER SECTION */}
              <section id="mo-dau" className="relative px-4 pt-12 pb-10 text-center">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#5A7499] font-medium">
                      {copy.title('save_the_date', 'SAVE OUR DATE')}
                    </p>
                    <h1 className="mt-3 font-serif text-3xl md:text-4xl font-normal text-[#1C2C42] tracking-wide">
                      {groomShortName} &amp; {brideShortName}
                    </h1>
                    {copy.hasCustomQuote && (
                      <p className="mt-2 text-xs italic text-[#5A7499]">
                        {copy.quote('')}
                      </p>
                    )}
                  </ScrollReveal>

                  {/* Ảnh chân dung vòm cổng hoa */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="scale-pop" className="relative mx-auto mt-6 w-full max-w-[340px] aspect-[3/4] overflow-hidden rounded-t-[170px] rounded-b-2xl shadow-xl border-4 border-white bg-white">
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
                    <div className="mt-6 flex items-center justify-center gap-4 text-[#325C93]">
                      <div className="h-[1px] w-12 bg-[#325C93]/30" />
                      <span className="font-serif text-lg tracking-widest font-medium">
                        {String(receptionParts.day).padStart(2, '0')} . {String(receptionParts.month).padStart(2, '0')} . {receptionParts.year}
                      </span>
                      <div className="h-[1px] w-12 bg-[#325C93]/30" />
                    </div>

                    {/* Lời trân trọng mời */}
                    <div className="mt-6 rounded-2xl bg-white/80 p-5 shadow-sm backdrop-blur-sm border border-[#325C93]/15">
                      <p className="text-xs tracking-wider text-[#5A7499] uppercase font-medium">
                        {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')}
                      </p>
                      <p className="mt-2 text-xl font-serif font-semibold text-[#1C2C42]">
                        {displayGuestName}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#5A7499]">
                        Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi tại lễ thành hôn của hai con
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* LỜI TÂM TÌNH & CHUYỆN TÌNH YÊU */}
              {sections.love_story && (
                <section className="relative px-4 py-8">
                  <div className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#325C93]/15 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                        OUR WEDDING STORY
                      </span>
                      <h2 className="mt-2 font-serif text-2xl font-normal text-[#1C2C42]">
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
                      <p className="mt-4 text-xs italic leading-relaxed text-[#5A7499]">
                        {copy.story(
                          '“Gặp gỡ là duyên, đi cùng nhau là sự lựa chọn. Sau những tháng ngày cùng sẻ chia và gắn kết, chúng mình đã quyết định nắm chặt tay nhau trên chặng đường đời phía trước.”',
                        )}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* THÔNG TIN GIA ĐÌNH HAI BÊN */}
              <section id="gia-dinh" className="relative px-4 py-8">
                <div className="mx-auto max-w-[420px] text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                      FAMILY
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#1C2C42]">
                      Đại Diện Hai Gia Đình
                    </h2>
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {/* Nhà trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-2xl bg-white p-4 shadow-sm border border-[#325C93]/15 text-center">
                      <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#325C93]/30">
                        <Image
                          src={defaultPhotoGroom}
                          alt={groomFullName}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <span className="mt-3 inline-block rounded-full bg-[#EBF1F8] px-3 py-0.5 text-[10px] font-semibold text-[#325C93]">
                        NHÀ TRAI
                      </span>
                      <p className="mt-2 text-xs font-semibold text-[#1C2C42]">
                        {wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Trưởng nam'}
                      </p>
                      {wedding.groom_info.mother_name && (
                        <p className="text-xs text-[#5A7499]">
                          Bà: {wedding.groom_info.mother_name}
                        </p>
                      )}
                      <div className="mt-3 border-t border-[#325C93]/10 pt-2">
                        <p className="text-[11px] text-[#5A7499]">Chú rể</p>
                        <p className="text-sm font-serif font-bold text-[#325C93]">
                          {groomFullName}
                        </p>
                      </div>
                    </ScrollReveal>

                    {/* Nhà gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-2xl bg-white p-4 shadow-sm border border-[#325C93]/15 text-center">
                      <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#325C93]/30">
                        <Image
                          src={defaultPhotoBride}
                          alt={brideFullName}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <span className="mt-3 inline-block rounded-full bg-[#EBF1F8] px-3 py-0.5 text-[10px] font-semibold text-[#325C93]">
                        NHÀ GÁI
                      </span>
                      <p className="mt-2 text-xs font-semibold text-[#1C2C42]">
                        {wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ái nữ'}
                      </p>
                      {wedding.bride_info.mother_name && (
                        <p className="text-xs text-[#5A7499]">
                          Bà: {wedding.bride_info.mother_name}
                        </p>
                      )}
                      <div className="mt-3 border-t border-[#325C93]/10 pt-2">
                        <p className="text-[11px] text-[#5A7499]">Cô dâu</p>
                        <p className="text-sm font-serif font-bold text-[#325C93]">
                          {brideFullName}
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* THỜI GIAN & ĐỊA ĐIỂM (CÁC SỰ KIỆN - THIẾT KẾ GỌN GÀNG, CHỮ TO RÕ) */}
              <section id="thoi-gian-dia-diem" className="relative px-4 py-8">
                <div className="mx-auto max-w-[420px]">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                      INVITATION EVENT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#1C2C42]">
                      Sự Kiện Cưới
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
                          className="overflow-hidden rounded-2xl bg-white p-5 shadow-sm border border-[#325C93]/15 text-center transition hover:shadow-md"
                        >
                          <span className="inline-block rounded-full bg-[#EBF1F8] px-3.5 py-1 text-xs font-semibold text-[#325C93]">
                            {isGroomSide ? 'Gia đình Nhà Trai' : 'Gia đình Nhà Gái'}
                          </span>

                          <h3 className="mt-2.5 font-serif text-xl font-bold text-[#1C2C42]">
                            {evt.ceremony_name || (isGroomSide ? 'Lễ Thành Hôn (Nhà Trai)' : 'Lễ Vu Quy (Nhà Gái)')}
                          </h3>

                          {/* Thời gian & Ngày tháng rõ ràng */}
                          <div className="mt-3 rounded-xl bg-[#F4F7FB] py-2.5 px-4 text-center">
                            <p className="text-sm font-bold text-[#325C93]">
                              {evt.time_range ? `Thời gian: ${evt.time_range}` : `Vào lúc ${timeStr}`}
                            </p>
                            <p className="mt-1 text-sm font-medium text-[#1C2C42]">
                              {evtWeekday}, Ngày {String(evtParts.day).padStart(2, '0')}/{String(evtParts.month).padStart(2, '0')}/{evtParts.year}
                            </p>
                            {evt.lunar_date && (
                              <p className="mt-0.5 text-xs text-[#5A7499]">
                                ({evt.lunar_date})
                              </p>
                            )}
                          </div>

                          {/* Địa điểm */}
                          <div className="mt-3.5 text-center px-1">
                            <p className="mx-auto max-w-[260px] text-sm font-bold text-[#1C2C42] leading-snug">
                              {evt.venue_name}
                            </p>
                            <p className="mx-auto mt-1 max-w-[255px] text-[11px] leading-relaxed text-[#5A7499]">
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
                                className="flex-1 rounded-full border border-[#325C93] bg-white py-2 text-xs font-semibold text-[#325C93] transition hover:bg-[#325C93] hover:text-white"
                              >
                                Mở bản đồ chỉ đường
                              </a>
                            )}
                            <a
                              href={buildGoogleCalendarUrl({ coupleTitle, event: evt })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 rounded-full bg-[#325C93] py-2 text-xs font-semibold text-white transition hover:bg-[#254773]"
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

              {/* LỊCH TRÌNH NGÀY CƯỚI (TIMELINE) & DRESSCODE */}
              {(sections.timeline || sections.dresscode) && (
                <section id="lich-trinh" className="relative px-4 py-8">
                  <div className="mx-auto max-w-[420px]">
                    {sections.timeline && (
                      <>
                        <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                          <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                            WEDDING TIMELINE
                          </span>
                          <h2 className="mt-1 font-serif text-2xl font-normal text-[#1C2C42]">
                            {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                          </h2>
                          <p className="mt-1 text-xs text-[#5A7499]">
                            Chương trình diễn ra vào ngày {String(receptionParts.day).padStart(2, '0')}/{String(receptionParts.month).padStart(2, '0')}/{receptionParts.year}
                          </p>
                        </ScrollReveal>

                        {/* Danh sách các mốc thời gian */}
                        <div className="relative mt-8 pl-8 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#325C93]/25">
                          {timelineItems.map((item: any, idx: number) => (
                            <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative mb-6 last:mb-0">
                              {/* Biểu tượng timeline */}
                              <div className="absolute -left-8 top-0 flex h-7 w-7 items-center justify-center rounded-full border border-[#325C93]/40 bg-white shadow-sm">
                                {item.icon ? (
                                  <Image
                                    src={item.icon}
                                    alt={item.title}
                                    width={16}
                                    height={16}
                                    className="object-contain"
                                  />
                                ) : (
                                  <span className="h-2.5 w-2.5 rounded-full bg-[#325C93]" />
                                )}
                              </div>

                              {/* Nội dung mốc thời gian */}
                              <div className="rounded-xl bg-white p-3.5 shadow-sm border border-[#325C93]/15">
                                <span className="inline-block rounded bg-[#EBF1F8] px-2 py-0.5 text-xs font-bold text-[#325C93]">
                                  {item.time}
                                </span>
                                <h4 className="mt-1 text-sm font-bold text-[#1C2C42]">
                                  {item.title}
                                </h4>
                                {(item.description || item.desc) && (
                                  <p className="mt-0.5 text-xs text-[#5A7499]">
                                    {item.description || item.desc}
                                  </p>
                                )}
                              </div>
                            </ScrollReveal>
                          ))}
                        </div>
                      </>
                    )}

                    {/* KHỐI GỢI Ý DRESSCODE */}
                    {sections.dresscode && (
                      <ScrollReveal ready={isIntroReady} variant="slide-up" className={`${sections.timeline ? 'mt-8 ' : ''}rounded-2xl bg-white p-5 shadow-sm border border-[#325C93]/15 text-center`}>
                        <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                          {copy.title('dress_code', 'DRESSCODE GỢI Ý')}
                        </span>
                        <p className="mt-1 text-xs text-[#5A7499]">
                          {customDresscodeNote || 'Để những bức ảnh kỷ niệm thêm phần đồng điệu, hai bạn gợi ý các tông màu:'}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                          {dresscodeSwatches.map((dc, i) => (
                            <div key={i} className="flex flex-col items-center">
                              <div
                                className={`h-9 w-9 rounded-full shadow-sm ${dc.hex.toUpperCase() === '#FFFFFF' ? 'border border-[#325C93]/20' : ''}`}
                                style={{ backgroundColor: dc.hex }}
                              />
                              <span className="mt-1.5 text-[10px] font-medium text-[#5A7499]">
                                {dc.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </ScrollReveal>
                    )}
                  </div>
                </section>
              )}

              {/* ĐẾM NGƯỢC (COUNTDOWN TIMER) */}
              {sections.countdown && (
                <section className="relative px-4 py-8">
                  <ScrollReveal ready={isIntroReady} variant="scale-pop" className="mx-auto max-w-[420px] rounded-2xl bg-gradient-to-b from-[#325C93] to-[#254773] p-6 text-center text-white shadow-lg">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-white/80 font-medium">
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

              {/* ALBUM ẢNH CƯỚI */}
              {sections.album && (
                <section id="album-anh-cuoi" className="relative px-4 py-8">
                  <div className="mx-auto max-w-[420px]">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                        WEDDING GALLERY
                      </span>
                      <h2 className="mt-1 font-serif text-2xl font-normal text-[#1C2C42]">
                        {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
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
                              className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-white shadow-sm border border-[#325C93]/15 transition hover:shadow-md"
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
                <section id="hop-mung-cuoi" className="relative px-4 py-8">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-[420px] rounded-2xl bg-white p-6 shadow-sm border border-[#325C93]/15 text-center">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#5A7499] font-semibold">
                      WEDDING GIFT
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-normal text-[#1C2C42]">
                      Gửi Mừng Hạnh Phúc
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#5A7499]">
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
                <section id="so-luu-but" className="relative px-4 py-8">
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
              <footer className="px-4 py-10 text-center text-xs text-[#5A7499] border-t border-[#325C93]/15 bg-white/50">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <p className="font-serif text-base font-semibold text-[#1C2C42]">
                    {groomShortName} &amp; {brideShortName}
                  </p>
                  <p className="mt-1 text-[11px]">
                    {copy.thankYou('Cảm ơn quý khách đã đến và sẻ chia niềm vui cùng chúng tôi')}
                  </p>
                  <p className="mt-3 text-[10px] tracking-wider text-[#5A7499]/70 uppercase">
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
