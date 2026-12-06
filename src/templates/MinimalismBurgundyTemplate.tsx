'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { BurgundyCoverflowAlbum } from '@/components/wedding/BurgundyCoverflowAlbum';
import {
  BurgundyCastleWatermark,
  BurgundyGiftEnvelopeTrigger,
  BurgundyPaperGrainOverlay,
  BurgundyParchmentBackdrop,
  BurgundyPocketEnvelope,
  BurgundyRoseSprig,
  BurgundyTimelineIcon,
  VintagePalaceBackdrop,
  VintagePeonyBranch,
} from '@/components/wedding/MinimalismBurgundyArtwork';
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
import type { TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { buildCuratedAlbumObjects, PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumRecords, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface MinimalismBurgundyTemplateProps {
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

const DEFAULT_DRESSCODE_SWATCHES = [
  { name: 'Đỏ Đô', hex: '#511419' },
  { name: 'Rượu Vang', hex: '#8C3A3F' },
  { name: 'Vàng Đồng', hex: '#C9A24A' },
  { name: 'Kem Ngà', hex: '#ECE4D8' },
];

const DEFAULT_TIMELINE_ITEMS: TimelineItem[] = [
  { time: '17:00', title: 'Đón khách' },
  { time: '18:00', title: 'Chụp ảnh lưu niệm' },
  { time: '18:30', title: 'Nghi thức cưới' },
  { time: '19:00', title: 'Cắt bánh & nâng ly' },
  { time: '20:30', title: 'Kết thúc tiệc' },
];

function getWeekdayLabel(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAY_NAMES_VI[dayOfWeek] ?? 'THỨ BẢY';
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

function resolveTimelineBadgeKind(
  index: number,
  total: number,
): 'camera' | 'cake' | 'toast' | null {
  if (total < 4) {
    return index === 0 ? 'camera' : index === 1 ? 'cake' : index === 2 ? 'toast' : null;
  }
  if (index === 1) return 'camera';
  if (index === 2) return 'cake';
  if (index === 3) return 'toast';
  return null;
}

/**
 * Khối Đếm ngược + Tờ lịch tháng màu kem đánh dấu trái tim ngày cưới bên trong thẻ Tiệc cưới.
 */
function BurgundyCountdownAndCalendar({
  event,
  coupleFullTitle,
  showCountdown = true,
  countdownLabel = 'Cùng đếm ngược',
}: {
  event: WeddingEventDetail;
  coupleFullTitle: string;
  showCountdown?: boolean;
  countdownLabel?: string;
}) {
  const { countdown, hasMounted } = useCountdownTimer(event.solar_date, event.time_range);
  const calendar = useWeddingCalendar(event.solar_date);
  const googleCalUrl = buildGoogleCalendarUrl({ coupleTitle: coupleFullTitle, event });

  const countdownUnits = [
    { label: 'Ngày', value: countdown.days },
    { label: 'Giờ', value: countdown.hours },
    { label: 'Phút', value: countdown.minutes },
    { label: 'Giây', value: countdown.seconds },
  ];

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {/* Đồng hồ đếm ngược trực tiếp */}
      {showCountdown && (
        <div className="mt-1 flex flex-col items-center">
          <p
            className="text-xs uppercase tracking-[0.18em] text-[#ECE4D8]/75"
            style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
          >
            {countdownLabel}
          </p>

          {!hasMounted ? (
            <p className="mt-2 text-sm text-[#ECE4D8]/85">Đang tính toán...</p>
          ) : countdown.status === 'upcoming' ? (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:gap-5">
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="flex min-w-[54px] flex-col items-center rounded-lg border border-[#ECE4D8]/25 bg-[#3D0D12]/60 px-2.5 py-2"
                >
                  <span
                    className="text-xl font-semibold tabular-nums text-[#ECE4D8] sm:text-2xl"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#ECE4D8]/70">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-[#ECE4D8]">
              {countdown.status === 'today_or_ongoing'
                ? 'Ngày trọng đại đang diễn ra!'
                : 'Hôn lễ đã diễn ra trọn vẹn'}
            </p>
          )}
        </div>
      )}

      {/* Tờ lịch tháng nền kem #ECE4D8 tương phản mạnh bên trong thẻ nhung đỏ */}
      <div className="w-full max-w-[300px] overflow-hidden rounded-[12px] bg-[#ECE4D8] px-4 pb-4 pt-2 text-[#511419] shadow-lg sm:max-w-[330px]">
        <div
          className="border-b border-[#511419]/25 py-2 text-center text-[24px] font-semibold text-[#511419]"
          style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
        >
          {calendar.monthLabel}
        </div>

        <div className="grid grid-cols-7 border-b-2 border-[#511419] py-1.5 text-center text-[10px] font-semibold opacity-70">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-0.5 px-0.5 py-2 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-[32px] items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-[28px] w-[30px] items-center justify-center">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 22"
                    className="absolute inset-0 h-full w-full drop-shadow-sm"
                    fill="#511419"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span className="relative z-10 text-[11px] font-bold text-white">{cell.day}</span>
                </div>
              ) : (
                <span className="text-[12px] font-medium text-[#511419]/85">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <a
        href={googleCalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center text-sm text-[#ECE4D8] underline underline-offset-4 transition hover:opacity-80"
        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
      >
        Thêm vào lịch
      </a>
    </div>
  );
}

/**
 * Mẫu Minimalism Đỏ Đậm (Nhung Son - Kem Ngà):
 * Tái hiện phong bì Save The Date có ảnh nghiêng bồng bềnh, các khối thẻ nhung đỏ #511419
 * viền hoa nổi chuyển động theo cuộn trang, Album ảnh 3D Coverflow, Lịch tim đỏ,
 * Lịch trình nét vàng đồng, Sổ lưu bút giấy nháp và Hộp quà mừng lấp lánh.
 */
export function MinimalismBurgundyTemplate({
  payload,
  guestName,
  preferredSide = null,
}: MinimalismBurgundyTemplateProps) {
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
        const ceremonyParts = parseVietnamDateParts(ceremonyEvent.solar_date);
        const receptionParts = parseVietnamDateParts(receptionEvent.solar_date);
        const ceremonyWeekday = getWeekdayLabel(ceremonyEvent.solar_date);
        const receptionWeekday = getWeekdayLabel(receptionEvent.solar_date);
        const curatedAlbum = resolveCuratedAlbumRecords(
          wedding.cover_image_url,
          sorted_album,
          buildCuratedAlbumObjects('crimson', { includeSoloPortraits: true }),
        );
        const heroPhotoUrl = resolveCuratedHeroPhoto(
          wedding.cover_image_url,
          PHOTO_SETS.crimson.hero,
        );
        const copy = resolveWeddingCopy(wedding);
        const timelineItems = copy.timelineItems(DEFAULT_TIMELINE_ITEMS);
        const dresscodeSwatches = copy.dresscodeSwatches(DEFAULT_DRESSCODE_SWATCHES);
        const coupleTitle = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Save The Date' },
          { id: 'le-cuoi', label: 'Thông tin lễ cưới' },
          ...(sections.album && curatedAlbum.length > 0
            ? [{ id: 'album-anh', label: 'Album Ảnh 3D' }]
            : []),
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
            <div
              className="relative isolate overflow-hidden text-[#511419]"
              style={{ backgroundColor: '#F8F3EC' }}
            >
              <VintagePalaceBackdrop />
              <BurgundyPaperGrainOverlay opacity={0.24} />

              {/* 1. HEADER: Save The Date + Phong bì ảnh nghiêng + Tên hoàng gia cổ điển */}
              <header
                id="mo-dau"
                className="relative z-10 flex scroll-mt-6 flex-col items-center overflow-x-clip px-7 pb-14 pt-12 text-center"
              >
                <BurgundyCastleWatermark className="left-1/2 top-[24%] w-[155%] -translate-x-1/2" />

                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="relative z-10">
                  <p
                    className="text-[15px] font-semibold uppercase tracking-[0.2em] text-[#590310] sm:text-[17px]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('save_the_date', 'Save The Date')}
                  </p>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="scale-pop" className="relative z-10 mt-14 w-full sm:mt-16">
                  <BurgundyPocketEnvelope
                    photoUrl={heroPhotoUrl}
                    altText={`Ảnh cưới ${coupleTitle}`}
                  />
                </ScrollReveal>

                {/* Tên cặp đôi font Serif hoàng gia cổ điển */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="text-reveal" className="relative z-10 mt-12 flex flex-col items-center gap-2 sm:mt-14">
                  <p
                    className="text-[clamp(32px,8vw,44px)] font-serif font-medium tracking-[0.03em] leading-tight text-[#511419]"
                    style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {wedding.groom_info.short_name}
                  </p>
                  <span
                    aria-hidden="true"
                    className="italic font-serif text-[26px] leading-none text-[#511419]/70"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    &amp;
                  </span>
                  <p
                    className="text-[clamp(32px,8vw,44px)] font-serif font-medium tracking-[0.03em] leading-tight text-[#511419]"
                    style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {wedding.bride_info.short_name}
                  </p>
                </ScrollReveal>
              </header>

              {/* 2. THẺ ĐỎ ĐẬM 1: THÔNG TIN LỄ CƯỚI */}
              <section
                id="le-cuoi"
                className="relative z-10 mx-auto w-[90%] max-w-[440px] scroll-mt-6"
              >
                <VintagePeonyBranch
                  className="absolute -right-[16%] top-[14%] z-20 w-[45%] sm:w-[48%]"
                  factor={0.14}
                  durationSec={6}
                  delaySec={0.4}
                />

                <div className="relative overflow-hidden rounded-[16px] bg-[#511419] px-5 pb-10 pt-9 text-center text-[#FAF2EB] shadow-[0_20px_45px_rgba(32,6,8,0.32)]">
                  <BurgundyPaperGrainOverlay opacity={0.16} roundedClass="rounded-[16px]" />

                  <div className="relative z-10 flex flex-col items-center gap-6">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <h2
                        className="text-[20px] font-bold uppercase tracking-[0.12em] text-[#FAF2EB]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        Thông Tin Lễ Cưới
                      </h2>
                    </ScrollReveal>

                    {/* Hai họ song song với đường kẻ dọc mảnh */}
                    <div
                      className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-x-5 text-center text-[#FAF2EB]"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                    >
                      <ScrollReveal ready={isIntroReady} variant="slide-left" className="space-y-0.5">
                        <p className="text-[11px] text-[#FAF2EB]/70">Ông Bà</p>
                        <p className="text-[13px] font-semibold">
                          {wedding.groom_info.father_name || 'Thân phụ Nhà Trai'}
                        </p>
                        <p className="text-[13px] font-semibold">
                          {wedding.groom_info.mother_name || 'Thân mẫu Nhà Trai'}
                        </p>
                        {wedding.groom_info.family_address && (
                          <p className="pt-1 text-[10px] leading-tight text-[#FAF2EB]/70">
                            {wedding.groom_info.family_address}
                          </p>
                        )}
                      </ScrollReveal>

                      <div className="h-[54px] w-px bg-[#FAF2EB]/35" />

                      <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="space-y-0.5">
                        <p className="text-[11px] text-[#FAF2EB]/70">Ông Bà</p>
                        <p className="text-[13px] font-semibold">
                          {wedding.bride_info.father_name || 'Thân phụ Nhà Gái'}
                        </p>
                        <p className="text-[13px] font-semibold">
                          {wedding.bride_info.mother_name || 'Thân mẫu Nhà Gái'}
                        </p>
                        {wedding.bride_info.family_address && (
                          <p className="pt-1 text-[10px] leading-tight text-[#FAF2EB]/70">
                            {wedding.bride_info.family_address}
                          </p>
                        )}
                      </ScrollReveal>
                    </div>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="flex w-full flex-col items-center gap-6">
                      <p
                        className="text-xs sm:text-sm uppercase tracking-[0.14em] text-[#FAF2EB]/90"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        {copy.heroInvite('Trân trọng báo tin lễ thành hôn của con chúng tôi')}
                      </p>
                      {copy.hasCustomQuote && (
                        <p
                          className="max-w-[320px] text-xs italic leading-relaxed text-[#ECE4D8]/85"
                          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                        >
                          &ldquo;{copy.quote('')}&rdquo;
                        </p>
                      )}
                      {sections.love_story && copy.hasCustomStory && (
                        <div className="w-full max-w-[340px] rounded-xl border border-[#ECE4D8]/20 bg-[#3D0D12]/65 px-4 py-3 text-center">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E9C9C9]">
                            {copy.title('our_story', 'Câu chuyện tình yêu')}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#ECE4D8]/85">
                            {copy.story('')}
                          </p>
                        </div>
                      )}

                      <div className="flex w-full flex-col items-center gap-1.5 text-center">
                        <h3
                          className="text-[32px] sm:text-[38px] font-normal leading-tight text-[#FAF2EB] tracking-[0.02em]"
                          style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", Times, serif' }}
                        >
                          {wedding.groom_info.full_name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#FAF2EB]/70">
                          {wedding.groom_info.birth_order || 'TRƯỞNG NAM'}
                        </p>
                        <span
                          className="italic font-serif text-[24px] leading-none text-[#FAF2EB]/80 my-1"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                        >
                          &amp;
                        </span>
                        <h3
                          className="text-[32px] sm:text-[38px] font-normal leading-tight text-[#FAF2EB] tracking-[0.02em]"
                          style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", Times, serif' }}
                        >
                          {wedding.bride_info.full_name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#FAF2EB]/70">
                          {wedding.bride_info.birth_order || 'ÚT NỮ'}
                        </p>
                      </div>

                      <div className="w-full max-w-[260px] rounded-full border border-[#C9A24A]/45 bg-[#3B0C11]/60 px-4 py-1.5 text-xs text-[#FAF2EB]">
                        Thân mời <span className="font-semibold">{resolvedGuestName}</span>
                      </div>

                      {/* Khối ngày giờ cử hành nghi lễ */}
                      <div
                        className="flex flex-col items-center gap-3 pt-1"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        <p className="text-xs uppercase tracking-[0.14em] text-[#ECE4D8]/75">
                          {ceremonyEvent.ceremony_name}
                        </p>
                        <div className="flex items-center gap-5 text-xs uppercase tracking-wider text-[#ECE4D8]/75">
                          <span>Vào lúc {formatTimeDigits(ceremonyEvent.time_range)}</span>
                          <span>{ceremonyWeekday}</span>
                        </div>

                        <div className="flex items-center justify-center gap-4 text-[#ECE4D8]">
                          <span
                            className="text-[42px] font-semibold leading-none"
                            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                          >
                            {String(ceremonyParts.day).padStart(2, '0')}
                          </span>
                          <div className="h-[46px] w-px bg-[#ECE4D8]/45" />
                          <div className="flex flex-col items-start text-left text-sm uppercase tracking-wider">
                            <span>Tháng {String(ceremonyParts.month).padStart(2, '0')}</span>
                            <span>{ceremonyParts.year}</span>
                          </div>
                        </div>

                        <p className="text-xs uppercase tracking-[0.1em] text-[#ECE4D8]/70">
                          ({ceremonyEvent.lunar_date})
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* 3. ALBUM ẢNH PHỐI CẢNH 3D */}
              {sections.album && curatedAlbum.length > 0 && (
                <div className="relative z-10 overflow-x-clip">
                  <BurgundyCastleWatermark className="left-1/2 top-[-4%] w-[150%] -translate-x-1/2" />
                  <ScrollReveal ready={isIntroReady} variant="scale-pop">
                    <BurgundyCoverflowAlbum photos={curatedAlbum} title="Album Ảnh" />
                  </ScrollReveal>
                </div>
              )}

              {/* 4. THẺ ĐỎ ĐẬM 2: THÔNG TIN TIỆC CƯỚI + ĐẾM NGƯỢC + LỊCH TIM */}
              <section
                id="tiec-cuoi"
                className="relative z-10 mx-auto mb-4 w-[90%] max-w-[440px] scroll-mt-6"
              >
                <VintagePeonyBranch
                  className="absolute -left-[16%] top-[6%] z-20 w-[38%] -scale-x-100"
                  factor={0.14}
                  durationSec={6.5}
                  delaySec={0.5}
                />

                <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative overflow-hidden rounded-[12px] bg-[#511419] px-5 py-9 text-center text-[#ECE4D8] shadow-[4px_4px_12px_rgba(32,6,8,0.28)]">
                  <BurgundyPaperGrainOverlay opacity={0.16} roundedClass="rounded-[12px]" />

                  <div className="relative z-10 flex flex-col items-center gap-5">
                    <h2
                      className="text-[20px] font-bold uppercase tracking-[0.05em] text-[#ECE4D8]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      Thông Tin Tiệc Cưới
                    </h2>

                    <div
                      className="flex flex-col items-center gap-3"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                    >
                      <p className="text-sm uppercase tracking-wider text-[#ECE4D8]">
                        Tiệc cưới sẽ diễn ra vào lúc
                      </p>
                      <div className="flex items-center gap-4 text-xs uppercase text-[#ECE4D8]/75">
                        <span>{formatTimeDigits(receptionEvent.time_range)}</span>
                        <span>{receptionWeekday}</span>
                      </div>

                      <div className="flex items-center justify-center gap-4 text-[#ECE4D8]">
                        <span
                          className="text-[42px] font-semibold leading-none"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                        >
                          {String(receptionParts.day).padStart(2, '0')}
                        </span>
                        <div className="h-[46px] w-px bg-[#ECE4D8]/45" />
                        <div className="flex flex-col items-start text-left uppercase">
                          <span className="text-xs tracking-wider">
                            Tháng {String(receptionParts.month).padStart(2, '0')}
                          </span>
                          <span className="text-xl">{receptionParts.year}</span>
                        </div>
                      </div>

                      <p className="text-xs uppercase tracking-[0.1em] text-[#ECE4D8]/70">
                        ({receptionEvent.lunar_date})
                      </p>

                      <div className="mt-2 flex items-center justify-center gap-8">
                        <div className="flex flex-col items-center">
                          <span className="text-[11px] uppercase tracking-wider text-[#ECE4D8]/70">
                            Đón khách
                          </span>
                          <span className="mt-0.5 text-lg font-medium text-[#ECE4D8]">
                            {formatTimeDigits(receptionEvent.time_range)}
                          </span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[11px] uppercase tracking-wider text-[#ECE4D8]/70">
                            Khung giờ
                          </span>
                          <span className="mt-0.5 text-sm font-medium text-[#ECE4D8]">
                            {receptionEvent.time_range}
                          </span>
                        </div>
                      </div>
                    </div>

                    <BurgundyCountdownAndCalendar
                      event={receptionEvent}
                      coupleFullTitle={`${wedding.groom_info.full_name} & ${wedding.bride_info.full_name}`}
                      showCountdown={sections.countdown}
                      countdownLabel={copy.title('countdown', 'Cùng đếm ngược')}
                    />

                    {sections.rsvp && (
                      <SmoothScrollLink
                        href="#so-luu-but"
                        className="mt-1 inline-flex items-center justify-center rounded-full bg-[#ECE4D8] px-6 py-2.5 text-sm font-semibold tracking-wide text-[#511419] shadow-md transition-transform hover:scale-[1.03]"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        XÁC NHẬN THAM DỰ
                      </SmoothScrollLink>
                    )}
                  </div>
                </ScrollReveal>
              </section>

              {/* 5. ĐỊA ĐIỂM TỔ CHỨC & DRESS CODE */}
              <div id="dia-diem" className="relative z-10 scroll-mt-6 overflow-x-clip">
                <BurgundyCastleWatermark className="left-1/2 top-[-2%] w-[155%] -translate-x-1/2" />

                {sections.map && (
                  <section className="relative z-10 flex w-full flex-col items-center px-6 pb-6 pt-9 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="flex flex-col items-center">
                      <h2
                        className="text-[19px] font-bold uppercase tracking-[0.04em] text-[#511419]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        Tiệc cưới sẽ tổ chức tại
                      </h2>
                      <p
                        className="mx-auto mt-2 max-w-[280px] text-xs font-semibold leading-snug text-[#511419] sm:text-sm"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        {receptionEvent.venue_name}
                      </p>
                      <p
                        className="mx-auto mt-1 max-w-[280px] text-[11px] leading-relaxed text-[#511419]/80"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        {receptionEvent.address_text || receptionEvent.address}
                      </p>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-4 w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#511419]/25 bg-[#FFFDF8] p-4 shadow-sm">
                      <p className="text-xs text-[#511419]/75">
                        Quý khách có thể mở bản đồ dẫn đường trực tiếp tới địa điểm tổ chức lễ tiệc.
                      </p>
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#511419] px-5 py-2 text-xs font-semibold text-[#ECE4D8] transition hover:scale-[1.03]"
                      >
                        <svg
                          className="h-3.5 w-3.5 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polygon points="3 11 22 2 13 21 11 13 3 11" />
                        </svg>
                        <span>Chỉ đường</span>
                      </a>
                    </ScrollReveal>
                  </section>
                )}

                {/* DRESS CODE */}
                {sections.dresscode && (
                  <section className="relative z-10 flex flex-col items-center gap-4 px-6 py-8 text-center">
                    <ScrollReveal ready={isIntroReady} variant="slide-up" className="flex flex-col items-center gap-4">
                      <div>
                        <h2
                          className="text-[20px] font-bold uppercase tracking-[0.05em] text-[#511419]"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                        >
                          {copy.title('dress_code', 'Dress Code')}
                        </h2>
                        <p
                          className="mt-1 text-xs text-[#511419]/80 sm:text-sm"
                          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                        >
                          {copy.dresscodeNote('Trang phục dự tiệc gợi ý')}
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
                        {dresscodeSwatches.map((swatch, idx) => (
                          <div key={`${swatch.name}-${idx}`} className="flex flex-col items-center gap-1.5">
                            <span
                              className="block h-10 w-10 rounded-full border border-[#511419]/20 shadow-md sm:h-11 sm:w-11"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span className="text-[11px] font-medium text-[#511419]/75">
                              {swatch.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollReveal>
                  </section>
                )}
              </div>

              {/* 6. THẺ ĐỎ ĐẬM 3: LỊCH TRÌNH NGÀY CƯỚI */}
              {sections.timeline && (
                <section
                  id="lich-trinh"
                  className="relative z-10 mx-auto my-4 w-[90%] max-w-[440px] scroll-mt-6"
                >
                  <VintagePeonyBranch
                    className="absolute -right-[14%] -top-[8%] z-20 w-[32%]"
                    factor={0.12}
                    durationSec={5.6}
                    delaySec={0.8}
                  />

                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative overflow-hidden rounded-[12px] bg-[#511419] px-6 py-9 text-[#ECE4D8] shadow-[4px_4px_12px_rgba(32,6,8,0.28)]">
                    <BurgundyPaperGrainOverlay opacity={0.16} roundedClass="rounded-[12px]" />

                    <div className="relative z-10 flex flex-col gap-6">
                      <h2
                        className="text-center text-[20px] font-bold uppercase tracking-[0.05em] text-[#ECE4D8]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {copy.title('timeline', 'Lịch Trình Ngày Cưới')}
                      </h2>

                      <ol
                        className="relative mx-auto grid w-full max-w-[380px] grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-x-5 gap-y-8"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                      >
                        {timelineItems.map((item, idx) => {
                          const badgeKind = resolveTimelineBadgeKind(idx, timelineItems.length);
                          const isFirst = idx === 0;
                          const isLast = idx === timelineItems.length - 1;

                          return (
                            <li key={`${item.time}-${idx}`} className="contents">
                              <span className="relative flex items-center justify-end gap-2.5 text-right text-[15px] tabular-nums tracking-wide text-[#ECE4D8]">
                                {badgeKind && <BurgundyTimelineIcon kind={badgeKind} />}
                                <span>{item.time}</span>
                              </span>

                              <span
                                aria-hidden="true"
                                className="relative flex items-center justify-center self-stretch"
                              >
                                <span
                                  className={`absolute left-1/2 w-px -translate-x-1/2 bg-[#ECE4D8]/40 ${
                                    isFirst ? 'top-1/2 -bottom-8' : isLast ? '-top-8 bottom-1/2' : '-top-8 -bottom-8'
                                  }`}
                                />
                                <span
                                  className="relative block h-2.5 w-2.5 rounded-full bg-[#ECE4D8]"
                                  style={{ boxShadow: '0 0 0 3px rgba(236, 228, 216, 0.16)' }}
                                />
                              </span>

                              <span className="text-left text-[13px] leading-snug text-[#ECE4D8]/85 sm:text-[14px]">
                                {item.title}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 7. SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
              {sections.rsvp && (
                <section id="so-luu-but" className="relative z-10 scroll-mt-6 pt-8">
                  <BurgundyParchmentBackdrop />
                  <div className="relative z-10">
                    <RsvpWishSection
                      weddingId={wedding.id}
                      initialWishes={wishes}
                      initialPagination={wishes_pagination}
                      defaultGuestName={resolvedGuestName}
                      defaultEventSide={resolvedSide ?? 'both'}
                      canSubmit={sections.can_submit_rsvp}
                      theme={theme}
                      styleCategory="minimalist"
                      sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút & Xác Nhận Tham Dự')}
                      singleColumn
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                </section>
              )}

              {/* 8. HỘP QUÀ MỪNG PHONG BÌ LẤP LÁNH & LỜI CẢM ƠN */}
              <div className="relative z-10 overflow-x-clip">
                <BurgundyCastleWatermark className="left-1/2 top-[6%] w-[155%] -translate-x-1/2" />

                {sections.bank_qr && wedding.bank_info.length > 0 && (
                  <section
                    id="hop-mung-cuoi"
                    className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 pb-8 pt-10 text-center"
                  >
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <h2
                        className="mb-2 text-[20px] font-bold uppercase tracking-[0.05em] text-[#511419]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        Hộp Quà Mừng
                      </h2>
                    </ScrollReveal>

                    <GiftBoxModal
                      bankInfo={wedding.bank_info}
                      theme={theme}
                      styleCategory="minimalist"
                      preferredSide={resolvedSide}
                      revealOnScroll
                      revealReady={isIntroReady}
                      renderTrigger={(openModal) => (
                        <BurgundyGiftEnvelopeTrigger onOpen={openModal} />
                      )}
                    />
                  </section>
                )}

                <footer className="relative z-10 flex flex-col items-center px-6 pb-12 pt-4 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <p
                      className="max-w-[420px] text-xs leading-relaxed text-[#511419]/85 sm:text-sm"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                    >
                      {copy.thankYou('Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!')}
                    </p>
                  </ScrollReveal>
                </footer>
              </div>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
