'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiFrostedMirrorCover } from '@/components/wedding/jmii/JmiiInteractiveCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiEditorialCollage,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getJmiiMonthEnglish,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface GoldenHourTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 6 (Jmii): Thiệp Golden Hour.
 * Bìa gương vàng cổ điển phủ sương mờ tương tác "CHẠM & KÉO", lịch trên ảnh, khung ren dấu sáp vàng & bộ ảnh tông ấm #8D8062.
 */
export function GoldenHourTemplate({
  payload,
  guestName,
  preferredSide = null,
}: GoldenHourTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.goldenHour[0],
  );
  const albumPhotos = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    sorted_album,
    [...JMII_CURATED_PHOTOS.goldenHour],
  );
  const mirrorPhoto = albumPhotos[1] || heroPhoto;
  const envPhoto = albumPhotos[2] || heroPhoto;
  const calendarPhoto = albumPhotos[3] || heroPhoto;
  const thankPhoto = albumPhotos[4] || heroPhoto;

  const tocSections: QuickTocSectionItem[] = [
    { id: 'guong-vang', label: 'Khung gương & Đếm ngược' },
    { id: 'thong-tin-le-cuoi', label: 'The Wedding Of' },
    { id: 'lich-trinh', label: 'Lịch trình & Dress Code' },
    { id: 'from-then', label: 'Câu chuyện & Album' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '3:30 PM', title: 'ĐÓN KHÁCH / GUEST ARRIVAL' },
    { time: '4:30 PM', title: 'LỄ VOWS / WEDDING CEREMONY' },
    { time: '5:30 PM', title: 'TIỆC COCKTAIL / COCKTAIL HOUR' },
    { time: '6:30 PM', title: 'KHAI TIỆC / RECEPTION BEGINS' },
    { time: '7:00 PM', title: 'TRÒ CHƠI / GAME' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline);
  const dressCodeColors = copy.dresscodeColors([
    '#5B3A29',
    '#8A6A52',
    '#B68C63',
    '#C6A375',
    '#DDD1BF',
    '#FCF4E3',
  ]);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, isOpened, onOpen }) => (
        <JmiiFrostedMirrorCover
          couplePhotoUrl={mirrorPhoto}
          weddingDate={primaryEvent.solar_date}
          isOpen={isOpened}
          onOpen={onOpen}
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
        const storyExcerpt = copy.story(
          'Dưới ánh nắng dịu dàng của giờ vàng, hai trái tim cùng hòa chung nhịp đập để bước sang hành trình vĩnh cửu.',
        );
        const dresscodeNoteText = copy.dresscodeNote('');
        const useCustomTimelineTitle = Boolean(
          copy.overrides.section_titles?.timeline?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const useCustomStoryTitle = Boolean(
          copy.overrides.section_titles?.our_story?.trim() || copy.overrides.vietnamese_titles_enabled,
        );
        const useCustomAlbumTitle = Boolean(
          copy.overrides.section_titles?.album?.trim() || copy.overrides.vietnamese_titles_enabled,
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
              className="relative overflow-hidden text-[#694E1F]"
              style={{
                backgroundColor: '#F7F6F4',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. HERO TOÀN KHUNG */}
              <header className="relative h-[620px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(1,1,1,0.28) 0%, rgba(1,1,1,0) 35%, rgba(1,1,1,0.72) 100%)',
                  }}
                />

                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  requireScroll={false}
                  className="absolute inset-x-0 top-8 px-4 text-center text-white"
                >
                  <p className="text-[30px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                    We&apos;re getting married
                  </p>
                </ScrollReveal>

                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <ScrollReveal variant="slide-up" delayMs={200} ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="text-[36px] uppercase leading-[1.2] tracking-[0.06em]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      <span className="block">{groomShort}</span>
                      <span className="my-3.5 block text-[20px] leading-none" style={{ fontFamily: JMII_FONTS.desirable }}>
                        &amp;
                      </span>
                      <span className="block">{brideShort}</span>
                    </h1>
                    <p
                      className="mt-3 text-[20px] tracking-[0.18em]"
                      style={{ fontFamily: JMII_FONTS.oranienbaum }}
                    >
                      {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. OUR SPECIAL DAY + KHUNG GƯƠNG VÀNG OVAL */}
              <section id="guong-vang" className="relative px-5 py-12 text-center">
                <img
                  src={`${JMII_DECOR_DIR}/gold-flourish-backdrop.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-[90%] opacity-55"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10">
                  <p className="text-[28px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                    Our Special Day
                  </p>
                  {sections.countdown && (
                    <>
                      <p
                        className="mt-1 text-base tracking-[0.2em]"
                        style={{ fontFamily: JMII_FONTS.britishGreen }}
                      >
                        BEGINS IN
                      </p>
                      <JmiiCountdownRow
                        solarDate={primaryEvent.solar_date}
                        timeRange={primaryEvent.time_range}
                        color="#694E1F"
                        numberFont={JMII_FONTS.britishGreen}
                        className="mt-3"
                      />
                    </>
                  )}
                </ScrollReveal>

                <ScrollReveal
                  variant="scale-pop"
                  delayMs={120}
                  ready={isIntroReady}
                  className="relative z-10 mx-auto my-6 h-[320px] w-[250px]"
                >
                  <div className="absolute inset-[20px] overflow-hidden rounded-[50%] bg-[#EAE4D8]">
                    <img src={mirrorPhoto} alt="Ảnh cặp đôi" className="h-full w-full object-cover" />
                  </div>
                  <img
                    src={`${JMII_DECOR_DIR}/gold-oval-mirror.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none relative z-10 h-full w-full object-contain drop-shadow-lg"
                  />
                </ScrollReveal>

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10">
                  <p className="text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                    {copy.heroInvite('Trân trọng kính mời')} <strong>{displayGuest}</strong> đến chung vui cùng chúng tôi trong{' '}
                    <span className="lowercase">{primaryEvent.ceremony_name || 'ngày trọng đại'}</span>.
                  </p>
                </ScrollReveal>
              </section>

              {/* 3. PHONG BÌ VÀNG KEM & WHERE LOVE BEGINS */}
              <section className="relative px-5 py-10 text-center">
                <ScrollReveal variant="slide-up" ready={isIntroReady} className="relative mx-auto flex h-[300px] max-w-[330px] items-end justify-center">
                  <img
                    src={`${JMII_DECOR_DIR}/olive-calla-bouquet-right.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -right-2 z-30 w-[112px]"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/cream-lace-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />
                  <div className="relative z-10 mb-14 w-[210px] rotate-2 border-4 border-white bg-white shadow-xl">
                    <img src={envPhoto} alt="Where love begins" className="aspect-[4/5] w-full object-cover" />
                  </div>
                  <img
                    src={`${JMII_DECOR_DIR}/cream-lace-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/gold-wax-seal.png`}
                    alt=""
                    aria-hidden="true"
                    className="animate-jmii-pulse pointer-events-none absolute bottom-[72px] z-30 h-12 w-12 object-contain"
                  />
                </ScrollReveal>
                {copy.hasCustomQuote ? (
                  <p className="mx-auto mt-10 max-w-[300px] text-sm italic leading-relaxed" style={{ fontFamily: JMII_FONTS.lora }}>
                    {copy.quote('Where LOVE BEGINS')}
                  </p>
                ) : (
                  <p className="mt-10 text-[34px] leading-none" style={{ fontFamily: JMII_FONTS.desirable }}>
                    Where{' '}
                    <span className="text-[22px] tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.britishGreen }}>
                      LOVE BEGINS
                    </span>
                  </p>
                )}
              </section>

              {/* 4. THE WEDDING OF + PHÁC HỌA KIẾN TRÚC RESORT */}
              <section id="thong-tin-le-cuoi" className="relative px-6 py-12 text-center">
                <img
                  src={`${JMII_DECOR_DIR}/gold-resort-sketch.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 w-full opacity-25"
                />

                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10">
                  <p className="text-[24px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                    The Wedding Of
                  </p>
                  <div
                    className="mx-auto mt-5 grid max-w-[360px] grid-cols-2 gap-4 text-[12px]"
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

                  <h2
                    className="mt-7 text-[32px] uppercase tracking-[0.06em]"
                    style={{ fontFamily: JMII_FONTS.britishGreen }}
                  >
                    {groomFull}
                    <span className="my-1 block text-2xl" style={{ fontFamily: JMII_FONTS.desirable }}>
                      &amp;
                    </span>
                    {brideFull}
                  </h2>

                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)}
                  </p>
                  <p className="mt-1 text-lg tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.oranienbaum }}>
                    {String(day).padStart(2, '0')} THÁNG {String(month).padStart(2, '0')} NĂM {year}
                  </p>

                  <div className="mx-auto mt-5 max-w-[250px]" style={{ fontFamily: JMII_FONTS.lora }}>
                    <p className="text-[11px] font-semibold uppercase leading-snug tracking-[0.04em]">
                      TẠI {primaryEvent.venue_name}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed opacity-85">
                      {primaryEvent.address_text || primaryEvent.address}
                    </p>
                  </div>

                  <JmiiMapPinButton event={primaryEvent} accentColor="#694E1F" />
                </ScrollReveal>
              </section>

              {/* 5. LỊCH THÁNG PHỦ TRỰC TIẾP TRÊN ẢNH CƯỚI */}
              <section className="relative overflow-hidden py-12 text-center text-white">
                <img
                  src={calendarPhoto}
                  alt="Lịch ngày cưới"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50" />
                <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10 px-6">
                  <p className="text-[34px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                    {getJmiiMonthEnglish(primaryEvent.solar_date)}
                  </p>
                  <div className="mt-3">
                    <JmiiMonthCalendar
                      solarDate={primaryEvent.solar_date}
                      textColor="#FFFFFF"
                      heartColor="#C6A375"
                      heartTextColor="#FFFFFF"
                    />
                  </div>
                </ScrollReveal>
              </section>

              {/* 6. KHUNG REN DẤU SÁP VÀNG (TIMELINE & DRESS CODE NEUTRAL TONES) */}
              {(sections.timeline || sections.dresscode) && (
                <section id="lich-trinh" className="relative px-5 py-12 text-center">
                  {sections.timeline && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                        {useCustomTimelineTitle ? (
                          <p className="text-[32px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.desirable }}>
                            {copy.title('timeline', 'Timeline')}
                          </p>
                        ) : (
                          <>
                            <p className="text-[36px] tracking-[0.08em]" style={{ fontFamily: JMII_FONTS.braven }}>
                              WEDDING
                            </p>
                            <p className="-mt-3 text-[34px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                              Timeline
                            </p>
                          </>
                        )}
                      </ScrollReveal>

                      <div className="relative mx-auto mt-6 max-w-[360px] px-7 py-10">
                        <img
                          src={`${JMII_DECOR_DIR}/gold-lace-square-frame.png`}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full object-fill"
                        />
                        <img
                          src={`${JMII_DECOR_DIR}/gold-wax-seal.png`}
                          alt=""
                          aria-hidden="true"
                          className="animate-jmii-pulse pointer-events-none absolute -top-5 left-1/2 z-20 h-12 w-12 -translate-x-1/2 object-contain"
                        />
                        <div className="relative z-10">
                          <JmiiTimelineList
                            items={timelineItems}
                            textColor="#694E1F"
                            accentColor="#694E1F"
                            mode="minimal"
                            ready={isIntroReady}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {sections.timeline && sections.dresscode && (
                    <img
                      src={`${JMII_DECOR_DIR}/gold-hydrangea-relief.png`}
                      alt=""
                      aria-hidden="true"
                      className="mx-auto my-6 w-32 opacity-85"
                    />
                  )}

                  {sections.dresscode && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                        <h2 className="text-[30px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          {copy.title('dress_code', 'Dress code / trang phục')}
                        </h2>
                        <p className="mt-7 text-base tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.braven }}>
                          NEUTRAL TONES
                        </p>
                      </ScrollReveal>

                      <div className="mx-auto mt-5 max-w-[360px] rounded-2xl border border-[#694E1F]/20 bg-white/75 p-5 shadow-sm">
                        <JmiiDressCodeSwatches colors={dressCodeColors} ready={isIntroReady} />
                        {dresscodeNoteText && (
                          <p className="mt-3 text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                            {dresscodeNoteText}
                          </p>
                        )}
                        <div className="mt-4 space-y-1 text-xs" style={{ fontFamily: JMII_FONTS.lora }}>
                          <p>
                            <strong>QUÝ BÀ:</strong> {copy.dresscodeLadyNote('Đầm dạ hội thanh lịch tông kem, be hoặc nâu nhạt')}
                          </p>
                          <p>
                            <strong>QUÝ ÔNG:</strong> {copy.dresscodeGentlemanNote('Vest hoặc sơ mi lịch sự đồng bộ sắc trung tính')}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </section>
              )}

              {/* 7. FROM THEN TO FOREVER & GOLDEN HOUR COLLAGE (#8D8062) */}
              {sections.love_story && (
                <section id="from-then" className="px-6 py-10 text-center">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    {useCustomStoryTitle ? (
                      <h2 className="text-[34px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                      </h2>
                    ) : (
                      <>
                        <h2 className="text-[36px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          From then
                        </h2>
                        <p className="mt-6 text-xs uppercase tracking-[0.22em]" style={{ fontFamily: JMII_FONTS.lora }}>
                          TO FOREVER
                        </p>
                      </>
                    )}
                    <p className="mx-auto mt-3.5 max-w-[330px] text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                      {storyExcerpt}
                    </p>
                  </ScrollReveal>
                </section>
              )}

              {sections.album && (
                <section className="bg-[#8D8062] px-5 py-12 text-center text-white">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mb-6">
                    {useCustomAlbumTitle ? (
                      <p className="text-[32px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                      </p>
                    ) : (
                      <>
                        <p className="text-[34px] leading-none" style={{ fontFamily: JMII_FONTS.braven }}>
                          GOLDEN HOUR
                        </p>
                        <p className="-mt-1 text-[34px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                          of love
                        </p>
                      </>
                    )}
                  </ScrollReveal>
                  <JmiiEditorialCollage photos={albumPhotos} ready={isIntroReady} />
                </section>
              )}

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
                    rsvpTextColor: '#694E1F',
                    inputBgColor: 'rgba(255,255,255,0.85)',
                    inputTextColor: '#694E1F',
                    inputBorderColor: '#694E1F',
                    buttonBgColor: '#8D8062',
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: '#F5F4F0',
                    wishesTextColor: '#705628',
                    showGiftButton: sections.bank_qr,
                    ready: isIntroReady,
                  }}
                />
              )}

              {/* 9. THANK YOU BANNER & FOOTER */}
              <footer className="relative overflow-hidden">
                <div className="relative h-[280px] w-full">
                  <img src={thankPhoto} alt="Cảm ơn quý khách" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/48" />
                  <ScrollReveal
                    variant="text-reveal"
                    ready={isIntroReady}
                    className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white"
                  >
                    <h2 className="text-[34px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('thank_you', 'Thank you!')}
                    </h2>
                    <p className="mt-5 max-w-[320px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('Cảm ơn bạn đã dành thời gian quý báu đến chúc phúc cho tình yêu của chúng mình!')}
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
