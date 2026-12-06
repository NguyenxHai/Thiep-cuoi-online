'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { JmiiLotusCraneCover } from '@/components/wedding/jmii/JmiiSignatureCovers';
import {
  JmiiCountdownRow,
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
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { parseVietnamDateParts } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

export interface JmiiLotusCraneConfig {
  variant: 'hong-lien' | 'bach-lien';
  primaryColor: string;
  secondaryAccent: string;
  wishesColor: string;
  bgColor: string;
  bgTextureUrl: string;
  insertCardBgUrl: string;
  mainFlowerSrc: string;
  secondaryFlowerSrc: string;
  lineArtSrc: string;
  butterflyCssFilter?: string;
  cloudCssFilter?: string;
  curatedPhotos: readonly string[];
}

/**
 * Khung thiệp Á Đông Hoa Sen & Chim Hạc + Bướm GIF vỗ cánh dùng chung cho Hồng Liên & Bạch Liên.
 */
export function JmiiLotusCraneBase({
  payload,
  guestName,
  preferredSide = null,
  config,
}: {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
  config: JmiiLotusCraneConfig;
}) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;

  const heroPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    config.curatedPhotos[0] ?? '',
  );
  const albumPhotos = resolveCuratedAlbumPhotos(wedding.cover_image_url, sorted_album, [
    ...config.curatedPhotos,
  ]);
  const foreverPhoto = albumPhotos[1] || heroPhoto;
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    config.curatedPhotos[7] || heroPhoto,
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    config.curatedPhotos[8] || heroPhoto,
  );
  const whisperPhotoA = albumPhotos[2] || heroPhoto;
  const whisperPhotoB = albumPhotos[3] || heroPhoto;
  const thankPhoto = albumPhotos[4] || heroPhoto;

  const isHongLien = config.variant === 'hong-lien';

  const tocSections: QuickTocSectionItem[] = [
    { id: 'phong-bi-sen', label: 'Phong bì sen & Hạc' },
    { id: 'thong-tin-le-cuoi', label: 'Thiệp mời song ngữ' },
    { id: 'lich-trinh', label: 'Lịch trình & Trang phục' },
    { id: 'album-anh', label: 'Album Of Love' },
    { id: 'so-luu-but', label: 'RSVP & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '09:00', title: 'ĐÓN KHÁCH / WELCOME GUESTS' },
    { time: '10:00', title: 'LỄ THÀNH HÔN / WEDDING CEREMONY' },
    { time: '10:15', title: 'KHAI TIỆC / RECEPTION' },
    { time: '21:30', title: 'ÂM NHẠC / MUSIC' },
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
        <JmiiLotusCraneCover
          variant={config.variant}
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          primaryColor={config.primaryColor}
          bgColor={config.bgColor}
          bgTextureUrl={config.bgTextureUrl}
          insertCardBgUrl={config.insertCardBgUrl}
          mainFlowerSrc={config.mainFlowerSrc}
          secondaryFlowerSrc={config.secondaryFlowerSrc}
          butterflyCssFilter={config.butterflyCssFilter}
          cloudCssFilter={config.cloudCssFilter}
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
        const whisperQuote = copy.story(
          'Một lời hẹn ước dịu dàng giữa trời mây non nước, để từng mùa sen nở đều chứng kiến hai ta nắm chặt tay nhau.',
        );
        const ceremonyNotice = copy.heroInvite(
          copy.hasCustomQuote
            ? copy.quote('')
            : primaryEvent.ceremony_name &&
                primaryEvent.ceremony_name !== 'Lễ Thành Hôn (Nhà Trai)' &&
                primaryEvent.ceremony_name !== 'Lễ Vu Quy (Nhà Gái)'
              ? primaryEvent.ceremony_name
              : 'Tới dự buổi tiệc chung vui cùng gia đình chúng tôi · Together in celebration of our love',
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
            isTraditional={isHongLien}
          >
            <div
              className="relative overflow-hidden"
              style={{
                backgroundColor: config.bgColor,
                backgroundImage: `url("${config.bgTextureUrl}")`,
                backgroundSize: '430px auto',
                color: config.primaryColor,
              }}
            >
              {/* 1. HERO ÁO DÀI + CHỮ NGHIÊNG PHÓNG KHOÁNG */}
              <header className="relative h-[610px] w-full overflow-hidden">
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(1,1,1,0) 45%, rgba(1,1,1,0.68) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-8 px-4 text-center text-white">
                  <ScrollReveal variant="slide-up" delayMs={150} ready={isIntroReady} requireScroll={false}>
                    <h1
                      className="relative -rotate-[8deg] flex flex-col items-center gap-1 text-[34px] leading-[1.16] drop-shadow sm:text-[40px]"
                      style={{ fontFamily: JMII_FONTS.ecatherina }}
                    >
                      <span className="whitespace-nowrap">{brideShort}</span>
                      <span
                        className="text-[24px] leading-none opacity-85"
                        style={{ fontFamily: JMII_FONTS.arcittya }}
                      >
                        &amp;
                      </span>
                      <span className="whitespace-nowrap">{groomShort}</span>
                    </h1>
                    <p
                      className="mt-7 text-xs tracking-[0.26em]"
                      style={{ fontFamily: JMII_FONTS.lora }}
                    >
                      SAVE OUR DATE · {formatJmiiDateDots(primaryEvent.solar_date)}
                    </p>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. PHONG BÌ MỞ NẮP + DẤU SÁP HỶ + SEN + CHIM HẠC + MÂY + BƯỚM GIF */}
              <section id="phong-bi-sen" className="relative overflow-hidden px-5 pb-12 pt-10 text-center">
                <img
                  src={`${JMII_DECOR_DIR}/cloud-cream-1.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2 top-3 w-48 opacity-85"
                  style={{ filter: config.cloudCssFilter }}
                />
                <img
                  src={`${JMII_DECOR_DIR}/cloud-cream-2.png`}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 right-2 w-48 opacity-85"
                  style={{ filter: config.cloudCssFilter }}
                />

                <div className="relative mx-auto mt-4 flex h-[390px] w-full max-w-[350px] items-end justify-center">
                  {/* Chim hạc bay góc phải */}
                  <img
                    src={`${JMII_DECOR_DIR}/flying-crane-top.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 -top-4 z-30 w-[112px] drop-shadow"
                  />
                  {/* Bướm vỗ cánh GIF */}
                  <img
                    src={`${JMII_DECOR_DIR}/butterfly-flap-emerald.gif`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2 bottom-28 z-30 w-12"
                    style={{ filter: config.butterflyCssFilter }}
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/butterfly-flap-emerald-2.gif`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-24 z-30 w-10"
                    style={{ filter: config.butterflyCssFilter }}
                  />
                  {/* Hoa sen hồng / trắng */}
                  <img
                    src={config.mainFlowerSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-8 -left-4 z-30 w-[138px] drop-shadow"
                  />
                  <img
                    src={config.secondaryFlowerSrc}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-20 -right-5 z-10 w-[105px] drop-shadow"
                  />

                  <img
                    src={`${JMII_DECOR_DIR}/linen-env-back.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 w-full"
                  />

                  {/* Tấm thiệp bên trong phong bì */}
                  <ScrollReveal
                    variant="slide-up"
                    delayMs={150}
                    ready={isIntroReady}
                    className="relative z-10 mb-20"
                  >
                    <div
                      className="flex h-[320px] w-[244px] flex-col items-center justify-start px-3.5 pt-6 shadow-lg"
                      style={{
                        backgroundImage: `url("${config.insertCardBgUrl}")`,
                        backgroundSize: 'cover',
                      }}
                    >
                      <p
                        className="text-[10px] uppercase tracking-[0.16em]"
                        style={{ fontFamily: JMII_FONTS.lora }}
                      >
                        YOU&apos;RE INVITED TO THE WEDDING OF
                      </p>
                      <p
                        className="mt-2 text-[22px] leading-tight"
                        style={{ fontFamily: JMII_FONTS.ecatherina }}
                      >
                        {brideShort}
                      </p>
                      <p className="text-lg leading-none" style={{ fontFamily: JMII_FONTS.arcittya }}>
                        &amp;
                      </p>
                      <p
                        className="text-[22px] leading-tight"
                        style={{ fontFamily: JMII_FONTS.ecatherina }}
                      >
                        {groomShort}
                      </p>

                      {sections.countdown && (
                        <div className="mt-2.5">
                          <p className="text-[10px] tracking-[0.16em]" style={{ fontFamily: JMII_FONTS.lora }}>
                            IS HAPPENING IN
                          </p>
                          <JmiiCountdownRow
                            solarDate={primaryEvent.solar_date}
                            timeRange={primaryEvent.time_range}
                            color={config.primaryColor}
                            numberFont={JMII_FONTS.lora}
                            labels={['Day', 'Hour', 'Minute', 'Second']}
                            showLabels
                            className="mt-1 origin-top scale-[0.82]"
                          />
                        </div>
                      )}
                    </div>
                  </ScrollReveal>

                  <img
                    src={`${JMII_DECOR_DIR}/linen-env-front.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 z-20 w-full"
                  />
                  <img
                    src={`${JMII_DECOR_DIR}/gold-hy-wax-seal.png`}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[74px] z-30 h-12 w-12 object-contain drop-shadow"
                  />
                </div>
              </section>

              {/* 3. BANNER FOREVER & ALWAYS */}
              <section className="relative h-[440px] w-full overflow-hidden">
                <img
                  src={foreverPhoto}
                  alt="Forever and always"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <ScrollReveal
                  variant="text-reveal"
                  ready={isIntroReady}
                  className="absolute inset-x-0 bottom-8 text-center text-white"
                >
                  <p className="text-[36px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    Forever &amp; Always
                  </p>
                </ScrollReveal>
              </section>

              {/* 4. THIỆP MỜI SONG NGỮ + NÉT SEN LINE-ART */}
              <section id="thong-tin-le-cuoi" className="relative px-6 py-12 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div
                    className="mx-auto grid max-w-[360px] grid-cols-2 gap-4 text-[12px]"
                    style={{ fontFamily: JMII_FONTS.lora }}
                  >
                    <div>
                      <p className="font-semibold uppercase tracking-[0.12em]">NHÀ GÁI</p>
                      <p className="mt-1">{brideFather}</p>
                      <p>{brideMother}</p>
                    </div>
                    <div>
                      <p className="font-semibold uppercase tracking-[0.12em]">NHÀ TRAI</p>
                      <p className="mt-1">{groomFather}</p>
                      <p>{groomMother}</p>
                    </div>
                  </div>

                  <p className="mt-6 text-xs uppercase tracking-[0.14em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    className="mt-1 text-[34px] leading-tight"
                    style={{ fontFamily: JMII_FONTS.hoaTay, color: config.secondaryAccent }}
                  >
                    {displayGuest}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                    {ceremonyNotice}
                  </p>

                  <h2 className="mt-5 text-[26px] leading-[1.55] sm:text-[28px]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    {brideShort}{' '}
                    <span className="text-2xl" style={{ fontFamily: JMII_FONTS.arcittya }}>
                      &amp;
                    </span>{' '}
                    {groomShort}
                  </h2>

                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)} ·{' '}
                    {String(day).padStart(2, '0')} THÁNG {String(month).padStart(2, '0')} NĂM {year}
                  </p>
                  <p className="mt-1 text-[11px] italic opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                    ({primaryEvent.lunar_date})
                  </p>

                  <div className="mx-auto mt-5 max-w-[265px]" style={{ fontFamily: JMII_FONTS.lora }}>
                    <p className="text-[11px] font-semibold uppercase leading-snug">{primaryEvent.venue_name}</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed opacity-85">
                      {primaryEvent.address_text || primaryEvent.address}
                    </p>
                  </div>

                  {sections.map && (
                    <JmiiMapPinButton
                      event={primaryEvent}
                      accentColor={config.primaryColor}
                      label="CHỈ ĐƯỜNG / DIRECTIONS"
                    />
                  )}

                  <img
                    src={config.lineArtSrc}
                    alt=""
                    aria-hidden="true"
                    className="mx-auto mt-6 w-48 opacity-65"
                  />
                </ScrollReveal>
              </section>

              {/* 5. THE BRIDE / THE GROOM LẬT THẺ */}
              <section className="relative bg-black/85 px-6 py-12 text-center text-white">
                <div className="mx-auto grid max-w-[360px] grid-cols-2 gap-4">
                  <ScrollReveal variant="scale-pop" ready={isIntroReady}>
                    <div className="overflow-hidden rounded-xl border border-white/25 bg-white/10 p-1.5">
                      <img src={bridePortrait} alt={brideFull} className="aspect-[3/4] w-full rounded-lg object-cover" />
                    </div>
                    <p className="mt-2 text-lg" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      The Bride
                    </p>
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.lora }}>
                      {brideFull}
                    </p>
                  </ScrollReveal>

                  <ScrollReveal variant="scale-pop" delayMs={120} ready={isIntroReady}>
                    <div className="overflow-hidden rounded-xl border border-white/25 bg-white/10 p-1.5">
                      <img src={groomPortrait} alt={groomFull} className="aspect-[3/4] w-full rounded-lg object-cover" />
                    </div>
                    <p className="mt-2 text-lg" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      The Groom
                    </p>
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ fontFamily: JMII_FONTS.lora }}>
                      {groomFull}
                    </p>
                  </ScrollReveal>
                </div>
                <p className="mx-auto mt-6 max-w-[330px] text-xs italic text-white/85" style={{ fontFamily: JMII_FONTS.lora }}>
                  Two souls with but a single thought, two hearts that beat as one.
                </p>
              </section>

              {/* 6. LỊCH THÁNG + TIMELINE + FORMAL DRESS CODE + GENTLE WHISPER */}
              <section id="lich-trinh" className="relative px-6 py-12 text-center">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <p className="text-[28px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                    {copy.title('save_the_date', 'Save the date')}
                  </p>
                  <p className="mt-5 text-sm font-semibold uppercase tracking-[0.2em]" style={{ fontFamily: JMII_FONTS.lora }}>
                    THÁNG {month} - {getJmiiMonthEnglish(primaryEvent.solar_date).toUpperCase()}
                  </p>
                  <div className="mt-4">
                    <JmiiMonthCalendar
                      solarDate={primaryEvent.solar_date}
                      textColor={config.primaryColor}
                      heartColor={config.secondaryAccent}
                      heartTextColor="#FFFFFF"
                    />
                  </div>
                </ScrollReveal>

                {sections.timeline && (
                  <div className="mt-12">
                    <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                      <h2 className="text-[36px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('timeline', 'Timeline')}
                      </h2>
                    </ScrollReveal>
                    <div className="mt-8">
                      <JmiiTimelineList
                        items={timelineItems}
                        textColor={config.primaryColor}
                        accentColor={config.primaryColor}
                        mode="icons"
                        ready={isIntroReady}
                      />
                    </div>
                  </div>
                )}

                {/* Dress code minh họa trang phục trang trọng */}
                {sections.dresscode && (
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mt-12">
                    <p
                      className="text-[24px] leading-[1.5] sm:text-[26px]"
                      style={{ fontFamily: JMII_FONTS.ecatherina, color: config.secondaryAccent }}
                    >
                      {copy.title('dress_code', 'Trang phục / Dress code')}
                    </p>
                    <img
                      src={`${JMII_DECOR_DIR}/formal-dresscode-icon.png`}
                      alt="Trang trọng, lịch sự"
                      className="mx-auto mb-3 mt-6 h-20 w-auto object-contain opacity-90"
                    />
                    <p
                      className="text-xs font-semibold uppercase tracking-[0.18em]"
                      style={{ color: config.secondaryAccent, fontFamily: JMII_FONTS.lora }}
                    >
                      {copy.dresscodeNote('TRANG TRỌNG, LỊCH SỰ / FORMAL ATTIRE')}
                    </p>
                  </ScrollReveal>
                )}

                {/* Gentle WHISPER + Bướm GIF + Sen */}
                {sections.love_story && (
                  <div className="relative mt-14">
                    <img
                      src={`${JMII_DECOR_DIR}/butterfly-flap-white-l.gif`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-6 left-4 z-20 w-12"
                    />
                    <img
                      src={`${JMII_DECOR_DIR}/butterfly-flap-white-r.gif`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-6 right-4 z-20 w-12"
                    />
                    <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                      <p className="text-[34px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                        {copy.title('our_story', 'Gentle')}
                      </p>
                      {!copy.overrides.vietnamese_titles_enabled &&
                        !copy.overrides.section_titles?.our_story?.trim() && (
                          <p className="mt-7 text-sm font-semibold uppercase tracking-[0.26em]" style={{ fontFamily: JMII_FONTS.lora }}>
                            WHISPER
                          </p>
                        )}
                      <p className="mx-auto mt-3 max-w-[320px] text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                        {whisperQuote}
                      </p>
                    </ScrollReveal>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <ScrollReveal variant="slide-left" ready={isIntroReady}>
                        <img
                          src={whisperPhotoA}
                          alt="Khoảnh khắc 1"
                          className="aspect-[3/4] w-full rounded-xl object-cover shadow"
                        />
                      </ScrollReveal>
                      <ScrollReveal variant="slide-right" ready={isIntroReady}>
                        <img
                          src={whisperPhotoB}
                          alt="Khoảnh khắc 2"
                          className="aspect-[3/4] w-full rounded-xl object-cover shadow"
                        />
                      </ScrollReveal>
                    </div>
                  </div>
                )}
              </section>

              {/* 7. ALBUM OF LOVE (9 ẢNH BENTO COLLAGE) */}
              {sections.album && (
                <section id="album-anh" className="relative px-5 py-12 text-center">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mb-10">
                    <p
                      className="text-[46px] leading-none tracking-[0.06em]"
                      style={{ fontFamily: JMII_FONTS.britishGreen }}
                    >
                      {copy.title('album', 'ALBUM')}
                    </p>
                    {!copy.overrides.vietnamese_titles_enabled &&
                      !copy.overrides.section_titles?.album?.trim() && (
                        <p className="mt-0 text-[32px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                          of love
                        </p>
                      )}
                  </ScrollReveal>
                  <JmiiEditorialCollage photos={albumPhotos} ready={isIntroReady} />
                </section>
              )}

              {/* 8. RSVP & SỔ LƯU BÚT */}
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
                    sectionBgColor: config.bgColor,
                    sectionBgImage: config.bgTextureUrl,
                    rsvpTextColor: config.primaryColor,
                    inputBgColor: 'rgba(255,255,255,0.85)',
                    inputTextColor: config.primaryColor,
                    inputBorderColor: config.primaryColor,
                    buttonBgColor: config.primaryColor,
                    buttonTextColor: '#FFFFFF',
                    wishesBgColor: config.bgColor,
                    wishesTextColor: config.wishesColor,
                    showGiftButton: sections.bank_qr,
                    ready: isIntroReady,
                  }}
                />
              )}

              {/* 9. THANK YOU BANNER & FOOTER */}
              <footer className="relative overflow-hidden">
                <div className="relative h-[280px] w-full">
                  <img src={thankPhoto} alt="Cảm ơn quý khách" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/50" />
                  <ScrollReveal
                    variant="text-reveal"
                    ready={isIntroReady}
                    className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white"
                  >
                    <h2 className="text-[36px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.ecatherina }}>
                      {copy.title('thank_you', 'Thank you!')}
                    </h2>
                    <p className="mt-6 max-w-[320px] text-xs leading-relaxed text-white/90" style={{ fontFamily: JMII_FONTS.lora }}>
                      {copy.thankYou('Cảm ơn bạn đã đến chung vui và góp phần tạo nên ngày cưới thật trọn vẹn!')}
                    </p>
                  </ScrollReveal>
                </div>
                <div className="py-5 text-center text-[11px] uppercase tracking-[0.22em] opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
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
