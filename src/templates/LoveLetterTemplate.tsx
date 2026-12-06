'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import {
  CandlelitDinnerTableSketch,
  ChampagnePopSketch,
  ClinkingGlassesEmblem,
  CrimsonRibbonLoopSvg,
  FingerprintHeartStamp,
  HandDrawnRibbonDivider,
  LoveLetterStringLights,
} from '@/components/wedding/LoveLetterArtwork';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { useWeddingCalendar } from '@/hooks/useWeddingCalendar';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { TimelineItem, WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumPhotos } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface LoveLetterTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

interface BurstHeartItem {
  id: number;
  leftPct: number;
  hx: string;
  hxEnd: string;
  hr: string;
  hrEnd: string;
  color: string;
  size: number;
}

const WEEKDAY_VN = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

const EDITORIAL_DEFAULT_PHOTOS = [...PHOTO_SETS.drape.portraits];

const DEFAULT_TIMELINE: TimelineItem[] = [
  { time: '10:30', title: 'Đến với cuộc hẹn lãng mạn' },
  { time: '11:30', title: 'Nghi lễ thành hôn' },
  { time: '12:30', title: 'Tiệc cưới, cảm ơn đã đến' },
];

function formatDotDate(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${year}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
}

function formatFullVnDateLine(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${WEEKDAY_VN[dow] ?? 'Thứ Bảy'}, ${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
}

function resolveGoogleMapLink(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  )}`;
}

function LoveLetterCalendarSection({ event }: { event: WeddingEventDetail }) {
  const calendar = useWeddingCalendar(event.solar_date);
  const { hour, minute } = extractStartTime(event.time_range);
  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  return (
    <section id="thoi-gian" className="scroll-mt-6 px-6 py-12 text-center">
      <ScrollReveal variant="text-reveal">
        <h2
          className="text-[34px] italic leading-tight text-[#980404]"
          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
        >
          Time
        </h2>
        <p className="mt-3 text-sm font-medium text-[#424242]">
          {formatFullVnDateLine(event.solar_date)}
        </p>
        <p className="mt-1 text-xs text-[#666666]">
          {event.lunar_date} · {formattedTime}
        </p>
      </ScrollReveal>

      {/* Lịch tháng tối giản với dấu vân tay trái tim đỏ đóng ngay ngày cưới */}
      <ScrollReveal delayMs={100} variant="scale-pop">
        <div className="mx-auto mt-6 max-w-[330px]">
          <p
            className="mb-3 text-base font-medium text-[#424242]"
            style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
          >
            {calendar.monthLabel}
          </p>

          <div className="grid grid-cols-7 gap-y-2 text-center text-[11px] font-medium text-[#888888]">
            {calendar.weekdayHeaders.map((wd) => (
              <div key={wd}>{wd}</div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-y-2.5 text-center">
            {calendar.cells.map((cell, idx) => (
              <div key={idx} className="flex h-9 items-center justify-center">
                {cell.day === null ? null : cell.isWeddingDay ? (
                  <div className="relative flex h-9 w-10 items-center justify-center">
                    <FingerprintHeartStamp />
                    <span
                      className="absolute text-[12px] font-bold text-[#980404]"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                    >
                      {cell.day}
                    </span>
                  </div>
                ) : (
                  <span
                    className="text-[13px] text-[#666666]"
                    style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                  >
                    {cell.day}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

/**
 * Mẫu Thiệp Thư Tình Đôi Ta:
 * - Cánh cửa mở hai bên màu vàng rêu chấm bi (#A09161) kèm con dấu sáp kem nổi và nút Mở thiệp vàng cát (#F0D497).
 * - Nền giấy kem ấm (#F8EFE8) xen kẽ dải giấy xanh olive dịu (#EDEAD8), minh họa cô dâu chú rể rót rượu,
 *   bàn tiệc nến vẽ tay, dấu vân tay trái tim trên lịch, đường cong chấm đỏ lịch trình, lời chúc trôi nổi và nút Bắn tim.
 */
export function LoveLetterTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LoveLetterTemplateProps) {
  const { wedding, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [showFloatingWishes, setShowFloatingWishes] = useState(true);
  const [wishTick, setWishTick] = useState(0);
  const [cheersCount, setCheersCount] = useState(0);
  const [burstHearts, setBurstHearts] = useState<BurstHeartItem[]>([]);
  const heartIdRef = useRef(1);

  useEffect(() => {
    if (!showFloatingWishes || wishes.length <= 2) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setWishTick((prev) => (prev + 1) % wishes.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [showFloatingWishes, wishes.length]);

  const primaryAlbumUrls = useMemo(
    () => resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, EDITORIAL_DEFAULT_PHOTOS),
    [sorted_album, wedding.cover_image_url],
  );

  const photoUrlAt = (idx: number) => {
    return primaryAlbumUrls[idx % primaryAlbumUrls.length] ?? PHOTO_SETS.drape.hero;
  };

  const triggerHeartBurst = () => {
    setCheersCount((c) => c + 1);
    const palette = ['#D4382C', '#980404', '#E57373', '#C9A24A'];
    const spawned: BurstHeartItem[] = Array.from({ length: 8 }).map((_, idx) => ({
      id: heartIdRef.current++,
      leftPct: 18 + Math.random() * 64,
      hx: `${(Math.random() * 34 - 17).toFixed(0)}px`,
      hxEnd: `${(Math.random() * 58 - 29).toFixed(0)}px`,
      hr: `${(Math.random() * 30 - 15).toFixed(0)}deg`,
      hrEnd: `${(Math.random() * 44 - 22).toFixed(0)}deg`,
      color: palette[idx % palette.length] ?? '#D4382C',
      size: 16 + (idx % 3) * 5,
    }));

    setBurstHearts((prev) => [...prev.slice(-24), ...spawned]);
    window.setTimeout(() => {
      const spawnedIds = new Set(spawned.map((h) => h.id));
      setBurstHearts((prev) => prev.filter((h) => !spawnedIds.has(h.id)));
    }, 1850);
  };

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened, isIntroReady }) => {
        const dotDate = formatDotDate(primaryEvent.solar_date);
        const copy = resolveWeddingCopy(wedding);
        const dresscodeSwatches = copy.dresscodeSwatches([]);
        const customDresscodeNote = copy.dresscodeNote('');
        const albumHeading = copy.title('album', '');
        const timelineHeading = copy.title('timeline', '');
        const timelineItems = copy.timelineItems(DEFAULT_TIMELINE);
        const groomInitial = (wedding.groom_info.short_name.trim()[0] || 'A').toUpperCase();
        const brideInitial = (wedding.bride_info.short_name.trim()[0] || 'D').toUpperCase();
        const bubbleWishes =
          wishes.length <= 2
            ? wishes
            : [
                wishes[wishTick % wishes.length]!,
                wishes[(wishTick + 1) % wishes.length]!,
              ];

        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Save the Date' },
          { id: 'loi-moi', label: 'Lời mời & Cặp đôi' },
          ...(sections.album ? [{ id: 'album-anh', label: 'Khoảnh khắc' }] : []),
          { id: 'thoi-gian', label: 'Thời gian & Lịch tim' },
          ...(sections.timeline ? [{ id: 'lich-trinh', label: 'Lịch trình ngày cưới' }] : []),
          ...(sections.map ? [{ id: 'dia-diem', label: 'Địa điểm tổ chức' }] : []),
          ...(sections.rsvp ? [{ id: 'so-luu-but', label: 'Xác nhận & Lưu bút' }] : []),
        ];

        return (
          <AutoScrollController
            active={isOpened && isIntroReady && isAutoScrolling}
            onUserInterrupt={() => setIsAutoScrolling(false)}
          >
            <DesktopSplitInvitationLayout
              groomShortName={wedding.groom_info.short_name}
              brideShortName={wedding.bride_info.short_name}
              solarDate={primaryEvent.solar_date}
              lunarDate={primaryEvent.lunar_date}
              timeRange={primaryEvent.time_range}
              ceremonyName={primaryEvent.ceremony_name}
              sections={tocSections}
              theme={theme}
            >
              <div className="relative overflow-x-clip bg-[#F8EFE8] pb-24 text-[#424242]">
                {/* Lớp trái tim bay lên khi khách bấm Bắn tim */}
                {burstHearts.length > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
                  >
                    {burstHearts.map((heart) => (
                      <svg
                        key={heart.id}
                        viewBox="0 0 24 22"
                        fill={heart.color}
                        className="absolute bottom-20"
                        style={
                          {
                            left: `${heart.leftPct}%`,
                            width: `${heart.size}px`,
                            height: `${heart.size}px`,
                            '--hx': heart.hx,
                            '--hx-end': heart.hxEnd,
                            '--hr': heart.hr,
                            '--hr-end': heart.hrEnd,
                            animation: 'zen-heart-pop-up 1.75s ease-out forwards',
                          } as CSSProperties
                        }
                      >
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    ))}
                  </div>
                )}

                {/* 1. HEADER: Dây đèn cổ tích + Save the Date + Minh họa rót rượu dễ thương */}
                <header id="mo-dau" className="scroll-mt-6 px-4 pb-8 pt-1 text-center">
                  <LoveLetterStringLights />

                  <div
                    className="mt-2"
                    style={
                      isIntroReady
                        ? { animation: 'zen-fade-up 1.2s ease-out both' }
                        : { opacity: 0 }
                    }
                  >
                    <h1
                      className="text-[46px] italic leading-tight text-[#424242] sm:text-[54px]"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('save_the_date', 'Save the Date')}
                    </h1>
                    <p className="mt-1 text-sm font-medium tracking-wide text-[#424242]">
                      {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
                    </p>
                    <p className="mt-0.5 text-xs tracking-widest text-[#666666]">{dotDate}</p>
                  </div>

                  {/* Tranh minh họa cô dâu chú rể rót rượu hòa nền kem tự nhiên */}
                  <div
                    className="relative mx-auto mt-3 max-w-[350px] bg-[#F8EFE8]"
                    style={{ animation: 'dr-float 5.5s ease-in-out infinite' }}
                  >
                    <img
                      src="/assets/templates/love-letter-couple.jpg"
                      alt={`Minh họa ${wedding.groom_info.short_name} và ${wedding.bride_info.short_name}`}
                      className="mx-auto aspect-square w-full object-contain mix-blend-multiply"
                      style={{
                        filter: 'brightness(1.06) contrast(1.06)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 84% 84% at 50% 50%, #000 66%, transparent 100%)',
                        maskImage:
                          'radial-gradient(ellipse 84% 84% at 50% 50%, #000 66%, transparent 100%)',
                      }}
                    />
                  </div>

                  <div
                    className="mt-2"
                    style={
                      isIntroReady
                        ? { animation: 'zen-fade-up 1.2s ease-out 0.25s both' }
                        : { opacity: 0 }
                    }
                  >
                    <p
                      className="text-[34px] italic leading-none text-[#424242]"
                      style={{ fontFamily: 'var(--font-dancing-script), "Times New Roman", Times, serif' }}
                    >
                      Happy Wedding
                    </p>
                    <p className="mt-2 text-xs text-[#666666]">{copy.heroInvite('Mời bạn đến chung vui~')}</p>
                  </div>

                  <div className="mt-5">
                    <HandDrawnRibbonDivider />
                  </div>
                </header>

                {/* 2. INVITATION & BÀN TIỆC NẾN LÃNG MẠN */}
                <section id="loi-moi" className="scroll-mt-6 px-6 py-8 text-center">
                  <ScrollReveal variant="text-reveal">
                    <h2
                      className="text-[34px] italic text-[#980404]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      Invitation
                    </h2>
                    <div className="mt-3">
                      <ClinkingGlassesEmblem />
                    </div>
                  </ScrollReveal>

                  <ScrollReveal delayMs={100} variant="slide-up">
                    <div className="mx-auto mt-4 max-w-xs space-y-1.5 text-xs leading-relaxed text-[#555555]">
                      <p>Lấy tình yêu làm tên, lấy cả đời làm hẹn</p>
                      <p>Trân trọng kính mời quý vị chứng kiến khoảnh khắc trọng đại</p>
                      <p>Một mái nhà, hai trái tim, năm tháng bình yên</p>
                      <p>Mong cùng người thân, bạn bè dự tiệc cưới lãng mạn này</p>
                    </div>

                    <div className="mx-auto mt-5 inline-block rounded-full border border-[#980404]/25 bg-[#FFFBF7] px-5 py-1.5 text-xs text-[#424242] shadow-xs">
                      Thân mời <span className="font-semibold text-[#980404]">{resolvedGuestName}</span>
                    </div>

                    {/* Chú rể - Cô dâu */}
                    <div className="mx-auto mt-7 grid max-w-[340px] grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#980404]">Chú rể:</p>
                        <p
                          className="mt-0.5 text-xl font-medium text-[#424242]"
                          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                        >
                          {wedding.groom_info.short_name}
                        </p>
                      </div>
                      <span className="h-7 w-px bg-[#980404]/25" />
                      <div>
                        <p className="text-xs font-medium text-[#980404]">Cô dâu:</p>
                        <p
                          className="mt-0.5 text-xl font-medium text-[#424242]"
                          style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                        >
                          {wedding.bride_info.short_name}
                        </p>
                      </div>
                    </div>

                    <p className="mt-6 text-xs tracking-wide text-[#666666]">
                      {copy.quote('With you, every moment is sweet.')}
                    </p>
                  </ScrollReveal>

                  {/* Ảnh chân dung cặp đôi đứng sau bàn tiệc vẽ tay */}
                  <ScrollReveal delayMs={150} variant="scale-pop">
                    <div className="mx-auto mt-8 flex max-w-[380px] flex-col items-center">
                      <div className="w-[240px] overflow-hidden rounded-t-[120px] border-4 border-white bg-white shadow-md">
                        <img
                          src={photoUrlAt(0)}
                          alt={wedding.groom_info.short_name}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover"
                        />
                      </div>
                      <CandlelitDinnerTableSketch />
                    </div>
                  </ScrollReveal>
                </section>

                {/* 3. KHUNG ẢNH CHỮ NHẬT & THƠ TÌNH + CHAI SÂM PANH */}
                <section className="px-6 py-8 text-center">
                  <ScrollReveal variant="slide-up">
                    <div className="mx-auto max-w-[340px] border-8 border-white bg-white shadow-md">
                      <img
                        src={photoUrlAt(1)}
                        alt="Khoảnh khắc ngọt ngào"
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 text-xs tracking-widest text-[#666666]">Happy Wedding</p>

                    {sections.love_story && (
                      <div className="mx-auto mt-6 max-w-xs space-y-1.5 text-xs leading-relaxed text-[#555555]">
                        {copy.title('our_story', '') && (
                          <p
                            className="mb-2 text-base italic font-semibold text-[#980404]"
                            style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                          >
                            {copy.title('our_story', '')}
                          </p>
                        )}
                        {copy.hasCustomStory ? (
                          <p>{copy.story('')}</p>
                        ) : (
                          <>
                            <p>Thời gian trôi nhẹ, tình yêu lớn dần</p>
                            <p>Không cần những câu chuyện ồn ào</p>
                            <p>Chỉ mong một mái ấm, hai người, bốn mùa ba bữa cơm</p>
                            <p>Trong những ngày bình dị, mãi mãi yêu nhau</p>
                          </>
                        )}
                      </div>
                    )}
                  </ScrollReveal>

                  {/* Khối thơ tình trên nền giấy nháp kem kèm chai sâm panh */}
                  <ScrollReveal delayMs={120} variant="slide-up">
                    <div className="mx-auto mt-10 max-w-[380px] rounded-2xl border border-[#424242]/10 bg-[#FCF7F2] px-5 py-8 shadow-sm">
                      <div className="space-y-1.5 text-xs leading-relaxed text-[#555555]">
                        <p>Giữa biển người, ta gặp nhau giữa phố đông</p>
                        <p>Phần đời còn lại, muốn cùng em ngắm mỗi hoàng hôn</p>
                        <p>Nghe gió chiều lướt qua rừng cây</p>
                        <p>Kể cho nhau nghe những dịu dàng nhỏ bé</p>
                      </div>

                      <div className="mt-6 flex items-end justify-between px-2">
                        <ChampagnePopSketch />
                        <div className="pb-4 text-right">
                          <div className="ml-auto mb-2 h-px w-8 -rotate-45 bg-[#424242]" />
                          <p className="text-xs font-semibold tracking-wider text-[#424242]">
                            {groomInitial}+{brideInitial}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#666666]">{dotDate}</p>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                </section>

                {/* 4. DẢI NỀN XANH OLIVE DỊU (#EDEAD8) XẾP 3 BỨC ẢNH CƯỚI */}
                {sections.album && (
                  <section id="album-anh" className="relative scroll-mt-6 bg-[#EDEAD8] px-6 py-12 text-center">
                    {albumHeading && (
                      <h2
                        className="mb-6 text-[30px] italic text-[#980404]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {albumHeading}
                      </h2>
                    )}
                    <div className="mx-auto flex max-w-[340px] flex-col gap-5">
                      {[0, 1, 2].map((idx) => (
                        <ScrollReveal key={idx} delayMs={idx * 90} variant="scale-pop">
                          <div className="overflow-hidden rounded-sm border-[6px] border-white bg-white shadow-md">
                            <img
                              src={photoUrlAt(idx + 2)}
                              alt={`Ảnh cưới ${idx + 1}`}
                              loading="lazy"
                              className="aspect-[16/10] w-full object-cover"
                            />
                          </div>
                        </ScrollReveal>
                      ))}
                    </div>

                    <div className="mx-auto mt-5 flex max-w-[340px] justify-end pr-2">
                      <CrimsonRibbonLoopSvg className="h-16 w-20" />
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#555555]">
                      Sáng ngắm sương, chiều ngắm nắng, bên cạnh luôn là em
                    </p>
                  </section>
                )}

                {/* 5. LỊCH THÁNG VỚI DẤU VÂN TAY TRÁI TIM ĐỎ */}
                <LoveLetterCalendarSection event={primaryEvent} />

                {/* 6. LỊCH TRÌNH ĐƯỜNG NÉT ĐỨT CONG ĐỎ KÈM ẢNH ĐỨNG */}
                {sections.timeline && (
                  <section id="lich-trinh" className="scroll-mt-6 px-5 py-10">
                    {timelineHeading && (
                      <h2
                        className="mb-6 text-center text-[30px] italic text-[#980404]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {timelineHeading}
                      </h2>
                    )}
                    <div className="mx-auto grid max-w-[400px] grid-cols-[1.05fr_0.95fr] items-center gap-4">
                      {/* Cột trái: Đường cong nét đứt đỏ với tim đỏ & mốc giờ */}
                      <div className="relative py-2 pl-2">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 60 280"
                          fill="none"
                          className="pointer-events-none absolute left-1 top-2 h-[92%] w-10"
                        >
                          <path
                            d="M16 10 Q48 80 18 148 Q-6 210 24 260"
                            stroke="#980404"
                            strokeWidth="1.4"
                            strokeDasharray="4 4"
                          />
                          <path
                            d="M24 268 C21 264 15 265 15 269 C15 273 24 278 24 278 C24 278 33 273 33 269 C33 265 27 264 24 268 Z"
                            fill="#980404"
                          />
                        </svg>

                        <ol className="relative z-10 space-y-12 pl-7">
                          {timelineItems.map((item, idx) => (
                            <li key={`${item.time}-${idx}`} className="text-left">
                              <p className="text-xs font-bold text-[#980404]">{item.time}</p>
                              <p className="mt-0.5 text-xs font-medium text-[#424242]">
                                {item.title}
                              </p>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Cột phải: Bức ảnh đứng cạnh lịch trình */}
                      <ScrollReveal variant="slide-right">
                        <div className="overflow-hidden rounded-xl border-4 border-white bg-white shadow-md">
                          <img
                            src={photoUrlAt(3)}
                            alt="Chân dung cô dâu chú rể"
                            loading="lazy"
                            className="aspect-[3/4] w-full object-cover"
                          />
                        </div>
                      </ScrollReveal>
                    </div>
                  </section>
                )}

                {/* 7. ADDRESS & NÚT MỞ BẢN ĐỒ NHÚN NHẸ */}
                {sections.map && (
                  <section id="dia-diem" className="scroll-mt-6 px-6 py-10 text-center">
                    <ScrollReveal variant="text-reveal">
                      <h2
                        className="text-[34px] italic text-[#980404]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        Address
                      </h2>
                    </ScrollReveal>

                    <div className="mx-auto mt-5 max-w-[300px] overflow-hidden rounded-2xl border border-[#424242]/15 bg-[#EDEAD8]/70 p-4 shadow-sm">
                      <div className="relative flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-black/5 bg-[#E7ECE2] px-4 py-4">
                        <p className="max-w-[235px] text-xs font-semibold leading-snug text-[#2A3A29]">
                          {primaryEvent.venue_name}
                        </p>
                        <p className="mt-1 max-w-[235px] text-[10.5px] leading-relaxed text-[#425241]/85">
                          {primaryEvent.address_text || primaryEvent.address}
                        </p>
                        <a
                          href={resolveGoogleMapLink(primaryEvent)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-[#424242] shadow-md transition hover:scale-105"
                          style={{ animation: 'zen-bounce-soft 4s ease-in-out infinite' }}
                        >
                          Mở bản đồ
                        </a>
                      </div>
                    </div>
                  </section>
                )}

                {/* 7B. TRANG PHỤC DỰ TIỆC (KHI ĐƯỢC TÙY CHỈNH) */}
                {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
                  <section className="px-6 py-8 text-center">
                    <div className="mx-auto max-w-[340px] rounded-2xl border border-[#980404]/20 bg-[#FFFBF7] p-5 shadow-xs">
                      <h2
                        className="text-[28px] italic text-[#980404]"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {copy.title('dress_code', 'Dress Code')}
                      </h2>
                      {customDresscodeNote && (
                        <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                          {customDresscodeNote}
                        </p>
                      )}
                      {dresscodeSwatches.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-4">
                          {dresscodeSwatches.map((swatch, idx) => (
                            <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                              <span
                                className="h-8 w-8 rounded-full border-2 border-white shadow ring-1 ring-[#980404]/20"
                                style={{ backgroundColor: swatch.hex }}
                              />
                              <span className="text-[11px] font-medium text-[#424242]">{swatch.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* Khối ảnh kết trước RSVP */}
                <section className="px-6 py-6 text-center">
                  <HandDrawnRibbonDivider />
                  <div className="mx-auto mt-5 max-w-[320px] overflow-hidden rounded-md border-[6px] border-white bg-white shadow-md">
                    <img
                      src={photoUrlAt(4)}
                      alt="Hình ảnh kết thiệp"
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="mx-auto mt-6 max-w-xs space-y-1 text-xs leading-relaxed text-[#666666]">
                    <p>Biến những ngày thường thành dịu dàng</p>
                    <p>Hạnh phúc khi có anh đồng hành, ngắm khói lửa nhân gian</p>
                    <p>Năm tháng sớm chiều, ta cùng đi hết</p>
                  </div>
                </section>

                {/* 8. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT */}
                {sections.rsvp && (
                  <section id="so-luu-but" className="scroll-mt-6 pt-4">
                    <RsvpWishSection
                      weddingId={wedding.id}
                      initialWishes={wishes}
                      initialPagination={wishes_pagination}
                      defaultGuestName={resolvedGuestName}
                      defaultEventSide={resolvedSide ?? 'both'}
                      canSubmit={sections.can_submit_rsvp}
                      theme={theme}
                      styleCategory="modern"
                      sectionTitle={copy.title('rsvp', 'Xác Nhận Tham Dự & Sổ Lưu Bút')}
                      singleColumn
                    />
                  </section>
                )}

                {/* THANK YOU */}
                <footer className="px-6 pb-8 pt-6 text-center">
                  <p
                    className="text-[36px] italic leading-tight text-[#980404]"
                    style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('thank_you', 'Thank you')}
                  </p>
                  {copy.thankYou('') && (
                    <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#555555]">
                      {copy.thankYou('')}
                    </p>
                  )}
                  <p className="mt-1 text-xs tracking-widest text-[#666666]">{dotDate}</p>
                </footer>

                {/* Bong bóng lời chúc trôi nổi gọn một dòng phía trên thanh điều khiển đáy */}
                {isOpened && showFloatingWishes && bubbleWishes.length > 0 && (
                  <div className="pointer-events-none fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-3 z-30 flex max-w-[250px] flex-col gap-1 sm:left-auto sm:ml-4 sm:max-w-[270px]">
                    {bubbleWishes.map((wish) => (
                      <div
                        key={wish.id}
                        className="flex items-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-3 py-1 text-[10px] leading-tight text-white shadow-sm backdrop-blur-xs transition-opacity duration-500"
                        style={{ backgroundColor: 'rgba(186, 102, 102, 0.78)' }}
                      >
                        <span className="shrink-0 font-semibold">{wish.guest_name}:</span>
                        <span className="min-w-0 flex-1 truncate">{wish.message}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Thanh tương tác nổi đáy màn hình: RSVP - Gửi lời chúc - Bắn tim - Hộp quà - Tự cuộn */}
                {isOpened && (
                  <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[94%] max-w-[420px] -translate-x-1/2 items-center justify-between gap-1.5 rounded-full border border-black/10 bg-[#424242]/80 px-2.5 py-1.5 text-white shadow-xl backdrop-blur-md">
                    <SmoothScrollLink
                      href="#so-luu-but"
                      className="inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-[#F0D497] px-2.5 text-[10px] font-bold uppercase tracking-wide text-[#2A3A29] transition hover:scale-105"
                    >
                      RSVP
                    </SmoothScrollLink>

                    <SmoothScrollLink
                      href="#so-luu-but"
                      className="flex h-8 min-w-0 flex-1 items-center truncate rounded-full bg-white/15 px-3 text-[11px] text-white/95 transition hover:bg-white/25"
                    >
                      <span className="truncate">Gửi lời chúc...</span>
                    </SmoothScrollLink>

                    <button
                      type="button"
                      onClick={triggerHeartBurst}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#E56B7A] px-3 text-[11px] font-semibold text-white shadow-sm transition active:scale-95"
                    >
                      <svg viewBox="0 0 24 22" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                      <span>Bắn tim{cheersCount > 0 ? ` (${cheersCount})` : ''}</span>
                    </button>

                    {sections.bank_qr && wedding.bank_info.length > 0 && (
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory="modern"
                        preferredSide={resolvedSide}
                        renderTrigger={(openModal) => (
                          <button
                            type="button"
                            onClick={openModal}
                            aria-label="Mở hộp mừng cưới"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D9534F] text-white shadow-sm transition hover:scale-105"
                            style={{ animation: 'zen-gift-jump 3.2s ease-in-out infinite' }}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <rect x="3" y="8" width="18" height="4" rx="1" />
                              <path d="M12 8v13M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8" />
                              <path d="M7.5 8a2.5 2.5 0 010-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 010 5" />
                            </svg>
                          </button>
                        )}
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => setIsAutoScrolling((prev) => !prev)}
                      aria-label={isAutoScrolling ? 'Tạm dừng tự cuộn' : 'Tiếp tục tự cuộn'}
                      title={isAutoScrolling ? 'Tạm dừng tự cuộn' : 'Tự động cuộn'}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                        isAutoScrolling
                          ? 'bg-[#F0D497] text-[#2A3A29]'
                          : 'bg-white/15 text-white/85 hover:bg-white/25'
                      }`}
                    >
                      {isAutoScrolling ? (
                        <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                          <rect x="6" y="5" width="4" height="14" rx="1" />
                          <rect x="14" y="5" width="4" height="14" rx="1" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      )}
                    </button>

                    {bubbleWishes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowFloatingWishes((prev) => !prev)}
                        aria-label={showFloatingWishes ? 'Ẩn lời chúc nổi' : 'Hiện lời chúc nổi'}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 transition hover:bg-white/25"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true">
                          {showFloatingWishes ? (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
                          )}
                        </svg>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </DesktopSplitInvitationLayout>
          </AutoScrollController>
        );
      }}
    </WeddingInvitationShell>
  );
}

