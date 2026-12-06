'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { VelvetRomanceCurtainCover } from '@/components/wedding/jmii/JmiiSignatureCovers';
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
  formatJmiiDatePipes,
  formatJmiiTimeLabel,
  getCoupleInitials,
  getJmiiMonthEnglish,
  getJmiiWeekdayLabel,
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
  JMII_FONTS,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface VelvetRomanceTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 5 (Jmii): Thiệp Velvet Romance.
 * Rèm nhung đỏ xếp ly (#520101) & Champagne (#DCCCB8) xen kẽ giấy vân kem (#F5F4F0), khung phù điêu nhung đỏ và Collage 7 ảnh.
 */
export function VelvetRomanceTemplate({
  payload,
  guestName,
  preferredSide = null,
}: VelvetRomanceTemplateProps) {
  const { wedding, template, theme, wishes, wishes_pagination, sections, sorted_album } = payload;
  const copy = resolveWeddingCopy(wedding);

  const groomShort = wedding.groom_info.short_name || 'Đức Huấn';
  const brideShort = wedding.bride_info.short_name || 'Minh Phương';
  const groomFull = wedding.groom_info.full_name || groomShort;
  const brideFull = wedding.bride_info.full_name || brideShort;
  const initials = getCoupleInitials(groomShort, brideShort);

  const heroPhoto = resolveCuratedHeroPhoto(wedding.cover_image_url, JMII_CURATED_PHOTOS.velvet[0]);
  const albumPhotos = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    sorted_album,
    [...JMII_CURATED_PHOTOS.velvet],
  );
  const bridePortrait = resolveCuratedHeroPhoto(
    wedding.bride_info.avatar_url,
    JMII_CURATED_PHOTOS.velvet[3],
  );
  const groomPortrait = resolveCuratedHeroPhoto(
    wedding.groom_info.avatar_url,
    JMII_CURATED_PHOTOS.velvet[4],
  );
  const archFramePhoto = albumPhotos[2] || JMII_CURATED_PHOTOS.velvet[2];

  const tocSections: QuickTocSectionItem[] = [
    { id: 'mo-dau-nhung', label: 'Mở đầu & Lịch' },
    { id: 'thong-tin-le-cuoi', label: 'Thiệp mời' },
    { id: 'lich-trinh', label: 'Lịch trình' },
    { id: 'the-story', label: 'Câu chuyện' },
    { id: 'album-anh', label: 'The Album' },
    { id: 'so-luu-but', label: 'Xác nhận & Lời chúc' },
  ];

  const defaultTimeline = [
    { time: '17:00', title: 'ĐÓN KHÁCH', description: 'Gặp gỡ bạn bè & chụp ảnh kỷ niệm' },
    { time: '18:00', title: 'LỄ THÀNH HÔN', description: 'Nghi thức lễ đường trong ánh nến ấm áp' },
    { time: '18:30', title: 'KHAI TIỆC', description: 'Thưởng thức ẩm thực & nâng ly chúc mừng' },
    { time: '19:30', title: 'AFTER PARTY', description: 'Âm nhạc lãng mạn và khiêu vũ' },
  ];
  const timelineItems = copy.timelineItems(defaultTimeline);
  const customStoryOverride = copy.overrides.love_story_text?.trim();
  const loveStoryItems = customStoryOverride
    ? [{ date: 'OUR STORY', title: copy.title('our_story', 'Câu chuyện của chúng tôi'), description: customStoryOverride }]
    : wedding.love_story.length > 0
      ? wedding.love_story
      : [
          { date: '2024', title: 'THE FIRST CHAPTER', description: 'Lần đầu ánh mắt chạm nhau giữa phố đông.' },
          { date: '2025', title: 'GROWING TOGETHER', description: 'Cùng nhau bước qua bốn mùa thương nhớ.' },
          { date: '2026', title: 'FOREVER BEGINS', description: 'Chính thức chung đôi trong ngày hạnh phúc.' },
        ];
  const dressCodeColors = copy.dresscodeColors(['#000000', '#520101', '#7D5F39', '#DCCCB8', '#FFFFFF']);
  const dresscodeNoteText = copy.dresscodeNote('Trang phục gợi ý theo bảng màu tiệc tối cổ điển');
  const useCustomStoryTitle = Boolean(
    copy.overrides.section_titles?.our_story?.trim() || copy.overrides.vietnamese_titles_enabled,
  );
  const useCustomCountdownTitle = Boolean(
    copy.overrides.section_titles?.countdown?.trim() || copy.overrides.vietnamese_titles_enabled,
  );
  const useCustomRsvpTitle = Boolean(
    copy.overrides.section_titles?.rsvp?.trim() || copy.overrides.vietnamese_titles_enabled,
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <VelvetRomanceCurtainCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatJmiiDateDots(primaryEvent.solar_date)}
          groomShort={groomShort}
          brideShort={brideShort}
          initials={initials}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const displayGuest = resolvedGuestName || guestName || 'Quý Khách';
        const groomFather = wedding.groom_info.father_name || 'Ông Nguyễn Văn Minh';
        const groomMother = wedding.groom_info.mother_name || 'Bà Trần Thị Lan';
        const brideFather = wedding.bride_info.father_name || 'Ông Lê Quang Huy';
        const brideMother = wedding.bride_info.mother_name || 'Bà Phạm Thị Hương';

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
            isTraditional
          >
            <div className="relative overflow-hidden">
              {/* 1. HERO + RÈM NHUNG ĐỎ XẾP LY + THẺ LỊCH REN */}
              <header
                id="mo-dau-nhung"
                className="relative overflow-hidden pb-12 text-[#DCCCB8]"
                style={{
                  backgroundColor: '#520101',
                  backgroundImage: `url("${JMII_DECOR_DIR}/velvet-curtain-bg.png")`,
                  backgroundSize: 'cover',
                }}
              >
                <div className="relative h-[510px] w-full overflow-hidden">
                  <img
                    src={heroPhoto}
                    alt={`${groomShort} & ${brideShort}`}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(82,1,1,0) 45%, #520101 100%)',
                    }}
                  />
                </div>

                <div className="relative z-10 -mt-20 px-4 text-center">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <p
                      className="text-[32px] leading-none text-[#DCCCB8]"
                      style={{ fontFamily: JMII_FONTS.desirable }}
                    >
                      {copy.title('save_the_date', 'Save the date')}
                    </p>
                    <h1
                      className="mt-3.5 text-[30px] uppercase leading-[1.08] tracking-[0.03em] text-[#F5ECE0] sm:text-[34px]"
                      style={{ fontFamily: JMII_FONTS.braven }}
                    >
                      {groomShort}
                    </h1>
                    <img
                      src={`${JMII_DECOR_DIR}/velvet-heart-flourish.png`}
                      alt=""
                      aria-hidden="true"
                      className="mx-auto my-1 h-7 w-auto opacity-85"
                    />
                    <p
                      className="text-[30px] uppercase leading-[1.08] tracking-[0.03em] text-[#F5ECE0] sm:text-[34px]"
                      style={{ fontFamily: JMII_FONTS.braven }}
                    >
                      {brideShort}
                    </p>
                    <div className="mx-auto my-5 h-10 w-px bg-[#DCCCB8]/60" />
                      {copy.hasCustomQuote ? (
                        <p className="text-sm italic leading-relaxed" style={{ fontFamily: JMII_FONTS.lora }}>
                          {copy.quote('WE WILL BEGIN OUR LIFE TOGETHER ON')}
                        </p>
                      ) : (
                        <>
                          <p
                            className="text-sm uppercase tracking-[0.18em]"
                            style={{ fontFamily: JMII_FONTS.lora }}
                          >
                            WE WILL BEGIN OUR LIFE TOGETHER ON
                          </p>
                          <p className="mt-1 text-[28px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                            {getJmiiMonthEnglish(primaryEvent.solar_date)}
                          </p>
                        </>
                      )}
                  </ScrollReveal>

                  {/* Thẻ lịch kem viền ren */}
                  <ScrollReveal variant="slide-up" delayMs={120} ready={isIntroReady} className="mt-4">
                    <div
                      className="relative mx-auto max-w-[350px] overflow-hidden rounded-xl bg-[#F5F4F0] px-4 py-6 shadow-2xl"
                      style={{
                        backgroundImage: `url("${JMII_DECOR_DIR}/velvet-cal-card.png")`,
                        backgroundSize: 'cover',
                      }}
                    >
                      <JmiiMonthCalendar
                        solarDate={primaryEvent.solar_date}
                        textColor="#520101"
                        heartColor="#881D1D"
                        heartTextColor="#FFFFFF"
                        compact
                      />
                    </div>
                  </ScrollReveal>
                </div>
              </header>

              {/* 2. THÔNG TIN HAI HỌ & PHÙ ĐIÊU NHUNG ĐỎ */}
              <section
                id="thong-tin-le-cuoi"
                className="px-5 py-12 text-center text-[#881D1D]"
                style={{
                  backgroundColor: '#F5F4F0',
                  backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
                  backgroundSize: '430px auto',
                }}
              >
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div
                    className="mx-auto grid max-w-[360px] grid-cols-2 gap-4 text-[12px]"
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

                <ScrollReveal variant="scale-pop" ready={isIntroReady}>
                  <div className="relative mx-auto mt-8 flex min-h-[500px] max-w-[360px] flex-col items-center justify-center px-8 py-14 text-[#DCCCB8]">
                    <img
                      src={`${JMII_DECOR_DIR}/velvet-plaque-card.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-xl"
                    />
                    <div className="relative z-10 mx-auto w-full max-w-[196px] space-y-2 px-1">
                      <p className="text-xl tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {initials}
                      </p>
                      <p className="text-[10px] uppercase leading-snug tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.lora }}>
                        {copy.heroInvite('KÍNH MỜI')} {displayGuest.toUpperCase()} THAM DỰ{' '}
                        {primaryEvent.ceremony_name?.toUpperCase() || 'TIỆC CƯỚI'}
                      </p>
                      <p
                        className="pt-1 text-[20px] uppercase leading-[1.1] tracking-[0.02em] sm:text-[21px]"
                        style={{ fontFamily: JMII_FONTS.braven }}
                      >
                        {groomShort}
                      </p>
                      <img
                        src={`${JMII_DECOR_DIR}/velvet-heart-flourish.png`}
                        alt=""
                        aria-hidden="true"
                        className="mx-auto h-5 w-auto opacity-80"
                      />
                      <p
                        className="text-[20px] uppercase leading-[1.1] tracking-[0.02em] sm:text-[21px]"
                        style={{ fontFamily: JMII_FONTS.braven }}
                      >
                        {brideShort}
                      </p>

                      <div className="pt-1.5" style={{ fontFamily: JMII_FONTS.lora }}>
                        <p className="text-[10px]">ĐƯỢC TỔ CHỨC VÀO LÚC</p>
                        <p className="text-[11px] font-semibold">
                          {formatJmiiTimeLabel(primaryEvent.time_range)}, {getJmiiWeekdayLabel(primaryEvent.solar_date)}
                        </p>
                        <p className="mt-1 text-[23px] tracking-[0.08em]" style={{ fontFamily: JMII_FONTS.braven }}>
                          {formatJmiiDatePipes(primaryEvent.solar_date)}
                        </p>
                        <p className="mt-0.5 text-[10px] italic opacity-85">({primaryEvent.lunar_date})</p>
                      </div>

                      <div className="pt-1.5" style={{ fontFamily: JMII_FONTS.lora }}>
                        <p className="text-[10px] font-semibold uppercase leading-snug tracking-[0.02em]">
                          TẠI {primaryEvent.venue_name}
                        </p>
                        <p className="mt-0.5 text-[9.5px] leading-snug opacity-85">
                          {primaryEvent.address_text || primaryEvent.address}
                        </p>
                      </div>

                      <JmiiMapPinButton event={primaryEvent} accentColor="#DCCCB8" />
                    </div>
                  </div>
                </ScrollReveal>
              </section>

              {/* Dải ren kem phân cách */}
              <div className="bg-[#F5F4F0]">
                <img
                  src={`${JMII_DECOR_DIR}/cream-lace-trim.png`}
                  alt=""
                  aria-hidden="true"
                  className="w-full object-cover"
                />
              </div>

              {/* 3. WEDDING TIMELINE (CỘT BELONG TOGETHER + MỐC GIỜ) & DRESS CODE */}
              <section
                id="lich-trinh"
                className="px-5 py-12 text-[#881D1D]"
                style={{
                  backgroundColor: '#F5F4F0',
                  backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
                  backgroundSize: '430px auto',
                }}
              >
                {sections.timeline && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mb-8 text-center">
                      <p className="text-[36px] uppercase tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.braven }}>
                        WEDDING
                      </p>
                      <p className="-mt-3 text-[40px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        Timeline
                      </p>
                    </ScrollReveal>

                    <div className="grid grid-cols-12 items-start gap-4">
                      {/* Cột trái màu đỏ nhung Belong TOGETHER */}
                      <ScrollReveal
                        variant="slide-left"
                        ready={isIntroReady}
                        className="col-span-5 rounded-xl bg-[#520101] p-2.5 text-center text-[#DCCCB8] shadow-lg"
                      >
                        <p className="text-[13px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                          Belong
                        </p>
                        <p className="mb-2 text-[11px] tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.braven }}>
                          TOGETHER
                        </p>
                        <div className="space-y-2">
                          <img
                            src={albumPhotos[0] || heroPhoto}
                            alt="Khoảnh khắc 1"
                            className="aspect-[3/4] w-full rounded object-cover"
                          />
                          <img
                            src={albumPhotos[1] || heroPhoto}
                            alt="Khoảnh khắc 2"
                            className="aspect-[3/4] w-full rounded object-cover"
                          />
                        </div>
                      </ScrollReveal>

                      {/* Cột phải 4 mốc Timeline */}
                      <div className="col-span-7 space-y-5 pt-2">
                        {timelineItems.map((item, idx) => (
                          <ScrollReveal
                            key={`${item.time}-${idx}`}
                            variant="slide-up"
                            delayMs={idx * 90}
                            ready={isIntroReady}
                          >
                            <div className="border-b border-[#881D1D]/20 pb-3 text-left" style={{ fontFamily: JMII_FONTS.lora }}>
                              <p className="text-base font-semibold">{item.time}</p>
                              <p className="mt-0.5 text-xs font-medium uppercase tracking-wider">
                                {item.title}
                              </p>
                              {item.description && (
                                <p className="mt-0.5 text-[11px] opacity-80">{item.description}</p>
                              )}
                            </div>
                          </ScrollReveal>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {sections.dresscode && (
                  <>
                    <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mt-12 text-center">
                      <h2 className="text-[36px] leading-[1.4]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {copy.title('dress_code', 'Dress code')}
                      </h2>
                      <p className="mt-6 text-xs opacity-80" style={{ fontFamily: JMII_FONTS.lora }}>
                        {dresscodeNoteText}
                      </p>
                    </ScrollReveal>
                    <div className="mt-4">
                      <JmiiDressCodeSwatches colors={dressCodeColors} ready={isIntroReady} />
                    </div>
                  </>
                )}
              </section>

              {/* 4. THE STORY OF OUR LOVE */}
              {sections.love_story && (
                <section
                  id="the-story"
                  className="px-6 py-12 text-center text-[#881D1D]"
                  style={{
                    backgroundColor: '#F5F4F0',
                    backgroundImage: `url("${JMII_DECOR_DIR}/plaster-ivory.png")`,
                    backgroundSize: '430px auto',
                  }}
                >
                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    {useCustomStoryTitle ? (
                      <p className="text-[32px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                      </p>
                    ) : (
                      <>
                        <p className="text-[34px] tracking-[0.08em]" style={{ fontFamily: JMII_FONTS.braven }}>
                          THE STORY
                        </p>
                        <p className="-mt-2 text-[34px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                          of our love
                        </p>
                      </>
                    )}
                  </ScrollReveal>

                  <div className="mt-8 grid grid-cols-2 gap-3">
                    <ScrollReveal variant="slide-left" ready={isIntroReady}>
                      <div className="overflow-hidden rounded-xl shadow">
                        <img src={bridePortrait} alt={brideFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <p className="mt-2 text-sm" style={{ fontFamily: JMII_FONTS.desirable }}>
                        The bride
                      </p>
                      <p className="text-xs font-semibold uppercase" style={{ fontFamily: JMII_FONTS.braven }}>
                        {brideShort}
                      </p>
                    </ScrollReveal>
                    <ScrollReveal variant="slide-right" ready={isIntroReady}>
                      <div className="overflow-hidden rounded-xl shadow">
                        <img src={groomPortrait} alt={groomFull} className="aspect-[3/4] w-full object-cover" />
                      </div>
                      <p className="mt-2 text-sm" style={{ fontFamily: JMII_FONTS.desirable }}>
                        The groom
                      </p>
                      <p className="text-xs font-semibold uppercase" style={{ fontFamily: JMII_FONTS.braven }}>
                        {groomShort}
                      </p>
                    </ScrollReveal>
                  </div>

                  <div className="mx-auto mt-8 max-w-[340px] space-y-5">
                    {loveStoryItems.map((story, idx) => (
                      <ScrollReveal key={`${story.date}-${idx}`} variant="slide-up" delayMs={idx * 80} ready={isIntroReady}>
                        <div className="rounded-xl border border-[#881D1D]/15 bg-white/75 p-4 shadow-sm">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ fontFamily: JMII_FONTS.braven }}>
                            {story.date} — {story.title}
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed opacity-85" style={{ fontFamily: JMII_FONTS.lora }}>
                            {story.description}
                          </p>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </section>
              )}

              {/* 5. COUNTING DOWN & KHUNG REN TRẮNG CỔ ĐIỂN + THE ALBUM COLLAGE */}
              <section
                id="album-anh"
                className="px-5 py-14 text-center text-[#DCCCB8]"
                style={{
                  backgroundColor: '#520101',
                  backgroundImage: `url("${JMII_DECOR_DIR}/velvet-curtain-bg.png")`,
                  backgroundSize: 'cover',
                }}
              >
                {sections.countdown && (
                  <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                    {useCustomCountdownTitle ? (
                      <p className="text-[28px] leading-[1.35]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {copy.title('countdown', 'Đếm ngược tới ngày chung đôi')}
                      </p>
                    ) : (
                      <>
                        <p className="text-[32px] tracking-[0.1em]" style={{ fontFamily: JMII_FONTS.braven }}>
                          COUNTING DOWN
                        </p>
                        <p className="-mt-1 text-[24px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                          To Forever
                        </p>
                      </>
                    )}
                    <JmiiCountdownRow
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      color="#DCCCB8"
                      numberFont={JMII_FONTS.braven}
                      showLabels
                      className="mt-4"
                    />
                  </ScrollReveal>
                )}

                <ScrollReveal variant="scale-pop" ready={isIntroReady} className="relative mx-auto mt-10 max-w-[330px]">
                  <div className="relative aspect-[3/4] w-full">
                    <div className="absolute inset-x-[36px] inset-y-[42px] overflow-hidden rounded-[44%] bg-white">
                      <img src={archFramePhoto} alt="Khoảnh khắc vĩnh cửu" className="h-full w-full object-cover" />
                    </div>
                    <img
                      src={`${JMII_DECOR_DIR}/velvet-lace-arch-frame.png`}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none relative z-10 h-full w-full object-contain"
                    />
                  </div>
                </ScrollReveal>

                {sections.album && (
                  <div className="mt-12">
                    <ScrollReveal variant="text-reveal" ready={isIntroReady} className="mb-6">
                      <h2 className="text-[34px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {copy.title('album', 'The Album')}
                      </h2>
                    </ScrollReveal>
                    <JmiiEditorialCollage photos={albumPhotos} ready={isIntroReady} />
                  </div>
                )}
              </section>

              {/* 6. RSVP NỀN NHUNG ĐỎ + SỔ LƯU BÚT KEM */}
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
                    sectionBgColor: '#520101',
                    sectionBgImage: `${JMII_DECOR_DIR}/velvet-curtain-bg.png`,
                    rsvpTextColor: '#DCCCB8',
                    inputBgColor: 'rgba(82, 1, 1, 0.45)',
                    inputTextColor: '#DCCCB8',
                    inputBorderColor: '#DCCCB8',
                    buttonBgColor: '#DCCCB8',
                    buttonTextColor: '#881D1D',
                    wishesBgColor: '#F5F4F0',
                    wishesTextColor: '#881D1D',
                    showGiftButton: sections.bank_qr,
                    rsvpTitle: (
                      <h2 className="text-[32px]" style={{ fontFamily: JMII_FONTS.desirable }}>
                        {useCustomRsvpTitle ? copy.title('rsvp', 'Xác nhận tham dự') : copy.title('thank_you', 'Thank you!')}
                      </h2>
                    ),
                    ready: isIntroReady,
                  }}
                />
              )}

              <footer
                className="py-5 text-center text-[11px] uppercase tracking-[0.22em] text-[#881D1D]"
                style={{ backgroundColor: '#F5F4F0', fontFamily: JMII_FONTS.lora }}
              >
                {copy.thankYou('') && (
                  <p className="mx-auto mb-2 max-w-[320px] px-4 text-xs normal-case tracking-normal opacity-90">
                    {copy.thankYou('')}
                  </p>
                )}
                {groomShort} &amp; {brideShort} — Chạm Studio Wedding
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
