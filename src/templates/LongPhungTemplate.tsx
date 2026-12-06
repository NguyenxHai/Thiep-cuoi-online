'use client';

import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { BurgundyCoverflowAlbum } from '@/components/wedding/BurgundyCoverflowAlbum';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import {
  LongPhungDoubleHappinessSeal,
  LongPhungGiftBoxTrigger,
  LongPhungMeanderCornerSvg,
  LongPhungPlaqueHeading,
  LongPhungPortraitArch,
  LongPhungSwallowSvg,
  LongPhungWatermarkBackdrop,
} from '@/components/wedding/LongPhungArtwork';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { AlbumPhoto, TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { buildCuratedAlbumObjects, PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumRecords, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface LongPhungTemplateProps {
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

const DEFAULT_DRESSCODE_SWATCHES = [
  { name: 'Trắng ngà', hex: '#FFFFFF' },
  { name: 'Cam đồng', hex: '#E89050' },
  { name: 'Đỏ san hô', hex: '#E87070' },
  { name: 'Nâu đất', hex: '#7A4020' },
];

const DEFAULT_LONG_PHUNG_TIMELINE: TimelineItem[] = [
  { time: '17:30', title: 'Đón khách' },
  { time: '18:30', title: 'Khai tiệc' },
  { time: '18:45', title: 'Rót rượu, cắt bánh' },
  { time: '19:00', title: 'Phục vụ món chính' },
  { time: '21:00', title: 'Kết thúc tiệc' },
];

const AMBIENT_HAPPINESS_GLYPHS = [
  { left: '6%', size: '22px', alpha: 0.14, sway: '12px', dur: '18s', delay: '-4s' },
  { left: '22%', size: '18px', alpha: 0.12, sway: '-14px', dur: '21s', delay: '-10s' },
  { left: '48%', size: '20px', alpha: 0.11, sway: '15px', dur: '24s', delay: '-7s' },
  { left: '74%', size: '24px', alpha: 0.14, sway: '-12px', dur: '19s', delay: '-2s' },
  { left: '90%', size: '18px', alpha: 0.12, sway: '10px', dur: '22s', delay: '-13s' },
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

function resolveGoogleMapLink(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function VerticalSplitDateBlock({ event }: { event: WeddingEventDetail }) {
  const { year, month, day } = parseVietnamDateParts(event.solar_date);
  const weekday = getWeekdayUpper(event.solar_date);
  const dayStr = String(day).padStart(2, '0');
  const monthStr = String(month).padStart(2, '0');

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
        <span className="text-right text-xs tracking-[0.18em] text-[#FFBE89]/90 sm:text-sm">
          {weekday}
        </span>
        <div className="border-x border-[#FFBE89]/45 px-5 py-0.5">
          <span
            className="text-[40px] leading-none text-[#FFBE89] sm:text-[46px]"
            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
          >
            {dayStr}
          </span>
        </div>
        <span className="text-left text-xs tracking-[0.18em] text-[#FFBE89]/90 sm:text-sm">
          THÁNG {monthStr}
        </span>
      </div>

      <p
        className="mt-2 text-lg tracking-[0.2em] text-[#FFBE89]"
        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
      >
        {year}
      </p>
      <p className="mt-1 text-xs italic text-[#F7D0AE]/80">({event.lunar_date})</p>
    </div>
  );
}

function LongPhungMeanderCalendar({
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
      <div className="relative mx-auto border border-[#FFBE89]/40 bg-[#640010]/70 px-5 pb-6 pt-7 shadow-[0_14px_34px_rgba(32,0,5,0.45)]">
        <LongPhungMeanderCornerSvg position="tl" />
        <LongPhungMeanderCornerSvg position="tr" />
        <LongPhungMeanderCornerSvg position="bl" />
        <LongPhungMeanderCornerSvg position="br" />

        <p
          className="text-center text-base font-semibold tracking-wide text-[#FFBE89]"
          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
        >
          {calendar.monthLabel}
        </p>

        <div className="mt-4 grid grid-cols-7 border-b border-[#FFBE89]/45 pb-2 text-center text-[11px] font-medium text-[#FFBE89]/85">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-7 gap-y-2 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-8 items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <svg
                    viewBox="0 0 24 22"
                    fill="#FFBE89"
                    aria-hidden="true"
                    className="h-7 w-7 drop-shadow-[0_2px_8px_rgba(255,190,137,0.45)]"
                  >
                    <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" />
                  </svg>
                  <span className="absolute pb-0.5 text-[11px] font-bold text-[#7A0014]">
                    {cell.day}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#FFBE89]/85">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-3.5">
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-[#FFBE89] underline underline-offset-4 transition hover:opacity-80"
        >
          Thêm vào lịch
        </a>

        <SmoothScrollLink
          href="#so-luu-but"
          className="rounded-xl border border-[#FFBE89]/80 px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFBE89] transition hover:bg-[#FFBE89] hover:text-[#7A0014]"
        >
          XÁC NHẬN THAM DỰ
        </SmoothScrollLink>
      </div>
    </div>
  );
}

/**
 * Mẫu Thiệp Long Phụng V3 Đỏ:
 * - Tông màu Đỏ Thẫm cung đình (#7A0014) kết hợp ánh kim Vàng Đào (#FFBE89), nền chìm Rồng Phụng và chữ Song Hỷ rơi nhẹ.
 * - Đầy đủ nghi thức gia đình hai bên, khung ảnh vòm khuyết góc kèm chim én chầu, Album 3D Coverflow,
 *   lịch hồi văn trái tim vàng, Dress Code, Lịch trình chim én, Sổ lưu bút và Hộp quà mừng bay lơ lửng.
 */
export function LongPhungTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LongPhungTemplateProps) {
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
              : DEFAULT_DRESSCODE_SWATCHES;

        const timelineItems = copy.timelineItems(DEFAULT_LONG_PHUNG_TIMELINE);
        const customQuoteText = copy.quote('');
        const customStoryText = copy.overrides.love_story_text?.trim() || '';

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Long Phụng Sum Vầy' },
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
            <div className="relative isolate overflow-hidden bg-[#7A0014] text-[#FFBE89]">
              <LongPhungWatermarkBackdrop />

              {/* Hạt Song Hỷ bay nhẹ xuyên suốt nền đỏ thẫm */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
              >
                {AMBIENT_HAPPINESS_GLYPHS.map((item, idx) => (
                  <span
                    key={idx}
                    className="absolute -top-10 select-none font-serif text-[#FFBE89]"
                    style={
                      {
                        left: item.left,
                        fontSize: item.size,
                        '--lp-alpha': item.alpha,
                        '--lp-sway': item.sway,
                        animation: `lp-double-happiness-fall ${item.dur} linear ${item.delay} infinite`,
                      } as CSSProperties
                    }
                  >
                    囍
                  </span>
                ))}
              </div>

              {/* 1. HEADER: TÊN CẶP ĐÔI + ẤN TRIỆN SONG HỶ + KHUNG VÒM CHIM ÉN */}
              <header
                id="mo-dau"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 pb-8 pt-10 text-center"
              >
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                  <div className="flex items-center justify-center gap-3 sm:gap-5">
                    <p
                      className="text-sm font-semibold uppercase tracking-[0.14em] text-[#FFBE89] sm:text-base"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.groom_info.short_name}
                    </p>
                    <LongPhungDoubleHappinessSeal sizeClass="h-14 w-14 sm:h-16 sm:w-16" />
                    <p
                      className="text-sm font-semibold uppercase tracking-[0.14em] text-[#FFBE89] sm:text-base"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.bride_info.short_name}
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={120}
                  variant="scale-pop"
                >
                  <LongPhungPortraitArch
                    photoUrl={heroPhotoUrl}
                    altText={`Ảnh cưới ${coupleTitle}`}
                  />
                </ScrollReveal>
              </header>

              {/* 2. THÔNG TIN LỄ CƯỚI & GIA ĐÌNH HAI BÊN */}
              <section
                id="le-cuoi"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 py-8 text-center"
              >
                <ScrollReveal variant="text-reveal">
                  <LongPhungPlaqueHeading>THÔNG TIN LỄ CƯỚI</LongPhungPlaqueHeading>
                </ScrollReveal>

                <ScrollReveal delayMs={90} variant="slide-up" className="w-full">
                  <div className="mx-auto mt-8 grid max-w-[360px] grid-cols-[1fr_auto_1fr] items-start gap-3">
                    <div className="space-y-1 text-center">
                      <p className="text-xs text-[#FFBE89]/80">Ông Bà</p>
                      <p className="text-sm font-semibold text-[#FFBE89]">
                        {wedding.groom_info.father_name || 'Nhà Trai'}
                      </p>
                      <p className="text-sm font-semibold text-[#FFBE89]">
                        {wedding.groom_info.mother_name}
                      </p>
                      <p className="pt-1 text-[11px] leading-relaxed text-[#F7D0AE]/75">
                        {wedding.groom_info.family_address}
                      </p>
                    </div>

                    <div className="mx-1 mt-3 h-24 w-px bg-[#FFBE89]/35" />

                    <div className="space-y-1 text-center">
                      <p className="text-xs text-[#FFBE89]/80">Ông Bà</p>
                      <p className="text-sm font-semibold text-[#FFBE89]">
                        {wedding.bride_info.father_name || 'Nhà Gái'}
                      </p>
                      <p className="text-sm font-semibold text-[#FFBE89]">
                        {wedding.bride_info.mother_name}
                      </p>
                      <p className="pt-1 text-[11px] leading-relaxed text-[#F7D0AE]/75">
                        {wedding.bride_info.family_address}
                      </p>
                    </div>
                  </div>

                  {/* Tên đầy đủ cô dâu chú rể kèm thứ bậc trong gia đình */}
                  <div className="mt-9">
                    <p
                      className="text-[32px] leading-tight text-[#FFBE89] sm:text-[36px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.groom_info.full_name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#FFBE89]/75">
                      {wedding.groom_info.birth_order || 'ÚT NAM'}
                    </p>

                    <p
                      className="my-3 text-xl text-[#FFBE89]/80"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      &amp;
                    </p>

                    <p
                      className="text-[32px] leading-tight text-[#FFBE89] sm:text-[36px]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {wedding.bride_info.full_name}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#FFBE89]/75">
                      {wedding.bride_info.birth_order || 'TRƯỞNG NỮ'}
                    </p>
                  </div>

                  {/* Nghi thức tư gia & thời gian lễ thành hôn */}
                  <div className="mt-10 space-y-1.5">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#F7D0AE]/90">
                      {copy.heroInvite('Trân trọng kính mời')}{' '}
                      <span className="font-semibold text-[#FFBE89]">{resolvedGuestName}</span>
                    </p>
                    {customQuoteText && (
                      <p className="mx-auto max-w-[300px] pt-1 text-xs italic leading-relaxed text-[#F7D0AE]/90">
                        {customQuoteText}
                      </p>
                    )}
                    <p className="pt-2 text-xs uppercase tracking-[0.16em] text-[#FFBE89]/90">
                      {ceremonyEvent.ceremony_name?.toUpperCase() || 'LỄ THÀNH HÔN'} ĐƯỢC CỬ HÀNH TẠI
                    </p>
                    <p
                      className="text-xl font-bold uppercase tracking-[0.18em] text-[#FFBE89]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      TƯ GIA
                    </p>
                    <p className="pt-1 text-xs uppercase tracking-[0.16em] text-[#F7D0AE]">
                      VÀO LÚC {ceremonyTime}
                    </p>
                  </div>

                  <VerticalSplitDateBlock event={ceremonyEvent} />
                </ScrollReveal>
              </section>

              {/* 3. ALBUM ẢNH 3D COVERFLOW */}
              {sections.album && albumPhotos.length > 0 && (
                <div className="relative z-10 flex flex-col items-center pt-6">
                  <ScrollReveal variant="text-reveal">
                    <LongPhungPlaqueHeading>{copy.title('album', 'ALBUM ẢNH')}</LongPhungPlaqueHeading>
                  </ScrollReveal>
                  <div className="w-full">
                    <BurgundyCoverflowAlbum
                      photos={albumPhotos}
                      variant="long-phung"
                      showHeading={false}
                    />
                  </div>
                </div>
              )}

              {/* 4. THÔNG TIN TIỆC CƯỚI & LỊCH HỒI VĂN TRÁI TIM */}
              <section
                id="tiec-cuoi"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 py-10 text-center"
              >
                <ScrollReveal variant="text-reveal">
                  <LongPhungPlaqueHeading>THÔNG TIN TIỆC CƯỚI</LongPhungPlaqueHeading>
                </ScrollReveal>

                <ScrollReveal delayMs={80} variant="slide-up" className="flex w-full flex-col items-center">
                  <p className="mt-6 text-xs uppercase tracking-[0.16em] text-[#FFBE89]/90">
                    TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
                  </p>
                  <p className="mt-2 text-xl font-bold text-[#FFBE89]">{receptionTime}</p>

                  <VerticalSplitDateBlock event={receptionEvent} />

                  <div className="mt-7 grid w-full max-w-[270px] grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#F7D0AE]/80">
                        ĐÓN KHÁCH
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#FFBE89]">
                        {timelineItems[0]?.time || receptionTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#F7D0AE]/80">
                        KHAI TIỆC
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#FFBE89]">
                        {timelineItems[0]?.time === receptionTime && timelineItems[1]?.time
                          ? timelineItems[1].time
                          : receptionTime}
                      </p>
                    </div>
                  </div>

                  <LongPhungMeanderCalendar event={receptionEvent} coupleTitle={coupleTitle} />
                </ScrollReveal>
              </section>

              {/* 5. ĐỊA ĐIỂM TỔ CHỨC, DRESS CODE & LỊCH TRÌNH CHIM ÉN */}
              <section
                id="dia-diem"
                className="relative z-10 flex scroll-mt-6 flex-col items-center px-5 py-8 text-center"
              >
                {sections.map && (
                  <>
                    <ScrollReveal variant="text-reveal">
                      <LongPhungPlaqueHeading>TIỆC CƯỚI SẼ TỔ CHỨC TẠI</LongPhungPlaqueHeading>
                    </ScrollReveal>

                    <p className="mx-auto mt-5 max-w-[265px] text-xs font-medium leading-relaxed text-[#FFBE89]">
                      <span className="block font-semibold">{receptionEvent.venue_name}</span>
                      <span className="mt-0.5 block text-[11px] opacity-90">{receptionEvent.address_text || receptionEvent.address}</span>
                    </p>

                    {/* Khung thẻ bản đồ thanh lịch dẫn tới chỉ đường */}
                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative mt-5 block w-full max-w-[330px] overflow-hidden rounded-2xl border border-[#FFBE89]/55 bg-[#F5EFE6] text-left shadow-xl transition hover:scale-[1.01]"
                    >
                      <div className="relative h-44 w-full overflow-hidden">
                        <svg
                          viewBox="0 0 360 180"
                          aria-hidden="true"
                          className="h-full w-full"
                        >
                          <rect width="360" height="180" fill="#EAE6DC" />
                          <path d="M0 42 L360 66 M0 118 L360 95 M78 0 L95 180 M215 0 L198 180 M295 0 L315 180" stroke="#FFFFFF" strokeWidth="6" />
                          <path d="M0 78 L360 132" stroke="#D3E7EE" strokeWidth="10" />
                          <circle cx="184" cy="84" r="24" fill="#980404" fillOpacity="0.14" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B5172D] text-white shadow-md">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z" />
                            </svg>
                          </span>
                          <span className="mt-2 max-w-[235px] rounded-2xl bg-white/95 px-3 py-1 text-[11px] font-semibold leading-snug text-[#5A000E] shadow">
                            {receptionEvent.venue_name}
                          </span>
                        </div>
                      </div>
                    </a>

                    <a
                      href={resolveGoogleMapLink(receptionEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FFBE89] transition hover:opacity-80"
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

                {/* DRESS CODE */}
                {sections.dresscode && (
                  <div className="mt-12 w-full">
                    <h3
                      className="text-lg font-bold uppercase tracking-[0.16em] text-[#FFBE89]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('dress_code', 'DRESS CODE')}
                    </h3>
                    <p className="mt-1 text-xs text-[#F7D0AE]/80">
                      {copy.dresscodeNote('Trang phục dự tiệc')}
                    </p>
                    <div className="mt-5 flex justify-center gap-4">
                      {dresscodeSwatches.map((swatch, idx) => (
                        <div key={`${swatch.name}-${idx}`} className="flex flex-col items-center gap-1.5">
                          <span
                            className="h-9 w-9 rounded-full border border-[#FFBE89]/45 shadow-md"
                            style={{ backgroundColor: swatch.hex }}
                            title={swatch.name}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) */}
                {sections.love_story && customStoryText && (
                  <div className="mt-12 w-full max-w-[340px] rounded-2xl border border-[#FFBE89]/30 bg-[#5C000F]/60 p-5 text-center">
                    <h3
                      className="text-base font-bold uppercase tracking-[0.14em] text-[#FFBE89]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('our_story', 'CÂU CHUYỆN TÌNH YÊU')}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#F7D0AE]/90">{customStoryText}</p>
                  </div>
                )}

                {/* LỊCH TRÌNH NGÀY CƯỚI KÈM ĐÔI CHIM ÉN BAY */}
                {sections.timeline && (
                  <div id="lich-trinh" className="relative mt-14 w-full max-w-[360px] scroll-mt-6">
                    <h3
                      className="text-lg font-bold uppercase tracking-[0.14em] text-[#FFBE89]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('timeline', 'LỊCH TRÌNH NGÀY CƯỚI')}
                    </h3>

                    <div
                      className="pointer-events-none absolute -left-2 top-24 hidden opacity-85 sm:block"
                      style={{ animation: 'lp-float-soft 5.4s ease-in-out infinite' }}
                    >
                      <LongPhungSwallowSvg className="h-16 w-16" />
                    </div>
                    <div
                      className="pointer-events-none absolute -left-1 top-48 opacity-85"
                      style={{ animation: 'lp-float-soft 5.4s ease-in-out 1.1s infinite' }}
                    >
                      <LongPhungSwallowSvg className="h-16 w-16" />
                    </div>

                    <ol className="relative mx-auto mt-8 max-w-[310px] space-y-7">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 left-[44%] top-3 w-px bg-[#FFBE89]/45"
                      />
                      {timelineItems.map((item, idx) => (
                        <li
                          key={`${item.time}-${idx}`}
                          className="relative grid grid-cols-[38%_12%_50%] items-center text-sm"
                        >
                          <span className="pr-2 text-right font-semibold tabular-nums text-[#FFBE89]">
                            {item.time}
                          </span>
                          <span className="relative z-10 mx-auto h-3 w-3 rounded-full bg-[#FFBE89] shadow-[0_0_10px_rgba(255,190,137,0.75)]" />
                          <span className="pl-2 text-left text-[#FFBE89]/95">{item.title}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>

              {/* 6. SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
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
                    styleCategory="traditional"
                    sectionTitle={copy.title('rsvp', 'SỔ LƯU BÚT')}
                    singleColumn
                  />
                </section>
              )}

              {/* 7. HỘP QUÀ MỪNG BAY LƠ LỬNG */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section
                  id="hop-mung-cuoi"
                  className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 pb-8 pt-4 text-center"
                >
                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-xl font-bold uppercase tracking-[0.14em] text-[#FFBE89]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      HỘP QUÀ MỪNG
                    </h2>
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
                        className="group mt-4 flex flex-col items-center rounded-2xl border-none bg-transparent p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)]"
                      >
                        <LongPhungGiftBoxTrigger />
                        <span className="mt-1 text-xs font-medium tracking-wider text-[#FFBE89]/85 underline-offset-4 group-hover:underline">
                          Nhấn để mở
                        </span>
                      </button>
                    )}
                  />
                </section>
              )}

              {/* LỜI CẢM ƠN CUỐI THIỆP */}
              <footer className="relative z-10 px-6 pb-20 pt-4 text-center">
                {copy.overrides.section_titles?.thank_you?.trim() && (
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFBE89]">
                    {copy.title('thank_you', 'Cảm ơn')}
                  </p>
                )}
                <p className="text-xs italic leading-relaxed text-[#F7D0AE]/85">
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
