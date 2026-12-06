'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { PinkLoveEnvelopeCover } from '@/components/wedding/jmii/JmiiInteractiveCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiGallerySlider,
  JmiiInteractiveVinyl,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getJmiiMonthEnglish,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface PinkLoveTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 7 (Jmii): Thiệp Pink Love.
 * Phong bì kem xám với hoa lan hồng & dấu sáp olive, bưu thiếp tem mèo, đĩa than Vinyl xoay động & RSVP nền hồng pastel #CF9699.
 */
export function PinkLoveTemplate({
  payload,
  guestName,
  preferredSide = null,
}: PinkLoveTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const albumPhotos = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    sorted_album,
    [...JMII_CURATED_PHOTOS.pinkLove],
  );
  const heroFullPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.pinkLove[0],
  );
  const envPhotoL = albumPhotos[1] || heroFullPhoto;
  const envPhotoR = albumPhotos[2] || heroFullPhoto;
  const stampPhoto = albumPhotos[3] || heroFullPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.pinkLove[4],
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.pinkLove[5],
  );
  const vinylPhoto = albumPhotos[6] || heroFullPhoto;
  const thankPhoto = albumPhotos[7] || heroFullPhoto;

  const tocSections: QuickTocSectionItem[] = [
    { id: 'phong-bi-lan', label: 'Mở đầu' },
    { id: 'thong-tin-le-cuoi', label: 'Lịch & Địa điểm' },
    { id: 'buu-thiep', label: 'Bưu thiếp' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'love-story', label: 'Đĩa than kỷ niệm' },
    { id: 'so-luu-but', label: 'RSVP & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '15:30', title: 'CHỤP ẢNH ĐÓN KHÁCH / WELCOME PHOTO' },
    { time: '16:30', title: 'LỄ TRAO NHẪN / WEDDING CEREMONY' },
    { time: '18:00', title: 'KHAI TIỆC TỐI / DINNER RECEPTION' },
    { time: '20:30', title: 'TUNG HOA & ÂM NHẠC / AFTER PARTY' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline);
  const dressCodeColors = copy.dresscodeColors(['#74694F', '#364619', '#8F3A4E', '#010101']);
  const dresscodeNoteText = copy.dresscodeNote('');

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <PinkLoveEnvelopeCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          envPhotoL={envPhotoL}
          envPhotoR={envPhotoR}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady, isPlaying, toggleMusic }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const storyExcerpt = copy.story(
          'Tình yêu của anh và em lớn lên từ những điều giản dị nhất, để hôm nay giai điệu chung đôi ngân vang mãi.',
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
              className="relative overflow-hidden text-[#364619]"
              style={{
                backgroundColor: '#F5F4F0',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-art.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. PHONG BÌ KEM XÁM NGHIÊNG + HOA LAN HỒNG & ĐẾM NGƯỢC */}
              <header id="phong-bi-lan" className="relative overflow-hidden px-5 pb-12 pt-10 text-center">
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  requireScroll={false}
                  className="relative z-20"
                >
                  <h1
                    className="text-[42px] leading-tight text-[#364619]"
                    style={{ fontFamily: JMII_FONTS.bohemeFloral }}
                  >
                    {copy.hasCustomQuote ? copy.quote('For our special day!') : 'For our special day!'}
                  </h1>
                </ScrollReveal>

                <div className="relative mx-auto mt-14 flex h-[320px] max-w-[345px] items-end justify-center">
                  <img
                    src={`${JMII_DECOR_DIR}/pink-orchid-left.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -left-5 z-30 w-[132px] drop-shadow-md"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/pink-orchid-right.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-12 z-20 w-[96px] drop-shadow"
                  />

                  <img
                    src={`${JMII_DECOR_DIR}/pink-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full -rotate-2"
                  />

                  <ScrollReveal
                    variant="scale-pop"
                    delayMs={140}
                    ready={isIntroReady}
                    requireScroll={false}
                    className="relative z-10 mb-14 flex items-end justify-center"
                  >
                    <div className="-mr-4 -rotate-6 border-4 border-white bg-white shadow-lg">
                      <img src={envPhotoL} alt="" className="h-[132px] w-[104px] object-cover" />
                    </div>
                    <div className="rotate-6 border-4 border-white bg-white shadow-xl">
                      <img src={envPhotoR} alt="" className="h-[158px] w-[124px] object-cover" />
                    </div>
                  </ScrollReveal>

                  <img
                    src={`${JMII_DECOR_DIR}/pink-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/pink-wax-olive.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-16 z-30 h-[52px] w-[52px] object-contain drop-shadow"
                  />
                </div>

                {sections.countdown && (
                  <div className="mt-8">
                    <p
                      className="text-base tracking-[0.18em] text-[#8F3A4E]"
                      style={{ fontFamily: JMII_FONTS.ebGaramond }}
                    >
                      {copy.title('countdown', 'BEGINS IN...')}
                    </p>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#8F3A4E"
                      numberFont={JMII_FONTS.ebGaramond}
                      showLabels
                      className="mt-3"
                    />
                  </div>
                )}
              </header>

              {/* 2. BANNER WE'RE GETTING MARRIED */}
              <section className="relative h-[470px] w-full overflow-hidden">
                <img
                  src={heroFullPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  className="absolute inset-x-0 bottom-8 px-5 text-center text-white"
                >
                  <p className="text-[48px] leading-[1.05]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                    We&apos;re getting married
                  </p>
                </ScrollReveal>
              </section>

              {/* 3. LỊCH THÁNG + FOR THE WEDDING OF + ĐỊA ĐIỂM */}
              <section id="thong-tin-le-cuoi" className="px-6 py-12 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p
                    className="text-xl uppercase tracking-[0.22em]"
                    style={{ fontFamily: JMII_FONTS.ebGaramond }}
                  >
                    {getJmiiMonthEnglish(primaryEvent.solar_date)}
                  </p>
                  <div className="mt-4">
                    <JmiiMonthCalendar
                      solarDate={primaryEvent.solar_date}
                      textColor="#364619"
                      heartColor="#8F3A4E"
                      heartTextColor="#FFFFFF"
                      heartStyle="ring"
                    />
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="slide-up" ready={isIntroReady} className="mt-10 space-y-2">
                  <p
                    className="text-xs uppercase tracking-[0.2em]"
                    style={{ fontFamily: JMII_FONTS.ebGaramond }}
                  >
                    {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')} {displayGuest.toUpperCase()} ·{' '}
                    {primaryEvent.ceremony_name?.toUpperCase() || 'FOR THE WEDDING OF'}
                  </p>
                  <h2 className="text-[48px] leading-tight text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                    {groomShort} &amp; {brideShort}
                  </h2>
                  <p className="text-[30px] tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.ebGaramond }}>
                    {formatJmiiDateDots(primaryEvent.solar_date)}
                  </p>
                  <p className="mx-auto max-w-[275px] text-[11.5px] font-semibold uppercase leading-snug" style={{ fontFamily: JMII_FONTS.ebGaramond }}>
                    {formatJmiiTimeLabel(primaryEvent.time_range)} · TẠI {primaryEvent.venue_name}
                  </p>
                  <p className="mx-auto max-w-[275px] text-[10.5px] leading-relaxed opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                    {primaryEvent.address_text || primaryEvent.address}
                  </p>
                  <JmiiMapPinButton event={primaryEvent} accentColor="#8F3A4E" />
                </ScrollReveal>
              </section>

              {/* 4. BƯU THIẾP TEM MÈO SAVE THE DATE + KHUNG TEM THƯ */}
              <section id="buu-thiep" className="px-5 py-8 text-center">
                <ScrollReveal variant="slide-up" ready={isIntroReady} className="relative mx-auto max-w-[355px]">
                  <div className="relative overflow-hidden rounded-xl bg-[#FAF8F2] p-6 shadow-md">
                    <img
                      src={`${JMII_DECOR_DIR}/pink-postcard-cat.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none mx-auto mb-3 w-full rounded object-contain opacity-95"
                    />
                    <p className="text-[30px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bengoda }}>
                      {copy.title('save_the_date', 'Save the date')}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.melinda }}>
                      {copy.quote('Two hearts, one journey, and a love that grows more beautiful with every day.')}
                    </p>
                  </div>

                  {/* Khung tem thư răng cưa + hoa hồng môn */}
                  <div className="relative mx-auto mt-6 max-w-[290px] p-5">
                    <img
                      src={`${JMII_DECOR_DIR}/pink-stamp-frame.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-fill"
                    />
                    <img
                      src={`${JMII_DECOR_DIR}/pink-anthurium.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-5 -right-5 z-20 w-20"
                    />
                    <img
                      src={stampPhoto}
                      alt="Bưu thiếp cặp đôi"
                      className="relative z-10 aspect-[4/3] w-full rounded-sm object-cover"
                    />
                  </div>
                </ScrollReveal>
              </section>

              {/* 5. WEDDING TIMELINE (POSTAGE STAMP) & DRESS CODE VUÔNG */}
              {(sections.timeline || sections.dresscode) && (
                <section id="lich-trinh" className="px-6 py-10 text-center">
                  {sections.timeline && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                        <h2 className="text-[48px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                          {copy.title('timeline', 'Wedding Timeline')}
                        </h2>
                      </ScrollReveal>
                      <div className="mt-6">
                        <JmiiTimelineList
                          items={timelineItems}
                          textColor="#364619"
                          accentColor="#8F3A4E"
                          mode="postage-stamp"
                          ready={isIntroReady}
                        />
                      </div>
                    </>
                  )}

                  {sections.dresscode && (
                    <>
                      <ScrollReveal variant="text-reveal" ready={isIntroReady} className={sections.timeline ? 'mt-10' : ''}>
                        <h2 className="text-[48px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                          {copy.title('dress_code', 'Dress code')}
                        </h2>
                        {dresscodeNoteText && (
                          <p className="mx-auto mt-2 max-w-[300px] text-xs leading-relaxed text-[#364619]/85" style={{ fontFamily: JMII_FONTS.lora }}>
                            {dresscodeNoteText}
                          </p>
                        )}
                      </ScrollReveal>
                      <div className="mt-4">
                        <JmiiDressCodeSwatches colors={dressCodeColors} shape="square" ready={isIntroReady} />
                      </div>
                    </>
                  )}
                </section>
              )}

              {/* 6. LOVE STORY + ĐĨA THAN VINYL XOAY + POLAROID & KHUNG NGỌC TRAI */}
              {sections.love_story && (
                <section id="love-story" className="relative px-5 py-12 text-center">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    <h2 className="text-[52px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                      {copy.title('our_story', 'Love Story')}
                    </h2>
                  </ScrollReveal>

                  <JmiiInteractiveVinyl
                    couplePhoto={vinylPhoto}
                    groomShortName={groomShort}
                    brideShortName={brideShort}
                    isPlaying={isPlaying}
                    onToggleMusic={toggleMusic}
                    ready={isIntroReady}
                  />

                  <div className="mx-auto mt-8 grid max-w-[340px] grid-cols-2 gap-3">
                    <ScrollReveal variant="slide-left" ready={isIntroReady}>
                      <div className="-rotate-3 border-4 border-white bg-white p-1.5 shadow-md">
                        <img src={bridePortrait} alt={brideFull} className="aspect-[3/4] w-full object-cover" />
                        <p className="mt-1.5 text-[24px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                          The bride
                        </p>
                      </div>
                    </ScrollReveal>
                    <ScrollReveal variant="slide-right" ready={isIntroReady}>
                      <div className="rotate-3 border-4 border-white bg-white p-1.5 shadow-md">
                        <img src={groomPortrait} alt={groomFull} className="aspect-[3/4] w-full object-cover" />
                        <p className="mt-1.5 text-[24px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                          The groom
                        </p>
                      </div>
                    </ScrollReveal>
                  </div>

                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    <p
                      className="mx-auto mt-6 max-w-[330px] text-[13px] leading-relaxed text-[#52613E]"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      {storyExcerpt}
                    </p>
                  </ScrollReveal>

                  {/* Hai khung ảnh ngọc trai */}
                  <div className="mx-auto mt-8 grid max-w-[350px] grid-cols-2 gap-4">
                    <ScrollReveal variant="scale-pop" ready={isIntroReady} className="text-center">
                      <div className="relative mx-auto aspect-square w-full max-w-[155px]">
                        <div className="absolute inset-3 overflow-hidden rounded-full">
                          <img src={bridePortrait} alt={brideFull} className="h-full w-full object-cover" />
                        </div>
                        <img
                          src={`${JMII_DECOR_DIR}/pink-pearl-frame-1.png`}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none relative z-10 h-full w-full object-contain"
                        />
                      </div>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.ebGaramond }}>
                        {brideFull}
                      </p>
                    </ScrollReveal>

                    <ScrollReveal variant="scale-pop" delayMs={110} ready={isIntroReady} className="text-center">
                      <div className="relative mx-auto aspect-square w-full max-w-[155px]">
                        <div className="absolute inset-3 overflow-hidden rounded-full">
                          <img src={groomPortrait} alt={groomFull} className="h-full w-full object-cover" />
                        </div>
                        <img
                          src={`${JMII_DECOR_DIR}/pink-pearl-frame-2.png`}
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none relative z-10 h-full w-full object-contain"
                        />
                      </div>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.ebGaramond }}>
                        {groomFull}
                      </p>
                    </ScrollReveal>
                  </div>
                </section>
              )}

              {/* 7. GALLERY ẢNH CƯỚI */}
              {sections.album && (
                <section className="py-10">
                  {useCustomAlbumTitle && (
                    <h2 className="mb-4 px-5 text-center text-[38px] text-[#8F3A4E]" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                      {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                    </h2>
                  )}
                  <JmiiGallerySlider
                    photos={albumPhotos}
                    accentColor="#8F3A4E"
                    borderColor="rgba(143,58,78,0.25)"
                    ready={isIntroReady}
                  />
                </section>
              )}

              {/* 8. RSVP NỀN HỒNG PASTEL #CF9699 + SỔ LỜI CHÚC TRẮNG KEM */}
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
                    sectionBgColor: '#CF9699',
                    rsvpTextColor: '#FFFFFF',
                    inputBgColor: 'rgba(255,255,255,0.92)',
                    inputTextColor: '#8F3A4E',
                    inputBorderColor: '#FFFFFF',
                    buttonBgColor: '#FFFFFF',
                    buttonTextColor: '#8F3A4E',
                    wishesBgColor: '#F5F4F0',
                    wishesTextColor: '#44621C',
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
                    <h2 className="text-[48px] leading-none" style={{ fontFamily: JMII_FONTS.bohemeFloral }}>
                      {copy.title('thank_you', 'Thank you!')}
                    </h2>
                    <p className="mt-3 max-w-[320px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('Cảm ơn mọi người đã luôn yêu thương và gửi lời chúc phúc tới chúng mình!')}
                    </p>
                  </ScrollReveal>
                </div>
                <div className="py-5 text-center text-[11px] uppercase tracking-[0.22em]" style={{ fontFamily: JMII_FONTS.lora }}>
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
