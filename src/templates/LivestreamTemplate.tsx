'use client';

import { useState, type CSSProperties } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import {
  LivestreamFannedAlbum,
  StudioSectionBadge,
} from '@/components/wedding/LivestreamArtwork';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { AlbumPhoto, TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { buildCuratedAlbumObjects, PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumRecords, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface LivestreamTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const WEEKDAY_LABELS_UPPER = [
  'CHỦ NHẬT',
  'THỨ 2',
  'THỨ 3',
  'THỨ 4',
  'THỨ 5',
  'THỨ 6',
  'THỨ 7',
];

const DEFAULT_STUDIO_DRESSCODE = [
  { name: 'Vàng rực rỡ', hex: '#FFD464' },
  { name: 'Vàng đồng', hex: '#9D8247' },
  { name: 'Cam đất', hex: '#D97D45' },
  { name: 'Kem trắng', hex: '#FFF7E0' },
];

const DEFAULT_STUDIO_TIMELINE: TimelineItem[] = [
  { time: '17:30', title: 'ĐÓN KHÁCH' },
  { time: '18:30', title: 'KHAI TIỆC' },
  { time: '18:45', title: 'RÓT RƯỢU, CẮT BÁNH' },
  { time: '19:00', title: 'PHỤC VỤ MÓN CHÍNH' },
  { time: '21:00', title: 'KẾT THÚC TIỆC' },
];

const STUDIO_FAQ_ITEMS = [
  {
    q: 'Làm sao để đến địa điểm tổ chức?',
    a: 'Thông tin địa điểm và bản đồ đã có ở phần thông tin tổ chức phía trên. Quý khách vui lòng nhấn vào nút Chỉ đường để xem tuyến đường chính xác.',
  },
  {
    q: 'Mình có thể dẫn theo bạn đi cùng không?',
    a: 'Đây là buổi tiệc thân mật với số lượng khách mời được chuẩn bị chu đáo, gia đình rất trân trọng sự tham dự đúng theo lời mời trên thiệp.',
  },
  {
    q: 'Có chỗ gửi xe tại sảnh tiệc không?',
    a: 'Khu vực trung tâm tiệc cưới có bãi đỗ xe máy và ô tô rộng rãi, thuận tiện cho toàn bộ khách mời tham dự.',
  },
];

function getWeekdayUpper(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_LABELS_UPPER[dow] ?? 'CHỦ NHẬT';
}

function formatHourMinute(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function formatDotDate(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
}

function resolveGoogleMapLink(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function LivestreamCalendarAndCountdown({
  event,
  showCountdown = true,
  countdownLabel = 'Lên sóng chính thức sau',
}: {
  event: WeddingEventDetail;
  showCountdown?: boolean;
  countdownLabel?: string;
}) {
  const { countdown, hasMounted } = useCountdownTimer(event.solar_date, event.time_range);
  const calendar = useWeddingCalendar(event.solar_date);
  const { year, month } = parseVietnamDateParts(event.solar_date);

  return (
    <div className="mt-7 flex w-full flex-col items-center">
      {/* Lịch tháng nền tím chàm với ngày cưới là trái tim đỏ rực */}
      <div className="w-full max-w-[330px] rounded-2xl border border-[#C9BFE6]/20 bg-[#221A4A]/90 px-5 pb-6 pt-5 shadow-[0_14px_34px_rgba(6,4,18,0.5)]">
        <p className="text-center text-sm font-bold uppercase tracking-wider text-white">
          THÁNG {String(month).padStart(2, '0')} NĂM {year}
        </p>

        <div className="mt-4 grid grid-cols-7 pb-2 text-center text-[11px] font-bold text-[#4DD6FF]">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-y-2.5 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-8 items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <svg
                    viewBox="0 0 24 22"
                    fill="#B91C1C"
                    aria-hidden="true"
                    className="h-7 w-7 drop-shadow-[0_2px_10px_rgba(255,77,141,0.5)]"
                  >
                    <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" />
                  </svg>
                  <span className="absolute pb-0.5 text-[11px] font-bold text-white">
                    {cell.day}
                  </span>
                </div>
              ) : (
                <span className="text-xs font-medium text-[#E9E2FA]">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bộ đếm ngược studio 4 ô trực quan */}
      {showCountdown && (
        <div className="mt-8 w-full max-w-[350px]">
          <p className="text-center text-sm font-bold text-[#4DD6FF] drop-shadow-[0_0_8px_rgba(77,214,255,0.4)]">
            {countdownLabel}
          </p>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { label: 'NGÀY', val: countdown.days },
              { label: 'GIỜ', val: countdown.hours },
              { label: 'PHÚT', val: countdown.minutes },
              { label: 'GIÂY', val: countdown.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-[#1B1733] py-3 text-center shadow-inner"
              >
                <p className="text-xl font-extrabold text-white tabular-nums">
                  {hasMounted ? String(item.val).padStart(2, '0') : '--'}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-[#9184B8]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StudioFaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="px-5 py-10">
      <div className="mx-auto max-w-[360px]">
        <h2 className="text-center text-xl font-extrabold uppercase tracking-wider text-white">
          CÂU HỎI THƯỜNG GẶP
        </h2>

        <div className="mt-6 space-y-3">
          {STUDIO_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl bg-white text-[#1E1B3A] shadow-lg transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold leading-snug text-[#1E1B3A] sm:text-sm"
                >
                  <span>{item.q}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#4DD6FF"
                    strokeWidth={2.4}
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {isOpen && (
                  <p className="border-t border-slate-100 px-4 pb-4 pt-2.5 text-xs leading-relaxed text-[#43325C]/85">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Mẫu Thiệp Livestream TC18 - Cưới Lên Sóng (#140F2D):
 * - Ý tưởng truyền hình phát sóng trực tiếp với màn hình ON AIR, đèn nháy TRỰC TIẾP, dải màu tím chàm xen kẽ.
 * - Gồm khung Monitor phát sóng ảnh cặp đôi, Kênh chính thức Nhà Trai / Nhà Gái, Host buổi Live với vòng sáng cầu vồng,
 *   lịch lên sóng, lịch tháng trái tim đỏ, đồng hồ đếm ngược 4 ô, lịch trình đèn hiệu, Dress Code viền phát sáng,
 *   xấp ảnh hậu trường xòe quạt, phong bao mừng cưới vàng rực, RSVP & bình luận, Hỏi đáp và lời cảm ơn cuối sóng.
 */
export function LivestreamTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LivestreamTemplateProps) {
  const { wedding, theme, sections, sorted_album, wishes, wishes_pagination } = payload;

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const ceremonyEvent = wedding.groom_event;
        const receptionEvent = primaryEvent;
        const ceremonyTime = formatHourMinute(ceremonyEvent.time_range);
        const receptionTime = formatHourMinute(receptionEvent.time_range);
        const receptionDotDate = formatDotDate(receptionEvent.solar_date);
        const ceremonyWeekday = getWeekdayUpper(ceremonyEvent.solar_date);
        const receptionWeekday = getWeekdayUpper(receptionEvent.solar_date);
        const ceremonyParts = parseVietnamDateParts(ceremonyEvent.solar_date);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;
        const copy = resolveWeddingCopy(wedding);

        const albumPhotos: AlbumPhoto[] = resolveCuratedAlbumRecords(
          wedding.cover_image_url,
          sorted_album,
          buildCuratedAlbumObjects('drape', { includeSoloPortraits: true }),
        );

        const heroPhotoUrl = resolveCuratedHeroPhoto(
          wedding.cover_image_url,
          PHOTO_SETS.drape.hero,
        );

        const groomAvatar = resolveCuratedHeroPhoto(
          wedding.groom_info.avatar_url,
          PHOTO_SETS.drape.groom,
        );
        const brideAvatar = resolveCuratedHeroPhoto(
          wedding.bride_info.avatar_url,
          PHOTO_SETS.drape.bride,
        );

        const rawSwatches = copy.dresscodeSwatches(DEFAULT_STUDIO_DRESSCODE);
        const dresscodeSwatches = rawSwatches.every((c) => !c.hex.includes('8D9B87'))
          ? rawSwatches
          : DEFAULT_STUDIO_DRESSCODE;
        const customDresscodeNote = copy.dresscodeNote('');

        const timelineItems = copy.timelineItems(DEFAULT_STUDIO_TIMELINE);

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Trực tiếp Lễ Cưới' },
          { id: 'kenh-gia-dinh', label: 'Kênh chính thức hai nhà' },
          { id: 'host-buoi-live', label: 'Host của buổi Live' },
          { id: 'tiec-cuoi', label: 'Tiệc cưới & Đếm ngược' },
          ...(sections.timeline ? [{ id: 'lich-trinh', label: 'Lịch trình ngày cưới' }] : []),
          ...(sections.album ? [{ id: 'album-anh', label: 'Khoảnh khắc hậu trường' }] : []),
          ...(sections.bank_qr && wedding.bank_info.length > 0
            ? [{ id: 'hop-mung-cuoi', label: 'Phong bao mừng cưới' }]
            : []),
          ...(sections.rsvp ? [{ id: 'so-luu-but', label: 'Xác nhận & Bình luận' }] : []),
        ];

        const studioStageStyle: CSSProperties = {
          backgroundColor: '#140F2D',
          backgroundImage:
            'radial-gradient(circle at 20% 10%, rgba(255, 77, 141, 0.14), transparent 36%), radial-gradient(circle at 82% 35%, rgba(77, 214, 255, 0.1), transparent 34%), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 28px 28px, 28px 28px',
        };

        return (
          <DesktopSplitInvitationLayout
            groomShortName={wedding.groom_info.short_name}
            brideShortName={wedding.bride_info.short_name}
            solarDate={receptionEvent.solar_date}
            lunarDate={receptionEvent.lunar_date}
            timeRange={receptionEvent.time_range}
            ceremonyName={receptionEvent.ceremony_name}
            sections={tocSections}
            theme={theme}
          >
            <div className="relative overflow-x-clip text-[#F4EFFF]" style={studioStageStyle}>
              {/* 1. HERO: KHUNG PHÁT SÓNG TRỰC TIẾP + TÊN ĐÔI TRẺ + KHÁCH MỜI VIP */}
              <header
                id="mo-dau"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 pb-10 pt-6 text-center"
              >
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="scale-pop">
                  <div className="w-full max-w-[356px] rounded-2xl border border-[#C9BFE6]/20 bg-[#1C1540]/95 p-3 shadow-[0_22px_50px_rgba(6,4,18,0.72)]">
                    <div className="mb-3 flex items-center justify-between px-1">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm"
                        style={{
                          backgroundImage: 'linear-gradient(90deg, #C81D25 0%, #FF4D8D 100%)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-white"
                          style={{ animation: 'lvo-blink 1.1s ease-in-out infinite' }}
                        />
                        <span>TRỰC TIẾP</span>
                      </span>

                      <span className="rounded-full bg-[#FFC24D] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#241704]">
                        {receptionDotDate}
                      </span>
                    </div>

                    <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#110C26]">
                      <img
                        src={heroPhotoUrl}
                        alt={`Ảnh phát sóng ${coupleTitle}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={120}
                  variant="text-reveal"
                >
                  <div className="mt-7 flex flex-col items-center">
                    <h1 className="text-[30px] font-extrabold uppercase tracking-tight text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.28)] sm:text-[34px]">
                      {wedding.groom_info.full_name}
                    </h1>
                    <span className="my-0.5 text-lg font-bold text-[#FF4D8D]">&amp;</span>
                    <p className="text-[30px] font-extrabold uppercase tracking-tight text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.28)] sm:text-[34px]">
                      {wedding.bride_info.full_name}
                    </p>
                    <p className="mt-3 text-sm font-bold text-[#4DD6FF] drop-shadow-[0_0_8px_rgba(77,214,255,0.4)]">
                      {copy.quote('Buổi live một đời chỉ có một lần')}
                    </p>

                    <div className="mt-6 flex w-full max-w-[330px] items-center gap-3.5 rounded-2xl border border-[#FFC24D]/35 bg-[#1C1540]/75 px-4 py-3 text-left">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFC24D] text-xs font-black text-[#241704]">
                        VIP
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9BFE6]">
                          {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')}
                        </p>
                        <p className="mt-0.5 truncate text-base font-extrabold uppercase text-[#FFC24D]">
                          {resolvedGuestName}
                        </p>
                      </div>
                    </div>

                    <p className="mt-5 max-w-xs text-xs leading-relaxed text-[#E9E2FA]/85">
                      Sự hiện diện của quý khách là niềm vinh dự của gia đình chúng tôi.
                    </p>
                    {sections.love_story && copy.hasCustomStory && (
                      <div className="mt-5 w-full max-w-[330px] rounded-2xl border border-[#C9BFE6]/20 bg-[#1C1540]/85 px-4 py-3 text-left">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4DD6FF]">
                          {copy.title('our_story', 'Câu chuyện tình yêu')}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#E9E2FA]/90">
                          {copy.story('')}
                        </p>
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              </header>

              {/* 2. THÔNG BÁO TIN VUI & KÊNH CHÍNH THỨC HAI NHÀ */}
              <section id="kenh-gia-dinh" className="scroll-mt-6">
                <div className="px-5 py-8 text-center">
                  <ScrollReveal variant="slide-up">
                    <div className="mx-auto flex max-w-[340px] items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-[2px]"
                        style={{
                          backgroundImage:
                            'linear-gradient(135deg, #4DD6FF 0%, #FF4D8D 55%, #FFC24D 100%)',
                        }}
                      >
                        <div className="flex h-full w-full items-center justify-center rounded-full bg-[#140F2D] text-[10px] font-bold text-[#FF4D8D]">
                          LIVE
                        </div>
                      </div>
                      <div className="flex-1 rounded-2xl border border-[#FF4D8D]/25 bg-[#221A4A]/90 px-4 py-3 text-left text-[11px] font-semibold leading-relaxed text-[#E9E2FA]">
                        TRÂN TRỌNG BÁO TIN
                        <br />
                        LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                      </div>
                    </div>

                    <p className="mt-5 text-base font-extrabold uppercase tracking-wide text-white">
                      {wedding.groom_info.full_name} <span className="mx-1 text-[#FF4D8D]">&amp;</span>{' '}
                      {wedding.bride_info.full_name}
                    </p>
                  </ScrollReveal>
                </div>

                {/* Dải nền tím chàm: KÊNH CHÍNH THỨC HAI NHÀ */}
                <div className="bg-[#1C1540]/90 px-5 py-10 text-center">
                  <ScrollReveal variant="text-reveal">
                    <StudioSectionBadge label="KÊNH CHÍNH THỨC HAI NHÀ" />
                  </ScrollReveal>

                  <div className="mx-auto mt-7 max-w-[350px] space-y-5">
                    {/* Thẻ Nhà Trai header đỏ hồng */}
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#231B4B] shadow-lg">
                      <div
                        className="py-2 text-xs font-extrabold uppercase tracking-widest text-white"
                        style={{
                          backgroundImage: 'linear-gradient(90deg, #C81D25 0%, #FF4D8D 100%)',
                        }}
                      >
                        NHÀ TRAI
                      </div>
                      <div className="px-4 py-4">
                        <p className="text-sm font-bold text-white">
                          {wedding.groom_info.father_name} <span className="mx-1 text-[#FF4D8D]">&amp;</span>{' '}
                          {wedding.groom_info.mother_name}
                        </p>
                        <p className="mt-1.5 text-xs text-[#9184B8]">
                          {wedding.groom_info.family_address}
                        </p>
                      </div>
                    </div>

                    {/* Thẻ Nhà Gái header xanh cyan */}
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#231B4B] shadow-lg">
                      <div
                        className="py-2 text-xs font-extrabold uppercase tracking-widest text-white"
                        style={{
                          backgroundImage: 'linear-gradient(90deg, #0EA5E9 0%, #4DD6FF 100%)',
                        }}
                      >
                        NHÀ GÁI
                      </div>
                      <div className="px-4 py-4">
                        <p className="text-sm font-bold text-white">
                          {wedding.bride_info.father_name} <span className="mx-1 text-[#4DD6FF]">&amp;</span>{' '}
                          {wedding.bride_info.mother_name}
                        </p>
                        <p className="mt-1.5 text-xs text-[#9184B8]">
                          {wedding.bride_info.family_address}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. HOST CỦA BUỔI LIVE & LỊCH LÊN SÓNG TƯ GIA */}
              <section id="host-buoi-live" className="scroll-mt-6 text-center">
                <div className="px-5 py-10">
                  <ScrollReveal variant="text-reveal">
                    <StudioSectionBadge label="HOST CỦA BUỔI LIVE" />
                  </ScrollReveal>

                  <div className="mx-auto mt-8 grid max-w-[360px] grid-cols-2 items-center gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className="h-24 w-24 rounded-full p-[3px] shadow-[0_0_22px_rgba(255,77,141,0.35)]"
                        style={{
                          backgroundImage:
                            'conic-gradient(from 0deg, #FFC24D, #FF4D8D, #4DD6FF, #FFC24D)',
                        }}
                      >
                        <img
                          src={groomAvatar}
                          alt={wedding.groom_info.full_name}
                          className="h-full w-full rounded-full border-2 border-[#140F2D] object-cover"
                        />
                      </div>
                      <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[#4DD6FF]">
                        {wedding.groom_info.birth_order || 'TRƯỞNG NAM'}
                      </p>
                      <p className="mt-1 text-sm font-extrabold uppercase text-white">
                        {wedding.groom_info.full_name}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        className="h-24 w-24 rounded-full p-[3px] shadow-[0_0_22px_rgba(77,214,255,0.35)]"
                        style={{
                          backgroundImage:
                            'conic-gradient(from 120deg, #4DD6FF, #FFC24D, #FF4D8D, #4DD6FF)',
                        }}
                      >
                        <img
                          src={brideAvatar}
                          alt={wedding.bride_info.full_name}
                          className="h-full w-full rounded-full border-2 border-[#140F2D] object-cover"
                        />
                      </div>
                      <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[#4DD6FF]">
                        {wedding.bride_info.birth_order || 'ÚT NỮ'}
                      </p>
                      <p className="mt-1 text-sm font-extrabold uppercase text-white">
                        {wedding.bride_info.full_name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dải LỊCH LÊN SÓNG Tư Gia */}
                <div className="bg-[#1C1540]/90 px-5 py-9">
                  <StudioSectionBadge label="LỊCH LÊN SÓNG" />

                  <div className="mx-auto mt-7 flex max-w-[330px] items-center gap-4 text-left">
                    <div
                      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white shadow-lg"
                      style={{
                        backgroundImage: 'linear-gradient(135deg, #B91C1C 0%, #FF4D8D 100%)',
                      }}
                    >
                      <span className="text-xl font-extrabold leading-none">
                        {String(ceremonyParts.day).padStart(2, '0')}
                      </span>
                      <span className="mt-1 text-[9px] font-bold uppercase tracking-wider">
                        {ceremonyWeekday}
                      </span>
                    </div>

                    <span aria-hidden="true" className="h-14 w-[2px] shrink-0 rounded-full bg-[#4DD6FF]" />

                    <div>
                      <p className="text-xs font-extrabold uppercase leading-snug text-white">
                        LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI TƯ GIA
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-[#FFC24D]">{ceremonyTime}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs italic text-[#9184B8]">({ceremonyEvent.lunar_date})</p>
                </div>
              </section>

              {/* 4. TIỆC CƯỚI, LỊCH TRÁI TIM, ĐẾM NGƯỢC & BẢN ĐỒ */}
              <section id="tiec-cuoi" className="scroll-mt-6 px-5 py-10 text-center">
                <StudioSectionBadge label="TIỆC CƯỚI" />

                <p className="mt-6 text-sm font-bold uppercase tracking-wider text-white">
                  TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC
                </p>

                <div className="mx-auto mt-5 max-w-[300px] rounded-2xl border border-[#4DD6FF]/25 bg-[#1C1540]/90 px-6 py-5 shadow-lg">
                  <span className="inline-block rounded-full border border-[#4DD6FF]/45 bg-[#4DD6FF]/15 px-3.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#4DD6FF]">
                    {receptionWeekday}
                  </span>
                  <p className="mt-2 text-5xl font-extrabold leading-none text-white">
                    {String(receptionParts.day).padStart(2, '0')}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C9BFE6]">
                    THÁNG {String(receptionParts.month).padStart(2, '0')} · {receptionParts.year}
                  </p>
                </div>

                <p className="mt-4 text-xs italic text-[#9184B8]">({receptionEvent.lunar_date})</p>

                <div className="mx-auto mt-6 grid max-w-[330px] grid-cols-2 gap-3">
                  <div className="rounded-xl border border-dashed border-[#FFC24D]/45 bg-[#FFC24D]/[0.07] py-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C9BFE6]">
                      ĐÓN KHÁCH
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#FFC24D]">
                      {timelineItems[0]?.time || receptionTime}
                    </p>
                  </div>
                  <div className="rounded-xl border border-dashed border-[#FFC24D]/45 bg-[#FFC24D]/[0.07] py-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C9BFE6]">
                      KHAI TIỆC
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#FFC24D]">
                      {timelineItems[0]?.time === receptionTime && timelineItems[1]?.time
                        ? timelineItems[1].time
                        : receptionTime}
                    </p>
                  </div>
                </div>

                <div className="mt-7 px-2">
                  <p className="mx-auto max-w-[270px] text-xs font-bold text-white leading-snug">{receptionEvent.venue_name}</p>
                  <p className="mx-auto mt-1 max-w-[265px] text-[11px] text-[#9184B8] leading-relaxed">
                    {receptionEvent.address_text || receptionEvent.address}
                  </p>
                </div>

                <LivestreamCalendarAndCountdown
                  event={receptionEvent}
                  showCountdown={sections.countdown}
                  countdownLabel={copy.title('countdown', 'Lên sóng chính thức sau')}
                />

                {sections.map && (
                  <div className="mx-auto mt-7 max-w-[330px]">
                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block overflow-hidden rounded-2xl border border-[#4DD6FF]/35 bg-[#EAE6DC] shadow-xl transition hover:scale-[1.01]"
                    >
                      <div className="relative h-48 w-full">
                        <svg viewBox="0 0 360 190" aria-hidden="true" className="h-full w-full">
                          <rect width="360" height="190" fill="#EAE6DC" />
                          <path d="M0 44 L360 72 M0 124 L360 96 M84 0 L100 190 M220 0 L204 190" stroke="#FFFFFF" strokeWidth="6" />
                          <path d="M0 84 L360 140" stroke="#D3E7EE" strokeWidth="10" />
                          <circle cx="180" cy="88" r="24" fill="#B91C1C" fillOpacity="0.16" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-md">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                            </svg>
                          </span>
                        </div>
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-[#9D1F1F] px-3.5 py-2 text-xs font-bold text-white shadow-lg">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-3.5 w-3.5" aria-hidden="true">
                            <polygon points="3 11 22 2 13 21 11 13 3 11" />
                          </svg>
                          <span>Chỉ đường</span>
                        </span>
                      </div>
                    </a>
                  </div>
                )}
              </section>

              {/* 5. LỊCH TRÌNH ĐÈN HIỆU & DRESS CODE */}
              {sections.timeline && (
                <section id="lich-trinh" className="scroll-mt-6 bg-[#1C1540]/90 px-5 py-10 text-center">
                  <h2 className="text-xl font-extrabold uppercase tracking-wide text-white">
                    {copy.title('timeline', 'LỊCH TRÌNH NGÀY CƯỚI')}
                  </h2>

                  <ol className="relative mx-auto mt-8 max-w-[310px] space-y-6 text-left">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 left-[68px] top-3 border-l border-dashed border-[#4DD6FF]/50"
                    />
                    {timelineItems.map((item, idx) => (
                      <li key={`${item.time}-${idx}`} className="relative flex items-center gap-4">
                        <span className="w-12 shrink-0 text-right text-xs font-extrabold tabular-nums text-[#4DD6FF]">
                          {item.time}
                        </span>
                        <span
                          aria-hidden="true"
                          className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#4DD6FF] bg-[#140F2D]"
                        >
                          <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" />
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wide text-white">
                          {item.title}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {sections.dresscode && (
                <section className="px-5 py-9 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#FF85B3]">
                    {copy.title('dress_code', 'TRANG PHỤC / DRESS CODE')}
                  </p>
                  {customDresscodeNote && (
                    <p className="mx-auto mt-2 max-w-xs text-xs text-[#E9E2FA]/85 leading-relaxed">
                      {customDresscodeNote}
                    </p>
                  )}
                  <div className="mt-5 flex justify-center gap-4">
                    {dresscodeSwatches.map((swatch, idx) => (
                      <span
                        key={`${swatch.name}-${idx}`}
                        className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#FF4D8D]/55 bg-[#1C1540] p-1 shadow-[0_0_16px_rgba(255,77,141,0.25)]"
                        title={swatch.name}
                      >
                        <span
                          className="h-full w-full rounded-full"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* 6. KHOẢNH KHẮC HẬU TRƯỜNG XÒE QUẠT */}
              {sections.album && albumPhotos.length > 0 && (
                <section id="album-anh" className="scroll-mt-6 bg-[#1C1540]/90 px-4 py-10 text-center">
                  <h2 className="text-xl font-extrabold uppercase tracking-wide text-white">
                    {copy.title('album', 'KHOẢNH KHẮC HẬU TRƯỜNG')}
                  </h2>
                  <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#4DD6FF]" />
                    <span className="h-2 w-2 rounded-full bg-[#B91C1C]" />
                    <span className="h-2 w-2 rounded-full bg-[#FFC24D]" />
                  </div>

                  <div className="mt-6">
                    <LivestreamFannedAlbum photos={albumPhotos} />
                  </div>

                  <p className="mt-4 text-xs text-[#9184B8]">Cảnh quay không dàn dựng</p>
                </section>
              )}

              {/* 7. PHONG BAO MỪNG CƯỚI & RSVP / BÌNH LUẬN CHÚC PHÚC */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section id="hop-mung-cuoi" className="scroll-mt-6 px-5 pt-10 text-center">
                  <h2 className="text-xl font-extrabold uppercase tracking-wide text-white">
                    PHONG BAO MỪNG CƯỚI
                  </h2>
                  <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-[#C9BFE6]">
                    Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi thêm lời chúc phúc,
                    chúng tôi xin trân trọng đón nhận qua thông tin bên dưới.
                  </p>

                  <GiftBoxModal
                    bankInfo={wedding.bank_info}
                    theme={theme}
                    styleCategory="modern"
                    preferredSide={resolvedSide}
                    renderTrigger={(openModal) => (
                      <button
                        type="button"
                        onClick={openModal}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFC24D] px-8 py-3 text-xs font-extrabold uppercase tracking-wider text-[#241704] shadow-[0_0_24px_rgba(255,194,77,0.45)] transition hover:scale-105"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
                          <rect x="3" y="8" width="18" height="4" rx="1" />
                          <path d="M12 8v13M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8" />
                        </svg>
                        <span>GỬI QUÀ MỪNG CƯỚI</span>
                      </button>
                    )}
                  />
                </section>
              )}

              {sections.rsvp && (
                <section id="so-luu-but" className="scroll-mt-6">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName}
                    defaultEventSide={resolvedSide ?? 'both'}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    styleCategory="modern"
                    sectionTitle={copy.title('rsvp', 'XÁC NHẬN & BÌNH LUẬN CHÚC PHÚC')}
                    singleColumn
                  />
                </section>
              )}

              {/* 8. CÂU HỎI THƯỜNG GẶP & LỜI CẢM ƠN CUỐI BUỔI LIVE */}
              <StudioFaqSection />

              <footer className="bg-[#1C1540]/85 px-6 pb-20 pt-10 text-center">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full p-[2px]"
                  style={{
                    backgroundImage:
                      'conic-gradient(from 0deg, #FFC24D, #FF4D8D, #4DD6FF, #FFC24D)',
                  }}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-[#140F2D] text-[10px] font-bold text-[#FFC24D]">
                    END
                  </div>
                </div>
                <p className="text-lg font-extrabold text-[#FFC24D]">
                  {copy.title('thank_you', 'Cảm ơn cả nhà đã theo dõi')}
                </p>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#E9E2FA]/85">
                  {copy.thankYou('Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!')}
                </p>
                <p className="mt-3 text-sm font-bold text-white">{coupleTitle}</p>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
