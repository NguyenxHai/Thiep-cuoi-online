'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { BurgundyCoverflowAlbum } from '@/components/wedding/BurgundyCoverflowAlbum';
import {
  BlackSatinBackdrop,
  LaceParchmentBackdrop,
  LaceTimelineIcon,
  WhiteLaceBorderFrame,
  WhiteLaceFloralSprig,
  WhiteLacePocketEnvelope,
} from '@/components/wedding/RenTheuTrangArtwork';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { RenTheuTrangLaceCover } from '@/components/wedding/SignatureBatch4Covers';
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

interface RenTheuTrangTemplateProps {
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
  { name: 'Đen Satin', hex: '#141619' },
  { name: 'Trắng Ren', hex: '#FFFFFF' },
  { name: 'Bạc Ánh Kim', hex: '#B0B5BC' },
  { name: 'Vàng Gold', hex: '#D4AF37' },
];

const DEFAULT_TIMELINE_ITEMS: TimelineItem[] = [
  { time: '17:30', title: 'Đón tiếp khách mời', description: 'Đón chào quan viên hai họ và ghi lại khoảnh khắc đẹp' },
  { time: '18:30', title: 'Nghi thức thành hôn', description: 'Khoảnh khắc trao nhẫn và hẹn ước trăm năm' },
  { time: '19:00', title: 'Khai tiệc mừng', description: 'Nâng ly chúc mừng hạnh phúc lứa đôi' },
  { time: '20:30', title: 'Tiễn khách & Cảm ơn', description: 'Gửi lời tri ân chân thành đến quý khách' },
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
  if (index === 0) return 'camera';
  if (index === 1) return 'cake';
  if (index === 2) return 'toast';
  return null;
}

/**
 * Khối Đếm ngược + Tờ lịch tháng phong cách Ren Thêu Trắng trên nền Đen Satin.
 */
