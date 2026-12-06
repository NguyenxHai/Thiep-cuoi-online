'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { RedWineGinkgoCover } from '@/components/wedding/jmii/JmiiSignatureCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiEditorialCollage,
  JmiiMapPinButton,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface RedWineTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 11 (Jmii): Thiệp Red Wine.
 * Hero B&W kim tuyến rơi trên nền lụa trắng động, phong bì đỏ rượu dập nổi lá bạch quả & dải photobooth 3 khung.
 */
export function RedWineTemplate({
  payload,
  guestName,
  preferredSide = null,
}: RedWineTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.redWine[0],
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...JMII_CURATED_PHOTOS.redWine,
  ]);
  const photoboothA = albumPhotos[0] || heroPhoto;
  const photoboothB = albumPhotos[1] || heroPhoto;
  const photoboothC = albumPhotos[2] || heroPhoto;
  const countdownBg = albumPhotos[3] || heroPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.redWine[4],
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.redWine[5],
  );

  const defaultTimeline = [
    { time: '17:30', title: 'Chụp ảnh lưu niệm' },
    { time: '18:30', title: 'Đón tiếp khách mời' },
    { time: '19:00', title: 'Nghi lễ thành hôn' },
    { time: '19:30', title: 'Khai tiệc tối thân mật' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline);
  const gentlemanColors = ['#010101', '#082E70', '#5A5959'];
  const ladyColors = copy.dresscodeColors(['#010101', '#D7BBDB', '#EFB19C', '#C5FBF5']);

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Mở đầu' },
    { id: 'save-the-date', label: 'Save the Date & Photobooth' },
    { id: 'thong-tin-le-cuoi', label: 'Thông tin lễ cưới' },
    { id: 'lich-trinh', label: 'Timeline & Dress code' },
    { id: 'album-cuoi', label: 'Album of love' },
    { id: 'rsvp-wishes', label: 'Xác nhận & Lời chúc' },
  ];

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <RedWineGinkgoCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          photoboothA={photoboothA}
          photoboothB={photoboothB}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const isGroomPrimary = primaryEvent.ceremony_name === wedding.groom_event.ceremony_name;
        const leftFamily = isGroomPrimary
          ? { title: 'NHÀ TRAI', father: wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh', mother: wedding.groom_info.mother_name || 'Bà Trần Thị Lan' }
          : { title: 'NHÀ GÁI', father: wedding.bride_info.father_name || 'Ông Lê Quang Huy', mother: wedding.bride_info.mother_name || 'Bà Phạm Thị Hương' };
        const rightFamily = isGroomPrimary
          ? { title: 'NHÀ GÁI', father: wedding.bride_info.father_name || 'Ông Lê Quang Huy', mother: wedding.bride_info.mother_name || 'Bà Phạm Thị Hương' }
          : { title: 'NHÀ TRAI', father: wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh', mother: wedding.groom_info.mother_name || 'Bà Trần Thị Lan' };

        const useCustomSaveDate = Boolean(
          copy.overrides.section_titles?.save_the_date?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const useCustomAlbumTitle = Boolean(
          copy.overrides.section_titles?.album?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const gentlemanNoteText = copy.dresscodeGentlemanNote('');
        const ladyNoteText = copy.dresscodeLadyNote('');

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
            <div className="jmii-wavy-silk-bg relative overflow-hidden text-[#670202]">
              {/* 1. HERO ĐEN TRẮNG + KIM TUYẾN RƠI */}
              <header id="mo-dau" className="relative h-[640px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover grayscale"
                />
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/sparkle-fall.gif`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-screen"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(253,251,251,0) 40%, rgba(2,2,2,0.78) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-10 px-5 text-center text-white">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="text-[28px] leading-[1.55] sm:text-[34px]"
                      style={{ fontFamily: JMII_FONTS.ecatherina }}
                    >
                      {groomShort} &amp; {brideShort}
                    </h1>
                    <p
                      className="mt-4 text-lg tracking-[0.24em]"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                    {copy.hasCustomQuote && (
                      <p className="mx-auto mt-3 max-w-[300px] text-xs italic leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                        {copy.quote('')}
                      </p>
                    )}
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. SAVE THE DATE + PHONG BÌ ĐỎ RƯỢU LÁ BẠCH QUẢ & DẢI PHOTOBOOTH */}
              <section
                id="save-the-date"
                className="relative overflow-hidden px-5 pb-16 pt-12 text-center"
                style={{
                  backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                  backgroundSize: 'cover',
                }}
              >
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-outline.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 top-4 w-[210px] opacity-60"
                />
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-corner.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -left-10 w-[210px] opacity-40"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10 text-left pl-4">
                  {useCustomSaveDate ? (
                    <p className="text-[34px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('save_the_date', 'Lưu giữ ngày chung đôi')}
                    </p>
                  ) : (
                    <>
                      <p className="text-[38px] leading-none" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                        SAVE
                      </p>
                      <div className="flex items-baseline gap-3">
                        <span className="text-[38px] leading-none" style={{ fontFamily: JMII_FONTS.bengoda }}>
                          the
                        </span>
                        <span className="text-[38px] leading-none" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                          DATE
                        </span>
                      </div>
                    </>
                  )}
                </ScrollReveal>

                <div className="relative mx-auto mt-10 flex h-[390px] w-full max-w-[360px] items-center justify-center">
                  {/* Phong bì đỏ rượu dập nổi */}
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/rw-ginkgo-env.png`}
                    alt="Phong bì đỏ rượu"
                    className="pointer-events-none absolute right-[-18px] top-14 w-[300px] drop-shadow-2xl"
                  />

                  {/* Dải photobooth 3 khung ảnh B&W */}
                  <ScrollReveal
                    variant="slide-up"
                    delayMs={180}
                    ready={isIntroReady}
                    className="relative z-10 -ml-14 w-[166px] -rotate-6 bg-white p-2 shadow-[0_14px_30px_rgba(0,0,0,0.32)]"
                  >
                    <div className="space-y-1.5">
                      <img src={photoboothA} alt="Photobooth 1" loading="lazy" className="aspect-square w-full object-cover grayscale" />
                      <img src={photoboothB} alt="Photobooth 2" loading="lazy" className="aspect-square w-full object-cover grayscale" />
                      <img src={photoboothC} alt="Photobooth 3" loading="lazy" className="aspect-square w-full object-cover grayscale" />
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 3. BANNER COUNTDOWN TỐI */}
              {sections.countdown && (
                <section className="relative h-[430px] w-full overflow-hidden">
                  <img src={countdownBg} alt="Đếm ngược" loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/55" />
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center text-white">
                    <p className="text-[48px] leading-none" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('countdown', 'Countdown')}
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#FFFFFF"
                      numberFont={JMII_FONTS.lora}
                      showLabels
                      className="mt-4"
                    />
                  </div>
                </section>
              )}

              {/* 4. GIA ĐÌNH HAI BÊN & THƯ MỜI */}
              <section
                id="thong-tin-le-cuoi"
                className="relative overflow-hidden px-6 py-12"
                style={{
                  backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                  backgroundSize: 'cover',
                }}
              >
                <div className="mx-auto max-w-[340px] space-y-6 text-left">
                  <ScrollReveal variant="slide-up" ready={isIntroReady}>
                    <div className="grid grid-cols-2 gap-4 text-xs" style={{ fontFamily: JMII_FONTS.lora }}>
                      <div className="border-l-2 border-[#940202] pl-3">
                        <p className="font-semibold tracking-wider">{leftFamily.title}</p>
                        <p className="mt-1">{leftFamily.father}</p>
                        <p>{leftFamily.mother}</p>
                      </div>
                      <div className="border-l-2 border-[#940202] pl-3">
                        <p className="font-semibold tracking-wider">{rightFamily.title}</p>
                        <p className="mt-1">{rightFamily.father}</p>
                        <p>{rightFamily.mother}</p>
                      </div>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative pt-4 text-center">
                    <img
                      src={`${JMII_NEXT6_DECOR_DIR}/rw-floral-sketch.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none mx-auto mb-2 w-44 opacity-35"
                    />
                    <p className="text-[11px] uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.heroInvite('THÂN MỜI')} {displayGuest.toUpperCase()} TỚI DỰ{' '}
                      {primaryEvent.ceremony_name?.toUpperCase() || 'LỄ CƯỚI THÂN MẬT'}
                    </p>
                    <p className="mt-4 text-[26px] leading-[1.7] sm:text-[28px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {brideFull}
                    </p>
                    <p className="my-4 text-[11px] tracking-[0.28em] opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                      AND
                    </p>
                    <p className="text-[26px] leading-[1.7] sm:text-[28px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {groomFull}
                    </p>
                    <div className="mx-auto mb-4 mt-6 h-7 w-px bg-[#940202]" />
                    <p className="text-xs font-semibold tracking-[0.12em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      ĐƯỢC TỔ CHỨC VÀO LÚC {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)}
                    </p>
                    <p className="mt-2 text-lg tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {String(day).padStart(2, '0')} | THÁNG {month} · {year}
                    </p>
                    <p className="mx-auto mt-3 max-w-[275px] text-xs font-semibold uppercase leading-snug" style={{ fontFamily: JMII_FONTS.lora }}>
                      {primaryEvent.venue_name}
                    </p>
                    <p className="mx-auto mt-1 max-w-[275px] text-[10.5px] leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                      {primaryEvent.address_text || primaryEvent.address}
                    </p>
                    <div className="pt-3">
                      <JmiiMapPinButton event={primaryEvent} accentColor="#670202" />
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 5. CÔ DÂU & CHÚ RỂ NỀN "i love you" ĐỎ RƯỢU DẬP NỔI */}
              <section
                className="relative px-6 py-14 text-white"
                style={{
                  backgroundColor: '#5B0202',
                  backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/rw-ily-burgundy-bg.png")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="mx-auto max-w-[330px] space-y-8">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="overflow-hidden border-4 border-white/85 bg-black shadow-2xl">
                      <img src={bridePortrait} alt={brideFull} loading="lazy" className="aspect-square w-full object-cover grayscale" />
                    </div>
                    <p className="mt-2.5 text-center text-xs uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                      CÔ DÂU ·{' '}
                      <span className="text-2xl normal-case" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {brideShort}
                      </span>
                    </p>
                  </ScrollReveal>

                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="overflow-hidden border-4 border-white/85 bg-black shadow-2xl">
                      <img src={groomPortrait} alt={groomFull} loading="lazy" className="aspect-square w-full object-cover grayscale" />
                    </div>
                    <p className="mt-2.5 text-center text-xs uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                      CHÚ RỂ ·{' '}
                      <span className="text-2xl normal-case" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {groomShort}
                      </span>
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* CÂU CHUYỆN TÌNH YÊU (KHI ĐƯỢC TÙY CHỈNH) */}
              {sections.love_story && copy.hasCustomStory && (
                <section
                  className="px-6 py-10 text-center"
                  style={{
                    backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                    backgroundSize: 'cover',
                  }}
                >
                  <div className="mx-auto max-w-[340px]">
                    <p className="text-[36px] leading-[1.35] text-[#670202]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#670202]/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.story('')}
                    </p>
                  </div>
                </section>
              )}

              {/* 6. TIMELINE + DRESSCODE QUÝ ÔNG / QUÝ CÔ */}
              {(sections.timeline || sections.dresscode) && (
                <section
                  id="lich-trinh"
                  className="relative overflow-hidden px-6 py-12"
                  style={{
                    backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                    backgroundSize: 'cover',
                  }}
                >
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/rw-timeline-sketch.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 top-6 w-44 opacity-30"
                  />
                  <div className="mx-auto max-w-[340px]">
                    {sections.timeline && (
                      <>
                        <p className="text-center text-[40px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          {copy.title('timeline', 'Timeline')}
                        </p>
                        <div className="mt-8 border-l-2 border-[#940202] pl-4">
                          <JmiiTimelineList
                            items={timelineItems}
                            textColor="#670202"
                            accentColor="#940202"
                            mode="minimal"
                            ready={isIntroReady}
                          />
                        </div>
                      </>
                    )}

                    {sections.dresscode && (
                      <div className={sections.timeline ? 'mt-12 border-r-2 border-[#940202] pr-4 text-center' : 'border-r-2 border-[#940202] pr-4 text-center'}>
                        <p className="text-[40px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          {copy.title('dress_code', 'Dress code')}
                        </p>
                        <p className="mt-7 text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.dresscodeNote('TRANG PHỤC TRANG TRỌNG')}
                        </p>
                        <div className="mt-5 space-y-4">
                          <div>
                            <p className="mb-1 text-xs tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                              QUÝ ÔNG
                            </p>
                            {gentlemanNoteText && (
                              <p className="mb-2 text-[11px] opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                                {gentlemanNoteText}
                              </p>
                            )}
                            <JmiiDressCodeSwatches colors={gentlemanColors} ready={isIntroReady} />
                          </div>
                          <div>
                            <p className="mb-1 text-xs tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                              QUÝ CÔ
                            </p>
                            {ladyNoteText && (
                              <p className="mb-2 text-[11px] opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                                {ladyNoteText}
                              </p>
                            )}
                            <JmiiDressCodeSwatches colors={ladyColors} ready={isIntroReady} />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 7. ALBUM OF LOVE */}
              {sections.album && (
                <section
                  id="album-cuoi"
                  className="px-5 py-10 text-center"
                  style={{
                    backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                    backgroundSize: 'cover',
                  }}
                >
                  {useCustomAlbumTitle ? (
                    <p className="text-[36px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                    </p>
                  ) : (
                    <p className="text-3xl tracking-[0.24em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                      ALBUM{' '}
                      <span className="text-4xl tracking-normal" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        of love
                      </span>
                    </p>
                  )}
                  <div className="mt-6">
                    <JmiiEditorialCollage photos={albumPhotos} ready={isIntroReady} />
                  </div>
                </section>
              )}

              {/* 8. RSVP + LỜI CHÚC */}
              {sections.rsvp && (
                <section
                  id="rsvp-wishes"
                  style={{
                    backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/silk-white-bg.jpg")`,
                    backgroundSize: 'cover',
                  }}
                >
                  <JmiiRsvpAndWishesSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName || guestName}
                    defaultEventSide={resolvedSide === 'bride' ? 'bride' : 'groom'}
                    canSubmit={sections.can_submit_rsvp}
                    bankInfo={wedding.bank_info}
                    theme={theme}
                    styleCategory={template.style_category}
                    preferredSide={resolvedSide}
                    config={{
                      sectionBgColor: 'transparent',
                      rsvpTextColor: '#670202',
                      inputBgColor: 'rgba(255,255,255,0.92)',
                      inputTextColor: '#670202',
                      inputBorderColor: '#670202',
                      buttonBgColor: '#670202',
                      buttonTextColor: '#FFFFFF',
                      wishesBgColor: 'transparent',
                      wishesTextColor: '#670202',
                      showGiftButton: sections.bank_qr,
                      rsvpTitle: (
                        <span
                          className="inline-block pb-2 text-[29px] leading-[1.4] sm:text-[32px]"
                          style={{ fontFamily: JMII_FONTS.ecatherina }}
                        >
                          {copy.title('rsvp', 'Xác nhận tham dự')}
                        </span>
                      ),
                      ready: isIntroReady,
                    }}
                  />
                </section>
              )}

              {/* 9. CHÂN TRANG RÈM NHUNG ĐỎ */}
              <footer
                className="relative overflow-hidden px-6 py-12 text-center text-white"
                style={{
                  backgroundColor: '#520101',
                  backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/rw-red-curtain.png")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <p className="mx-auto max-w-[300px] text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                  {copy.thankYou('Sự hiện diện của bạn là món quà trân quý nhất đối với gia đình chúng tôi trong ngày trọng đại này.')}
                </p>
                <p className="mt-5 text-[38px] leading-[1.35] sm:text-[44px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                  {copy.title('thank_you', 'Thank you!')}
                </p>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
