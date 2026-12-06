'use client';

import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import {
  BaroqueDamaskBackdrop,
  BaroqueDateBracketSvg,
  BaroqueFloralCornerSvg,
  BaroqueFloralDividerSvg,
  BaroqueGildedPortraitFrame,
  BaroqueTimelineIconSvg,
  BaroqueRedEnvelopeGiftTrigger,
} from '@/components/wedding/BaroqueArtwork';
import { BurgundyCoverflowAlbum } from '@/components/wedding/BurgundyCoverflowAlbum';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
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

interface BaroqueCrimsonTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const WEEKDAY_LABELS_UPPER = [
  'CHỦ NHẬT',
  'THỨ HAI',
  'THỨ BA',
  'THỨ TƯ',
  'THỨ NĂM',
  'THỨ SÁU',
  'THỨ BẢY',
];

const DEFAULT_BAROQUE_DRESSCODE = [
  { name: 'Đen huyền bí', hex: '#000000' },
  { name: 'Vàng champagne', hex: '#FFDFAF' },
  { name: 'Trắng tinh khôi', hex: '#FFFFFF' },
];

const DEFAULT_BAROQUE_TIMELINE: TimelineItem[] = [
  { time: '17:00', title: 'Đón khách' },
  { time: '18:00', title: 'Khai tiệc' },
  { time: '18:20', title: 'Rót rượu, cắt bánh' },
  { time: '18:45', title: 'Phục vụ món chính' },
  { time: '20:30', title: 'Kết thúc tiệc' },
];

const AMBIENT_BLOSSOMS = [
  { left: '8%', size: '16px', sway: '14px', dur: '19s', delay: '-4s' },
  { left: '24%', size: '20px', sway: '-16px', dur: '22s', delay: '-11s' },
  { left: '54%', size: '15px', sway: '12px', dur: '20s', delay: '-7s' },
  { left: '78%', size: '19px', sway: '-14px', dur: '24s', delay: '-2s' },
];

function getWeekdayUpper(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_LABELS_UPPER[dow] ?? 'THỨ BẢY';
}