function LaceCountdownAndCalendar({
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
      {/* Đồng hồ đếm ngược trực tiếp viền ren vàng kim */}
      {showCountdown && (
        <div className="mt-1 flex flex-col items-center">
          <p
            className="text-xs uppercase tracking-[0.2em] text-white/80"
            style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
          >
            {countdownLabel}
          </p>

          {!hasMounted ? (
            <p className="mt-2 text-sm text-white/80">Đang tính toán...</p>
          ) : countdown.status === 'upcoming' ? (
            <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-4">
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="flex min-w-[56px] flex-col items-center rounded-xl border border-white/40 bg-[#0E0F12]/80 px-2.5 py-2 shadow-inner"
                >
                  <span
                    className="text-xl font-semibold tabular-nums text-white sm:text-2xl"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                  >
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#D4AF37]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-white">
              {countdown.status === 'today_or_ongoing'
                ? 'Ngày trọng đại đang diễn ra!'
                : 'Hôn lễ đã diễn ra trọn vẹn'}
            </p>
          )}
        </div>
      )}

      {/* Tờ lịch tháng nền trắng ngà #F8F9FA viền ren nổi bật */}
      <div className="w-full max-w-[310px] overflow-hidden rounded-[16px] border-2 border-white/60 bg-[#F8F9FA] px-4 pb-4 pt-2.5 text-[#141619] shadow-2xl sm:max-w-[340px]">
        <div
          className="border-b border-[#141619]/20 py-1.5 text-center text-[24px] font-bold text-[#141619]"
          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
        >
          {calendar.monthLabel}
        </div>

        <div className="grid grid-cols-7 border-b border-[#141619]/30 py-1.5 text-center text-[10px] font-bold text-[#141619]/70">
          {calendar.weekdayHeaders.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1 px-0.5 py-2 text-center">
          {calendar.cells.map((cell, idx) => (
            <div key={idx} className="flex h-[32px] items-center justify-center">
              {cell.day === null ? null : cell.isWeddingDay ? (
                <div className="relative flex h-[30px] w-[32px] items-center justify-center">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 22"
                    className="absolute inset-0 h-full w-full drop-shadow-sm"
                    fill="#141619"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  <span className="relative z-10 text-[11px] font-bold text-[#D4AF37]">{cell.day}</span>
                </div>
              ) : (
                <span className="text-[12px] font-semibold text-[#141619]/85">{cell.day}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <a
        href={googleCalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center text-sm text-[#D4AF37] underline underline-offset-4 transition hover:text-white"
        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
      >
        Thêm vào lịch
      </a>
    </div>
  );
}

/**
 * Mẫu thiệp Ren Thêu - Trắng (Nền lụa satin đen, phong bì ren thêu trắng ôm ảnh cưới, khung ren đăng-ten quý phái).
 */
export function RenTheuTrangTemplate({
  payload,
  guestName,
  preferredSide = null,
}: RenTheuTrangTemplateProps) {
  const { wedding, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const coverHeroPhoto = resolveCuratedHeroPhoto(wedding.cover_image_url, PHOTO_SETS.drape.hero);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <RenTheuTrangLaceCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={wedding.groom_info.short_name}
          brideName={wedding.bride_info.short_name}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={coverHeroPhoto}
        />
      )}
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
          buildCuratedAlbumObjects('drape', { includeSoloPortraits: true }),
        );
        const heroPhotoUrl = resolveCuratedHeroPhoto(
          wedding.cover_image_url,
          PHOTO_SETS.drape.hero,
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
              className="relative isolate min-h-screen overflow-hidden text-[#FFFFFF]"
              style={{ backgroundColor: '#0D0E10' }}
            >
              <BlackSatinBackdrop />

              {/* 1. HEADER: Save The Date + Phong bì ren thêu ôm ảnh cưới */}
              <header
                id="mo-dau"
                className="relative z-10 flex scroll-mt-6 flex-col items-center overflow-x-clip px-6 pb-14 pt-12 text-center"
              >
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="relative z-10">
                  <p
                    className="text-[14px] font-semibold uppercase tracking-[0.25em] text-[#D4AF37] sm:text-[16px]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                  >
                    {copy.title('save_the_date', 'Wedding Invitation')}
                  </p>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={100} variant="scale-pop" className="relative z-10 mt-12 w-full sm:mt-14">
                  <WhiteLacePocketEnvelope
                    photoUrl={heroPhotoUrl}
                    altText={`Ảnh cưới ${coupleTitle}`}
                  />
                </ScrollReveal>

                {/* Tên cặp đôi font Serif lộng lẫy màu trắng tinh khôi */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="text-reveal" className="relative z-10 flex flex-col items-center">
                  <div className="mt-12 flex flex-col items-center gap-1.5 sm:mt-14">
                    <p
                      className="text-[clamp(34px,8vw,48px)] font-serif font-bold tracking-[0.03em] leading-tight text-[#FFFFFF] drop-shadow-[0_2px_12px_rgba(255,255,255,0.25)]"
                      style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", serif' }}
                    >
                      {wedding.groom_info.short_name}
                    </p>
                    <span
                      aria-hidden="true"
                      className="italic font-serif text-[28px] leading-none text-[#D4AF37]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                    >
                      &amp;
                    </span>
                    <p
                      className="text-[clamp(34px,8vw,48px)] font-serif font-bold tracking-[0.03em] leading-tight text-[#FFFFFF] drop-shadow-[0_2px_12px_rgba(255,255,255,0.25)]"
                      style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", serif' }}
                    >
                      {wedding.bride_info.short_name}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-3 text-xs tracking-widest text-[#D4AF37] uppercase">
                    <span className="h-px w-8 bg-[#D4AF37]/40" />
                    <span>{receptionEvent.solar_date}</span>
                    <span className="h-px w-8 bg-[#D4AF37]/40" />
                  </div>
                </ScrollReveal>
              </header>

              {/* 2. THẺ VIỀN REN 1: THÔNG TIN LỄ CƯỚI */}
              <section
                id="le-cuoi"
                className="relative z-10 mx-auto w-[90%] max-w-[440px] scroll-mt-6"
              >
                <WhiteLaceFloralSprig
                  className="absolute -right-[16%] top-[12%] z-20 w-[42%] sm:w-[46%]"
                  factor={0.14}
                  durationSec={6}
                  delaySec={0.4}
                />

                <WhiteLaceBorderFrame>
                  <div className="flex flex-col items-center gap-6 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal">
                      <h2
                        className="text-[21px] font-bold uppercase tracking-[0.12em] text-[#FFFFFF]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                      >
                        Thông Tin Lễ Cưới
                      </h2>
                    </ScrollReveal>

                    {/* Hai họ song song với đường kẻ dọc vàng kim */}
                    <div
                      className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-x-5 text-center text-[#FFFFFF]"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                    >
                      <ScrollReveal ready={isIntroReady} variant="slide-left" className="space-y-0.5">
                        <p className="text-[11px] text-[#D4AF37]">Ông Bà</p>
                        <p className="text-[13px] font-semibold">
                          {wedding.groom_info.father_name || 'Thân phụ Nhà Trai'}
                        </p>
                        <p className="text-[13px] font-semibold">
                          {wedding.groom_info.mother_name || 'Thân mẫu Nhà Trai'}
                        </p>
                        {wedding.groom_info.family_address && (
                          <p className="pt-1 text-[10px] leading-tight text-white/70">
                            {wedding.groom_info.family_address}
                          </p>
                        )}
                      </ScrollReveal>

                      <div className="h-[54px] w-px bg-[#D4AF37]/50" />

                      <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="space-y-0.5">
                        <p className="text-[11px] text-[#D4AF37]">Ông Bà</p>
                        <p className="text-[13px] font-semibold">
                          {wedding.bride_info.father_name || 'Thân phụ Nhà Gái'}
                        </p>
                        <p className="text-[13px] font-semibold">
                          {wedding.bride_info.mother_name || 'Thân mẫu Nhà Gái'}
                        </p>
                        {wedding.bride_info.family_address && (
                          <p className="pt-1 text-[10px] leading-tight text-white/70">
                            {wedding.bride_info.family_address}
                          </p>
                        )}
                      </ScrollReveal>
                    </div>

                    <ScrollReveal ready={isIntroReady} variant="scale-pop" className="flex w-full flex-col items-center gap-6">
                      <p
                        className="text-xs sm:text-sm uppercase tracking-[0.14em] text-white/90"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                      >
                        Trân trọng báo tin lễ thành hôn của con chúng tôi
                      </p>

                      <div className="flex w-full flex-col items-center gap-1.5 text-center">
                        <h3
                          className="text-[32px] sm:text-[38px] font-semibold leading-tight text-[#FFFFFF] tracking-[0.02em]"
                          style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", serif' }}
                        >
                          {wedding.groom_info.full_name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
                          {wedding.groom_info.birth_order || 'TRƯỞNG NAM'}
                        </p>
                        <span
                          className="italic font-serif text-[24px] leading-none text-[#D4AF37] my-1"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                        >
                          &amp;
                        </span>
                        <h3
                          className="text-[32px] sm:text-[38px] font-semibold leading-tight text-[#FFFFFF] tracking-[0.02em]"
                          style={{ fontFamily: 'var(--font-cormorant), var(--font-playfair), "Times New Roman", serif' }}
                        >
                          {wedding.bride_info.full_name}
                        </h3>
                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
                          {wedding.bride_info.birth_order || 'ÚT NỮ'}
                        </p>
                      </div>

                      <div className="w-full max-w-[260px] rounded-full border border-white/60 bg-[#1E2026] px-4 py-1.5 text-xs text-white shadow-md">
                        Thân mời <span className="font-semibold text-[#D4AF37]">{resolvedGuestName}</span>
                      </div>

                      {/* Khối ngày giờ cử hành nghi lễ */}
                      <div
                        className="flex flex-col items-center gap-3 pt-1"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                      >
                        <p className="text-xs uppercase tracking-[0.14em] text-white/80">
                          {ceremonyEvent.ceremony_name}
                        </p>
                        <div className="flex items-center gap-5 text-xs uppercase tracking-wider text-white/80">
                          <span>Vào lúc {formatTimeDigits(ceremonyEvent.time_range)}</span>
                          <span>{ceremonyWeekday}</span>
                        </div>

                        <div className="flex items-center justify-center gap-4 text-white">
                          <span
                            className="text-[42px] font-bold leading-none text-white"
                            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                          >
                            {String(ceremonyParts.day).padStart(2, '0')}
                          </span>
                          <div className="h-[46px] w-px bg-[#D4AF37]/60" />
                          <div className="flex flex-col items-start text-left text-sm uppercase tracking-wider text-white/90">
                            <span>Tháng {String(ceremonyParts.month).padStart(2, '0')}</span>
                            <span>{ceremonyParts.year}</span>
                          </div>
                        </div>

                        <p className="text-xs uppercase tracking-[0.1em] text-white/70">
                          ({ceremonyEvent.lunar_date})
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>
                </WhiteLaceBorderFrame>
              </section>

              {/* 2B. CÂU CHUYỆN TÌNH YÊU (KHI ĐƯỢC TÙY CHỈNH) */}
              {sections.love_story && copy.hasCustomStory && (
                <section className="relative z-10 mx-auto my-6 w-[90%] max-w-[440px] rounded-2xl border border-white/25 bg-[#141619]/90 px-6 py-6 text-center text-white shadow-lg">
                  <h2
                    className="text-[18px] font-bold uppercase tracking-[0.08em] text-[#D4AF37]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                  >
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/85">
                    {copy.story('')}
                  </p>
                </section>
              )}

              {/* 3. ALBUM ẢNH PHỐI CẢNH 3D */}
              {sections.album && curatedAlbum.length > 0 && (
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative z-10 overflow-x-clip py-4">
                  <BurgundyCoverflowAlbum photos={curatedAlbum} title="Album Ảnh Cưới" />
                </ScrollReveal>
              )}

              {/* 4. THẺ VIỀN REN 2: THÔNG TIN TIỆC CƯỚI + ĐẾM NGƯỢC + LỊCH TIM */}
              <section
                id="tiec-cuoi"
                className="relative z-10 mx-auto mb-4 w-[90%] max-w-[440px] scroll-mt-6"
              >
                <WhiteLaceFloralSprig
                  className="absolute -left-[16%] top-[6%] z-20 w-[40%] -scale-x-100"
                  factor={0.14}
                  durationSec={6.5}
                  delaySec={0.5}
                />

                <WhiteLaceBorderFrame>
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="flex flex-col items-center gap-5 text-center">
                    <h2
                      className="text-[21px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                    >
                      Thông Tin Tiệc Cưới
                    </h2>

                    <div
                      className="flex flex-col items-center gap-3"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                    >
                      <p className="text-sm uppercase tracking-wider text-white">
                        Tiệc cưới sẽ diễn ra vào lúc
                      </p>
                      <div className="flex items-center gap-4 text-xs uppercase text-white/80">
                        <span>{formatTimeDigits(receptionEvent.time_range)}</span>
                        <span>{receptionWeekday}</span>
                      </div>

                      <div className="flex items-center justify-center gap-4 text-white">
                        <span
                          className="text-[42px] font-bold leading-none text-white"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                        >
                          {String(receptionParts.day).padStart(2, '0')}
                        </span>
                        <div className="h-[46px] w-px bg-[#D4AF37]/60" />
                        <div className="flex flex-col items-start text-left uppercase text-white/90">
                          <span className="text-xs tracking-wider">
                            Tháng {String(receptionParts.month).padStart(2, '0')}
                          </span>
                          <span className="text-xl">{receptionParts.year}</span>
                        </div>
                      </div>

                      <p className="text-xs uppercase tracking-[0.1em] text-white/70">
                        ({receptionEvent.lunar_date})
                      </p>

                      <div className="mt-2 flex items-center justify-center gap-8">
                        <div className="flex flex-col items-center">
                          <span className="text-[11px] uppercase tracking-wider text-[#D4AF37]">
                            Đón khách
                          </span>
                          <span className="mt-0.5 text-lg font-medium text-white">
                            {formatTimeDigits(receptionEvent.time_range)}
                          </span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[11px] uppercase tracking-wider text-[#D4AF37]">
                            Khung giờ
                          </span>
                          <span className="mt-0.5 text-sm font-medium text-white">
                            {receptionEvent.time_range}
                          </span>
                        </div>
                      </div>
                    </div>

                    <LaceCountdownAndCalendar
                      event={receptionEvent}
                      coupleFullTitle={`${wedding.groom_info.full_name} & ${wedding.bride_info.full_name}`}
                      showCountdown={sections.countdown}
                      countdownLabel={copy.title('countdown', 'Cùng đếm ngược')}
                    />

                    {sections.rsvp && (
                      <SmoothScrollLink
                        href="#so-luu-but"
                        className="mt-2 inline-flex items-center justify-center rounded-full border-2 border-white bg-white px-7 py-2.5 text-sm font-bold tracking-wider text-[#141619] shadow-lg transition-transform hover:scale-[1.03]"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                      >
                        XÁC NHẬN THAM DỰ
                      </SmoothScrollLink>
                    )}
                  </ScrollReveal>
                </WhiteLaceBorderFrame>
              </section>

              {/* 5. ĐỊA ĐIỂM TỔ CHỨC & DRESS CODE */}
              <div id="dia-diem" className="relative z-10 scroll-mt-6 overflow-x-clip">
                {sections.map && (
                  <section className="relative z-10 flex w-full flex-col items-center px-6 pb-6 pt-9 text-center">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="flex flex-col items-center">
                      <h2
                        className="text-[20px] font-bold uppercase tracking-[0.06em] text-[#FFFFFF]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                      >
                        Tiệc Cưới Sẽ Tổ Chức Tại
                      </h2>
                      <p
                        className="mx-auto mt-2 max-w-[280px] text-xs font-semibold leading-snug text-[#D4AF37] sm:text-sm"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                      >
                        {receptionEvent.venue_name}
                      </p>
                      <p
                        className="mx-auto mt-1 max-w-[280px] text-[11px] leading-relaxed text-white/80"
                        style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                      >
                        {receptionEvent.address_text || receptionEvent.address}
                      </p>
                    </ScrollReveal>

                    <ScrollReveal ready={isIntroReady} variant="slide-up" className="mt-4 w-full max-w-[340px] overflow-hidden rounded-2xl border border-white/40 bg-[#16181C] p-4 shadow-lg">
                      <p className="text-xs text-white/80">
                        Quý khách có thể mở bản đồ dẫn đường trực tiếp tới địa điểm tổ chức lễ tiệc.
                      </p>
                      <a
                        href={resolveMapsDirectionUrl(receptionEvent)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-full border border-white bg-white px-5 py-2 text-xs font-bold text-[#141619] transition hover:scale-[1.03]"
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
                          className="text-[21px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                        >
                          {copy.title('dress_code', 'Dress Code')}
                        </h2>
                        <p
                          className="mt-1 text-xs text-white/80 sm:text-sm"
                          style={{ fontFamily: 'var(--font-lora), "Times New Roman", serif' }}
                        >
                          {copy.dresscodeNote('Tone màu trang phục dạ tiệc hài hòa và trang trọng')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-5 pt-1">
                        {dresscodeSwatches.map((color, idx) => (
                          <div key={`${color.name}-${idx}`} className="flex flex-col items-center gap-2">
                            <span
                              className="h-11 w-11 rounded-full shadow-[0_4px_12px_rgba(255,255,255,0.2)] ring-2 ring-white/80"
                              style={{ backgroundColor: color.hex }}
                            />
                            <span className="text-[11px] font-medium tracking-wide text-white/90">
                              {color.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollReveal>
                  </section>
                )}
              </div>

              {/* 6. LỊCH TRÌNH NGÀY CƯỚI */}
              {sections.timeline && (
                <section
                  id="lich-trinh"
                  className="relative z-10 mx-auto w-[90%] max-w-[440px] scroll-mt-6 py-8"
                >
                  <WhiteLaceBorderFrame>
                    <div className="flex flex-col items-center gap-7 text-center">
                      <ScrollReveal ready={isIntroReady} variant="text-reveal" className="space-y-1">
                        <h2
                          className="text-[21px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                        >
                          {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                        </h2>
                        <p className="text-xs text-white/80">
                          Timeline chi tiết ngày trọng đại của chúng mình
                        </p>
                      </ScrollReveal>

                      <div className="relative flex w-full flex-col gap-6 pl-2">
                        <div className="absolute bottom-4 left-[23px] top-4 w-px bg-white/40" />

                        {timelineItems.map((item, idx) => {
                          const badgeKind = resolveTimelineBadgeKind(idx, timelineItems.length);
                          return (
                            <ScrollReveal key={`${item.time}-${idx}`} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative flex items-center gap-4 text-left">
                              <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/60 bg-[#141619] shadow-md">
                                {badgeKind ? (
                                  <LaceTimelineIcon kind={badgeKind} />
                                ) : (
                                  <span
                                    className="text-xs font-semibold text-[#D4AF37]"
                                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                                  >
                                    0{idx + 1}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold tracking-wider text-[#D4AF37]">
                                  {item.time}
                                </span>
                                <span className="text-sm font-medium text-white">
                                  {item.title}
                                </span>
                                {item.description && (
                                  <span className="text-[11px] text-white/70">
                                    {item.description}
                                  </span>
                                )}
                              </div>
                            </ScrollReveal>
                          );
                        })}
                      </div>
                    </div>
                  </WhiteLaceBorderFrame>
                </section>
              )}

              {/* 7. HỘP QUÀ MỪNG CƯỚI (HỘP QUÀ REN) */}
              {sections.bank_qr && wedding.bank_info.length > 0 && (
                <section
                  id="hop-mung-cuoi"
                  className="relative z-10 flex scroll-mt-6 flex-col items-center px-6 py-10 text-center"
                >
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative z-10 flex flex-col items-center gap-3">
                    <h2
                      className="text-[21px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                    >
                      Hộp Quà Mừng
                    </h2>
                    <p className="max-w-[340px] text-xs leading-relaxed text-white/80">
                      Sự hiện diện và lời chúc phúc của quý khách là niềm vinh hạnh lớn nhất của hai gia đình chúng tôi.
                    </p>
                    <div className="mt-2">
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory="modern"
                        preferredSide={resolvedSide}
                        revealOnScroll
                        revealReady={isIntroReady}
                      />
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 8. SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
              {sections.rsvp && (
                <section
                  id="so-luu-but"
                  className="relative z-10 scroll-mt-6 px-4 py-10 sm:px-6"
                >
                  <div className="relative mx-auto max-w-[500px]">
                    <LaceParchmentBackdrop />
                    <div className="relative z-10 p-5 sm:p-7">
                      <RsvpWishSection
                        weddingId={wedding.id}
                        initialWishes={wishes}
                        initialPagination={wishes_pagination}
                        defaultGuestName={resolvedGuestName}
                        defaultEventSide={resolvedSide ?? 'both'}
                        canSubmit={sections.can_submit_rsvp}
                        theme={theme}
                        styleCategory="modern"
                        sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút & Xác Nhận Tham Dự')}
                        revealOnScroll
                        revealReady={isIntroReady}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* 9. CHÂN TRANG & LỜI CẢM ƠN */}
              <footer className="relative z-10 flex flex-col items-center gap-2 px-6 pb-14 pt-8 text-center text-white">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="flex flex-col items-center gap-2">
                  <p
                    className="text-xl font-medium sm:text-2xl"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", serif' }}
                  >
                    {copy.thankYou('Cảm ơn quý khách đã chung vui cùng chúng tôi')}
                  </p>
                  <p className="text-xs tracking-widest text-[#D4AF37] uppercase">
                    {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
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