/**
 * Bộ điều khiển tự động cuộn êm ái theo nhịp đọc sau khi hai cánh cửa mở ra,
 * tự dừng ngay lập tức khi khách chạm màn hình hoặc cuộn chuột thủ công.
 */
function AutoScrollController({
  active,
  onUserInterrupt,
  children,
}: {
  active: boolean;
  onUserInterrupt: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!active || typeof window === 'undefined') {
      return undefined;
    }

    let rafId = 0;
    let lastTs = performance.now();
    let carryPx = 0;

    const handleUserScrollIntent = () => {
      onUserInterrupt();
    };

    window.addEventListener('wheel', handleUserScrollIntent, { passive: true });
    window.addEventListener('touchstart', handleUserScrollIntent, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTs);
      lastTs = now;
      carryPx += dt * 0.032;

      if (carryPx >= 1) {
        const stepPx = Math.floor(carryPx);
        carryPx -= stepPx;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        if (window.scrollY >= maxScroll - 2) {
          onUserInterrupt();
          return;
        }
        window.scrollTo({
          top: window.scrollY + stepPx,
          behavior: 'instant',
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', handleUserScrollIntent);
      window.removeEventListener('touchstart', handleUserScrollIntent);
    };
  }, [active, onUserInterrupt]);

  return <>{children}</>;
}