function formatHourMinute(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function resolveGoogleMapLink(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function buildGoogleCalendarUrl(coupleTitle: string, event: WeddingEventDetail): string {
  const { year, month, day } = parseVietnamDateParts(event.solar_date);
  const { hour, minute } = extractStartTime(event.time_range);
  const startUtcMs = Date.UTC(year, month - 1, day, hour - 7, minute, 0);
  const endUtcMs = startUtcMs + 2 * 60 * 60 * 1000;
  const fmt = (ms: number) =>
    new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Lễ Cưới ${coupleTitle}`,
    dates: `${fmt(startUtcMs)}/${fmt(endUtcMs)}`,
    location: `${event.venue_name}, ${event.address_text || event.address}`,
    details: 'Trân trọng kính mời quý khách đến chung vui trong ngày trọng đại của gia đình chúng tôi.',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function BaroqueSplitDateLockup({ event }: { event: WeddingEventDetail }) {
  const { year, month, day } = parseVietnamDateParts(event.solar_date);
  const dayStr = String(day).padStart(2, '0');
  const monthStr = String(month).padStart(2, '0');

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="flex items-center justify-center gap-3">
        <BaroqueDateBracketSvg />
        <div className="grid grid-cols-[auto_1px_auto] items-center gap-4">
          <span
            className="text-[46px] leading-none text-[#FFDFAF] sm:text-[52px]"
            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
          >
            {dayStr}
          </span>
          <span className="h-12 w-px bg-[#FFDFAF]/50" />
          <div className="text-left">
            <p className="text-xs font-medium tracking-[0.18em] text-[#FFEFD6]">
              THÁNG {monthStr}
            </p>
            <p className="mt-1 text-base tracking-[0.16em] text-[#FFDFAF]">{year}</p>
          </div>
        </div>
        <BaroqueDateBracketSvg mirrored />
      </div>

      <p className="mt-2.5 text-[11px] uppercase tracking-[0.12em] text-[#FFEFD6]/75">
        ({event.lunar_date})
      </p>
    </div>
  );
}

function BaroqueCountdownAndCalendar({
  event,
  coupleTitle,
  showCountdown = true,
  countdownTitle = 'CÙNG ĐẾM NGƯỢC',
}: {
  event: WeddingEventDetail;
  coupleTitle: string;
  showCountdown?: boolean;
  countdownTitle?: string;
}) {
  const { countdown, hasMounted } = useCountdownTimer(event.solar_date, event.time_range);
  const calendar = useWeddingCalendar(event.solar_date);
  const calendarUrl = buildGoogleCalendarUrl(coupleTitle, event);

  return (
    <div className="mt-9 flex w-full flex-col items-center">
      {showCountdown && (
        <>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FFDFAF]">
            {countdownTitle}
          </p>
          <p
            className="mt-3 text-base font-medium tracking-wide text-[#FFEFD6] tabular-nums"
            style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
          >
            {hasMounted
              ? `${countdown.days} ngày ${String(countdown.hours).padStart(2, '0')} giờ ${String(
                  countdown.minutes,
                ).padStart(2, '0')} phút ${String(countdown.seconds).padStart(2, '0')} giây`
              : '-- ngày -- giờ -- phút -- giây'}
          </p>
        </>
      )}

      {/* Khung lịch tối giản sang trọng với ngày trọng đại là trái tim kem vàng */}
      <div className={`${showCountdown ? 'mt-9' : ''} w-full max-w-[320px]`}>
        <p
          className="text-center text-base font-medium tracking-wide text-[#FFEFD6]"
          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
        >
          {calendar.monthLabel}
        </p>

        <div className="mt-4 grid grid-cols-7 border-b border-[#FFDFAF] pb-2 text-center text-[11px] font-medium text-[#FFEFD6]/75">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-7 gap-y-2.5 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-8 items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <svg
                    viewBox="0 0 24 22"
                    fill="#FFDFAF"
                    aria-hidden="true"
                    className="h-7 w-7 drop-shadow-[0_2px_10px_rgba(255,223,175,0.45)]"
                  >
                    <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" />
                  </svg>
                  <span className="absolute pb-0.5 text-[11px] font-bold text-[#2B0303]">
                    {cell.day}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#FFEFD6]/85">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 flex flex-col items-center gap-4">
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-[#FFDFAF] underline underline-offset-4 transition hover:opacity-80"
        >
          Thêm vào lịch
        </a>

        <SmoothScrollLink
          href="#so-luu-but"
          className="rounded-full bg-[#FFDFAF] px-9 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#2B0303] shadow-[0_0_24px_rgba(255,223,175,0.38)] transition hover:scale-[1.03]"
        >
          XÁC NHẬN THAM DỰ
        </SmoothScrollLink>
      </div>
    </div>
  );
}

/**
 * Mẫu Thiệp Baroque V2 Đỏ Đậm:
 * - Nền nhung gấm đỏ sẫm (#2B0303) họa tiết Damask cổ điển kết hợp sắc vàng kem champagne (#FFDFAF) & trắng ngà (#FFEFD6).
 * - Đầy đủ khung ảnh Baroque mạ vàng hoa mẫu đơn, nghi lễ tư gia hai họ, Album 3D Coverflow, đếm ngược trực tiếp,
 *   lịch trái tim vàng, bản đồ chỉ đường, Dress Code, lịch trình biểu tượng cổ điển, sổ lưu bút và cặp bao lì xì gấm đỏ.
 */
export function BaroqueCrimsonTemplate({
  payload,
  guestName,
  preferredSide = null,
}: BaroqueCrimsonTemplateProps) {
  const { wedding, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const ceremonyEvent = wedding.groom_event;
        const receptionEvent = primaryEvent;
        const ceremonyTime = formatHourMinute(ceremonyEvent.time_range);
        const receptionTime = formatHourMinute(receptionEvent.time_range);
        const ceremonyWeekday = getWeekdayUpper(ceremonyEvent.solar_date);
        const receptionWeekday = getWeekdayUpper(receptionEvent.solar_date);
        const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;

        const albumPhotos: AlbumPhoto[] = resolveCuratedAlbumRecords(
          wedding.cover_image_url,
          sorted_album,
          buildCuratedAlbumObjects('crimson', { includeSoloPortraits: true }),
        );

        const heroPhotoUrl = resolveCuratedHeroPhoto(
          wedding.cover_image_url,
          PHOTO_SETS.crimson.hero,
        );

        const customDressColors = copy.dresscodeColors([]);
        const dresscodeSwatches =
          customDressColors.length > 0
            ? customDressColors.map((hex, idx) => ({ name: `Trang phục ${idx + 1}`, hex }))
            : wedding.custom_config.dresscode?.colors &&
                wedding.custom_config.dresscode.colors.length > 0
              ? wedding.custom_config.dresscode.colors
              : DEFAULT_BAROQUE_DRESSCODE;

        const timelineItems = copy.timelineItems(DEFAULT_BAROQUE_TIMELINE);
        const customQuoteText = copy.quote('');
        const customStoryText = copy.overrides.love_story_text?.trim() || '';

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Save The Date' },
          { id: 'le-cuoi', label: 'Thông tin lễ cưới' },
          ...(sections.album ? [{ id: 'album-anh', label: 'Album Ảnh 3D' }] : []),
          { id: 'tiec-cuoi', label: 'Thông tin tiệc cưới' },
          { id: 'dia-diem', label: 'Địa điểm & Dress Code' },
          ...(sections.timeline ? [{ id: 'lich-trinh', label: 'Lịch trình ngày cưới' }] : []),
          ...(sections.rsvp ? [{ id: 'so-luu-but', label: 'Sổ lưu bút' }] : []),
          ...(sections.bank_qr && wedding.bank_info.length > 0
            ? [{ id: 'hop-mung-cuoi', label: 'Hộp Quà Mừng' }]
            : []),
        ];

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
            <div className="relative isolate overflow-hidden bg-[#2B0303] text-[#FFEFD6]">
              <BaroqueDamaskBackdrop />

              {/* Hạt hoa kem rơi chậm tạo chiều sâu nhung lụa */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
              >
                {AMBIENT_BLOSSOMS.map((item, idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 24 24"
                    fill="#FFDFAF"
                    className="absolute -top-8 opacity-25"
                    style={
                      {
                        left: item.left,
                        width: item.size,
                        height: item.size,
                        '--bq-sway': item.sway,
                        animation: `bq-blossom-fall ${item.dur} linear ${item.delay} infinite`,
                      } as CSSProperties
                    }
                  >
                    <path d="M12 2 C13.5 7 14 9 12 11 C10 9 10.5 7 12 2 Z M22 12 C17 13.5 15 14 13 12 C15 10 17 10.5 22 12 Z M12 22 C10.5 17 10 15 12 13 C14 15 13.5 17 12 22 Z M2 12 C7 10.5 9 10 11 12 C9 14 7 13.5 2 12 Z" />
                  </svg>
                ))}
              </div>

              {/* 1. HEADER: SAVE THE DATE + KHUNG BAROQUE MẠ VÀNG + TÊN CẶP ĐÔI LỚN */}
              <header
                id="mo-dau"
                className="relative z-10 flex scroll-mt-6 flex-col items-center overflow-x-clip px-5 pb-10 pt-10 text-center"
              >
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                  <p
                    className="text-sm font-semibold uppercase tracking-[0.26em] text-[#FFDFAF]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('save_the_date', 'SAVE THE DATE')}
                  </p>
                </ScrollReveal>

                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={100}
                  variant="scale-pop"
                >
                  <BaroqueGildedPortraitFrame
                    photoUrl={heroPhotoUrl}
                    altText={`Ảnh cưới ${coupleTitle}`}
                  />
                </ScrollReveal>

                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={200}
                  variant="text-reveal"
                >
                  <div className="relative mt-9 flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-[90px] italic leading-none text-[#FFEFD6]/15"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      &amp;
                    </span>
                    <p
                      className="relative z-10 text-[34px] uppercase leading-none tracking-[0.12em] text-[#FFEFD6] sm:text-[40px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.groom_info.short_name}
                    </p>
                    <p
                      className="relative z-10 mt-2 text-[34px] uppercase leading-none tracking-[0.12em] text-[#FFEFD6] sm:text-[40px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.bride_info.short_name}
                    </p>
                  </div>
                </ScrollReveal>
              </header>

              {/* 2. DẢI HOA MẪU ĐƠN + THÔNG TIN LỄ CƯỚI HAI HỌ */}
              <section
                id="le-cuoi"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 py-6 text-center"
              >
                <BaroqueFloralDividerSvg />

                <ScrollReveal variant="text-reveal">
                  <h2
                    className="mt-7 text-xl font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    THÔNG TIN LỄ CƯỚI
                  </h2>
                </ScrollReveal>

                <ScrollReveal delayMs={90} variant="slide-up" className="relative w-full">
                  <div className="mx-auto mt-7 grid max-w-[360px] grid-cols-[1fr_auto_1fr] items-start gap-3">
                    <div className="space-y-1 text-center">
                      <p className="text-xs text-[#FFEFD6]/75">Ông Bà</p>
                      <p className="text-sm font-semibold text-[#FFDFAF]">
                        {wedding.groom_info.father_name || 'Nhà Trai'}
                      </p>
                      <p className="text-sm font-semibold text-[#FFDFAF]">
                        {wedding.groom_info.mother_name}
                      </p>
                      <p className="pt-1 text-[11px] leading-relaxed text-[#FFEFD6]/75">
                        {wedding.groom_info.family_address}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-col items-center">
                      <span className="h-1.5 w-1.5 rotate-45 bg-[#FFDFAF]/75" />
                      <span className="h-20 w-px bg-[#FFDFAF]/40" />
                      <span className="h-1.5 w-1.5 rotate-45 bg-[#FFDFAF]/75" />
                    </div>

                    <div className="space-y-1 text-center">
                      <p className="text-xs text-[#FFEFD6]/75">Ông Bà</p>
                      <p className="text-sm font-semibold text-[#FFDFAF]">
                        {wedding.bride_info.father_name || 'Nhà Gái'}
                      </p>
                      <p className="text-sm font-semibold text-[#FFDFAF]">
                        {wedding.bride_info.mother_name}
                      </p>
                      <p className="pt-1 text-[11px] leading-relaxed text-[#FFEFD6]/75">
                        {wedding.bride_info.family_address}
                      </p>
                    </div>
                  </div>

                  {/* Hoa leo ôm nhẹ hai cạnh trái & phải khối tên */}
                  <div className="relative mt-9 py-2">
                    <BaroqueFloralCornerSvg
                      corner="tl"
                      className="pointer-events-none -left-8 top-6 hidden h-28 w-28 opacity-85 sm:absolute sm:block"
                    />
                    <BaroqueFloralCornerSvg
                      corner="tr"
                      className="pointer-events-none -right-8 top-6 hidden h-28 w-28 opacity-85 sm:absolute sm:block"
                    />

                    <p className="text-xs uppercase tracking-[0.14em] text-[#FFEFD6]/85">
                      TRÂN TRỌNG BÁO TIN {ceremonyEvent.ceremony_name?.toUpperCase() || 'LỄ THÀNH HÔN'} CỦA CON CHÚNG TÔI
                    </p>
                    <p className="mt-1 text-xs text-[#FFDFAF]">
                      {copy.heroInvite('Kính mời')} {resolvedGuestName} tới chung vui
                    </p>
                    {customQuoteText && (
                      <p className="mx-auto mt-2 max-w-[290px] text-xs italic leading-relaxed text-[#FFEFD6]/85">
                        {customQuoteText}
                      </p>
                    )}

                    <div className="mx-auto my-4 h-px w-36 bg-[#FFDFAF]/35" />

                    <p
                      className="text-[32px] italic leading-tight text-[#FFDFAF] sm:text-[36px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.groom_info.full_name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#FFEFD6]/80">
                      {wedding.groom_info.birth_order || 'TRƯỞNG NAM'}
                    </p>

                    <p
                      className="my-2 text-2xl italic text-[#FFDFAF]/80"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      &amp;
                    </p>

                    <p
                      className="text-[32px] italic leading-tight text-[#FFDFAF] sm:text-[36px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.bride_info.full_name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#FFEFD6]/80">
                      {wedding.bride_info.birth_order || 'TRƯỞNG NỮ'}
                    </p>
                  </div>

                  {/* Thời gian cử hành tại Tư Gia */}
                  <div className="mt-9 space-y-1">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#FFEFD6]/85">
                      LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI
                    </p>
                    <p
                      className="text-xl font-bold uppercase tracking-[0.18em] text-[#FFDFAF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      TƯ GIA
                    </p>
                    <p className="pt-1 text-xs uppercase tracking-[0.16em] text-[#FFEFD6]">
                      VÀO LÚC {ceremonyTime} · {ceremonyWeekday}
                    </p>
                  </div>

                  <BaroqueSplitDateLockup event={ceremonyEvent} />

                  <div className="mt-8">
                    <BaroqueFloralDividerSvg />
                  </div>
                </ScrollReveal>
              </section>

              {/* 3. ALBUM ẢNH 3D COVERFLOW */}
              {sections.album && albumPhotos.length > 0 && (
                <div className="relative z-10">
                  <BurgundyCoverflowAlbum
                    photos={albumPhotos}
                    title={copy.title('album', 'ALBUM ẢNH')}
                    variant="baroque"
                  />
                </div>
              )}

              {/* 4. THÔNG TIN TIỆC CƯỚI, ĐẾM NGƯỢC & LỊCH TRÁI TIM VÀNG */}
              <section
                id="tiec-cuoi"
                className="relative z-10 flex scroll-mt-6 flex-col items-center overflow-hidden px-5 pb-12 pt-8 text-center"
              >
                <BaroqueFloralCornerSvg
                  corner="tl"
                  className="pointer-events-none absolute -left-3 -top-2 h-24 w-24 opacity-90"
                />
                <BaroqueFloralCornerSvg
                  corner="tr"
                  className="pointer-events-none absolute -right-3 -top-2 h-24 w-24 opacity-90"
                />

                <ScrollReveal variant="text-reveal">
                  <h2
                    className="mt-4 text-xl font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    THÔNG TIN TIỆC CƯỚI
                  </h2>
                </ScrollReveal>

                <ScrollReveal delayMs={80} variant="slide-up" className="flex w-full flex-col items-center">
                  <p className="mt-6 text-xs uppercase tracking-[0.16em] text-[#FFEFD6]/90">
                    TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
                  </p>
                  <p className="mt-2 text-sm font-bold tracking-[0.16em] text-[#FFDFAF]">
                    {receptionTime} · {receptionWeekday}
                  </p>

                  <BaroqueSplitDateLockup event={receptionEvent} />

                  <div className="mt-7 grid w-full max-w-[270px] grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#FFEFD6]/75">
                        ĐÓN KHÁCH
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#FFDFAF]">
                        {timelineItems[0]?.time || receptionTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#FFEFD6]/75">
                        KHAI TIỆC
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#FFDFAF]">
                        {timelineItems[0]?.time === receptionTime && timelineItems[1]?.time
                          ? timelineItems[1].time
                          : receptionTime}
                      </p>
                    </div>
                  </div>

                  <BaroqueCountdownAndCalendar
                    event={receptionEvent}
                    coupleTitle={coupleTitle}
                    showCountdown={sections.countdown}
                    countdownTitle={copy.title('countdown', 'CÙNG ĐẾM NGƯỢC')}
                  />
                </ScrollReveal>

                <BaroqueFloralCornerSvg
                  corner="bl"
                  className="pointer-events-none -bottom-2 -left-3 hidden h-24 w-24 opacity-85 sm:absolute sm:block"
                />
                <BaroqueFloralCornerSvg
                  corner="br"
                  className="pointer-events-none -bottom-2 -right-3 hidden h-24 w-24 opacity-85 sm:absolute sm:block"
                />
              </section>

              {/* 5. ĐỊA ĐIỂM TỔ CHỨC, DRESS CODE & LỊCH TRÌNH BIỂU TƯỢNG CỔ ĐIỂN */}
              <section
                id="dia-diem"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 py-8 text-center"
              >
                {sections.map && (
                  <>
                    <ScrollReveal variant="text-reveal">
                      <h2
                        className="text-xl font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        TIỆC CƯỚI SẼ TỔ CHỨC TẠI
                      </h2>
                    </ScrollReveal>

                    <p className="mx-auto mt-4 max-w-[265px] text-xs leading-relaxed text-[#FFEFD6]/90">
                      <span className="block font-semibold text-[#FFDFAF]">{receptionEvent.venue_name}</span>
                      <span className="mt-0.5 block text-[11px] opacity-90">{receptionEvent.address_text || receptionEvent.address}</span>
                    </p>

                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 block w-full max-w-[330px] overflow-hidden rounded-2xl border border-[#FFDFAF]/45 bg-[#F5EFE6] text-left shadow-xl transition hover:scale-[1.01]"
                    >
                      <div className="relative h-44 w-full overflow-hidden">
                        <svg viewBox="0 0 360 180" aria-hidden="true" className="h-full w-full">
                          <rect width="360" height="180" fill="#EAE6DC" />
                          <path d="M0 42 L360 66 M0 118 L360 95 M78 0 L95 180 M215 0 L198 180 M295 0 L315 180" stroke="#FFFFFF" strokeWidth="6" />
                          <path d="M0 78 L360 132" stroke="#D3E7EE" strokeWidth="10" />
                          <circle cx="184" cy="84" r="24" fill="#7A0014" fillOpacity="0.14" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B5172D] text-white shadow-md">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                            </svg>
                          </span>
                          <span className="mt-2 max-w-[235px] rounded-2xl bg-white/95 px-3 py-1 text-[11px] font-semibold leading-snug text-[#2B0303] shadow">
                            {receptionEvent.venue_name}
                          </span>
                        </div>
                      </div>
                    </a>

                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFEFD6] transition hover:opacity-80"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <polygon points="3 11 22 2 13 21 11 13 3 11" />
                      </svg>
                      <span>Chỉ đường</span>
                    </a>
                  </>
                )}

                {/* CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) */}
                {sections.love_story && customStoryText && (
                  <div className="mt-10 w-full max-w-[340px] rounded-2xl border border-[#FFDFAF]/25 bg-[#3A080C]/70 p-5 text-center">
                    <h3
                      className="text-base font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('our_story', 'CÂU CHUYỆN TÌNH YÊU')}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#FFEFD6]/90">{customStoryText}</p>
                  </div>
                )}

                {/* DRESS CODE */}
                {sections.dresscode && (
                  <div className="mt-12 w-full">
                    <h3
                      className="text-lg font-bold uppercase tracking-[0.16em] text-[#FFDFAF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('dress_code', 'DRESS CODE')}
                    </h3>
                    <p className="mt-1 text-xs text-[#FFEFD6]/75">
                      {copy.dresscodeNote('Trang phục dự tiệc')}
                    </p>
                    <div className="mt-5 flex justify-center gap-4">
                      {dresscodeSwatches.map((swatch, idx) => (
                        <span
                          key={`${swatch.name}-${idx}`}
                          className="h-9 w-9 rounded-full border border-[#FFDFAF]/50 shadow-md"
                          style={{ backgroundColor: swatch.hex }}
                          title={swatch.name}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* LỊCH TRÌNH NGÀY CƯỚI KÈM BIỂU TƯỢNG CỔ ĐIỂN */}
                {sections.timeline && (
                  <div id="lich-trinh" className="relative mt-14 w-full max-w-[360px] scroll-mt-6">
                    <h3
                      className="text-lg font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('timeline', 'LỊCH TRÌNH NGÀY CƯỚI')}
                    </h3>

                    <ol className="relative mx-auto mt-8 max-w-[330px] space-y-7">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 left-[47%] top-3 w-px bg-[#FFDFAF]/45"
                      />
                      {timelineItems.map((item, idx) => {
                        const iconKind =
                          idx === 1
                            ? 'camera'
                            : idx === 2
                              ? 'cake'
                              : idx === 3
                                ? 'dining'
                                : null;

                        return (
                          <li
                            key={`${item.time}-${idx}`}
                            className="relative grid grid-cols-[16%_26%_10%_48%] items-center text-sm"
                          >
                            <div className="flex justify-center">
                              {iconKind ? <BaroqueTimelineIconSvg kind={iconKind} /> : null}
                            </div>
                            <span className="pr-2 text-right font-semibold tabular-nums text-[#FFEFD6]">
                              {item.time}
                            </span>
                            <span className="relative z-10 mx-auto h-3 w-3 rounded-full bg-[#FFDFAF] shadow-[0_0_10px_rgba(255,223,175,0.75)]" />
                            <span className="pl-2 text-left text-[#FFEFD6]/95">{item.title}</span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                <div className="mt-12">
                  <BaroqueFloralDividerSvg />
                </div>
              </section>

              {/* 6. SỔ LƯU BÚT */}
              {sections.rsvp && (
                <section id="so-luu-but" className="relative z-10 scroll-mt-6">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName}
                    defaultEventSide={resolvedSide ?? 'both'}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    styleCategory="modern"
                    sectionTitle={copy.title('rsvp', 'SỔ LƯU BÚT')}
                    singleColumn
                  />
                </section>
              )}

              {/* 7. HỘP QUÀ MỪNG BAO LÌ XÌ HOA MẪU ĐƠN */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section
                  id="hop-mung-cuoi"
                  className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 pb-8 pt-4 text-center"
                >
                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-xl font-bold uppercase tracking-[0.14em] text-[#FFDFAF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      HỘP QUÀ MỪNG
                    </h2>
                  </ScrollReveal>

                  <GiftBoxModal
                    bankInfo={wedding.bank_info}
                    theme={theme}
                    styleCategory="modern"
                    preferredSide={resolvedSide}
                    renderTrigger={(openModal) => (
                      <button
                        type="button"
                        onClick={openModal}
                        className="group mt-3 flex flex-col items-center rounded-2xl border-none bg-transparent p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)]"
                      >
                        <BaroqueRedEnvelopeGiftTrigger />
                        <span className="mt-1 text-xs font-medium tracking-wider text-[#FFEFD6]/85 underline-offset-4 group-hover:underline">
                          Nhấn để mở
                        </span>
                      </button>
                    )}
                  />
                </section>
              )}

              <footer className="relative z-10 px-6 pb-20 pt-4 text-center">
                {copy.overrides.section_titles?.thank_you?.trim() && (
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFDFAF]">
                    {copy.title('thank_you', 'Cảm ơn')}
                  </p>
                )}
                <p className="text-xs italic leading-relaxed text-[#FFEFD6]/80">
                  {copy.thankYou('Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!')}
                </p>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
