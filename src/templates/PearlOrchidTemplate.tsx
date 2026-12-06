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
  JmiiEditorialCollage,
  JmiiMapPinButton,
  JmiiMonthCalendar,
  JmiiRsvpAndWishesSection,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiTimeLabel,
  getCoupleInitials,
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

interface PearlOrchidTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 14 (Jmii): Thiệp Pearl Orchid.
 * Lan hồ điệp trắng buông chuỗi ngọc trai, phong bì trồi tấm thiệp giấy rách, timeline icon trắng trên nền ảnh đêm & album #A29578.
 */
export function PearlOrchidTemplate({
  payload,
  guestName,
  preferredSide = null,
}: PearlOrchidTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;
  const initials = getCoupleInitials(groomShort, brideShort).replace(' ', '');

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    JMII_CURATED_PHOTOS.pearlOrchid[0],
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...JMII_CURATED_PHOTOS.pearlOrchid,
  ]);
  const miniPolaroid = albumPhotos[1] || heroPhoto;
  const colonnadePhoto = albumPhotos[2] || heroPhoto;
  const timelineBgPhoto = albumPhotos[6] || heroPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.pearlOrchid[2],
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.pearlOrchid[3],
  );
  const footerPhoto = albumPhotos[7] || heroPhoto;

  const timelineIcons = [
    `${JMII_NEXT6_DECOR_DIR}/po-icon-camera.png`,
    `${JMII_NEXT6_DECOR_DIR}/po-icon-plate.png`,
    `${JMII_NEXT6_DECOR_DIR}/po-icon-bouquet.png`,
  ];
  const defaultTimeline = [
    { time: '11:30', title: 'Đón tiếp khách mời' },
    { time: '12:00', title: 'Khai tiệc thân mật' },
    { time: '13:00', title: 'Âm nhạc & Khiêu vũ' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline).slice(0, 6);
  const dressColors = copy.dresscodeColors([
    '#010101',
    '#FFFFFF',
    '#F5ECD2',
    '#EACABF',
    '#8A654A',
  ]);
  const dresscodeNoteText = copy.dresscodeNote('');

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau', label: 'Mở đầu' },
    { id: 'phong-bi-lan', label: 'Thiệp giấy rách' },
    { id: 'le-cuoi', label: 'Thông tin & Timeline' },
    { id: 'cap-doi', label: 'Cô dâu & Chú rể' },
    { id: 'album-cuoi', label: 'Golden Hour Album' },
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
        <JmiiCottonEnvelopeCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          paperBgSrc={`${JMII_NEXT6_DECOR_DIR}/white-plaster.png`}
          envelopeSrc={`${JMII_NEXT6_DECOR_DIR}/td-env-closed.png`}
          waxSealSrc={`${JMII_NEXT6_DECOR_DIR}/po-gold-wax.png`}
          accentColor="#907053"
          topLeftFlorals={[
            {
              src: `${JMII_NEXT6_DECOR_DIR}/po-pearl-orchid-top.png`,
              className: '-left-6 -top-8 w-[125px]',
            },
          ]}
          bottomRightFlorals={[
            {
              src: `${JMII_NEXT6_DECOR_DIR}/po-pearl-orchid-mid.png`,
              className: '-bottom-16 -right-4 w-[138px]',
            },
          ]}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const { year, month, day } = parseVietnamDateParts(primaryEvent.solar_date);
        const loveStoryText = copy.story(
          'Những năm tháng bên nhau giản dị nhưng trọn vẹn, giờ đây bước sang trang mới cùng sự chứng kiến của gia đình và những người thương yêu.',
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
              className="relative overflow-hidden text-[#928362]"
              style={{
                backgroundColor: '#FAF9F6',
                backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/po-emboss-orchid.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. HERO LÃNG MẠN */}
              <header id="mo-dau" className="relative h-[620px] w-full overflow-hidden">
                <img src={heroPhoto} alt={`${groomShort} & ${brideShort}`} className="h-full w-full object-cover" />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(0,0,0,0) 48%, rgba(25,20,12,0.72) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <p className="text-[26px] leading-[1.5] sm:text-[30px]" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {brideShort} &amp; {groomShort}
                    </p>
                    <p className="mt-4 text-xs uppercase tracking-[0.24em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.title('save_the_date', 'SAVE THE DATE')} · {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. PHONG BÌ MỞ + TẤM THIỆP GIẤY RÁCH TRỒI LÊN + NGỌC TRAI */}
              <section id="phong-bi-lan" className="relative overflow-hidden px-5 pb-12 pt-10 text-center">
                <div className="relative mx-auto flex h-[390px] w-full max-w-[360px] items-end justify-center">
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/po-pearl-orchid-bot.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none -bottom-10 -left-5 absolute z-30 w-[125px] drop-shadow"
                  />
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/po-pearl-swags.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none -right-3 bottom-4 absolute z-30 w-[122px] drop-shadow"
                  />

                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />

                  {/* Tấm thiệp giấy rách xé cạnh trồi từ dưới lên */}
                  <div
                    className={`relative z-10 mb-20 flex h-[335px] w-[248px] flex-col items-center justify-start px-3.5 pt-6 shadow-xl ${
                      isIntroReady ? 'animate-jmii-rise' : 'opacity-0'
                    }`}
                    style={{
                      backgroundImage: `url("${JMII_NEXT6_DECOR_DIR}/po-torn-insert.png")`,
                      backgroundSize: 'cover',
                    }}
                  >
                    <p className="text-[9px] uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      YOU&apos;RE INVITED TO THE WEDDING OF
                    </p>
                    <p className="mt-2 text-[22px] leading-tight" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {brideShort}
                    </p>
                    <p className="text-lg leading-none" style={{ fontFamily: JMII_FONTS.arcittya }}>
                      &amp;
                    </p>
                    <p className="text-[22px] leading-tight" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {groomShort}
                    </p>

                    {sections.countdown && (
                      <div className="mt-2">
                        <p className="text-[9px] uppercase tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.title('countdown', 'IS HAPPENING IN')}
                        </p>
                        <JmiiCountdownRow
                          solarDate={primaryEvent.solar_date}
                          timeRange={primaryEvent.time_range}
                          color="#928362"
                          numberFont={JMII_FONTS.lora}
                          labels={['Ngày', 'Giờ', 'Phút', 'Giây']}
                          showLabels
                          className="mt-1 origin-top scale-[0.80]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Polaroid nghiêng phải trên góc phong bì */}
                  <ScrollReveal
                    variant="slide-right"
                    delayMs={240}
                    ready={isIntroReady}
                    className="absolute right-0 top-12 z-20 rotate-6 border-4 border-white bg-white shadow-xl"
                  >
                    <img src={miniPolaroid} alt="Khoảnh khắc" className="h-[104px] w-[84px] object-cover" />
                  </ScrollReveal>

                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/td-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_NEXT6_DECOR_DIR}/po-gold-wax.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[62px] z-30 h-[50px] w-[50px] object-contain drop-shadow"
                  />
                </div>
              </section>

              {/* 3. COLONNADE QUOTE BANNER */}
              <section className="relative h-[300px] w-full overflow-hidden">
                <img src={colonnadePhoto} alt="This day" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/50" />
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center text-white">
                  {copy.hasCustomQuote ? (
                    <p className="mx-auto max-w-[300px] text-sm uppercase tracking-[0.16em] leading-relaxed" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.quote('OUR HEARTS BECOME ONE')}
                    </p>
                  ) : (
                    <>
                      <p className="text-[40px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                        This day
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-[0.22em]" style={{ fontFamily: JMII_FONTS.lora }}>
                        OUR HEARTS BECOME ONE
                      </p>
                    </>
                  )}
                </div>
              </section>

              {/* 4. THÔNG TIN GIA ĐÌNH & ĐỊA ĐIỂM */}
              <section id="le-cuoi" className="space-y-6 px-6 py-12 text-center">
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
                <p className="text-xs uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.lora }}>
                  {copy.heroInvite('TRÂN TRỌNG KÍNH MỜI')} {displayGuest.toUpperCase()} TỚI DỰ{' '}
                  {primaryEvent.ceremony_name?.toUpperCase() || 'LỄ THÀNH HÔN'} CỦA
                </p>
                <p className="text-[34px] leading-tight" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                  {groomShort}{' '}
                  <span className="text-2xl" style={{ fontFamily: JMII_FONTS.arcittya }}>
                    &amp;
                  </span>{' '}
                  {brideShort}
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
                  <JmiiMapPinButton event={primaryEvent} accentColor="#928362" />
                </div>
              </section>

              {/* 5. TIMELINE ICON TRẮNG & 5 CHẤM DRESSCODE TRÊN ẢNH ĐÊM */}
              {(sections.timeline || sections.dresscode) && (
                <section className="relative overflow-hidden px-6 py-14 text-center text-white">
                  <img src={timelineBgPhoto} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/62" />
                  <div className="relative z-10 mx-auto max-w-[340px]">
                    {sections.timeline && (
                      <>
                        <p className="text-[44px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                          {copy.title('timeline', 'Timeline')}
                        </p>
                        <div className="mt-7 space-y-6">
                          {timelineItems.map((item, idx) => (
                            <div key={`${item.time}-${idx}`} className="flex items-center justify-center gap-4 text-left">
                              <img
                                src={timelineIcons[idx % timelineIcons.length]}
                                alt=""
                                aria-hidden="true"
                                className="h-10 w-10 object-contain"
                              />
                              <div className="min-w-[160px]" style={{ fontFamily: JMII_FONTS.lora }}>
                                <p className="text-sm font-semibold tracking-wider">{item.time}</p>
                                <p className="text-xs uppercase tracking-wider opacity-90">{item.title}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {sections.dresscode && (
                      <div className={sections.timeline ? 'mt-10 border-t border-white/25 pt-8' : ''}>
                        <p className="text-[36px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                          {copy.title('dress_code', 'Dress code')}
                        </p>
                        {dresscodeNoteText && (
                          <p className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                            {dresscodeNoteText}
                          </p>
                        )}
                        <div className="mt-4">
                          <JmiiDressCodeSwatches colors={dressColors} borderColor="rgba(255,255,255,0.45)" ready={isIntroReady} />
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 6. MONOGRAM + KHUNG GIẤY RÁCH CẶP ĐÔI + NHẪN CƯỚI NÉT LIỀN + LỊCH */}
              <section id="cap-doi" className="px-6 py-12 text-center">
                <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#928362]/45 text-2xl tracking-widest" style={{ fontFamily: JMII_FONTS.hastegi }}>
                  {initials}
                </div>
                {sections.love_story && (
                  <>
                    {(copy.overrides.section_titles?.our_story?.trim() || copy.overrides.vietnamese_titles_enabled) && (
                      <p className="mt-4 text-[32px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                        {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                      </p>
                    )}
                    <p className="mx-auto mt-4 max-w-[310px] text-xs leading-relaxed opacity-90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {loveStoryText}
                    </p>
                  </>
                )}

                <div className="mx-auto mt-8 grid max-w-[350px] grid-cols-2 gap-4">
                  <ScrollReveal variant="slide-left" ready={isIntroReady} className="-rotate-2 bg-white p-2 pb-4 shadow-lg">
                    <img src={bridePortrait} alt={brideFull} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                    <p className="mt-2 text-lg" style={{ fontFamily: JMII_FONTS.arcittya }}>
                      Cô dâu
                    </p>
                    <p className="text-xs uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {brideShort}
                    </p>
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" ready={isIntroReady} className="mt-6 rotate-2 bg-white p-2 pb-4 shadow-lg">
                    <img src={groomPortrait} alt={groomFull} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                    <p className="mt-2 text-lg" style={{ fontFamily: JMII_FONTS.arcittya }}>
                      Chú rể
                    </p>
                    <p className="text-xs uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.hoaTay }}>
                      {groomShort}
                    </p>
                  </ScrollReveal>
                </div>

                <img
                  src={`${JMII_NEXT6_DECOR_DIR}/po-rings-lineart.png`}
                  alt=""
                  aria-hidden="true"
                  className="mx-auto my-8 w-52 opacity-80"
                />

                <p className="mb-3 text-[40px] leading-none" style={{ fontFamily: JMII_FONTS.beyond }}>
                  {getJmiiMonthEnglish(primaryEvent.solar_date)}
                </p>
                <JmiiMonthCalendar
                  solarDate={primaryEvent.solar_date}
                  textColor="#928362"
                  heartColor="#928362"
                  heartTextColor="#FFFFFF"
                  heartStyle="ring"
                  compact
                />
              </section>

              {/* 7. GOLDEN HOUR OF LOVE NỀN NÂU CÁT #A29578 */}
              {sections.album && (
                <section id="album-cuoi" className="bg-[#A29578] px-5 py-12 text-center text-white">
                  {copy.overrides.section_titles?.album?.trim() || copy.overrides.vietnamese_titles_enabled ? (
                    <p className="text-[30px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {copy.title('album', 'Khoảnh khắc đáng nhớ')}
                    </p>
                  ) : (
                    <p className="text-xl tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                      GOLDEN HOUR{' '}
                      <span className="text-4xl lowercase tracking-normal" style={{ fontFamily: JMII_FONTS.highSpirited }}>
                        of
                      </span>{' '}
                      LOVE
                    </p>
                  )}
                  <div className="mt-6">
                    <JmiiEditorialCollage photos={albumPhotos} ready={isIntroReady} />
                  </div>
                </section>
              )}

              {/* 8. RSVP + QUÀ CƯỚI + LỜI CHÚC */}
              {sections.rsvp && (
                <section id="rsvp-wishes" className="px-5 py-8">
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
                      rsvpTextColor: '#928362',
                      inputBgColor: 'rgba(255,255,255,0.9)',
                      inputTextColor: '#705628',
                      inputBorderColor: '#928362',
                      buttonBgColor: '#A29578',
                      buttonTextColor: '#FFFFFF',
                      wishesBgColor: 'transparent',
                      wishesTextColor: '#705628',
                      showGiftButton: sections.bank_qr,
                      rsvpTitle: (
                        <span
                          className="inline-block pb-2 text-[25px] leading-[1.55] sm:text-[28px]"
                          style={{ fontFamily: JMII_FONTS.beyond }}
                        >
                          {copy.title('rsvp', 'Gửi lời chúc & Xác nhận')}
                        </span>
                      ),
                      ready: isIntroReady,
                    }}
                  />
                </section>
              )}

              {/* 9. CHÂN TRANG */}
              <footer className="relative h-[330px] w-full overflow-hidden">
                <img src={footerPhoto} alt="Thank you" loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-8 px-6 text-center text-white">
                  <p className="text-[38px] leading-[1.35] sm:text-[42px]" style={{ fontFamily: JMII_FONTS.beyond }}>
                    {copy.title('thank_you', 'Thank you!')}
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
