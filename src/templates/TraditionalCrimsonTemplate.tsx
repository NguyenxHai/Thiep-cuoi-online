'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { TraditionalCrimsonLotusCover } from '@/components/wedding/SignatureBatch4Covers';
import { TimelineAndDresscode } from '@/components/wedding/TimelineAndDresscode';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { buildCuratedAlbumObjects, PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumRecords, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface TemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 2: Truyền thống Son sắc (Sen Đỏ - Vàng Đồng).
 * Bố cục theo chuẩn 8 bước: Bìa -> Save the date & Đếm ngược -> Thông tin hai họ & Chân dung ->
 * Địa điểm & Bản đồ -> Lịch cưới -> Album ảnh -> Sổ lưu bút & Mừng cưới -> Lời cảm ơn.
 */
export function TraditionalCrimsonTemplate({
  payload,
  guestName,
  preferredSide = null,
}: TemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const customQuoteText = copy.quote('');
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
  const heroPhotoUrl = resolveCuratedHeroPhoto(wedding.cover_image_url, PHOTO_SETS.crimson.landscapes[0]!);
  const groomPortrait = resolveCuratedHeroPhoto(wedding.groom_info.avatar_url, PHOTO_SETS.crimson.groom);
  const bridePortrait = resolveCuratedHeroPhoto(wedding.bride_info.avatar_url, PHOTO_SETS.crimson.bride);
  const curatedAlbum = resolveCuratedAlbumRecords(
    wedding.cover_image_url,
    sorted_album,
    buildCuratedAlbumObjects('crimson', { includeSoloPortraits: true }),
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <TraditionalCrimsonLotusCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={wedding.groom_info.short_name}
          brideName={wedding.bride_info.short_name}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={heroPhotoUrl}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened, isIntroReady }) => {
        const tocSections: QuickTocSectionItem[] = [
          { id: 'mo-dau', label: 'Bìa thiệp mời' },
          ...(sections.countdown ? [{ id: 'save-the-date', label: 'Save the Date & Đếm ngược' }] : []),
          { id: 'hai-ho', label: 'Thông tin hai họ' },
          { id: 'dia-diem', label: 'Địa điểm & Bản đồ' },
          ...(sections.timeline ? [{ id: 'lich-cuoi', label: 'Lịch cưới & Trang phục' }] : []),
          ...(sections.album && curatedAlbum.length > 0
            ? [{ id: 'album-anh', label: 'Album ảnh cưới' }]
            : []),
          ...(sections.rsvp || (sections.bank_qr && wedding.bank_info.length > 0)
            ? [{ id: 'so-luu-but-mung-cuoi', label: 'Sổ lưu bút & Mừng cưới' }]
            : []),
          { id: 'loi-cam-on', label: 'Lời cảm ơn' },
        ];

        return (
          <DesktopSplitInvitationLayout
            groomShortName={wedding.groom_info.short_name}
            brideShortName={wedding.bride_info.short_name}
            solarDate={primaryEvent.solar_date}
            lunarDate={primaryEvent.lunar_date}
            timeRange={primaryEvent.time_range}
            ceremonyName={primaryEvent.ceremony_name}
            sections={tocSections}
            theme={theme}
            isTraditional
          >
            <div className="overflow-x-clip">
              {/* 1. BÌA THIỆP (Khởi chạy ngay sau khi chạm mở phong bì) */}
              <header id="mo-dau" className="scroll-mt-6 px-4 py-10 sm:py-12">
                <div className="relative mx-auto max-w-4xl border-2 border-[#D4AF37] bg-[#FFFDF8] p-5 shadow-md sm:p-8">
                  <div className="pointer-events-none absolute inset-2.5 border border-[#9E1B24]/35" />

                  <div className="relative text-center">
                    <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal">
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#9E1B24]">
                        Trân Trọng Báo Tin Lễ Thành Hôn
                      </p>

                      {/* Tên cô dâu chú rể */}
                      <h1
                        className="mt-6 break-words text-3xl font-semibold leading-[1.2] text-[#7A131A] sm:text-4xl"
                        style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                      >
                        {wedding.groom_info.full_name}
                        <span className="my-1.5 block text-xl font-normal italic text-[#B8860B]">
                          &amp;
                        </span>
                        {wedding.bride_info.full_name}
                      </h1>

                      <p className="mt-2.5 text-[11px] uppercase tracking-[0.22em] opacity-75">
                        {wedding.groom_info.birth_order || 'Chú rể'} &amp;{' '}
                        {wedding.bride_info.birth_order || 'Cô dâu'}
                      </p>
                    </ScrollReveal>

                    {/* Kính mời cá nhân hóa */}
                    <ScrollReveal
                      ready={isIntroReady}
                      requireScroll={false}
                      delayMs={180}
                      variant="slide-up"
                    >
                      <div className="mx-auto mt-6 max-w-md border border-[#D4AF37]/70 bg-[#FFF8EE] px-5 py-4">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E1B24]">
                          {copy.heroInvite('Trân trọng kính mời')}
                        </p>
                        <p className="mt-1 break-words text-xl font-semibold text-[#5E0E14]">
                          {resolvedGuestName}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                          {customQuoteText ||
                            `Đến dự bữa cơm thân mật chung vui cùng gia đình chúng tôi vào ngày ${formatVietnamSolarDateDisplay(primaryEvent.solar_date)} (${primaryEvent.lunar_date})`}
                        </p>
                      </div>
                    </ScrollReveal>

                    <ScrollReveal
                      ready={isIntroReady}
                      requireScroll={false}
                      delayMs={320}
                      variant="scale-pop"
                    >
                      <div className="mx-auto mt-7 max-w-xl border-2 border-[#D4AF37]/70 bg-white p-1.5">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3E5D5]/55">
                          <img
                            src={heroPhotoUrl}
                            alt="Ảnh cưới truyền thống"
                            width={1200}
                            height={750}
                            fetchPriority="high"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>
              </header>

              {/* 2. SAVE THE DATE & ĐẾM NGƯỢC */}
              {sections.countdown && (
                <section id="save-the-date" className="scroll-mt-6 bg-[#FDF4E7] pt-4">
                  <ScrollReveal ready={isOpened} variant="text-reveal" className="px-4 pt-6 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9E1B24]">
                      {copy.title('save_the_date', 'Save The Date')}
                    </p>
                  </ScrollReveal>

                  <CountdownTimer
                    solarDate={primaryEvent.solar_date}
                    timeRange={primaryEvent.time_range}
                    ceremonyLabel={`${primaryEvent.ceremony_name} (${primaryEvent.lunar_date})`}
                    theme={theme}
                    styleCategory={template.style_category}
                    revealOnScroll
                    revealReady={isOpened}
                  />
                  <CalendarHighlight
                    solarDate={primaryEvent.solar_date}
                    lunarDate={primaryEvent.lunar_date}
                    ceremonyTitle={primaryEvent.ceremony_name}
                    theme={theme}
                    styleCategory={template.style_category}
                    revealOnScroll
                    revealReady={isOpened}
                  />
                </section>
              )}

              {/* 3. THÔNG TIN HAI HỌ & CHÂN DUNG CÔ DÂU CHÚ RỂ */}
              <section id="hai-ho" className="scroll-mt-6 overflow-x-clip bg-[#FFF9F2] px-4 py-12">
                <ScrollReveal ready={isOpened} variant="text-reveal">
                  <div className="text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#9E1B24]">
                      Gia Đình Hai Họ
                    </p>
                    <h2
                      className="mt-2 text-2xl font-semibold sm:text-3xl"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      Thông Tin Song Thân &amp; Đôi Uyên Ương
                    </h2>
                  </div>
                </ScrollReveal>

                <div className="mx-auto mt-8 grid max-w-xl gap-6">
                  {[
                    {
                      title: 'Nhà Trai',
                      roleLabel: 'Chú rể',
                      profile: wedding.groom_info,
                      portraitUrl: groomPortrait,
                      slideVariant: 'slide-left' as const,
                    },
                    {
                      title: 'Nhà Gái',
                      roleLabel: 'Cô dâu',
                      profile: wedding.bride_info,
                      portraitUrl: bridePortrait,
                      slideVariant: 'slide-right' as const,
                    },
                  ].map(({ title, roleLabel, profile, portraitUrl, slideVariant }) => (
                    <div
                      key={title}
                      className="border-2 border-[#D4AF37]/70 bg-[#FFFDF8] p-6 text-center"
                    >
                      <ScrollReveal ready={isOpened} variant={slideVariant}>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E1B24]">
                          {title}
                        </p>
                        {(profile.father_name || profile.mother_name) && (
                          <div className="mt-3 space-y-0.5 text-sm font-medium">
                            {profile.father_name && <p>{profile.father_name}</p>}
                            {profile.mother_name && <p>{profile.mother_name}</p>}
                          </div>
                        )}
                        {profile.family_address && (
                          <p className="mt-1.5 text-xs opacity-75">{profile.family_address}</p>
                        )}
                      </ScrollReveal>

                      <div className="my-5 border-t border-[#D4AF37]/40" />

                      <ScrollReveal ready={isOpened} variant="scale-pop">
                        <div className="mx-auto h-44 w-36 overflow-hidden border-2 border-[#D4AF37] bg-[#F3E5D5]/55 p-1">
                          <img
                            src={portraitUrl}
                            alt={profile.full_name}
                            width={144}
                            height={176}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                      </ScrollReveal>

                      <ScrollReveal ready={isOpened} variant="text-reveal" delayMs={80}>
                        <p className="mt-4 text-xs uppercase tracking-[0.22em] text-[#9E1B24]">
                          {roleLabel}
                        </p>
                        <h3
                          className="mt-1 text-2xl font-semibold"
                          style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                        >
                          {profile.full_name}
                        </h3>
                        {profile.bio && (
                          <p className="mt-2 text-sm leading-relaxed opacity-80">{profile.bio}</p>
                        )}
                      </ScrollReveal>
                    </div>
                  ))}
                </div>
              </section>

              {/* 4. ĐỊA ĐIỂM & BẢN ĐỒ */}
              <div id="dia-diem" className="scroll-mt-6 overflow-x-clip bg-[#FDF4E7]">
                <EventsAndMapSection
                  groomEvent={wedding.groom_event}
                  brideEvent={wedding.bride_event}
                  showMap={sections.map}
                  theme={theme}
                  styleCategory={template.style_category}
                  preferredSide={resolvedSide}
                  revealOnScroll
                  revealReady={isOpened}
                  singleColumn
                />
              </div>

              {/* CÂU CHUYỆN TÌNH YÊU TÙY CHỈNH (NẾU CÓ) */}
              {sections.love_story && customStoryText && (
                <section className="scroll-mt-6 bg-[#FFF9F2] px-5 py-10 text-center">
                  <div className="mx-auto max-w-xl border border-[#D4AF37]/60 bg-white/80 p-6">
                    <h2
                      className="text-xl font-semibold text-[#7A131A]"
                      style={{ fontFamily: 'var(--font-cormorant), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed opacity-85">{customStoryText}</p>
                  </div>
                </section>
              )}

              {/* 5. LỊCH CƯỚI & TRANG PHỤC GỢI Ý */}
              {(sections.timeline || sections.dresscode) && (
                <div id="lich-cuoi" className="scroll-mt-6">
                  <TimelineAndDresscode
                    timeline={wedding.timeline}
                    dresscode={wedding.custom_config.dresscode}
                    theme={theme}
                    styleCategory={template.style_category}
                    preferredSide={resolvedSide}
                    revealOnScroll
                    revealReady={isOpened}
                    singleColumn
                  />
                </div>
              )}

              {/* 6. ALBUM ẢNH */}
              {sections.album && (
                <div id="album-anh" className="scroll-mt-6 bg-[#FDF4E7]">
                  <AlbumLightboxGallery
                    photos={curatedAlbum}
                    theme={theme}
                    styleCategory={template.style_category}
                    revealOnScroll
                    revealReady={isOpened}
                    twoColumnsOnly
                  />
                </div>
              )}

              {/* 7. SỔ LƯU BÚT & MỪNG CƯỚI */}
              <div id="so-luu-but-mung-cuoi" className="scroll-mt-6">
                {sections.rsvp && (
                  <div className="bg-[#FFF9F2]">
                    <RsvpWishSection
                      weddingId={wedding.id}
                      initialWishes={wishes}
                      initialPagination={wishes_pagination}
                      defaultGuestName={resolvedGuestName}
                      defaultEventSide={resolvedSide ?? 'both'}
                      canSubmit={sections.can_submit_rsvp}
                      theme={theme}
                      styleCategory={template.style_category}
                      revealOnScroll
                      revealReady={isOpened}
                      singleColumn
                    />
                  </div>
                )}

                {sections.bank_qr && (
                  <div id="hop-mung-cuoi" className="scroll-mt-6 bg-[#FDF4E7]">
                    <GiftBoxModal
                      bankInfo={wedding.bank_info}
                      theme={theme}
                      styleCategory={template.style_category}
                      preferredSide={resolvedSide}
                      revealOnScroll
                      revealReady={isOpened}
                    />
                  </div>
                )}
              </div>

              {/* 8. LỜI CẢM ƠN */}
              <footer
                id="loi-cam-on"
                className="scroll-mt-6 border-t border-[#D4AF37]/50 bg-[#72141D] px-5 py-10 text-center text-[#FFF3DC]"
              >
                <ScrollReveal ready={isOpened} variant="text-reveal">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#F2D28B]">
                    {copy.title('thank_you', 'Lời Cảm Ơn')}
                  </p>
                  <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed opacity-90">
                    {copy.thankYou(
                      'Sự hiện diện và lời chúc phúc của Quý khách là niềm vinh hạnh lớn lao của gia đình hai họ trong ngày trọng đại.',
                    )}
                  </p>
                  <p className="mt-4 text-xs font-semibold">
                    {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
                  </p>
                </ScrollReveal>
              </footer>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
