'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { ModernElegantRoseGoldCover } from '@/components/wedding/SignatureBatch4Covers';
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
 * Mẫu 1: Hiện đại Thanh lịch (Rose Gold Editorial).
 * Phong cách tạp chí đương đại, tập trung hình ảnh bìa khổ lớn và câu chuyện tình yêu.
 */
export function ModernElegantTemplate({
  payload,
  guestName,
  preferredSide = null,
}: TemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const displayQuote = copy.quote('') || wedding.custom_config.invitation_quote;
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
  const storyList = customStoryText
    ? [{ date: 'OUR STORY', title: copy.title('our_story', 'Câu Chuyện Tình Yêu'), description: customStoryText, image_url: null }]
    : wedding.love_story;
  const heroPhotoUrl = resolveCuratedHeroPhoto(wedding.cover_image_url, PHOTO_SETS.drape.hero);
  const groomPortrait = resolveCuratedHeroPhoto(wedding.groom_info.avatar_url, PHOTO_SETS.drape.groom);
  const bridePortrait = resolveCuratedHeroPhoto(wedding.bride_info.avatar_url, PHOTO_SETS.drape.bride);
  const curatedAlbum = resolveCuratedAlbumRecords(
    wedding.cover_image_url,
    sorted_album,
    buildCuratedAlbumObjects('drape', { includeSoloPortraits: true }),
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <ModernElegantRoseGoldCover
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
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => (
        <div>
          {/* Phần mở đầu phong cách tạp chí */}
          <header className="px-4 pb-14 pt-10 sm:pt-14">
            <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-6 text-center md:text-left">
                <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                  <p
                    className="text-xs uppercase tracking-[0.28em]"
                    style={{ color: theme.primary_color }}
                  >
                    {copy.title('save_the_date', 'Save The Date')} - {formatVietnamSolarDateDisplay(primaryEvent.solar_date)}
                  </p>

                  <h1
                    className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {wedding.groom_info.short_name}
                    <span
                      className="my-1 block text-2xl font-normal italic sm:text-3xl"
                      style={{ color: theme.primary_color }}
                    >
                      &amp;
                    </span>
                    {wedding.bride_info.short_name}
                  </h1>
                </ScrollReveal>

                <ScrollReveal
                  variant="slide-up"
                  delayMs={120}
                  ready={isIntroReady}
                  requireScroll={false}
                >
                  <div
                    className="mt-7 rounded-2xl border p-5"
                    style={{
                      borderColor: `${theme.primary_color}30`,
                      backgroundColor: `${theme.secondary_color}65`,
                    }}
                  >
                    <p className="text-xs uppercase tracking-[0.2em] opacity-70">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p
                      className="mt-1.5 break-words text-xl font-semibold"
                      style={{ color: theme.primary_color }}
                    >
                      {resolvedGuestName}
                    </p>
                    {displayQuote && (
                      <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                        {displayQuote}
                      </p>
                    )}
                  </div>
                </ScrollReveal>
              </div>

              <div className="md:col-span-6">
                <ScrollReveal
                  variant="scale-pop"
                  delayMs={80}
                  ready={isIntroReady}
                  requireScroll={false}
                >
                  <div className="relative overflow-hidden rounded-[2rem] border border-black/5 shadow-xl">
                    <img
                      src={heroPhotoUrl}
                      alt={`${wedding.groom_info.short_name} và ${wedding.bride_info.short_name}`}
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover object-top"
                    />
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </header>

          {/* Giới thiệu cô dâu chú rể và song thân */}
          <section
            className="py-14 px-4"
            style={{ backgroundColor: `${theme.secondary_color}55` }}
          >
            <div className="mx-auto max-w-5xl">
              <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                <div className="text-center">
                  <p
                    className="text-xs uppercase tracking-[0.26em]"
                    style={{ color: theme.primary_color }}
                  >
                    Nhân vật chính
                  </p>
                  <h2
                    className="mt-2 text-2xl font-semibold sm:text-3xl"
                    style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    Chú Rể &amp; Cô Dâu
                  </h2>
                </div>
              </ScrollReveal>

              <div className="mt-10 grid gap-8 md:grid-cols-2">
                {[
                  { label: 'Chú rể', profile: wedding.groom_info, portraitUrl: groomPortrait },
                  { label: 'Cô dâu', profile: wedding.bride_info, portraitUrl: bridePortrait },
                ].map(({ label, profile, portraitUrl }, idx) => (
                  <ScrollReveal
                    key={label}
                    variant={idx === 0 ? 'slide-left' : 'slide-right'}
                    delayMs={idx * 100}
                    ready={isIntroReady}
                  >
                    <div className="flex h-full flex-col items-center rounded-2xl bg-white p-7 text-center shadow-sm">
                      <img
                        src={portraitUrl}
                        alt={profile.full_name}
                        loading="lazy"
                        decoding="async"
                        className="h-36 w-36 rounded-full border-4 object-cover object-top shadow"
                        style={{ borderColor: theme.secondary_color }}
                      />
                      <p
                        className="mt-5 text-xs uppercase tracking-[0.2em]"
                        style={{ color: theme.primary_color }}
                      >
                        {label}
                        {profile.birth_order ? ` - ${profile.birth_order}` : ''}
                      </p>
                      <h3
                        className="mt-1.5 text-2xl font-semibold"
                        style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                      >
                        {profile.full_name}
                      </h3>
                      {profile.bio && (
                        <p className="mt-3 text-sm leading-relaxed opacity-75">{profile.bio}</p>
                      )}
                      <div className="mt-5 w-full border-t border-black/10 pt-4 text-xs leading-relaxed opacity-80">
                        {profile.father_name && <p>Con ông: {profile.father_name}</p>}
                        {profile.mother_name && <p>Con bà: {profile.mother_name}</p>}
                        {profile.family_address && <p className="mt-1">{profile.family_address}</p>}
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Câu chuyện tình yêu */}
          {sections.love_story && (
            <section className="py-14 px-4">
              <div className="mx-auto max-w-4xl">
                <ScrollReveal variant="text-reveal" ready={isIntroReady}>
                  <div className="text-center">
                    <p
                      className="text-xs uppercase tracking-[0.26em]"
                      style={{ color: theme.primary_color }}
                    >
                      Hành trình yêu thương
                    </p>
                    <h2
                      className="mt-2 text-2xl font-semibold sm:text-3xl"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                    </h2>
                  </div>
                </ScrollReveal>

                <div className="mt-10 space-y-8">
                  {storyList.map((story, idx) => (
                    <ScrollReveal
                      key={`${story.date}-${idx}`}
                      variant={idx % 2 === 0 ? 'slide-left' : 'slide-right'}
                      delayMs={Math.min(idx * 80, 240)}
                      ready={isIntroReady}
                    >
                      <div className="grid items-center gap-6 rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:grid-cols-12 sm:p-6">
                        <div className="sm:col-span-5">
                          <img
                            src={resolveCuratedHeroPhoto(
                              story.image_url,
                              PHOTO_SETS.drape.landscapes[idx % PHOTO_SETS.drape.landscapes.length]!,
                            )}
                            alt={story.title}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full rounded-xl object-cover object-top"
                          />
                        </div>
                        <div className="sm:col-span-7">
                          <p
                            className="text-xs font-semibold uppercase tracking-[0.2em]"
                            style={{ color: theme.primary_color }}
                          >
                            {story.date}
                          </p>
                          <h3
                            className="mt-2 text-xl font-semibold"
                            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                          >
                            {story.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                            {story.description}
                          </p>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Đếm ngược và Lịch tháng */}
          {sections.countdown && (
            <div style={{ backgroundColor: `${theme.secondary_color}45` }}>
              <CountdownTimer
                solarDate={primaryEvent.solar_date}
                timeRange={primaryEvent.time_range}
                ceremonyLabel={`${primaryEvent.ceremony_name} (${formatVietnamSolarDateDisplay(primaryEvent.solar_date)})`}
                theme={theme}
                styleCategory={template.style_category}
                revealOnScroll
                revealReady={isIntroReady}
              />
              <CalendarHighlight
                solarDate={primaryEvent.solar_date}
                lunarDate={primaryEvent.lunar_date}
                ceremonyTitle={primaryEvent.ceremony_name}
                theme={theme}
                styleCategory={template.style_category}
                revealOnScroll
                revealReady={isIntroReady}
              />
            </div>
          )}

          {/* Nghi lễ hai bên & Bản đồ */}
          <EventsAndMapSection
            groomEvent={wedding.groom_event}
            brideEvent={wedding.bride_event}
            showMap={sections.map}
            theme={theme}
            styleCategory={template.style_category}
            preferredSide={resolvedSide}
            revealOnScroll
            revealReady={isIntroReady}
          />

          {/* Lịch trình & Trang phục gợi ý */}
          {(sections.timeline || sections.dresscode) && (
            <div style={{ backgroundColor: `${theme.secondary_color}45` }}>
              <TimelineAndDresscode
                timeline={wedding.timeline}
                dresscode={wedding.custom_config.dresscode}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
                revealOnScroll
                revealReady={isIntroReady}
              />
            </div>
          )}

          {/* Thư viện ảnh cưới Lightbox */}
          {sections.album && (
            <AlbumLightboxGallery
              photos={curatedAlbum}
              theme={theme}
              styleCategory={template.style_category}
              revealOnScroll
              revealReady={isIntroReady}
            />
          )}

          {/* Hộp mừng cưới */}
          {sections.bank_qr && (
            <div style={{ backgroundColor: `${theme.secondary_color}45` }}>
              <GiftBoxModal
                bankInfo={wedding.bank_info}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
                revealOnScroll
                revealReady={isIntroReady}
              />
            </div>
          )}

          {/* Xác nhận tham dự & Sổ lưu bút */}
          {sections.rsvp && (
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
              revealReady={isIntroReady}
            />
          )}

          <footer className="border-t border-black/10 py-10 text-center text-xs opacity-70">
            <ScrollReveal variant="text-reveal" ready={isIntroReady}>
              <p>
                {copy.thankYou(
                  `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name} - Trân trọng cảm ơn`,
                )}
              </p>
            </ScrollReveal>
          </footer>
        </div>
      )}
    </WeddingInvitationShell>
  );
}
