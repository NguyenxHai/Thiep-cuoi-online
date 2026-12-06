'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiCottonEnvelopeCover } from '@/components/wedding/jmii/JmiiNext6Covers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getJmiiMonthEnglish,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_FONTS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ThanhDatTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 13 (Jmii): Thiệp Thành Đạt.
 * Phong bì cotton trắng & hoa cẩm tú cầu xanh ô-liu, lịch đặt trên vườn Monet, timeline cốc champagne & tranh Hoa Súng.
 */
export function ThanhDatTemplate({
  payload,
  guestName,
  preferredSide = null,
}: ThanhDatTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.thanhDat[0],
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...JMII_CURATED_PHOTOS.thanhDat,
  ]);
  const envPhotoL = albumPhotos[0] || heroPhoto;
  const envPhotoR = albumPhotos[1] || heroPhoto;
  const dividerPhoto = albumPhotos[2] || heroPhoto;
  const gardenQuotePhoto = albumPhotos[5] || heroPhoto;
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.thanhDat[4],
  );
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.thanhDat[3],
  );

  const dressColors = wedding.custom_config.dresscode?.colors?.length
    ? wedding.custom_config.dresscode.colors.map((c) => (typeof c === 'string' ? c : c.hex))
    : ['#E6DBC8', '#CCB9A4'];

  const tocSections: QuickTocSectionItem[] = [
    { id: 'phong-bi-cam-tu', label: 'Mở đầu' },
    { id: 'thong-tin-le-cuoi', label: 'Thông tin lễ cưới' },
    { id: 'cau-chuyen-cap-doi', label: 'Câu chuyện & Polaroid' },
    { id: 'lich-timeline', label: 'Lịch & Dresscode' },
    { id: 'album-wishes', label: 'Album & Lời chúc' },
  ];

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <JmiiCottonEnvelopeCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          paperBgSrc={`${JMII_NEXT6_DECOR_DIR}/td-cotton-paper.png`}
          envelopeSrc={`${JMII_NEXT6_DECOR_DIR}/td-env-closed.png`}
          waxSealSrc={`${JMII_NEXT6_DECOR_DIR}/td-olive-wax.png`}
          accentColor="#52613E"
          topLeftFlorals={[
            {
              src: `${JMII_NEXT6_DECOR_DIR}/td-hydrangea-left.png`,
              className: '-left-8 -top-10 w-[135px]',
            },
          ]}
          bottomRightFlorals={[
            {
              src: `${JMII_NEXT6_DECOR_DIR}/td-hydrangea-right.png`,
              className: '-bottom-14 -right-6 w-[145px]',
            },
          ]}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const dressColors = copy.dresscodeColors(['#E6DBC8', '#CCB9A4']);
        const dresscodeNoteText = copy.dresscodeNote('');
        const defaultTimelineItems = [
          { time: '17:30', title: 'ĐÓN KHÁCH', description: '' },
          { time: '19:00', title: 'KHAI TIỆC', description: '' },
        ];
        const timelineItems = copy.timelineItems(defaultTimelineItems);
        const loveStoryText = copy.story(
          'Một chặng đường cùng nhau trưởng thành, lắng nghe và chọn nắm tay đi hết những mùa hoa nở rực rỡ nhất.',
        );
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
        const useCustomRsvpTitle = Boolean(
          copy.overrides.section_titles?.rsvp?.trim() || copy.overrides.vietnamese_titles_enabled,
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
              className="relative overflow-hidden text-[#52613E]"
              style={{
                backgroundColor: '#FAF9F6',
                backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/td-cotton-paper.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. PHONG BÌ MỞ SẴN + 2 ẢNH POLAROID + CẨM TÚ CẦU */}
              <header id="phong-bi-cam-tu" className="relative overflow-hidden px-5 pb-12 pt-10 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                  <h1 className="text-[44px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                    {useCustomSaveDate ? copy.title('save_the_date', 'Save our date') : 'Save our date'}
                  </h1>
                </ScrollReveal>

                <div className="relative mx-auto mt-8 flex h-[340px] w-full max-w-[350px] items-end justify-center">
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-hydrangea-open-top.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -left-7 z-30 w-[135px] drop-shadow"
                  />
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-orchid-open-side.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[-14px] top-12 z-20 w-[115px] drop-shadow"
                  />

                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />

                  <ScrollReveal
                    variant="scale-pop"
                    delayMs={150}
                    ready={isIntroReady}
                    requireScroll={false}
                    className="relative z-10 mb-14 flex items-end justify-center"
                  >
                    <div className="-mr-5 -rotate-6 bg-white p-1.5 pb-6 shadow-md">
                      <img src={envPhotoL} alt="" className="h-[135px] w-[108px] object-cover" />
                    </div>
                    <div className="rotate-6 bg-white p-1.5 pb-7 shadow-xl">
                      <img src={envPhotoR} alt="" className="h-[162px] w-[132px] object-cover" />
                      <p className="mt-1.5 text-[11px] tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.hastegi }}>
                        {formatJmiiDateDots(primaryEvent.solar_date)}
                      </p>
                    </div>
                  </ScrollReveal>

                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-olive-wax.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[62px] z-30 h-[52px] w-[52px] object-contain drop-shadow"
                  />
                </div>
              </header>

              {/* ẢNH NGANG CHUYỂN NHỊP */}
              <img src={dividerPhoto} alt="" loading="lazy" className="h-[220px] w-full object-cover" />

              {/* 2. GIA ĐÌNH HAI BÊN & ĐỊA ĐIỂM */}
              <section id="thong-tin-le-cuoi" className="relative px-6 py-12 text-center">
                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/td-orchid-corner.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none -right-6 top-4 absolute w-28 opacity-80"
                />
                <div className="relative z-10 space-y-6">
                  <div className="mx-auto grid max-w-[340px] grid-cols-2 gap-4 text-xs" style={{ fontFamily: JMII_FONTS.lora }}>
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
                  <p className="text-xs uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {copy.heroInvite('KÍNH MỜI')} {displayGuest.toUpperCase()} THAM DỰ{' '}
                    {primaryEvent.ceremony_name?.toUpperCase() || 'LỄ CƯỚI'}
                  </p>
                  <p className="text-[30px] uppercase leading-tight tracking-[0.06em]" style={{ fontFamily: JMII_FONTS.hastegi }}>
                    {groomShort} &amp; {brideShort}
                  </p>
                  <p className="text-xs font-semibold tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)} | THÁNG {month}
                  </p>
                  <p className="text-[42px] leading-none" style={{ fontFamily: JMII_FONTS.hastegi }}>
                    {String(day).padStart(2, '0')}
                  </p>
                  <p className="text-xs opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                    NĂM {year} · ({primaryEvent.lunar_date})
                  </p>
                  <p className="mx-auto max-w-[275px] pt-1 text-xs font-semibold uppercase leading-snug" style={{ fontFamily: JMII_FONTS.lora }}>
                    {primaryEvent.venue_name}
                  </p>
                  <p className="mx-auto max-w-[275px] text-[10.5px] leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                    {primaryEvent.address_text || primaryEvent.address}
                  </p>
                  <div className="pt-2">
                    <JmiiMapPinButton event={primaryEvent} accentColor="#52613E" />
                  </div>
                </div>
              </section>

              {/* 3. BANNER ALL OF ME */}
              <section className="relative h-[420px] w-full overflow-hidden">
                <img src={gardenQuotePhoto} alt="All of me loves all of you" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-7 px-6 text-center text-white">
                  <p className="text-[32px] leading-[1.4] sm:text-[34px]" style={{ fontFamily: JMII_FONTS.beyond }}>
                    All of me loves all of you
                  </p>
                </div>
              </section>

              {/* 4. POLAROID CHÚ RỂ / CÔ DÂU + DẤU SÁP + OUR STORY */}
              <section id="cau-chuyen-cap-doi" className="px-6 py-12 text-center">
                <div className="mx-auto max-w-[320px] space-y-6">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="-rotate-2 bg-white p-2.5 pb-4 shadow-lg">
                      <img src={groomPortrait} alt={groomFull} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      <p className="mt-2 text-2xl" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                        Chú rể{' '}
                        <span className="text-lg uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.hastegi }}>
                          {groomShort}
                        </span>
                      </p>
                    </div>
                  </ScrollReveal>

                  <div className="relative z-10 -my-4 flex justify-center">
                    <img src={`${JMII_NEXT6_DECOR_DIR}/td-olive-wax.png`} alt="" aria-hidden="true" className="h-14 w-14 object-contain drop-shadow" />
                  </div>

                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="rotate-2 bg-white p-2.5 pb-4 shadow-lg">
                      <img src={bridePortrait} alt={brideFull} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      <p className="mt-2 text-2xl" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                        Cô dâu{' '}
                        <span className="text-lg uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.hastegi }}>
                          {brideShort}
                        </span>
                      </p>
                    </div>
                  </ScrollReveal>
                </div>

                {sections.love_story && (
                  <ScrollReveal variant="slide-up" ready={isIntroReady} className="mt-10">
                    <p className="text-[38px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {copy.title('our_story', 'Our story')}
                    </p>
                    <p className="mx-auto mt-5 max-w-[310px] text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {loveStoryText}
                    </p>
                  </ScrollReveal>
                )}
              </section>

              {/* 5. LỊCH THÁNG TRÊN NỀN VƯỜN MONET */}
              <section
                id="lich-timeline"
                className="relative overflow-hidden px-5 py-10 text-center text-white"
                style={{
                  backgroundImage: `linear-gradient(rgba(30,42,20,0.42), rgba(30,42,20,0.48)), url("${JMII_NEXT6_DECOR_DIR}/td-monet-garden.jpg")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <p className="mb-4 text-[40px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                  {getJmiiMonthEnglish(primaryEvent.solar_date)}
                </p>
                <JmiiMonthCalendar
                  solarDate={primaryEvent.solar_date}
                  textColor="#FFFFFF"
                  heartColor="#FFFFFF"
                  heartTextColor="#FFFFFF"
                  heartStyle="ring"
                  compact
                />
              </section>

              {/* 6. TIMELINE ICON MÀU NƯỚC + DRESSCODE */}
              {(sections.timeline || sections.dresscode) && (
                <section className="px-6 py-12 text-center">
                  {sections.timeline && (
                    <>
                      <p className="text-[40px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                        {copy.title('timeline', 'Timeline')}
                      </p>
                      <div className="mx-auto mt-8 grid max-w-[320px] grid-cols-2 items-start gap-6">
                        {timelineItems.map((item, idx) => (
                          <div key={`${item.time}-${idx}`}>
                            <img
                              src={idx % 2 === 0 ? `${JMII_NEXT6_DECOR_DIR}/td-icon-bouquet.png` : `${JMII_NEXT6_DECOR_DIR}/td-icon-champagne.png`}
                              alt=""
                              aria-hidden="true"
                              className="mx-auto h-16 w-16 object-contain"
                            />
                            <p className="mt-2 text-sm font-semibold" style={{ fontFamily: JMII_FONTS.lora }}>
                              {item.time}
                            </p>
                            <p className="text-xs uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.lora }}>
                              {item.title}
                            </p>
                            {item.description && (
                              <p className="mt-0.5 text-[11px] opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                                {item.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {sections.dresscode && (
                    <div className={sections.timeline ? 'mt-10' : ''}>
                      <p className="text-[38px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                        {copy.title('dress_code', 'Dresscode')}
                      </p>
                      {dresscodeNoteText && (
                        <p className="mx-auto mt-2 max-w-[300px] text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                          {dresscodeNoteText}
                        </p>
                      )}
                      <div className="mt-6">
                        <JmiiDressCodeSwatches colors={dressColors} ready={isIntroReady} />
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 7. KHỐI CHIA ĐÔI TRANH HOA SÚNG MONET + ĐẾM NGƯỢC */}
              <section className="space-y-8 px-4 py-6 text-center">
                <div className="mx-auto grid max-w-[380px] grid-cols-2 overflow-hidden rounded-sm shadow-lg">
                  <img src={`${JMII_NEXT6_DECOR_DIR}/td-monet-lilies.png`} alt="Tranh hoa súng Monet" className="h-[220px] w-full object-cover" />
                  <div className="flex flex-col items-center justify-center bg-[#52613E] px-4 text-center text-white">
                    <p className="text-[22px] leading-snug" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {copy.quote('Every moment with you feels painted in gentle light.')}
                    </p>
                  </div>
                </div>

                {sections.countdown && (
                  <div>
                    <p className="text-[38px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {copy.title('countdown', 'Countdown')}
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#52613E"
                      numberFont={JMII_FONTS.rift}
                      showLabels
                      className="mt-5"
                    />
                  </div>
                )}
              </section>

              {/* 8. ALBUM + RSVP + SỔ LỜI CHÚC */}
              {(sections.album || sections.rsvp) && (
                <section id="album-wishes" className="px-5 py-8 text-center">
                  {sections.album && (
                    <>
                      {(copy.overrides.section_titles?.album?.trim() || copy.overrides.vietnamese_titles_enabled) && (
                        <p className="mb-4 text-[34px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                          {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                        </p>
                      )}
                      <div className="-mx-5">
                        <JmiiGallerySlider photos={albumPhotos} accentColor="#52613E" ready={isIntroReady} />
                      </div>
                    </>
                  )}
                  {sections.rsvp && (
                    <div className={sections.album ? 'mt-10' : ''}>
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
                          rsvpTextColor: '#52613E',
                          inputBgColor: 'rgba(255,255,255,0.9)',
                          inputTextColor: '#52613E',
                          inputBorderColor: '#52613E',
                          buttonBgColor: '#52613E',
                          buttonTextColor: '#FFFFFF',
                          wishesBgColor: 'transparent',
                          wishesTextColor: '#52613E',
                          showGiftButton: sections.bank_qr,
                          rsvpTitle: (
                            <span
                              className="inline-block pb-2 text-[29px] leading-[1.4] sm:text-[34px]"
                              style={{ fontFamily: JMII_FONTS.beyond }}
                            >
                              {useCustomRsvpTitle ? copy.title('rsvp', 'Xác nhận tham dự') : 'Xác nhận tham dự'}
                            </span>
                          ),
                          ready: isIntroReady,
                        }}
                      />
                    </div>
                  )}
                </section>
              )}

              {/* 9. CHÂN TRANG */}
              <footer className="relative h-[340px] w-full overflow-hidden">
                <img src={albumPhotos[0] || heroPhoto} alt="Cảm ơn" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <p className="text-[42px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                    {copy.title('thank_you', 'Thank you')}
                  </p>
                  {copy.thankYou('') && (
                    <p className="mx-auto mt-2 max-w-[300px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('')}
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
