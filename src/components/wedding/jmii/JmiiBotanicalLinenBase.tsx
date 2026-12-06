'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import {
  JmiiLoveLetterMaskCollage,
  JmiiSideStackedTimelineAndDressCode,
} from '@/components/wedding/jmii/JmiiNext6Blocks';
import { JmiiVerticalLinenCover } from '@/components/wedding/jmii/JmiiNext6Covers';
import {
  JmiiCountdownRow,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiRsvpAndWishesSection,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getCoupleInitials,
  getJmiiWeekdayLabel,
  JMII_FONTS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

export interface JmiiBotanicalLinenConfig {
  variant: 'autumn' | 'viet-hoang';
  primaryColor: string;
  secondaryAccent: string;
  coverLinenSrc: string;
  coverTextColor: string;
  coverSubTextColor: string;
  waxSealSrc: string;
  coverDaisySrc?: string;
  cornerTopLeftSrc: string;
  cornerTopRightSrc: string;
  cornerBotLeftSrc: string;
  cornerBotRightSrc: string;
  bulletIconSrc?: string;
  ribbonOverlaySrc?: string;
  sparkleGifSrc?: string;
  dressCodeColors: string[];
  curatedPhotos: readonly string[];
}

/**
 * Khung thiệp Linen thực vật & Album L-O-V-E lồng ảnh dùng chung cho Autumn (#15) và Việt Hoàng (#16).
 */
export function JmiiBotanicalLinenBase({
  payload,
  guestName,
  preferredSide = null,
  config,
}: {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
  config: JmiiBotanicalLinenConfig;
}) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;
  const initials = getCoupleInitials(groomShort, brideShort).split(' ');
  const gInitial = initials[0] || 'H';
  const bInitial = initials[1] || 'P';

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    config.curatedPhotos[0] ?? '',
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...config.curatedPhotos,
  ]);
  const introPhotoA = albumPhotos[1] || heroPhoto;
  const introPhotoB = albumPhotos[2] || albumPhotos[0] || heroPhoto;
  const storyPhoto = albumPhotos[3] || albumPhotos[1] || heroPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    config.curatedPhotos[2] || heroPhoto,
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    config.curatedPhotos[3] || heroPhoto,
  );
  const timelinePhoto = albumPhotos[4] || albumPhotos[0] || heroPhoto;
  const dressCodePhoto = albumPhotos[5] || albumPhotos[1] || heroPhoto;
  const footerPhoto = albumPhotos[albumPhotos.length - 1] || heroPhoto;

  const defaultTimeline = [
    { time: '18:00', title: 'Đón tiếp khách mời' },
    { time: '18:30', title: 'Lễ thành hôn' },
    { time: '18:45', title: 'Bắt đầu khai tiệc' },
    { time: '20:00', title: 'Minigame & Âm nhạc' },
  ];
  const copy = resolveWeddingCopy(wedding);
  const timelineItems = copy.timelineItems(defaultTimeline);
  const dressColors = copy.dresscodeColors(config.dressCodeColors);

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Mở đầu' },
    { id: 'le-cuoi', label: 'Thông tin lễ cưới' },
    { id: 'hanh-trinh', label: 'Hành trình & Lịch trình' },
    { id: 'album-cuoi', label: 'Album L O V E' },
    { id: 'rsvp-wishes', label: 'Xác nhận & Lời chúc' },
  ];

  const isVietHoang = config.variant === 'viet-hoang';

  return (
    <WeddingInvitationShell
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ resolvedGuestName, isOpened, onOpen }) => (
        <JmiiVerticalLinenCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          linenBgSrc={config.coverLinenSrc}
          waxSealSrc={config.waxSealSrc}
          textColor={config.coverTextColor}
          subTextColor={config.coverSubTextColor}
          daisyStemSrc={config.coverDaisySrc}
          showGuestLine={!isVietHoang}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Bạn';
        const isGroomPrimary = primaryEvent.ceremony_name === wedding.groom_event.ceremony_name;
        const leftFamily = isGroomPrimary
          ? { title: 'NHÀ TRAI', father: wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh', mother: wedding.groom_info.mother_name || 'Bà Trần Thị Lan' }
          : { title: 'NHÀ GÁI', father: wedding.bride_info.father_name || 'Ông Lê Quang Huy', mother: wedding.bride_info.mother_name || 'Bà Phạm Thị Hương' };
        const rightFamily = isGroomPrimary
          ? { title: 'NHÀ GÁI', father: wedding.bride_info.father_name || 'Ông Lê Quang Huy', mother: wedding.bride_info.mother_name || 'Bà Phạm Thị Hương' }
          : { title: 'NHÀ TRAI', father: wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh', mother: wedding.groom_info.mother_name || 'Bà Trần Thị Lan' };
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const loveStoryText = copy.story(
          'Từ những lần chạm mặt đầu tiên cho đến khoảnh khắc cùng nắm tay đi hết chặng đường dài, tình yêu của chúng tôi lớn lên bằng những quan tâm dịu dàng và chân thành nhất.',
        );
        const heroInviteCopy = copy.heroInvite('');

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
              className="relative overflow-hidden"
              style={{
                backgroundColor: '#FCFBF8',
                backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/white-plaster.png")`,
                backgroundSize: '430px auto',
                color: config.primaryColor,
              }}
            >
              {/* 1. HERO FULL-BLEED */}
              <header id="mo-dau" className="relative h-[640px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                {config.sparkleGifSrc && (
                  <img
                    src={config.sparkleGifSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-screen"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.68) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 top-9 text-center text-white">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <p className="text-[48px] leading-none drop-shadow" style={{ fontFamily: JMII_FONTS.flavinda }}>
                      Wedding day
                    </p>
                  </ScrollReveal>
                </div>

                <div className="absolute inset-x-0 bottom-9 px-6 text-center text-white">
                  <ScrollReveal variant="slide-up" delayMs={150} ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="text-[34px] uppercase leading-tight tracking-[0.06em] sm:text-[38px]"
                      style={{ fontFamily: JMII_FONTS.ergisa }}
                    >
                      <span className="block">{groomShort}</span>
                      <span className="my-0.5 block text-[28px] lowercase" style={{ fontFamily: JMII_FONTS.flavinda }}>
                        &amp;
                      </span>
                      <span className="block">{brideShort}</span>
                    </h1>
                    <p className="mt-3 text-lg tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. MONOGRAM CHỒNG CHỮ & CẶP ẢNH */}
              <section className="relative overflow-hidden px-5 py-12 text-center">
                <img
                  src={config.cornerTopLeftSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -left-6 top-52 absolute z-10 w-[140px] opacity-90"
                />
                <img
                  src={config.cornerTopRightSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -right-6 bottom-6 absolute z-10 w-[140px] opacity-90"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div className="relative mx-auto flex h-16 w-20 items-center justify-center">
                    <span
                      className="text-[48px] leading-none"
                      style={{ fontFamily: JMII_FONTS.ergisa }}
                    >
                      {gInitial}
                    </span>
                    <span
                      className="-ml-3 mt-3 text-[52px] leading-none"
                      style={{ fontFamily: JMII_FONTS.flavinda }}
                    >
                      {bInitial}
                    </span>
                  </div>

                  <p className="mx-auto mt-3 max-w-[300px] text-[11px] uppercase leading-relaxed tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {copy.quote(
                      "WE'VE BEEN WRITING OUR LOVE STORY FOR YEARS... AND THE NEXT CHAPTER BEGINS IN",
                    )}
                  </p>
                  <div className="mx-auto my-4 h-9 w-px opacity-50" style={{ backgroundColor: config.primaryColor }} />
                  {copy.overrides.vietnamese_titles_enabled ||
                  copy.overrides.section_titles?.save_the_date?.trim() ? (
                    <p className="text-[22px] tracking-[0.08em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.title('save_the_date', 'SAVE THE DATE')}
                    </p>
                  ) : (
                    <p className="text-[26px] tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      SAVE <span className="text-[34px]" style={{ fontFamily: JMII_FONTS.flavinda }}>the</span> DATE
                    </p>
                  )}
                  <p className="mt-1 text-base tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {formatJmiiDateDots(primaryEvent.solar_date)}
                  </p>
                </ScrollReveal>

                {isVietHoang && config.ribbonOverlaySrc ? (
                  <ScrollReveal variant="scale-pop" ready={isIntroReady} className="relative mx-auto mb-10 mt-8 max-w-[340px]">
                    <div className="grid grid-cols-2 gap-1.5 border-4 border-white bg-white shadow-xl">
                      <img src={introPhotoA} alt={brideFull} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                      <img src={introPhotoB} alt={groomFull} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                    </div>
                    <img
                      src={config.ribbonOverlaySrc}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-[44%] z-20 mx-auto w-[96%]"
                    />
                  </ScrollReveal>
                ) : (
                  <div className="relative mx-auto mt-10 flex max-w-[330px] items-center justify-center">
                    <ScrollReveal variant="slide-left" ready={isIntroReady} className="w-[54%] -mr-6 -rotate-6 bg-white p-2 pb-6 shadow-lg">
                      <img src={introPhotoA} alt={brideFull} loading="lazy" className="aspect-square w-full object-cover" />
                    </ScrollReveal>
                    <ScrollReveal variant="slide-right" ready={isIntroReady} className="relative z-10 w-[56%] rotate-3 bg-white p-2 pb-6 shadow-xl">
                      <img src={introPhotoB} alt={groomFull} loading="lazy" className="aspect-square w-full object-cover" />
                    </ScrollReveal>
                  </div>
                )}
              </section>

              {/* 3. GIA ĐÌNH HAI BÊN & THÔNG TIN LỄ CƯỚI */}
              <section id="le-cuoi" className="relative overflow-hidden px-6 py-12 text-center">
                <img
                  src={config.cornerBotLeftSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -left-4 top-4 absolute w-[125px] opacity-85"
                />
                <img
                  src={config.cornerBotRightSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -right-4 bottom-4 absolute w-[125px] opacity-85"
                />

                <div className="relative z-10 space-y-6">
                  <ScrollReveal variant="slide-up" ready={isIntroReady}>
                    <div className="mx-auto grid max-w-[340px] grid-cols-2 gap-4 text-[12px]" style={{ fontFamily: JMII_FONTS.lora }}>
                      <div>
                        <p className="font-semibold tracking-[0.14em]">{leftFamily.title}</p>
                        <p className="mt-1">{leftFamily.father}</p>
                        <p>{leftFamily.mother}</p>
                      </div>
                      <div>
                        <p className="font-semibold tracking-[0.14em]">{rightFamily.title}</p>
                        <p className="mt-1">{rightFamily.father}</p>
                        <p>{rightFamily.mother}</p>
                      </div>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="space-y-2 pt-2">
                    <p className="text-xs uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {heroInviteCopy ||
                        `TRÂN TRỌNG KÍNH MỜI ${displayGuest.toUpperCase()} THAM DỰ ${primaryEvent.ceremony_name.toUpperCase()} CỦA`}
                    </p>
                    <p className="text-[28px] uppercase leading-tight tracking-[0.06em]" style={{ fontFamily: JMII_FONTS.ergisa }}>
                      {groomShort}{' '}
                      <span className="text-[24px] lowercase" style={{ fontFamily: JMII_FONTS.flavinda }}>
                        and
                      </span>{' '}
                      {brideShort}
                    </p>
                    <p className="pt-2 text-xs font-semibold tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)} | THÁNG {month}
                    </p>
                    <p className="text-[40px] leading-none" style={{ fontFamily: JMII_FONTS.ergisa }}>
                      {String(day).padStart(2, '0')}
                    </p>
                    <p className="text-xs uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      NĂM {year} · ({primaryEvent.lunar_date})
                    </p>
                    <p className="mx-auto max-w-[275px] pt-2 text-xs font-semibold uppercase leading-snug tracking-wide" style={{ fontFamily: JMII_FONTS.lora }}>
                      TẠI {primaryEvent.venue_name}
                    </p>
                    <p className="mx-auto max-w-[275px] text-[10.5px] leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                      {primaryEvent.address_text || primaryEvent.address}
                    </p>
                    {sections.map && (
                      <div className="pt-2">
                        <JmiiMapPinButton event={primaryEvent} accentColor={config.primaryColor} />
                      </div>
                    )}
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. BANNER CÂU CHUYỆN TÌNH YÊU */}
              {sections.love_story && (
                <section id="hanh-trinh" className="relative h-[460px] w-full overflow-hidden">
                  <img src={storyPhoto} alt="Câu chuyện tình yêu" loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/45" />
                  <div className="absolute inset-0 flex flex-col justify-between p-6 text-center text-white">
                    <ScrollReveal variant="slide-up" ready={isIntroReady}>
                      <p className="mx-auto max-w-[310px] text-xs leading-relaxed opacity-95" style={{ fontFamily: JMII_FONTS.lora }}>
                        {loveStoryText}
                      </p>
                    </ScrollReveal>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                      <p className="text-[40px] leading-none" style={{ fontFamily: JMII_FONTS.flavinda }}>
                        {copy.title('our_story', 'The love story')}
                      </p>
                      {!copy.overrides.vietnamese_titles_enabled &&
                        !copy.overrides.section_titles?.our_story?.trim() && (
                          <p className="mt-1 text-xs uppercase tracking-[0.28em]" style={{ fontFamily: JMII_FONTS.lora }}>
                            OF US
                          </p>
                        )}
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* 5. CÔ DÂU & CHÚ RỂ POLAROID GẮN DẤU SÁP */}
              <section className="relative px-6 py-12 text-center">
                <div className="mx-auto max-w-[320px] space-y-6">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="-rotate-3 bg-white p-2.5 pb-4 shadow-xl">
                      <img src={bridePortrait} alt={brideFull} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      <p className="mt-2 text-2xl" style={{ fontFamily: JMII_FONTS.arcittya }}>
                        Cô dâu {brideShort}
                      </p>
                    </div>
                  </ScrollReveal>

                  <div className="relative z-10 -my-3 flex justify-center">
                    <img src={config.waxSealSrc} alt="" aria-hidden="true" className="h-14 w-14 object-contain drop-shadow-md" />
                  </div>

                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="rotate-3 bg-white p-2.5 pb-4 shadow-xl">
                      <img src={groomPortrait} alt={groomFull} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      <p className="mt-2 text-2xl" style={{ fontFamily: JMII_FONTS.arcittya }}>
                        Chú rể {groomShort}
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 6. TIMELINE + DRESSCODE XẾP DỌC */}
              <section className="py-10">
                <JmiiSideStackedTimelineAndDressCode
                  timelineItems={timelineItems}
                  timelinePhoto={timelinePhoto}
                  dressCodeColors={dressColors}
                  dressCodePhoto={dressCodePhoto}
                  accentColor={config.primaryColor}
                  bulletIconSrc={config.bulletIconSrc}
                  ready={isIntroReady}
                />
              </section>

              {/* 7. ALBUM CHỮ L-O-V-E LỒNG ẢNH + SLIDER */}
              {sections.album && (
                <section id="album-cuoi" className="space-y-8 py-10 text-center">
                  <JmiiLoveLetterMaskCollage
                    photos={albumPhotos}
                    accentColor={config.primaryColor}
                    ready={isIntroReady}
                  />
                  <JmiiGallerySlider photos={albumPhotos} accentColor={config.primaryColor} ready={isIntroReady} />
                </section>
              )}

              {/* 8. RSVP + QUÀ CƯỚI + COUNTDOWN + SỔ LỜI CHÚC */}
              <section id="rsvp-wishes" className="px-6 py-10 text-center">
                {sections.countdown && (
                  <ScrollReveal variant="slide-up" ready={isIntroReady} className="mb-10">
                    <p className="text-[38px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.flavinda }}>
                      {copy.title('countdown', 'Countdown')}
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color={config.primaryColor}
                      numberFont={JMII_FONTS.ergisa}
                      showLabels
                      className="mt-7"
                    />
                  </ScrollReveal>
                )}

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
                    rsvpTextColor: config.primaryColor,
                    inputBgColor: 'rgba(255,255,255,0.88)',
                    inputTextColor: config.primaryColor,
                    inputBorderColor: config.primaryColor,
                    buttonBgColor: config.primaryColor,
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: 'transparent',
                    wishesTextColor: config.primaryColor,
                    showGiftButton: true,
                    rsvpTitle: (
                      <span
                        className="inline-block pb-2 text-[26px] leading-[1.45] sm:text-[30px]"
                        style={{ fontFamily: JMII_FONTS.flavinda }}
                      >
                        {copy.title('rsvp', 'Xác nhận tham dự')}
                      </span>
                    ),
                    ready: isIntroReady,
                  }}
                />
              </section>

              {/* 9. CHÂN TRANG THANK YOU */}
              <footer className="relative h-[340px] w-full overflow-hidden">
                <img src={footerPhoto} alt="Cảm ơn" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <p className="text-[40px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.flavinda }}>
                    {copy.title('thank_you', 'Thank you')}
                  </p>
                  {copy.thankYou('') ? (
                    <p className="mt-3 text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('')}
                    </p>
                  ) : (
                    <p className="mt-4 text-xs tracking-[0.14em] opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {groomShort} &amp; {brideShort} · {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  )}
                </div>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
