'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiPeonyPeelCurtain } from '@/components/wedding/jmii/JmiiInteractiveCovers';
import { RoyalIvoryArchCover } from '@/components/wedding/jmii/JmiiSignatureCovers';
import {
  JmiiCountdownRow,
  JmiiDressCodeSwatches,
  JmiiGallerySlider,
  JmiiMapPinButton,
  JmiiRsvpAndWishesSection,
  JmiiTimelineList,
} from '@/components/wedding/jmii/JmiiSharedSections';
import {
  formatJmiiDateDots,
  formatJmiiDatePipes,
  formatJmiiTimeLabel,
  getCoupleInitials,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface RoyalIvoryTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 1 (Jmii): Thiệp Royal Ivory.
 * Nền giấy ngà dập nổi hoa mẫu đơn trắng tự tách màn khi mở, vòm La Mã, ảnh đen trắng và giấy rách olive trầm.
 */
export function RoyalIvoryTemplate({
  payload,
  guestName,
  preferredSide = null,
}: RoyalIvoryTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;
  const initials = getCoupleInitials(groomShort, brideShort);

  const heroPhoto = resolveCuratedHeroPhoto(wedding.cover_image_url, JMII_CURATED_PHOTOS.royal[0]);
  const albumPhotos = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    sorted_album,
    [...JMII_CURATED_PHOTOS.royal],
  );
  const bwPhoto = albumPhotos[1] || JMII_CURATED_PHOTOS.royal[1];
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.royal[2],
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.royal[3],
  );
  const ovalPhoto = albumPhotos[4] || JMII_CURATED_PHOTOS.royal[4];
  const thankPhoto = albumPhotos[5] || JMII_CURATED_PHOTOS.royal[5];

  const tocSections: QuickTocSectionItem[] = [
    { id: 'save-the-date', label: 'Mở đầu' },
    { id: 'thong-tin-le-cuoi', label: 'Thiệp mời' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'our-memories', label: 'Kỷ niệm & Album' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '17:00', title: 'ĐÓN KHÁCH', description: 'Chào đón người thân & chụp ảnh lưu niệm' },
    { time: '18:00', title: 'LỄ THÀNH HÔN', description: 'Nghi thức thiêng liêng trao nhẫn cưới' },
    { time: '18:30', title: 'KHAI TIỆC', description: 'Nâng ly chúc mừng cùng gia đình hai họ' },
    { time: '19:30', title: 'AFTER PARTY', description: 'Âm nhạc và những khoảnh khắc kết nối' },
  ];
  const copy = resolveWeddingCopy(wedding);
  const timelineItems = copy.timelineItems(defaultTimeline);
  const dressCodeColors = copy.dresscodeColors([
    '#000000',
    '#313B6D',
    '#705628',
    '#E8DFBB',
    '#FFFFFF',
  ]);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <RoyalIvoryArchCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          initials={initials}
          heroPhoto={heroPhoto}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const groomFather = wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh';
        const groomMother = wedding.groom_info.mother_name || 'Bà Trần Thị Lan';
        const brideFather = wedding.bride_info.father_name || 'Ông Lê Quang Huy';
        const brideMother = wedding.bride_info.mother_name || 'Bà Phạm Thị Hương';
        const storyExcerpt = copy.story(
          'Every moment beside you feels timeless — from quiet beginnings to this lifelong promise together.',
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
              className="relative overflow-hidden text-[#705628]"
              style={{
                backgroundColor: '#F5F4F0',
                backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
                backgroundSize: '430px auto',
              }}
            >
              {/* 1. HERO FULL-BLEED + GIF HOA MẪU ĐƠN TỰ TÁCH MỞ */}
              <header className="relative h-[640px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} và ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(1,1,1,0) 48%, rgba(1,1,1,0.68) 100%)',
                  }}
                />
                <JmiiPeonyPeelCurtain ready={isIntroReady} />

                <div className="absolute inset-x-0 bottom-8 z-20 px-6 text-white">
                  <ScrollReveal variant="slide-left" delayMs={250} ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="text-[38px] uppercase leading-[1.08] tracking-[0.04em] drop-shadow sm:text-[44px]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      {groomShort}
                    </h1>
                  </ScrollReveal>
                  <ScrollReveal variant="slide-right" delayMs={380} ready={isIntroReady} requireScroll={false}>
                    <p
                      className="mt-1 flex items-baseline gap-3 text-[38px] uppercase leading-[1.08] tracking-[0.04em] drop-shadow sm:text-[44px]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      <span
                        className="text-[40px] normal-case"
                        style={{ fontFamily: JMII_FONTS.newYork }}
                      >
                        &amp;
                      </span>
                      <span>{brideShort}</span>
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. SAVE THE DATE VÒM LA MÃ + CHÂN DUNG CÔ DÂU & CHÚ RỂ */}
              <section id="save-the-date" className="relative overflow-hidden pb-12 pt-8">
                <div className="relative mx-auto flex min-h-[430px] max-w-[420px] flex-col items-center justify-center px-6 text-center">
                  <img
                    src={`${JMII_DECOR_DIR}/roman-arch.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[96%] opacity-90"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/peony-left-relief.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -left-10 z-0 w-[148px] opacity-90"
                  />

                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="relative z-10 mt-6">
                    <p
                      className="text-[44px] leading-none tracking-[0.08em]"
                      style={{ fontFamily: JMII_FONTS.braven }}
                    >
                      SAVE
                    </p>
                    <p
                      className="-my-1 text-[44px] leading-none"
                      style={{ fontFamily: JMII_FONTS.exmouth }}
                    >
                      The
                    </p>
                    <p
                      className="text-[44px] leading-none tracking-[0.08em]"
                      style={{ fontFamily: JMII_FONTS.braven }}
                    >
                      DATE
                    </p>
                    <p
                      className="mt-3 text-[24px] tracking-[0.12em]"
                      style={{ fontFamily: JMII_FONTS.oranienbaum }}
                    >
                      {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  </ScrollReveal>
                </div>

                {/* Cặp ảnh Cô dâu / Chú rể bo góc */}
                <div className="relative z-10 mx-auto mt-10 max-w-[380px] space-y-8 px-6">
                  <ScrollReveal variant="slide-left" ready={isIntroReady}>
                    <div className="flex items-center gap-4">
                      <div className="relative w-[62%] overflow-hidden rounded-2xl shadow-lg">
                        <img
                          src={bridePortrait}
                          alt={brideFull}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      </div>
                      <div className="w-[38%] text-left">
                        <p className="text-[36px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                          Cô dâu
                        </p>
                        <p
                          className="mt-2 text-lg uppercase tracking-wider"
                          style={{ fontFamily: JMII_FONTS.britishGreen }}
                        >
                          {brideShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal variant="slide-right" ready={isIntroReady}>
                    <div className="flex flex-row-reverse items-center gap-4">
                      <div className="relative w-[62%] overflow-hidden rounded-2xl shadow-lg">
                        <img
                          src={groomPortrait}
                          alt={groomFull}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      </div>
                      <div className="w-[38%] text-right">
                        <p className="text-[36px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                          Chú rể
                        </p>
                        <p
                          className="mt-2 text-lg uppercase tracking-wider"
                          style={{ fontFamily: JMII_FONTS.britishGreen }}
                        >
                          {groomShort}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 3. THÔNG TIN HAI HỌ & KHUNG REN TRẮNG MỜI LỄ */}
              <section id="thong-tin-le-cuoi" className="relative px-4 py-10 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p className="text-[34px] leading-tight" style={{ fontFamily: JMII_FONTS.thei }}>
                    Together with their families
                  </p>
                  <div
                    className="mx-auto mt-5 grid max-w-[360px] grid-cols-2 gap-4 text-[12px] leading-relaxed"
                    style={{ fontFamily: JMII_FONTS.lora }}
                  >
                    <div>
                      <p className="font-semibold uppercase tracking-[0.14em]">NHÀ GÁI</p>
                      <p className="mt-1">{brideFather}</p>
                      <p>{brideMother}</p>
                    </div>
                    <div>
                      <p className="font-semibold uppercase tracking-[0.14em]">NHÀ TRAI</p>
                      <p className="mt-1">{groomFather}</p>
                      <p>{groomMother}</p>
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="slide-up" delayMs={100} ready={isIntroReady}>
                  <div className="relative mx-auto mt-8 flex min-h-[470px] max-w-[395px] flex-col items-center justify-center px-8 py-14">
                    <img
                      src={`${JMII_DECOR_DIR}/royal-lace-insert.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                    />
                    <div className="relative z-10 mx-auto w-full max-w-[228px] space-y-2 px-1">
                      <p className="text-[11px]" style={{ fontFamily: JMII_FONTS.lora }}>
                        {heroInviteCopy || (
                          <>
                            Trân trọng kính mời <strong className="font-semibold">{displayGuest}</strong> tới dự
                            <br />
                            {primaryEvent.ceremony_name} của gia đình chúng tôi
                          </>
                        )}
                      </p>
                      {copy.hasCustomQuote && (
                        <p className="text-[10px] italic opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.quote('')}
                        </p>
                      )}
                      <p className="pt-1.5 text-[29px] leading-[1.12] sm:text-[31px]" style={{ fontFamily: JMII_FONTS.thei }}>
                        {brideFull}
                      </p>
                      <p className="text-[23px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                        and
                      </p>
                      <p className="text-[29px] leading-[1.12] sm:text-[31px]" style={{ fontFamily: JMII_FONTS.thei }}>
                        {groomFull}
                      </p>

                      <div className="pt-2">
                        <p className="text-[10.5px] uppercase tracking-[0.12em]" style={{ fontFamily: JMII_FONTS.lora }}>
                          ĐƯỢC TỔ CHỨC VÀO LÚC
                        </p>
                        <p className="mt-0.5 text-[11.5px] font-semibold" style={{ fontFamily: JMII_FONTS.lora }}>
                          {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)}
                        </p>
                        <p
                          className="mt-1.5 text-[26px] tracking-[0.08em]"
                          style={{ fontFamily: JMII_FONTS.oranienbaum }}
                        >
                          {formatJmiiDatePipes(primaryEvent.solar_date)}
                        </p>
                      </div>

                      <div className="pt-1.5" style={{ fontFamily: JMII_FONTS.lora }}>
                        <p className="text-[10.5px] font-semibold uppercase leading-snug tracking-[0.03em]">
                          TẠI {primaryEvent.venue_name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] leading-snug opacity-85">
                          {primaryEvent.address_text || primaryEvent.address}
                        </p>
                      </div>

                      {sections.map && <JmiiMapPinButton event={primaryEvent} accentColor="#705628" />}
                    </div>
                  </div>
                </ScrollReveal>
              </section>

              {/* 4. ẢNH ĐEN TRẮNG NGHỆ THUẬT KẸP GIỮA DẢI HOA MẪU ĐƠN */}
              <section className="relative my-4 overflow-hidden py-8">
                <img
                  src={`${JMII_DECOR_DIR}/peony-top-band.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none relative z-20 -mb-14 w-full object-cover"
                />
                <ScrollReveal variant="scale-pop" ready={isIntroReady}>
                  <img
                    src={bwPhoto}
                    alt={`${groomShort} & ${brideShort}`}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover grayscale"
                  />
                </ScrollReveal>
                <img
                  src={`${JMII_DECOR_DIR}/peony-bottom-band.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none relative z-20 -mt-14 w-full object-cover"
                />
              </section>

              {/* 5. TIMELINE, DRESS CODE & KHUNG ẢNH OVAL REN */}
              <section id="lich-trinh" className="relative px-6 py-10 text-center">
                {sections.timeline && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                      <h2 className="text-[54px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                        {copy.title('timeline', 'Timeline')}
                      </h2>
                    </ScrollReveal>
                    <div className="mt-6">
                      <JmiiTimelineList
                        items={timelineItems}
                        textColor="#705628"
                        accentColor="#705628"
                        mode="icons"
                        ready={isIntroReady}
                      />
                    </div>
                  </>
                )}

                {sections.dresscode && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mt-12">
                      <h2 className="text-[50px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                        {copy.title('dress_code', 'Dress code')}
                      </h2>
                      <p className="mt-2 text-xs opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                        {copy.dresscodeNote('Gợi ý sắc màu trang phục dự tiệc')}
                      </p>
                    </ScrollReveal>
                    <div className="mt-5">
                      <JmiiDressCodeSwatches colors={dressCodeColors} ready={isIntroReady} />
                    </div>
                  </>
                )}

                {/* Khung ảnh Oval ren */}
                <ScrollReveal variant="scale-pop" ready={isIntroReady} className="relative mx-auto mt-14 max-w-[330px]">
                  <img
                    src={`${JMII_DECOR_DIR}/royal-oval-corner.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-8 -right-6 z-20 w-[130px]"
                  />
                  <div className="relative aspect-[4/5] w-full">
                    <div className="absolute inset-[18px] overflow-hidden rounded-[50%] bg-white shadow-md">
                      <img src={ovalPhoto} alt="Khoảnh khắc cặp đôi" className="h-full w-full object-cover" />
                    </div>
                    <img
                      src={`${JMII_DECOR_DIR}/royal-oval-lace-frame.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none relative z-10 h-full w-full object-contain"
                    />
                  </div>
                </ScrollReveal>
              </section>

              {/* 6. OUR MEMORIES (GIẤY RÁCH OLIVE TRẦM + MONOGRAM + ALBUM SLIDER) */}
              <section
                id="our-memories"
                className="relative px-5 py-16 text-center text-white"
                style={{
                  backgroundColor: '#8A7C58',
                  backgroundImage: `url("${JMII_DECOR_DIR}/olive-torn-paper.png")`,
                  backgroundSize: 'cover',
                }}
              >
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                    <img
                      src={`${JMII_DECOR_DIR}/monogram-crest.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-95"
                    />
                    <span
                      className="relative z-10 text-xl tracking-[0.14em]"
                      style={{ fontFamily: JMII_FONTS.newYork }}
                    >
                      {initials}
                    </span>
                  </div>
                  {sections.love_story && (
                    <>
                      <h2 className="mt-3 text-[48px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                        {copy.title('our_story', 'Our Memories')}
                      </h2>
                      <p
                        className="mx-auto mt-3 max-w-[340px] text-[13px] leading-relaxed text-white/90"
                        style={{ fontFamily: JMII_FONTS.lora }}
                      >
                        {storyExcerpt}
                      </p>
                    </>
                  )}
                </ScrollReveal>

                {sections.album && (
                  <div className="-mx-5 mt-8">
                    <JmiiGallerySlider
                      photos={albumPhotos}
                      accentColor="#FFFFFF"
                      borderColor="rgba(255,255,255,0.35)"
                      ready={isIntroReady}
                    />
                  </div>
                )}
              </section>

              {/* 7. RSVP, QUÀ CƯỚI & COUNTDOWN */}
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
                    sectionBgColor: '#F5F4F0',
                    sectionBgImage: `${JMII_DECOR_DIR}/plaster-ivory.png`,
                    rsvpTextColor: '#705628',
                    inputBgColor: 'rgba(255,255,255,0.85)',
                    inputTextColor: '#705628',
                    inputBorderColor: '#705628',
                    buttonBgColor: '#705628',
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: '#F5F4F0',
                    wishesTextColor: '#705628',
                    showGiftButton: sections.bank_qr,
                    ready: isIntroReady,
                  }}
                />
              )}

              {sections.countdown && (
                <section className="px-6 py-10 text-center">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    <h2 className="text-[46px] leading-none" style={{ fontFamily: JMII_FONTS.thei }}>
                      {copy.title('countdown', 'Countdown')}
                    </h2>
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#705628"
                      numberFont={JMII_FONTS.oranienbaum}
                      showLabels
                      className="mt-4"
                    />
                  </ScrollReveal>
                </section>
              )}

              {/* 8. THANK YOU BANNER & FOOTER */}
              <footer className="relative overflow-hidden">
                <div className="relative h-[300px] w-full">
                  <img
                    src={thankPhoto}
                    alt="Cảm ơn quý khách"
                    className="h-full w-full object-cover grayscale"
                  />
                  <div className="absolute inset-0 bg-black/50" />
                  <ScrollReveal
                    variant="text-reveal"
                    ready={isIntroReady}
                    className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white"
                  >
                    <h2 className="text-[40px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.beyond }}>
                      {copy.title('thank_you', 'Thank you!')}
                    </h2>
                    <p
                      className="mt-6 max-w-[320px] text-[12px] leading-relaxed text-white/90"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      {copy.thankYou(
                        'Cảm ơn bạn đã dành tình cảm cho chúng mình. Sự hiện diện của bạn chính là món quà ý nghĩa nhất trong ngày trọng đại!',
                      )}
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
