'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiVerticalAxisTimeline } from '@/components/wedding/jmii/JmiiNext6Blocks';
import { JmiiVerticalLinenCover } from '@/components/wedding/jmii/JmiiNext6Covers';
import {
  JmiiCountdownRow,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiTimeLabel,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_FONTS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';

interface FloralGardenTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 12 (Jmii): Thiệp Floral Garden.
 * Bìa vải lanh hồng nhạt buộc dây vàng dấu sáp tim đỏ, vườn hoa cúc bướm hồng tím, lịch dệt hồng & timeline trục tim.
 */
export function FloralGardenTemplate({
  payload,
  guestName,
  preferredSide = null,
}: FloralGardenTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.floralGarden[0],
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...JMII_CURATED_PHOTOS.floralGarden,
  ]);
  const trioLeft = albumPhotos[1] || heroPhoto;
  const trioCenter = albumPhotos[0] || heroPhoto;
  const trioRight = albumPhotos[2] || heroPhoto;
  const quoteBannerPhoto = albumPhotos[3] || heroPhoto;
  const dividerPhoto = albumPhotos[4] || heroPhoto;
  const whisperA = albumPhotos[5] || heroPhoto;
  const whisperB = albumPhotos[6] || heroPhoto;
  const footerPhoto = albumPhotos[3] || heroPhoto;

  const timelineGroups = [
    {
      label: 'NGÀY CƯỚI TRỌNG ĐẠI',
      items: [
        { time: '08:30', title: 'Đón tiếp khách mời', iconSrc: `${JMII_NEXT6_DECOR_DIR}/fg-icon-camera.png` },
        { time: '10:30', title: 'Lễ thành hôn', iconSrc: `${JMII_NEXT6_DECOR_DIR}/fg-icon-table.png` },
        { time: '11:30', title: 'Tiệc chung vui', iconSrc: `${JMII_NEXT6_DECOR_DIR}/fg-icon-music.png` },
        { time: '12:30', title: 'Chụp ảnh lưu niệm', iconSrc: `${JMII_NEXT6_DECOR_DIR}/fg-icon-bouquet.png` },
      ],
    },
  ];

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Mở đầu' },
    { id: 'vuon-hoa', label: 'Vườn hoa & Cặp đôi' },
    { id: 'le-cuoi', label: 'Thông tin hai lễ' },
    { id: 'timeline-lich', label: 'Timeline & Lịch' },
    { id: 'album-cuoi', label: 'Album & Lời chúc' },
  ];

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ resolvedGuestName, isOpened, onOpen }) => (
        <JmiiVerticalLinenCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          linenBgSrc={`${JMII_NEXT6_DECOR_DIR}/fg-blush-linen.png`}
          waxSealSrc={`${JMII_NEXT6_DECOR_DIR}/fg-heart-wax.png`}
          extraCordSrc={`${JMII_NEXT6_DECOR_DIR}/fg-gold-cord.png`}
          textColor="#6D1A21"
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const sideOne = wedding.bride_event;
        const sideTwo = wedding.groom_event;

        return (
          <DesktopSplitInvitationLayout
            groomShortName={groomShort}
            brideShortName={brideShort}
            solarDate={primaryEvent.solar_date}
            lunarDate={primaryEvent.lunar_date}
            timeRange={primaryEvent.time_range}
            ceremonyName={primaryEvent.ceremony_name}
            sections={tocSections}
            theme={theme}
          >
            <div
              className="relative overflow-hidden text-[#840B1D]"
              style={{
                backgroundColor: '#FAF6F5',
                backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/white-plaster.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. HERO VƯỜN CƯỚI */}
              <header id="mo-dau" className="relative h-[620px] w-full overflow-hidden">
                <img src={heroPhoto} alt={`${groomShort} & ${brideShort}`} className="h-full w-full object-cover" />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(0,0,0,0) 46%, rgba(45,10,16,0.72) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <p className="text-[44px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      Save the date!
                    </p>
                    <p
                      className="mt-2 text-base uppercase tracking-[0.22em]"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      {groomShort} &amp; {brideShort}
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. VƯỜN HOA CÚC BƯỚM & 3 KHUNG ẢNH XEN KẼ */}
              <section id="vuon-hoa" className="relative overflow-hidden px-5 pb-14 pt-12 text-center">
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/fg-cosmos-top.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-95"
                />

                <ScrollReveal variant="slide-up" ready={isIntroReady} className="relative z-10 mt-6">
                  <p className="text-xs uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    TRÂN TRỌNG KÍNH MỜI {displayGuest.toUpperCase()}
                  </p>
                </ScrollReveal>

                <div className="relative z-10 mx-auto mt-6 grid max-w-[350px] grid-cols-3 items-center gap-2">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <img src={trioLeft} alt={brideFull} loading="lazy" className="mt-5 aspect-[3/4] w-full rounded-sm object-cover shadow-md" />
                  </ScrollReveal>
                  <ScrollReveal variant="scale-pop" delayMs={100} ready={isIntroReady}>
                    <img src={trioCenter} alt="Kỷ niệm" loading="lazy" className="aspect-[3/5] w-full rounded-sm object-cover shadow-xl" />
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <img src={trioRight} alt={groomFull} loading="lazy" className="mt-5 aspect-[3/4] w-full rounded-sm object-cover shadow-md" />
                  </ScrollReveal>
                </div>

                <div className="relative z-10 mt-5 flex justify-center gap-10">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      CHÚ RỂ
                    </p>
                    <p className="text-3xl" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {groomShort}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      CÔ DÂU
                    </p>
                    <p className="text-3xl" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {brideShort}
                    </p>
                  </div>
                </div>

                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/fg-cosmos-meadow.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none mx-auto -mb-10 mt-6 w-full opacity-95"
                />
              </section>

              {/* 3. BANNER QUOTE */}
              <section className="relative h-[360px] w-full overflow-hidden">
                <img src={quoteBannerPhoto} alt="Two hearts one future" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/45" />
                <div className="absolute inset-x-0 bottom-7 px-6 text-center text-white">
                  <p className="text-[36px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Two hearts, one future
                  </p>
                </div>
              </section>

              {/* 4. GIA ĐÌNH HAI BÊN & HAI LỄ (KHUNG VIỀN ĐỒNG BO TRÒN) */}
              <section id="le-cuoi" className="space-y-8 px-6 py-12 text-center">
                <ScrollReveal variant="slide-up" ready={isIntroReady}>
                  <div className="mx-auto grid max-w-[340px] grid-cols-2 gap-4 text-xs" style={{ fontFamily: JMII_FONTS.lora }}>
                    <div>
                      <p className="font-semibold tracking-[0.14em]">NHÀ TRAI</p>
                      <p className="mt-1">{wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh'}</p>
                      <p>{wedding.groom_info.mother_name || 'Bà Trần Thị Lan'}</p>
                    </div>
                    <div>
                      <p className="font-semibold tracking-[0.14em]">NHÀ GÁI</p>
                      <p className="mt-1">{wedding.bride_info.father_name || 'Ông Lê Quang Huy'}</p>
                      <p>{wedding.bride_info.mother_name || 'Bà Phạm Thị Hương'}</p>
                    </div>
                  </div>
                  <p className="mt-6 text-[34px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    {groomFull}
                  </p>
                  <p className="text-[34px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    {brideFull}
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="slide-up" ready={isIntroReady}>
                  <div className="space-y-2 text-xs" style={{ fontFamily: JMII_FONTS.lora }}>
                    <p className="font-semibold uppercase tracking-[0.16em]">{sideOne.ceremony_name}</p>
                    <p>
                      {formatJmiiTimeLabel(sideOne.time_range)}, {getJmiiWeekdayLabel(sideOne.solar_date)} · {sideOne.solar_date}
                    </p>
                    <p className="mx-auto max-w-[250px] text-xs font-medium leading-snug">{sideOne.venue_name}</p>
                    <p className="mx-auto max-w-[250px] text-[10.5px] leading-relaxed opacity-80">{sideOne.address}</p>
                    <div className="pt-1">
                      <JmiiMapPinButton event={sideOne} accentColor="#840B1D" />
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="scale-pop" ready={isIntroReady}>
                  <div
                    className="mx-auto max-w-[335px] rounded-[42px] border-[1.5px] border-[#AC5F2A] px-6 py-7"
                    style={{ fontFamily: JMII_FONTS.lora }}
                  >
                    <p className="text-[34px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {sideTwo.ceremony_name}
                    </p>
                    <p className="mt-3 text-xs font-semibold tracking-[0.14em]">
                      {formatJmiiTimeLabel(sideTwo.time_range)}, {getJmiiWeekdayLabel(sideTwo.solar_date)}
                    </p>
                    <p className="mt-1 text-base font-semibold tracking-[0.16em]">
                      {String(day).padStart(2, '0')} | THÁNG {month} · {year}
                    </p>
                    <p className="mx-auto mt-2 max-w-[250px] text-xs font-semibold leading-snug">{sideTwo.venue_name}</p>
                    <p className="mx-auto mt-1 max-w-[250px] text-[10.5px] leading-relaxed opacity-85">{sideTwo.address}</p>
                    <div className="pt-3">
                      <JmiiMapPinButton event={sideTwo} accentColor="#840B1D" />
                    </div>
                  </div>
                </ScrollReveal>
              </section>

              <img src={dividerPhoto} alt="" loading="lazy" className="h-[260px] w-full object-cover" />

              {/* 5. TIMELINE TRỤC TIM + LỊCH VẢI LANH HỒNG */}
              <section id="timeline-lich" className="relative overflow-hidden px-5 py-12 text-center">
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/fg-cosmos-side.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-8 top-4 w-28 opacity-85"
                />
                <p className="text-[46px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                  Timeline
                </p>
                <div className="mt-6">
                  <JmiiVerticalAxisTimeline
                    groups={timelineGroups}
                    accentColor="#840B1D"
                    ready={isIntroReady}
                  />
                </div>

                {/* Thẻ lịch nền vải lanh hồng */}
                <ScrollReveal variant="slide-up" ready={isIntroReady} className="mt-12">
                  <div
                    className="mx-auto max-w-[335px] rounded-xl px-4 py-7 shadow-xl"
                    style={{
                      backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/fg-blush-linen.png")`,
                      backgroundSize: 'cover',
                    }}
                  >
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      THÁNG {month} · {year}
                    </p>
                    <JmiiMonthCalendar
                      solarDate={primaryEvent.solar_date}
                      textColor="#6D1A21"
                      heartColor="#840B1D"
                      heartTextColor="#FFFFFF"
                      compact
                    />
                  </div>
                </ScrollReveal>
              </section>

              {/* 6. GENTLE WHISPER + GALLERY SLIDER */}
              <section id="album-cuoi" className="px-5 py-10 text-center">
                <p className="text-[36px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                  Gentle{' '}
                  <span className="text-lg uppercase tracking-[0.22em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    WHISPER
                  </span>
                </p>
                <div className="mx-auto mt-6 grid max-w-[340px] grid-cols-2 items-center gap-3">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <img src={whisperA} alt="Kỷ niệm A" loading="lazy" className="aspect-[3/4] w-full rounded-sm object-cover shadow-md" />
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <img src={whisperB} alt="Kỷ niệm B" loading="lazy" className="mt-8 aspect-[3/4] w-full rounded-sm object-cover shadow-md" />
                  </ScrollReveal>
                </div>
                <p
                  className="mx-auto mt-6 max-w-[300px] text-[26px] leading-snug"
                  style={{ fontFamily: JMII_FONTS.bohemeFloral }}
                >
                  A celebration of love in the softest whispers of nature.
                </p>

                <div className="-mx-5 mt-10">
                  <JmiiGallerySlider photos={albumPhotos} accentColor="#840B1D" ready={isIntroReady} />
                </div>
              </section>

              {/* 7. RSVP + COUNTDOWN + SỔ LỜI CHÚC */}
              <section className="px-5 py-8 text-center">
                <JmiiRsvpAndWishesSection
                  weddingId={wedding.id}
                  initialWishes={wishes}
                  initialPagination={wishes_pagination}
                  defaultGuestName={resolvedGuestName || guestName}
                  defaultEventSide={resolvedSide === 'bride' ? 'bride' : 'groom'}
                  canSubmit
                  bankInfo={wedding.bank_info}
                  theme={theme}
                  styleCategory={template.style_category}
                  preferredSide={resolvedSide}
                  config={{
                    sectionBgColor: 'transparent',
                    rsvpTextColor: '#840B1D',
                    inputBgColor: 'rgba(255,255,255,0.9)',
                    inputTextColor: '#840B1D',
                    inputBorderColor: '#840B1D',
                    buttonBgColor: '#840B1D',
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: 'transparent',
                    wishesTextColor: '#840B1D',
                    showGiftButton: true,
                    rsvpTitle: (
                      <span className="text-[42px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        Gửi lời chúc &amp; Xác nhận
                      </span>
                    ),
                    ready: isIntroReady,
                  }}
                />

                {sections.countdown && (
                  <div className="mt-6 pb-4">
                    <p className="text-[42px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      Countdown
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#840B1D"
                      numberFont={JMII_FONTS.lora}
                      showLabels
                      className="mt-3"
                    />
                  </div>
                )}
              </section>

              {/* 8. CHÂN TRANG */}
              <footer className="relative h-[340px] w-full overflow-hidden">
                <img src={footerPhoto} alt="Cảm ơn" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <p className="text-[48px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Thank you!
                  </p>
                </div>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
