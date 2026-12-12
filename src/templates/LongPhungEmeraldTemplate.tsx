'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { BurgundyCoverflowAlbum } from '@/components/wedding/BurgundyCoverflowAlbum';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import {
  EmeraldDragonPhoenixIllustration,
  EmeraldGoldDustOverlay,
  EmeraldGoldEnvelopesTrigger,
  EmeraldRoyalCornerFrame,
  EmeraldRoyalDivider,
  LongPhungEmeraldCrest,
} from '@/components/wedding/LongPhungEmeraldArtwork';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { AlbumPhoto, TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { buildCuratedAlbumObjects } from '@/utils/photo-sets';
import { resolveCuratedAlbumRecords } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface LongPhungEmeraldTemplateProps {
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

const DEFAULT_EMERALD_DRESSCODE = [
  { name: 'Xanh rừng thẫm', hex: '#224327' },
  { name: 'Xanh rêu dịu', hex: '#4A6B4F' },
  { name: 'Vàng cổ điển', hex: '#E9CE9E' },
];

const DEFAULT_EMERALD_TIMELINE: TimelineItem[] = [
  { time: '17:30', title: 'Đón khách' },
  { time: '18:30', title: 'Khai tiệc' },
  { time: '18:45', title: 'Rót rượu, cắt bánh' },
  { time: '19:00', title: 'Phục vụ món chính' },
  { time: '21:00', title: 'Kết thúc tiệc' },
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

function EmeraldSplitDateRow({ event }: { event: WeddingEventDetail }) {
  const { year, month, day } = parseVietnamDateParts(event.solar_date);
  const weekday = getWeekdayUpper(event.solar_date);
  const dayStr = String(day).padStart(2, '0');
  const monthStr = String(month).padStart(2, '0');

  return (
    <div className="mt-5 flex flex-col items-center">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
        <span className="text-right text-xs font-medium tracking-[0.18em] text-[#E9CE9E]/90">
          {weekday}
        </span>
        <div className="border-x border-[#E9CE9E]/45 px-5 py-0.5">
          <span
            className="text-[38px] leading-none text-[#E9CE9E] sm:text-[44px]"
            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
          >
            {dayStr}
          </span>
        </div>
        <span className="text-left text-xs font-medium tracking-[0.18em] text-[#E9CE9E]/90">
          THÁNG {monthStr}
        </span>
      </div>
      <p
        className="mt-2 text-lg tracking-[0.22em] text-[#D9BC86]"
        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
      >
        {year}
      </p>
      <p className="mt-1 text-xs italic text-[#D9BC86]/75">({event.lunar_date})</p>
    </div>
  );
}

function EmeraldCountdownStrip({
  solarDate,
  timeRange,
  title,
}: {
  solarDate: string;
  timeRange?: string | null;
  title: string;
}) {
  const { countdown, hasMounted } = useCountdownTimer(solarDate, timeRange);
  const cells = [
    { label: 'NGÀY', value: hasMounted ? countdown.days : 0 },
    { label: 'GIỜ', value: hasMounted ? countdown.hours : 0 },
    { label: 'PHÚT', value: hasMounted ? countdown.minutes : 0 },
    { label: 'GIÂY', value: hasMounted ? countdown.seconds : 0 },
  ];

  return (
    <div className="mx-auto mb-8 w-full max-w-[350px] rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-4 py-5 shadow-[0_14px_36px_rgba(0,0,0,0.34)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9BC86]">
        {title}
      </p>
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="flex flex-col items-center rounded-xl border border-[#E9CE9E]/25 bg-[#122010]/90 px-2 py-2.5 shadow-inner"
          >
            <span
              className="text-2xl font-semibold tabular-nums leading-none text-[#E9CE9E]"
              style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
            >
              {String(cell.value).padStart(2, '0')}
            </span>
            <span className="mt-1.5 text-[10px] font-medium tracking-[0.16em] text-[#D9BC86]/80">
              {cell.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmeraldMinimalCalendar({
  event,
  coupleTitle,
}: {
  event: WeddingEventDetail;
  coupleTitle: string;
}) {
  const calendar = useWeddingCalendar(event.solar_date);
  const calendarUrl = buildGoogleCalendarUrl(coupleTitle, event);

  return (
    <div className="mt-8 w-full max-w-[330px]">
      <div className="rounded-xl border border-[#E9CE9E]/30 bg-[#122010]/75 px-5 pb-6 pt-5 shadow-[0_12px_30px_rgba(0,0,0,0.32)]">
        <p
          className="text-center text-base font-medium tracking-wide text-[#E9CE9E]"
          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
        >
          {calendar.monthLabel}
        </p>

        <div className="mt-4 grid grid-cols-7 border-b border-[#E9CE9E]/45 pb-2 text-center text-[11px] font-medium text-[#D9BC86]/80">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-7 gap-y-2 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-8 items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="lp-emerald-anim absolute inset-0 rounded-full bg-[#E9CE9E]/30 blur-sm"
                    style={{ animation: 'lp-emerald-halo-pulse 3.6s ease-in-out infinite' }}
                  />
                  <svg
                    viewBox="0 0 24 22"
                    fill="#E9CE9E"
                    aria-hidden="true"
                    className="relative h-7 w-7 drop-shadow-[0_2px_8px_rgba(233,206,158,0.5)]"
                  >
                    <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" />
                  </svg>
                  <span className="absolute pb-0.5 text-[11px] font-bold text-[#162614]">
                    {cell.day}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#E9CE9E]/85">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4">
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-[#E9CE9E] underline underline-offset-4 transition hover:opacity-80"
        >
          Thêm vào lịch
        </a>

        <SmoothScrollLink
          href="#so-luu-but"
          className="relative overflow-hidden rounded-full border border-[#FFF2D8]/40 bg-[#E9CE9E] px-9 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#162614] shadow-[0_0_24px_rgba(233,206,158,0.34)] transition hover:scale-[1.03]"
        >
          <span
            aria-hidden="true"
            className="lp-emerald-anim pointer-events-none absolute -inset-y-2 left-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent"
            style={{ animation: 'lp-emerald-sheen 4.5s ease-in-out infinite' }}
          />
          <span className="relative z-10">XÁC NHẬN THAM DỰ</span>
        </SmoothScrollLink>
      </div>
    </div>
  );
}

/**
 * Mẫu Thiệp Long Phụng Xanh Ngọc (#162614):
 * - Thiết kế nền xanh lục bảo thẫm kết hợp tranh khắc Rồng Phượng vàng cổ đối xứng hai bên, khung hồi văn cung đình,
 *   Album 3D Coverflow, lịch ngày cưới tối giản, bản đồ tông xanh rêu đồng bộ, sắc xanh Dress Code, lịch trình tuần tự
 *   và cặp bao lì xì vàng kim chạm nổi Rồng Phượng.
 */
export function LongPhungEmeraldTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LongPhungEmeraldTemplateProps) {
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
        const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const receptionShortDate = `${String(receptionParts.day).padStart(2, '0')} · ${String(receptionParts.month).padStart(2, '0')} · ${receptionParts.year}`;

        const albumPhotos: AlbumPhoto[] = resolveCuratedAlbumRecords(
          wedding.cover_image_url,
          sorted_album,
          buildCuratedAlbumObjects('garden', { includeSoloPortraits: true }),
        );

        const customDressColors = copy.dresscodeColors([]);
        const dresscodeSwatches =
          customDressColors.length > 0
            ? customDressColors.map((hex, idx) => ({ name: `Trang phục ${idx + 1}`, hex }))
            : wedding.custom_config.dresscode?.colors &&
                wedding.custom_config.dresscode.colors.length > 0 &&
                wedding.custom_config.dresscode.colors.every((c) => !c.hex.includes('8D9B87'))
              ? copy.dresscodeSwatches(wedding.custom_config.dresscode.colors)
              : copy.dresscodeSwatches(DEFAULT_EMERALD_DRESSCODE);

        const timelineItems = copy.timelineItems(DEFAULT_EMERALD_TIMELINE);
        const customQuoteText = copy.quote('');
        const customStoryText = copy.overrides.love_story_text?.trim() || '';

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Long Phụng Xanh' },
          ...(sections.album ? [{ id: 'album-anh', label: 'Album Ảnh 3D' }] : []),
          { id: 'le-cuoi', label: 'Thông tin lễ cưới' },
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
            <div className="relative isolate overflow-hidden bg-[#162614] text-[#E9CE9E]">
              {/* Ánh sáng xanh rêu ngọc ở đỉnh thiệp tạo chiều sâu */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, rgba(49, 86, 44, 0.45) 0%, rgba(22, 38, 20, 0) 65%)',
                }}
              />

              {/* Bụi vàng li ti & chữ Song Hỷ mờ dịu trên nền xanh rêu */}
              <EmeraldGoldDustOverlay />

              {/* 1. HEADER: SÂN KHẤU LONG PHỤNG SUM VẦY ÔM TÊN THƯ PHÁP */}
              <header
                id="mo-dau"
                className="relative z-10 flex min-h-[540px] scroll-mt-6 flex-col items-center justify-center px-5 pb-8 pt-12 text-center sm:min-h-[580px]"
              >
                <EmeraldRoyalCornerFrame insetClass="inset-4" />
                <EmeraldDragonPhoenixIllustration variant="hero" opacityClass="opacity-95" />

                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                  <div className="relative z-10 flex flex-col items-center">
                    <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D9BC86]">
                      {copy.title('save_the_date', 'LONG PHỤNG SUM VẦY')}
                    </p>

                    <LongPhungEmeraldCrest />

                    <h1
                      className="mt-5 text-[42px] italic leading-[1.28] text-[#E9CE9E] drop-shadow-[0_4px_18px_rgba(10,20,9,0.88)] sm:text-[50px]"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      {wedding.groom_info.short_name}
                    </h1>
                    <span
                      className="my-1 text-2xl italic text-[#D9BC86] drop-shadow-[0_2px_10px_rgba(10,20,9,0.8)]"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      &amp;
                    </span>
                    <h2
                      className="text-[42px] italic leading-[1.28] text-[#E9CE9E] drop-shadow-[0_4px_18px_rgba(10,20,9,0.88)] sm:text-[50px]"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      {wedding.bride_info.short_name}
                    </h2>

                    <EmeraldRoyalDivider className="my-5 max-w-[180px]" />

                    <p
                      className="text-base tracking-[0.24em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {receptionShortDate}
                    </p>
                    <p className="mt-1 text-[11px] italic text-[#D9BC86]/80">
                      ({receptionEvent.lunar_date})
                    </p>

                    <SmoothScrollLink
                      href="#le-cuoi"
                      aria-label="Cuộn xuống xem chi tiết thiệp mời"
                      className="mt-6 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E9CE9E]/35 bg-[#1B3019]/75 text-[#E9CE9E] transition hover:border-[#E9CE9E]/75 hover:bg-[#233E20]"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-4 w-4" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </SmoothScrollLink>
                  </div>
                </ScrollReveal>
              </header>

              {/* 2. ALBUM ẢNH 3D COVERFLOW */}
              {sections.album && albumPhotos.length > 0 && (
                <div className="relative z-10 pb-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-8 h-64 rounded-full bg-[#2B4A27]/35 blur-3xl"
                  />
                  <EmeraldRoyalDivider className="mb-2" />
                  <BurgundyCoverflowAlbum
                    photos={albumPhotos}
                    title={copy.title('album', 'ALBUM ẢNH')}
                    variant="emerald"
                  />
                </div>
              )}

              {/* 3. THÔNG TIN LỄ CƯỚI & GIA ĐÌNH HAI BÊN */}
              <section
                id="le-cuoi"
                className="relative z-10 scroll-mt-6 px-4 py-6"
              >
                <div className="relative mx-auto flex max-w-[380px] flex-col items-center overflow-hidden rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-5 py-9 text-center shadow-[0_20px_50px_rgba(0,0,0,0.42)]">
                  <EmeraldRoyalCornerFrame insetClass="inset-3" />

                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-xl font-semibold uppercase tracking-[0.18em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      THÔNG TIN LỄ CƯỚI
                    </h2>
                    <EmeraldRoyalDivider className="mt-3 max-w-[160px]" />
                  </ScrollReveal>

                  <ScrollReveal delayMs={90} variant="slide-up" className="relative z-10 w-full">
                    <div className="relative mx-auto mt-7 grid grid-cols-2 items-start gap-5">
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#E9CE9E]/35 to-transparent"
                      />
                      <div className="space-y-1 text-center">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9BC86]">
                          NHÀ TRAI
                        </p>
                        <p className="pt-0.5 text-[11px] text-[#D9BC86]/80">Ông Bà</p>
                        <p className="text-sm font-semibold text-[#E9CE9E]">
                          {wedding.groom_info.father_name || 'Nhà Trai'}
                        </p>
                        <p className="text-sm font-semibold text-[#E9CE9E]">
                          {wedding.groom_info.mother_name}
                        </p>
                        <p className="pt-1 text-[11px] leading-relaxed text-[#D9BC86]/75">
                          {wedding.groom_info.family_address}
                        </p>
                      </div>

                      <div className="space-y-1 text-center">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9BC86]">
                          NHÀ GÁI
                        </p>
                        <p className="pt-0.5 text-[11px] text-[#D9BC86]/80">Ông Bà</p>
                        <p className="text-sm font-semibold text-[#E9CE9E]">
                          {wedding.bride_info.father_name || 'Nhà Gái'}
                        </p>
                        <p className="text-sm font-semibold text-[#E9CE9E]">
                          {wedding.bride_info.mother_name}
                        </p>
                        <p className="pt-1 text-[11px] leading-relaxed text-[#D9BC86]/75">
                          {wedding.bride_info.family_address}
                        </p>
                      </div>
                    </div>

                    {/* Thông báo thành hôn & tên cặp đôi thư pháp vàng cổ */}
                    <div className="mt-9">
                      <p className="text-xs uppercase leading-relaxed tracking-[0.18em] text-[#D9BC86]">
                        TRÂN TRỌNG BÁO TIN
                        <br />
                        {ceremonyEvent.ceremony_name?.toUpperCase() || 'LỄ THÀNH HÔN'} CỦA CON CHÚNG TÔI
                      </p>
                      <p className="mt-2 text-xs text-[#E9CE9E]/90">
                        {copy.heroInvite('Kính mời')} {resolvedGuestName} tới dự buổi lễ
                      </p>
                      {customQuoteText && (
                        <p className="mx-auto mt-3 max-w-[300px] text-xs italic leading-relaxed text-[#D9BC86]/90">
                          {customQuoteText}
                        </p>
                      )}

                      <p
                        className="mt-7 text-[34px] italic leading-[1.28] text-[#E9CE9E] sm:text-[40px]"
                        style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                      >
                        {wedding.groom_info.full_name}
                      </p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#D9BC86]/80">
                        {wedding.groom_info.birth_order || 'CHÚ RỂ'}
                      </p>

                      <p
                        className="my-2 text-2xl italic text-[#D9BC86]"
                        style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                      >
                        &amp;
                      </p>

                      <p
                        className="text-[34px] italic leading-[1.28] text-[#E9CE9E] sm:text-[40px]"
                        style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                      >
                        {wedding.bride_info.full_name}
                      </p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.24em] text-[#D9BC86]/80">
                        {wedding.bride_info.birth_order || 'CÔ DÂU'}
                      </p>
                    </div>

                    <EmeraldRoyalDivider className="mt-8 max-w-[160px]" />

                    {/* Thời gian cử hành tại Tư Gia */}
                    <div className="mt-7 space-y-1.5">
                      <p className="text-xs uppercase leading-relaxed tracking-[0.18em] text-[#D9BC86]">
                        LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI
                      </p>
                      <p
                        className="text-xl font-semibold uppercase tracking-[0.2em] text-[#E9CE9E]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        TƯ GIA
                      </p>
                      <p className="pt-1 text-xs uppercase tracking-[0.18em] text-[#D9BC86]">
                        VÀO LÚC {ceremonyTime}
                      </p>
                    </div>

                    <EmeraldSplitDateRow event={ceremonyEvent} />
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. ĐẾM NGƯỢC, THÔNG TIN TIỆC CƯỚI & LỊCH TỐI GIẢN */}
              <section
                id="tiec-cuoi"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-4 py-8 text-center"
              >
                {sections.countdown && (
                  <ScrollReveal variant="slide-up" className="w-full">
                    <EmeraldCountdownStrip
                      solarDate={receptionEvent.solar_date}
                      timeRange={receptionEvent.time_range}
                      title={copy.title('countdown', 'ĐẾM NGƯỢC NGÀY VUI')}
                    />
                  </ScrollReveal>
                )}

                <div className="relative flex w-full max-w-[380px] flex-col items-center overflow-hidden rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-5 py-9 shadow-[0_20px_50px_rgba(0,0,0,0.42)]">
                  <EmeraldRoyalCornerFrame insetClass="inset-3" />

                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-xl font-semibold uppercase tracking-[0.18em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      THÔNG TIN TIỆC CƯỚI
                    </h2>
                    <EmeraldRoyalDivider className="mt-3 max-w-[160px]" />
                  </ScrollReveal>

                  <ScrollReveal delayMs={80} variant="slide-up" className="flex w-full flex-col items-center">
                    <p className="mt-6 text-xs uppercase tracking-[0.16em] text-[#D9BC86]">
                      TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
                    </p>
                    <p className="mt-2 text-lg font-medium text-[#E9CE9E]">{receptionTime}</p>

                    <EmeraldSplitDateRow event={receptionEvent} />

                    <div className="mt-7 grid w-full max-w-[280px] grid-cols-2 gap-3 text-center">
                      <div className="rounded-xl border border-[#E9CE9E]/25 bg-[#122010]/80 px-3 py-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9BC86]/85">
                          ĐÓN KHÁCH
                        </p>
                        <p className="mt-1 text-base font-medium tabular-nums text-[#E9CE9E]">
                          {timelineItems[0]?.time || receptionTime}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#E9CE9E]/25 bg-[#122010]/80 px-3 py-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9BC86]/85">
                          KHAI TIỆC
                        </p>
                        <p className="mt-1 text-base font-medium tabular-nums text-[#E9CE9E]">
                          {timelineItems[0]?.time === receptionTime && timelineItems[1]?.time
                            ? timelineItems[1].time
                            : receptionTime}
                        </p>
                      </div>
                    </div>

                    <EmeraldMinimalCalendar event={receptionEvent} coupleTitle={coupleTitle} />
                  </ScrollReveal>
                </div>
              </section>

              {/* 5. ĐỊA ĐIỂM TỔ CHỨC, SẮC XANH DRESS CODE, CÂU CHUYỆN & LỊCH TRÌNH */}
              <section
                id="dia-diem"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-4 py-6 text-center"
              >
                {sections.map && (
                  <div className="relative flex w-full max-w-[380px] flex-col items-center overflow-hidden rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-5 py-8 shadow-[0_20px_50px_rgba(0,0,0,0.42)]">
                    <EmeraldRoyalCornerFrame insetClass="inset-3" />

                    <ScrollReveal variant="text-reveal">
                      <h2
                        className="text-xl font-semibold uppercase tracking-[0.18em] text-[#E9CE9E]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        ĐỊA ĐIỂM TỔ CHỨC
                      </h2>
                      <EmeraldRoyalDivider className="mt-3 max-w-[160px]" />
                    </ScrollReveal>

                    <p className="mx-auto mt-5 max-w-[285px] text-xs leading-relaxed text-[#D9BC86]">
                      <span className="block text-sm font-semibold text-[#E9CE9E]">
                        {receptionEvent.venue_name}
                      </span>
                      <span className="mt-1 block text-[11px] opacity-90">
                        {receptionEvent.address_text || receptionEvent.address}
                      </span>
                    </p>

                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-5 block w-full max-w-[330px] overflow-hidden rounded-2xl border border-[#E9CE9E]/35 bg-[#162614] text-left shadow-xl transition hover:border-[#E9CE9E]/65 hover:scale-[1.01]"
                    >
                      <div className="relative h-44 w-full overflow-hidden">
                        <svg viewBox="0 0 360 180" aria-hidden="true" className="h-full w-full">
                          <rect width="360" height="180" fill="#182C16" />
                          <path
                            d="M0 40 L360 64 M0 120 L360 96 M74 0 L92 180 M214 0 L198 180 M298 0 L318 180"
                            stroke="#2B4927"
                            strokeWidth="6"
                          />
                          <path
                            d="M0 80 L360 134"
                            stroke="#E9CE9E"
                            strokeOpacity="0.28"
                            strokeWidth="3.5"
                            strokeDasharray="6 4"
                          />
                          <circle cx="180" cy="86" r="34" fill="#E9CE9E" fillOpacity="0.08" />
                          <circle cx="180" cy="86" r="20" fill="#E9CE9E" fillOpacity="0.14" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                          <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF2D8]/50 bg-[#E9CE9E] text-[#162614] shadow-[0_0_20px_rgba(233,206,158,0.45)] transition-transform duration-300 group-hover:scale-110">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                            </svg>
                          </span>
                          <span className="mt-2.5 max-w-[245px] rounded-full border border-[#E9CE9E]/45 bg-[#122010]/92 px-3.5 py-1 text-[11px] font-semibold leading-snug text-[#E9CE9E] shadow">
                            {receptionEvent.venue_name}
                          </span>
                        </div>
                      </div>
                    </a>

                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E9CE9E]/45 bg-[#122010]/85 px-6 py-2 text-xs font-semibold tracking-wider text-[#E9CE9E] transition hover:border-[#E9CE9E] hover:bg-[#E9CE9E] hover:text-[#162614]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <polygon points="3 11 22 2 13 21 11 13 3 11" />
                      </svg>
                      <span>Chỉ đường Google Maps</span>
                    </a>
                  </div>
                )}

                {/* DRESS CODE */}
                {sections.dresscode && (
                  <div className="mt-8 w-full max-w-[380px] rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/85 to-[#142312]/90 px-5 py-7">
                    <h3
                      className="text-lg font-semibold uppercase tracking-[0.18em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('dress_code', 'DRESS CODE')}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#D9BC86]/85">
                      {copy.dresscodeNote('Trang phục dự tiệc')}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-5">
                      {dresscodeSwatches.map((swatch, idx) => (
                        <div key={`${swatch.name}-${idx}`} className="flex flex-col items-center gap-2">
                          <span
                            className="h-10 w-10 rounded-full border-2 border-[#E9CE9E]/55 p-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-110"
                            style={{ backgroundColor: swatch.hex }}
                            title={swatch.name}
                          />
                          <span className="max-w-[82px] text-[11px] leading-tight text-[#D9BC86]/90">
                            {swatch.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) */}
                {sections.love_story && customStoryText && (
                  <div className="relative mt-8 w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-6 py-7 text-center shadow-[0_16px_40px_rgba(0,0,0,0.36)]">
                    <EmeraldRoyalCornerFrame insetClass="inset-2.5" />
                    <h3
                      className="text-base font-semibold uppercase tracking-[0.16em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('our_story', 'CÂU CHUYỆN TÌNH YÊU')}
                    </h3>
                    <EmeraldRoyalDivider className="mt-2.5 max-w-[140px]" />
                    <p className="mt-3 text-xs leading-relaxed text-[#D9BC86]/90">{customStoryText}</p>
                  </div>
                )}

                {/* LỊCH TRÌNH NGÀY CƯỚI TINH GỌN */}
                {sections.timeline && (
                  <div
                    id="lich-trinh"
                    className="relative mt-8 w-full max-w-[380px] scroll-mt-6 overflow-hidden rounded-2xl border border-[#E9CE9E]/25 bg-gradient-to-b from-[#1C3119]/90 to-[#142312]/95 px-5 py-8 shadow-[0_20px_50px_rgba(0,0,0,0.42)]"
                  >
                    <EmeraldRoyalCornerFrame insetClass="inset-3" />

                    <ScrollReveal variant="text-reveal">
                      <h3
                        className="text-lg font-semibold uppercase tracking-[0.16em] text-[#E9CE9E]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {copy.title('timeline', 'LỊCH TRÌNH NGÀY CƯỚI')}
                      </h3>
                      <EmeraldRoyalDivider className="mt-3 max-w-[160px]" />
                    </ScrollReveal>

                    <ol className="relative mx-auto mt-8 max-w-[315px] space-y-6">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 left-[40%] top-3 w-px bg-gradient-to-b from-transparent via-[#E9CE9E]/55 to-transparent"
                      />
                      {timelineItems.map((item, idx) => (
                        <ScrollReveal
                          key={`${item.time}-${idx}`}
                          delayMs={Math.min(280, idx * 70)}
                          variant="slide-up"
                        >
                          <li className="relative grid grid-cols-[34%_12%_54%] items-start text-sm">
                            <span className="pt-0.5 pr-2 text-right font-semibold tabular-nums text-[#E9CE9E]">
                              {item.time}
                            </span>
                            <span className="relative z-10 mx-auto mt-1.5 h-2.5 w-2.5 rounded-full border border-[#FFF2D8]/50 bg-[#E9CE9E] shadow-[0_0_10px_rgba(233,206,158,0.65)]" />
                            <div className="pl-2 text-left">
                              <span className="block font-medium text-[#E9CE9E]">{item.title}</span>
                              {item.description && (
                                <span className="mt-0.5 block text-xs leading-relaxed text-[#D9BC86]/80">
                                  {item.description}
                                </span>
                              )}
                            </div>
                          </li>
                        </ScrollReveal>
                      ))}
                    </ol>
                  </div>
                )}
              </section>

              {/* 6. SỔ LƯU BÚT */}
              {sections.rsvp && (
                <section id="so-luu-but" className="relative z-10 scroll-mt-6 pt-2">
                  <EmeraldRoyalDivider className="mb-2" />
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName}
                    defaultEventSide={resolvedSide ?? 'both'}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    styleCategory="traditional"
                    sectionTitle={copy.title('rsvp', 'SỔ LƯU BÚT')}
                    singleColumn
                  />
                </section>
              )}

              {/* 7. HỘP QUÀ MỪNG BAO LÌ XÌ VÀNG KIM RỒNG PHƯỢNG */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section
                  id="hop-mung-cuoi"
                  className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 pb-8 pt-4 text-center"
                >
                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-xl font-semibold uppercase tracking-[0.16em] text-[#E9CE9E]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      HỘP QUÀ MỪNG
                    </h2>
                    <EmeraldRoyalDivider className="mt-2.5 max-w-[150px]" />
                  </ScrollReveal>

                  <GiftBoxModal
                    bankInfo={wedding.bank_info}
                    theme={theme}
                    styleCategory="traditional"
                    preferredSide={resolvedSide}
                    renderTrigger={(openModal) => (
                      <button
                        type="button"
                        onClick={openModal}
                        className="group mt-3 flex flex-col items-center rounded-2xl border-none bg-transparent p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)]"
                      >
                        <EmeraldGoldEnvelopesTrigger />
                        <span className="mt-1 rounded-full border border-[#E9CE9E]/35 bg-[#1B3019]/80 px-4 py-1 text-xs font-medium tracking-wider text-[#E9CE9E] transition group-hover:border-[#E9CE9E] group-hover:bg-[#E9CE9E] group-hover:text-[#162614]">
                          Nhấn để mở hộp mừng cưới
                        </span>
                      </button>
                    )}
                  />
                </section>
              )}

              <footer className="relative z-10 flex flex-col items-center px-6 pb-20 pt-4 text-center">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#E9CE9E]/40 bg-[#1B3019]/80 p-1.5">
                  <img
                    src="/templates/long-phung-huyen/images/chinese_happiness.webp"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain opacity-85"
                  />
                </div>
                <EmeraldRoyalDivider className="mb-4 max-w-[180px]" />
                {copy.overrides.section_titles?.thank_you?.trim() && (
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#E9CE9E]">
                    {copy.title('thank_you', 'Cảm ơn')}
                  </p>
                )}
                <p className="max-w-[310px] text-xs italic leading-relaxed text-[#D9BC86]/85">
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
