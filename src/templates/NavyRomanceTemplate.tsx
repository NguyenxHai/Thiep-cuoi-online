'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { NavyRomanceRibbonCover } from '@/components/wedding/jmii/JmiiSignatureCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getCoupleInitials,
  getJmiiMonthEnglish,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface NavyRomanceTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 2 (Jmii): Thiệp Navy Romance.
 * Xen kẽ nền giấy thạch cao trắng ngà & giấy rách xanh Navy (#1A3E59), phong bì navy sáp bạc cùng 2 cánh bướm xanh.
 */
export function NavyRomanceTemplate({
  payload,
  guestName,
  preferredSide = null,
}: NavyRomanceTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;
  const initials = getCoupleInitials(groomShort, brideShort);

  const heroPhoto = resolveCuratedHeroPhoto(wedding.cover_image_url, JMII_CURATED_PHOTOS.navy[0]);
  const albumPhotos = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    sorted_album,
    [...JMII_CURATED_PHOTOS.navy],
  );
  const envPhotoA = albumPhotos[1] || JMII_CURATED_PHOTOS.navy[1];
  const envPhotoB = albumPhotos[2] || JMII_CURATED_PHOTOS.navy[2];
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.navy[3],
  );
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.navy[4],
  );
  const storyBannerPhoto = albumPhotos[5] || JMII_CURATED_PHOTOS.navy[5];

  const tocSections: QuickTocSectionItem[] = [
    { id: 'phong-bi-navy', label: 'Phong bì & Đếm ngược' },
    { id: 'thong-tin-le-cuoi', label: 'Thông tin lễ cưới' },
    { id: 'lich-trinh', label: 'Lịch trình & Lịch tháng' },
    { id: 'album-anh', label: 'Album ảnh' },
    { id: 'so-luu-but', label: 'RSVP & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '08:30', title: 'LỄ VU QUY / NHÀ GÁI', description: 'Nghi thức gia tiên trang trọng' },
    { time: '10:00', title: 'LỄ TÂN HÔN / NHÀ TRAI', description: 'Đón dâu & lễ ra mắt hai họ' },
    { time: '17:30', title: 'ĐÓN KHÁCH / WELCOME GUESTS', description: 'Chụp ảnh lưu niệm tại sảnh tiệc' },
    { time: '19:00', title: 'KHAI TIỆC / RECEPTION', description: 'Dùng tiệc tối & nâng ly chung vui' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline);
  const dressCodeColors = copy.dresscodeColors([
    '#DBD5C9',
    '#E9D0CB',
    '#D0AA95',
    '#BDC1CE',
    '#1A3E59',
    '#0F2537',
  ]);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <NavyRomanceRibbonCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          envPhotoA={envPhotoA}
          envPhotoB={envPhotoB}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const groomFather = wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh';
        const groomMother = wedding.groom_info.mother_name || 'Bà Trần Thị Lan';
        const brideFather = wedding.bride_info.father_name || 'Ông Lê Quang Huy';
        const brideMother = wedding.bride_info.mother_name || 'Bà Phạm Thị Hương';
        const letterText = copy.story(
          'Cảm ơn em đã luôn bước bên anh qua mọi chặng đường, để từ hôm nay hai ta chính thức viết nên câu chuyện chung đôi trọn đời.',
        );
        const dresscodeNoteText = copy.dresscodeNote('');
        const useCustomSaveDate = Boolean(
          copy.overrides.section_titles?.save_the_date?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const useCustomRsvpTitle = Boolean(
          copy.overrides.section_titles?.rsvp?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const useCustomStoryTitle = Boolean(
          copy.overrides.section_titles?.our_story?.trim() || copy.overrides.vietnamese_titles_enabled,
        );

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
              className="relative overflow-hidden text-[#1A3E59]"
              style={{
                backgroundColor: '#F5F5F4',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. HERO FULL-BLEED */}
              <header className="relative h-[640px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(1,1,1,0.35) 0%, rgba(1,1,1,0) 32%, rgba(1,1,1,0.68) 100%)',
                  }}
                />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  requireScroll={false}
                  className="absolute inset-x-0 top-7 text-center text-white"
                >
                  <p className="text-[20px] tracking-[0.26em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    {formatJmiiDateDots(primaryEvent.solar_date)}
                  </p>
                </ScrollReveal>

                <div className="absolute inset-x-0 bottom-8 px-6 text-white">
                  <ScrollReveal variant="slide-left" delayMs={180} ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="text-[44px] uppercase leading-none tracking-[0.04em] drop-shadow sm:text-[52px]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      {groomShort}
                    </h1>
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" delayMs={300} ready={isIntroReady} requireScroll={false}>
                    <p
                      className="mt-1 flex items-baseline gap-3 text-[44px] uppercase leading-none tracking-[0.04em] drop-shadow sm:text-[52px]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      <span className="text-[42px] normal-case" style={{ fontFamily: JMII_FONTS.newYork }}>
                        &amp;
                      </span>
                      <span>{brideShort}</span>
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. SAVE THE DATE + PHONG BÌ NAVY DẤU SÁP BẠC & 2 BƯỚM XANH */}
              <section id="phong-bi-navy" className="relative overflow-hidden px-5 pb-14 pt-10 text-center">
                <img
                  src={`${JMII_DECOR_DIR}/roman-arch.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[96%] opacity-85"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10 flex items-center justify-center">
                  {useCustomSaveDate ? (
                    <p className="text-[24px] tracking-[0.08em]" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                      {copy.title('save_the_date', 'SAVE THE DATE')}
                    </p>
                  ) : (
                    <>
                      <span
                        className="-mr-1 text-[56px] leading-none"
                        style={{ fontFamily: JMII_FONTS.desirable }}
                      >
                        S
                      </span>
                      <div className="text-left leading-tight" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                        <p className="text-[24px] tracking-[0.08em]">AVE</p>
                        <p className="text-[24px] tracking-[0.08em]">THE DATE</p>
                      </div>
                    </>
                  )}
                </ScrollReveal>

                {/* Phong bì Navy mở sẵn */}
                <div className="relative z-10 mx-auto mt-14 flex h-[310px] w-full max-w-[335px] items-end justify-center">
                  {/* Bướm xanh bay vỗ cánh */}
                  <img
                    src={`${JMII_DECOR_DIR}/blue-butterfly-1.png`}
                    alt=""
                    aria-hidden="true"
                    className="animate-jmii-swing pointer-events-none absolute -top-6 left-4 z-30 w-[76px] drop-shadow"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/blue-butterfly-2.png`}
                    alt=""
                    aria-hidden="true"
                    className="animate-jmii-swing pointer-events-none absolute -bottom-8 right-2 z-30 w-[56px] drop-shadow"
                    style={{ animationDelay: '0.8s' }}
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/navy-ribbon.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-8 top-6 z-0 w-[130px] opacity-90"
                  />

                  <img
                    src={`${JMII_DECOR_DIR}/navy-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />

                  {/* Hai ảnh polaroid nảy ra từ phong bì */}
                  <ScrollReveal
                    variant="scale-pop"
                    delayMs={180}
                    ready={isIntroReady}
                    className="relative z-10 mb-14 flex items-end justify-center"
                  >
                    <div className="-mr-5 -rotate-6 border-4 border-white bg-white shadow-lg">
                      <img src={envPhotoA} alt="Kỷ niệm 1" className="h-[135px] w-[105px] object-cover" />
                    </div>
                    <div className="rotate-6 border-4 border-white bg-white shadow-xl">
                      <img src={envPhotoB} alt="Kỷ niệm 2" className="h-[168px] w-[130px] object-cover" />
                    </div>
                  </ScrollReveal>

                  <img
                    src={`${JMII_DECOR_DIR}/navy-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/silver-wax-seal.png`}
                    alt=""
                    aria-hidden="true"
                    className="animate-jmii-pulse pointer-events-none absolute bottom-14 z-30 h-[52px] w-[52px] object-contain drop-shadow"
                  />
                </div>

                {sections.countdown && (
                  <div className="relative z-10 mt-10">
                    <p
                      className="text-[17px] uppercase tracking-[0.14em]"
                      style={{ fontFamily: JMII_FONTS.braven }}
                    >
                      {copy.title('countdown', 'WE WILL BECOME HUSBAND AND WIFE IN')}
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#1A3E59"
                      numberFont={JMII_FONTS.britishGreen}
                      showLabels
                      className="mt-4"
                    />
                  </div>
                )}
              </section>

              {/* 3. BANNER TWO HEARTS ONE STORY */}
              <section className="relative h-[460px] w-full overflow-hidden">
                <img
                  src={storyBannerPhoto}
                  alt="Two hearts one story"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  className="absolute inset-x-0 bottom-8 text-center text-white"
                >
                  {copy.hasCustomQuote ? (
                    <p className="mx-auto max-w-[330px] px-4 text-[18px] leading-relaxed" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                      {copy.quote('TWO HEARTS ONE STORY')}
                    </p>
                  ) : (
                    <>
                      <p className="text-[28px] leading-[1.2]" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                        <span className="text-[38px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                          T
                        </span>
                        WO HEARTS
                      </p>
                      <p className="mt-3 text-[24px] tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                        ONE STORY
                      </p>
                    </>
                  )}
                </ScrollReveal>
              </section>

              {/* 4. THÔNG TIN HAI HỌ & THIỆP MỜI NỀN NAVY */}
              <section
                id="thong-tin-le-cuoi"
                className="relative px-6 py-14 text-center text-[#EEEDED]"
                style={{
                  backgroundColor: '#1A3E59',
                  backgroundImage: `url("${JMII_DECOR_DIR}/navy-paper-section.png")`,
                  backgroundSize: 'cover',
                }}
              >
                <img
                  src={`${JMII_DECOR_DIR}/navy-lace-sketch-top.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-55"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10">
                  <div
                    className="grid grid-cols-2 gap-4 divide-x divide-[#EEEDED]/25 text-[12px]"
                    style={{ fontFamily: JMII_FONTS.lora }}
                  >
                    <div className="pr-2">
                      <p className="font-semibold uppercase tracking-[0.14em]">NHÀ GÁI</p>
                      <p className="mt-1">{brideFather}</p>
                      <p>{brideMother}</p>
                    </div>
                    <div className="pl-2">
                      <p className="font-semibold uppercase tracking-[0.14em]">NHÀ TRAI</p>
                      <p className="mt-1">{groomFather}</p>
                      <p>{groomMother}</p>
                    </div>
                  </div>

                  <p
                    className="mt-8 text-[32px] tracking-[0.18em] text-white"
                    style={{ fontFamily: JMII_FONTS.newYork }}
                  >
                    {initials}
                  </p>
                  <p className="mt-3 text-xs tracking-wide opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                    {copy.heroInvite('Trân trọng kính mời')} <strong className="font-semibold">{displayGuest}</strong> tới dự{' '}
                    <span className="lowercase">{primaryEvent.ceremony_name || 'lễ thành hôn'}</span> của
                  </p>

                  <h2
                    className="mt-4 text-[34px] leading-tight text-white"
                    style={{ fontFamily: JMII_FONTS.hoaTay }}
                  >
                    {groomFull}
                    <span className="my-1 block text-2xl">&amp;</span>
                    {brideFull}
                  </h2>

                  <p
                    className="mt-6 text-lg tracking-[0.16em]"
                    style={{ fontFamily: JMII_FONTS.oranienbaum }}
                  >
                    {formatJmiiTimeLabel(primaryEvent.time_range)} · THÁNG {String(month).padStart(2, '0')} · NĂM {year}
                  </p>
                  <p className="mt-1 text-[44px] leading-none text-white" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    {String(day).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-xs italic opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                    ({primaryEvent.lunar_date})
                  </p>

                  <div className="mx-auto mt-6 max-w-[270px]" style={{ fontFamily: JMII_FONTS.lora }}>
                    <p className="text-[11px] font-semibold uppercase leading-snug tracking-[0.06em]">
                      TẠI {primaryEvent.venue_name}
                    </p>
                    <p className="mt-1 text-[10px] leading-relaxed opacity-80">
                      {primaryEvent.address_text || primaryEvent.address}
                    </p>
                  </div>

                  <JmiiMapPinButton event={primaryEvent} accentColor="#BDC1CE" />
                </ScrollReveal>
              </section>

              {/* 5. WEDDING TIMELINE & DRESS CODE (NỀN TRẮNG) */}
              {(sections.timeline || sections.dresscode) && (
                <section id="lich-trinh" className="px-6 py-12 text-center">
                  {sections.timeline && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                        <h2 className="text-[32px] leading-tight" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          {copy.title('timeline', 'Wedding Timeline')}
                        </h2>
                      </ScrollReveal>
                      <div className="mt-6">
                        <JmiiTimelineList
                          items={timelineItems}
                          textColor="#1A3E59"
                          accentColor="#1A3E59"
                          mode="icons"
                          ready={isIntroReady}
                        />
                      </div>
                    </>
                  )}

                  {sections.dresscode && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady} className={sections.timeline ? 'mt-10' : ''}>
                        <h2 className="text-[30px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          {copy.title('dress_code', 'Dress code / trang phục')}
                        </h2>
                        {dresscodeNoteText && (
                          <p className="mx-auto mt-2 max-w-[300px] text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                            {dresscodeNoteText}
                          </p>
                        )}
                      </ScrollReveal>
                      <div className="mt-6">
                        <JmiiDressCodeSwatches colors={dressCodeColors} ready={isIntroReady} />
                      </div>
                    </>
                  )}
                </section>
              )}

              {/* 6. OUR SPECIAL DAY CALENDAR (NỀN NAVY) + FILMSTRIP */}
              <section
                className="relative px-6 py-12 text-center text-[#F1F3F4]"
                style={{
                  backgroundColor: '#1A3E59',
                  backgroundImage: `url("${JMII_DECOR_DIR}/navy-paper-section.png")`,
                  backgroundSize: 'cover',
                }}
              >
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p className="text-[26px] tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                    OUR SPECIAL DAY
                  </p>
                  <p className="mt-1 text-[28px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    {getJmiiMonthEnglish(primaryEvent.solar_date)}
                  </p>
                  <div className="mt-4">
                    <JmiiMonthCalendar
                      solarDate={primaryEvent.solar_date}
                      textColor="#F1F3F4"
                      heartColor="#FFFFFF"
                      heartTextColor="#1A3E59"
                    />
                  </div>
                </ScrollReveal>

                {/* Dải Filmstrip 5 ảnh ngang */}
                <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
                  {albumPhotos.slice(0, 5).map((src, idx) => (
                    <div
                      key={`${src}-strip-${idx}`}
                      className="h-28 w-24 shrink-0 overflow-hidden border-2 border-[#BDC1CE]/50 shadow"
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  ))}
                </div>
              </section>

              {/* 7. THE GROOM / THE BRIDE POLAROID + TÂM THƯ */}
              <section className="relative px-6 py-12 text-center">
                <div className="relative mx-auto max-w-[350px] space-y-6">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="flex items-center gap-4">
                      <div className="-rotate-3 w-[60%] border-[6px] border-white bg-white shadow-lg">
                        <img src={groomPortrait} alt={groomFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <div className="w-[40%] text-left">
                        <p className="text-[26px] leading-none" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                          The Groom
                        </p>
                        <p className="mt-1 text-sm font-semibold tracking-widest uppercase" style={{ fontFamily: JMII_FONTS.lora }}>
                          {groomShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>

                  <div className="flex justify-center">
                    <img
                      src={`${JMII_DECOR_DIR}/silver-wax-seal.png`}
                      alt=""
                      aria-hidden="true"
                      className="-my-4 z-10 h-12 w-12 object-contain drop-shadow"
                    />
                  </div>

                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="flex flex-row-reverse items-center gap-4">
                      <div className="rotate-3 w-[60%] border-[6px] border-white bg-white shadow-lg">
                        <img src={bridePortrait} alt={brideFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <div className="w-[40%] text-right">
                        <p className="text-[26px] leading-none" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                          The Bride
                        </p>
                        <p className="mt-1 text-sm font-semibold tracking-widest uppercase" style={{ fontFamily: JMII_FONTS.lora }}>
                          {brideShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>

                {sections.love_story && (
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mx-auto mt-10 max-w-[340px]">
                    <img
                      src={`${JMII_DECOR_DIR}/flourish-script.png`}
                      alt=""
                      aria-hidden="true"
                      className="mx-auto mb-3 w-36 opacity-75"
                    />
                    {useCustomStoryTitle && (
                      <h3 className="mb-2 text-[26px] leading-tight" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                      </h3>
                    )}
                    <p className="text-[13px] italic leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                      {letterText}
                    </p>
                  </ScrollReveal>
                )}

                {sections.album && (
                  <div id="album-anh" className="-mx-6 mt-10">
                    {(copy.overrides.section_titles?.album?.trim() || copy.overrides.vietnamese_titles_enabled) && (
                      <h3 className="mb-4 px-6 text-[28px] leading-tight" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                      </h3>
                    )}
                    <JmiiGallerySlider
                      photos={albumPhotos}
                      accentColor="#1A3E59"
                      borderColor="rgba(26,62,89,0.22)"
                      ready={isIntroReady}
                    />
                  </div>
                )}
              </section>

              {/* 8. FORM RSVP NỀN NAVY + SỔ LƯU BÚT TRẮNG */}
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
                    sectionBgColor: '#1A3E59',
                    sectionBgImage: `${JMII_DECOR_DIR}/navy-paper-section.png`,
                    rsvpTextColor: '#F1F3F4',
                    inputBgColor: 'rgba(26, 62, 89, 0.55)',
                    inputTextColor: '#FFFFFF',
                    inputBorderColor: '#BDC1CE',
                    buttonBgColor: 'linear-gradient(9deg, #EEEDED 0%, #BDC1CE 100%)',
                    buttonTextColor: '#1A3E59',
                    wishesBgColor: '#F5F5F4',
                    wishesTextColor: '#1A3E59',
                    showGiftButton: sections.bank_qr,
                    rsvpTitle: useCustomRsvpTitle ? (
                      <h2 className="pb-2 text-[28px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('rsvp', 'Xác nhận tham dự')}
                      </h2>
                    ) : (
                      <div>
                        <p className="text-[24px] tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                          SEND YOUR WISHES
                        </p>
                        <p className="mt-1 pb-2 text-[34px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          to us
                        </p>
                      </div>
                    ),
                    ready: isIntroReady,
                  }}
                />
              )}

              {/* 9. THANK YOU BANNER & FOOTER */}
              <footer className="relative overflow-hidden">
                <div className="relative h-[280px] w-full">
                  <img src={heroPhoto} alt="Cảm ơn quý khách" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-[#0D1E2E]/65" />
                  <ScrollReveal
                    variant="text-reveal"
                    ready={isIntroReady}
                    className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white"
                  >
                    <h2 className="text-[34px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('thank_you', 'Thank you!')}
                    </h2>
                    <p className="mt-6 max-w-[320px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('Cảm ơn bạn đã đến chung vui và gửi lời chúc tốt đẹp nhất tới gia đình chúng mình.')}
                    </p>
                  </ScrollReveal>
                </div>
                <div className="py-5 text-center text-[11px] uppercase tracking-[0.22em] opacity-75" style={{ fontFamily: JMII_FONTS.lora }}>
                  {groomShort} &amp; {brideShort} — Chạm Studio Wedding
                </div>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
