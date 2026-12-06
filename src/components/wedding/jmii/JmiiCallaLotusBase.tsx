'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiSealedEnvelopeCover } from '@/components/wedding/jmii/JmiiInteractiveCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
  JmiiWeekCalendarStrip,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiDatePipes,
  formatJmiiTimeLabel,
  getJmiiWeekdayLabel,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

export interface JmiiCallaLotusConfig {
  variant: 'ruby' | 'olive' | 'lotus';
  primaryColor: string;
  wishesColor: string;
  ovalHeroFont: string;
  dressCodeColors: string[];
  showDressCode: boolean;
  showGiftButton: boolean;
  showWatermarkHy?: boolean;
  showFlyingCrane?: boolean;
  curatedPhotos: readonly string[];
}

/**
 * Khung thiệp phong bì đóng dấu sáp mở nắp chuẩn Jmii dùng chung cho Ruby Calla, Olive Calla và Lotus Grace.
 */
export function JmiiCallaLotusBase({
  payload,
  guestName,
  preferredSide = null,
  config,
}: {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
  config: JmiiCallaLotusConfig;
}) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...config.curatedPhotos,
  ]);
  const mainCoverPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    config.curatedPhotos[0] ?? '',
  );
  const envPhotoTop = albumPhotos[0] || config.curatedPhotos[0];
  const envPhotoBottom = albumPhotos[1] || config.curatedPhotos[1] || mainCoverPhoto;
  const gettingMarriedPhoto = albumPhotos[2] || mainCoverPhoto;
  const loveBeginsPhoto = albumPhotos[3] || albumPhotos[0] || mainCoverPhoto;
  const fullPortraitPhoto = albumPhotos[4] || albumPhotos[1] || mainCoverPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    config.curatedPhotos[3] || mainCoverPhoto,
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    config.curatedPhotos[4] || mainCoverPhoto,
  );
  const thankPhoto = albumPhotos[5] || mainCoverPhoto;

  const isRuby = config.variant === 'ruby';
  const isLotus = config.variant === 'lotus';

  const envBackSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-env-back.png`
    : `${JMII_DECOR_DIR}/cream-lace-env-back.png`;
  const envFrontSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-env-front.png`
    : `${JMII_DECOR_DIR}/cream-lace-env-front.png`;
  const envClosedHoriSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-env-closed.png`
    : `${JMII_DECOR_DIR}/cream-lace-env-closed.png`;
  const waxSealSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-wax-seal.png`
    : config.variant === 'olive'
      ? `${JMII_DECOR_DIR}/olive-wax-seal.png`
      : `${JMII_DECOR_DIR}/lotus-wax-seal.png`;
  const flowerTopLeftSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-calla-bouquet-right.png`
    : config.variant === 'olive'
      ? `${JMII_DECOR_DIR}/olive-calla-bouquet-left.png`
      : `${JMII_DECOR_DIR}/pink-lotus-bud.png`;
  const flowerBottomRightSrc = isRuby
    ? `${JMII_DECOR_DIR}/ruby-calla-bouquet-left.png`
    : config.variant === 'olive'
      ? `${JMII_DECOR_DIR}/olive-calla-bouquet-right.png`
      : `${JMII_DECOR_DIR}/pink-lotus-pearl.png`;

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau-phong-bi', label: 'Mở đầu' },
    { id: 'thong-tin-le-cuoi', label: 'Thiệp mời' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'our-story', label: 'Câu chuyện & Album' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '09:00', title: 'ĐÓN KHÁCH', description: 'Chào đón người thân & bạn bè' },
    { time: '10:00', title: 'LỄ THÀNH HÔN', description: 'Nghi thức gia tiên & trao nhẫn' },
    { time: '10:15', title: 'KHAI TIỆC', description: 'Nâng ly chúc phúc cùng gia đình' },
    { time: '21:30', title: 'ÂM NHẠC', description: 'Khoảnh khắc giao lưu thân mật' },
  ];
  const copy = resolveWeddingCopy(wedding);
  const timelineItems = copy.timelineItems(defaultTimeline);

  return (
    <WeddingInvitationShell
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <JmiiSealedEnvelopeCover
          variant={config.variant}
          guestName={resolvedGuestName || guestName || 'Quý Khách'}
          weddingDate={formatJmiiDateDots(primaryEvent.solar_date)}
          isOpen={isOpened}
          onOpen={onOpen}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { month } = parseVietnamDateParts(primaryEvent.solar_date);
        const groomFather = wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh';
        const groomMother = wedding.groom_info.mother_name || 'Bà Trần Thị Lan';
        const brideFather = wedding.bride_info.father_name || 'Ông Lê Quang Huy';
        const brideMother = wedding.bride_info.mother_name || 'Bà Phạm Thị Hương';
        const storyText = copy.story(
          'Từ những ngày đầu gặp gỡ cho tới giây phút nắm tay nhau bước vào lễ đường, từng kỷ niệm nhỏ đều là món quà quý giá nhất cuộc đời chúng mình.',
        );
        const heroInviteCopy = copy.heroInvite('');
        const ceremonyHeadline = primaryEvent.ceremony_name?.trim() || 'LỄ THÀNH HÔN';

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
            isTraditional={isLotus}
          >
            <div
              className="relative overflow-hidden"
              style={{
                backgroundColor: '#F7F6F4',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
                backgroundSize: '430px auto',
                color: config.primaryColor,
              }}
            >
              {/* 1. PHONG BÌ MỞ NẮP + THIỆP REN OVAL + DẢI 2 ẢNH + COUNTDOWN */}
              <header id="mo-dau-phong-bi" className="relative overflow-hidden px-4 pb-12 pt-10 text-center">
                <img
                  src={`${JMII_DECOR_DIR}/emboss-corner-lace.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-90"
                />

                <div className="relative mx-auto mt-4 flex h-[390px] w-full max-w-[360px] items-end justify-center">
                  {/* Bó hoa góc */}
                  <img
                    src={flowerTopLeftSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-2 z-20 w-[105px] drop-shadow"
                  />
                  <img
                    src={flowerBottomRightSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -right-3 z-30 w-[124px] drop-shadow-lg"
                  />

                  {/* Phong bì sau */}
                  <img
                    src={envBackSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />

                  {/* Thiệp ren oval trồi lên */}
                  <ScrollReveal
                    variant="slide-up"
                    delayMs={150}
                    ready={isIntroReady}
                    requireScroll={false}
                    className="relative z-10 mb-14 flex h-[320px] w-[238px] flex-col items-center justify-start px-5 pt-10"
                  >
                    <img
                      src={`${JMII_DECOR_DIR}/lace-oval-card.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-md"
                    />
                    {config.showWatermarkHy && (
                      <img
                        src={`${JMII_DECOR_DIR}/double-happiness-watermark.png`}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute top-20 z-0 w-28 opacity-20"
                      />
                    )}
                    <div className="relative z-10 text-center">
                      <p className="text-[10px] tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                        {copy.title('save_the_date', 'SAVE THE DATE')}
                      </p>
                      <p
                        className="mt-0.5 text-[20px] tracking-[0.1em]"
                        style={{ fontFamily: JMII_FONTS.oranienbaum }}
                      >
                        {formatJmiiDatePipes(primaryEvent.solar_date)}
                      </p>
                      <p
                        className="mt-4 space-y-2.5 text-[19px] leading-[1.45]"
                        style={{ fontFamily: config.ovalHeroFont }}
                      >
                        <span className="block whitespace-nowrap">{groomShort}</span>
                        <span className="block whitespace-nowrap">{brideShort}</span>
                      </p>
                    </div>
                  </ScrollReveal>

                  {/* Dải 2 ảnh nghiêng thò ra bên trái phong bì */}
                  <ScrollReveal
                    variant="slide-left"
                    delayMs={240}
                    ready={isIntroReady}
                    requireScroll={false}
                    className="absolute bottom-14 left-3 z-20 -rotate-6 space-y-1 bg-white p-1.5 shadow-xl"
                  >
                    <img src={envPhotoTop} alt="" className="h-[86px] w-[82px] object-cover" />
                    <img src={envPhotoBottom} alt="" className="h-[86px] w-[82px] object-cover" />
                  </ScrollReveal>

                  {/* Mặt trước phong bì + dấu sáp */}
                  <img
                    src={envFrontSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={waxSealSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[78px] z-30 h-[52px] w-[52px] object-contain drop-shadow"
                  />
                </div>

                {sections.countdown && (
                  <div className="relative z-10 mt-10">
                    <p
                      className="text-base tracking-[0.18em]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      BEGINS IN...
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color={config.primaryColor}
                      numberFont={JMII_FONTS.britishGreen}
                      showLabels={false}
                      className="mt-3"
                    />
                  </div>
                )}
              </header>

              {/* 2. BANNER WE ARE GETTING MARRIED */}
              <section className="relative h-[470px] w-full overflow-hidden">
                <img
                  src={gettingMarriedPhoto}
                  alt="We are getting married"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  className="absolute inset-x-0 bottom-8 text-center text-white"
                >
                  <p className="text-[26px] tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    WE ARE
                  </p>
                  <p className="mt-1 text-[34px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Getting Married
                  </p>
                </ScrollReveal>
              </section>

              {/* 3. THÔNG TIN HAI HỌ & KHUNG REN OVAL LỚN */}
              <section id="thong-tin-le-cuoi" className="relative px-4 py-12 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div
                    className="mx-auto grid max-w-[360px] grid-cols-2 gap-4 text-[12px]"
                    style={{ fontFamily: JMII_FONTS.lora }}
                  >
                    <div>
                      <p className="font-semibold uppercase tracking-[0.12em]">NHÀ TRAI</p>
                      <p className="mt-1">{groomFather}</p>
                      <p>{groomMother}</p>
                    </div>
                    <div>
                      <p className="font-semibold uppercase tracking-[0.12em]">NHÀ GÁI</p>
                      <p className="mt-1">{brideFather}</p>
                      <p>{brideMother}</p>
                    </div>
                  </div>
                  <p className="mx-auto mt-5 max-w-[310px] text-xs leading-relaxed" style={{ fontFamily: JMII_FONTS.lora }}>
                    {heroInviteCopy || (
                      <>
                        TRÂN TRỌNG KÍNH MỜI <strong>{displayGuest.toUpperCase()}</strong> TỚI DỰ{' '}
                        {ceremonyHeadline.toUpperCase()} CỦA GIA ĐÌNH CHÚNG TÔI
                      </>
                    )}
                  </p>
                  {copy.hasCustomQuote && (
                    <p className="mx-auto mt-2 max-w-[310px] text-[11px] italic opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.quote('')}
                    </p>
                  )}
                </ScrollReveal>

                <ScrollReveal variant="slide-up" ready={isIntroReady} className="relative mx-auto mt-6 max-w-[370px]">
                  {config.showFlyingCrane && (
                    <img
                      src={`${JMII_DECOR_DIR}/flying-crane-right.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-2 -top-4 z-20 w-[110px]"
                    />
                  )}
                  <div className="relative flex min-h-[470px] flex-col items-center justify-center px-9 py-14">
                    <img
                      src={`${JMII_DECOR_DIR}/lace-oval-card.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow"
                    />
                    <div className="relative z-10 mx-auto w-full max-w-[216px] space-y-2">
                      <p className="text-[21px] leading-[1.5] sm:text-[22px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {groomShort}
                      </p>
                      <p className="pt-1 text-[21px] leading-[1.5] sm:text-[22px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {brideShort}
                      </p>

                      <div className="pt-3.5" style={{ fontFamily: JMII_FONTS.lora }}>
                        <p className="text-[10.5px] uppercase tracking-[0.1em]">ĐƯỢC TỔ CHỨC VÀO LÚC</p>
                        <p className="text-[11.5px] font-semibold">
                          {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)}
                        </p>
                        <div className="my-2 flex items-center justify-center gap-2.5">
                          <span className="border-y border-current px-1.5 py-0.5 text-[10.5px]">
                            THÁNG {String(month).padStart(2, '0')}
                          </span>
                          <span
                            className="text-[32px] leading-none"
                            style={{ fontFamily: JMII_FONTS.britishGreen }}
                          >
                            {String(parseVietnamDateParts(primaryEvent.solar_date).day).padStart(2, '0')}
                          </span>
                          <span className="border-y border-current px-1.5 py-0.5 text-[10.5px]">
                            NĂM {parseVietnamDateParts(primaryEvent.solar_date).year}
                          </span>
                        </div>
                        <p className="text-[10.5px] italic opacity-80">({primaryEvent.lunar_date})</p>
                      </div>

                      <div className="pt-1" style={{ fontFamily: JMII_FONTS.lora }}>
                        <p className="text-[10.5px] font-semibold uppercase leading-snug tracking-[0.03em]">
                          TẠI {primaryEvent.venue_name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] leading-snug opacity-85">
                          {primaryEvent.address_text || primaryEvent.address}
                        </p>
                      </div>

                      {sections.map && <JmiiMapPinButton event={primaryEvent} accentColor={config.primaryColor} />}
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p className="mt-4 text-[26px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Hân hạnh được đón tiếp!
                  </p>
                </ScrollReveal>
              </section>

              {/* 4. BANNER WHERE LOVE BEGINS */}
              <section className="relative h-[280px] w-full overflow-hidden">
                <img
                  src={loveBeginsPhoto}
                  alt="Where love begins"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-black/45" />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  className="relative z-10 flex h-full flex-col items-center justify-center text-white"
                >
                  <p className="text-[36px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.desirable }}>
                    Where
                  </p>
                  <p className="mt-5 text-[22px] tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    LOVE BEGINS
                  </p>
                </ScrollReveal>
              </section>

              {/* 5. TIMELINE & DRESS CODE */}
              <section id="lich-trinh" className="relative px-6 py-12 text-center">
                {isLotus && (
                  <img
                    src={`${JMII_DECOR_DIR}/cloud-cream-1.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none mx-auto mb-3 w-44 opacity-70"
                  />
                )}
                {sections.timeline && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                      <h2 className="text-[40px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('timeline', 'Timeline')}
                      </h2>
                    </ScrollReveal>
                    <div className="mt-10">
                      <JmiiTimelineList
                        items={timelineItems}
                        textColor={config.primaryColor}
                        accentColor={config.primaryColor}
                        mode={isLotus ? 'pearl-rail' : 'icons'}
                        ready={isIntroReady}
                      />
                    </div>
                  </>
                )}

                {config.showDressCode && sections.dresscode && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mt-10">
                      <h2 className="text-[38px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('dress_code', 'Dress code')}
                      </h2>
                      {copy.dresscodeNote('') && (
                        <p className="mt-2 text-xs opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.dresscodeNote('')}
                        </p>
                      )}
                    </ScrollReveal>
                    <div className="mt-7">
                      <JmiiDressCodeSwatches colors={config.dressCodeColors} ready={isIntroReady} />
                    </div>
                  </>
                )}
              </section>

              {/* 6. ẢNH CHÂN DUNG TOÀN KHUNG DỌC */}
              <section className="relative h-[470px] w-full overflow-hidden">
                <img
                  src={fullPortraitPhoto}
                  alt={`${groomFull} và ${brideFull}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </section>

              {/* 7. LỊCH TUẦN + PHONG BÌ NGANG OUR STORY + CHÚ RỂ / CÔ DÂU */}
              <section id="our-story" className="px-5 py-12 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p className="text-xl tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    THÁNG {String(month).padStart(2, '0')}
                  </p>
                  <div className="mt-4">
                    <JmiiWeekCalendarStrip
                      solarDate={primaryEvent.solar_date}
                      textColor={config.primaryColor}
                      heartColor={config.primaryColor}
                      heartTextColor="#FFFFFF"
                    />
                  </div>
                  <p className="mt-3 text-[26px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Save the date
                  </p>
                </ScrollReveal>

                {sections.love_story && (
                  <ScrollReveal variant="slide-up" ready={isIntroReady} className="mx-auto mt-8 max-w-[350px]">
                    <div className="flex items-center justify-center gap-3">
                      <img src={envClosedHoriSrc} alt="" className="w-[46%] drop-shadow" />
                      <div className="w-[46%] rotate-3 border-4 border-white bg-white shadow-md">
                        <img src={envPhotoTop} alt="" className="aspect-square w-full object-cover" />
                      </div>
                    </div>
                    <h3 className="mt-6 text-[28px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('our_story', 'Our story')}
                    </h3>
                    <p
                      className="mt-7 text-xs leading-relaxed opacity-85"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      {storyText}
                    </p>
                  </ScrollReveal>
                )}

                {/* 2 ảnh nghiêng Cô dâu / Chú rể */}
                <div className="mx-auto mt-10 max-w-[340px] space-y-6">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="flex items-center gap-4">
                      <div className="-rotate-3 w-[56%] border-[6px] border-white bg-white shadow-lg">
                        <img src={bridePortrait} alt={brideFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <div className="w-[44%] text-left">
                        <p className="text-[32px] leading-none" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                          Cô dâu
                        </p>
                        <p
                          className="mt-1 text-base uppercase tracking-wider"
                          style={{ fontFamily: JMII_FONTS.britishGreen }}
                        >
                          {brideShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="flex flex-row-reverse items-center gap-4">
                      <div className="rotate-3 w-[56%] border-[6px] border-white bg-white shadow-lg">
                        <img src={groomPortrait} alt={groomFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <div className="w-[44%] text-right">
                        <p className="text-[32px] leading-none" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                          Chú rể
                        </p>
                        <p
                          className="mt-1 text-base uppercase tracking-wider"
                          style={{ fontFamily: JMII_FONTS.britishGreen }}
                        >
                          {groomShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>

                {sections.album && (
                  <div className="-mx-5 mt-12">
                    <JmiiGallerySlider
                      photos={albumPhotos}
                      accentColor={config.primaryColor}
                      borderColor={`${config.primaryColor}35`}
                      ready={isIntroReady}
                    />
                  </div>
                )}
              </section>

              {/* 8. RSVP + QUÀ CƯỚI + SỔ LỜI CHÚC */}
              {sections.rsvp && (
                <JmiiRsvpAndWishesSection
                  weddingId={wedding.id}
                  initialWishes={wishes}
                  initialPagination={wishes_pagination}
                  defaultGuestName={displayGuest}
                  defaultEventSide={resolvedSide ?? 'both'}
                  canSubmit={sections.can_submit_rsvp}
                  bankInfo={wedding.bank_info}
                  theme={theme}
                  styleCategory={template.style_category}
                  preferredSide={resolvedSide}
                  config={{
                    sectionBgColor: '#F7F6F4',
                    sectionBgImage: `${JMII_DECOR_DIR}/plaster-art.png`,
                    rsvpTextColor: config.primaryColor,
                    inputBgColor: 'rgba(255,255,255,0.85)',
                    inputTextColor: config.primaryColor,
                    inputBorderColor: config.primaryColor,
                    buttonBgColor: config.primaryColor,
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: '#F5F4F0',
                    wishesTextColor: config.wishesColor,
                    showGiftButton: config.showGiftButton && sections.bank_qr,
                    ready: isIntroReady,
                  }}
                />
              )}

              {/* 9. MÀN KẾT PHONG BÌ THANK YOU */}
              <footer className="relative overflow-hidden px-5 pb-8 pt-10 text-center">
                <ScrollReveal variant="slide-up" ready={isIntroReady} className="relative mx-auto flex h-[320px] max-w-[330px] items-end justify-center">
                  <img
                    src={flowerBottomRightSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -right-4 z-30 w-[110px]"
                  />
                  <img src={envBackSrc} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 w-full" />
                  <div className="relative z-10 mb-14 w-[240px] overflow-hidden border-4 border-white bg-white shadow-xl">
                    <img src={thankPhoto} alt="Thank you" className="aspect-[4/5] w-full object-cover grayscale" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 px-4 text-center">
                      <p className="text-[32px] text-white drop-shadow" style={{ fontFamily: JMII_FONTS.beyond }}>
                        {copy.title('thank_you', 'Thank you!')}
                      </p>
                      {copy.thankYou('') && (
                        <p className="mt-2 max-w-[200px] text-[10px] leading-relaxed text-white/95" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.thankYou('')}
                        </p>
                      )}
                    </div>
                  </div>
                  <img src={envFrontSrc} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-0 z-20 w-full" />
                  <img
                    src={waxSealSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[74px] z-30 h-12 w-12 object-contain"
                  />
                </ScrollReveal>

                <p className="mt-10 text-[11px] uppercase tracking-[0.22em] opacity-75" style={{ fontFamily: JMII_FONTS.lora }}>
                  {groomShort} &amp; {brideShort} — Chạm Studio Wedding
                </p>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
