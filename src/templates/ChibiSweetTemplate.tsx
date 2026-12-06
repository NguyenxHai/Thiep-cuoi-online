'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { ChibiSweetMemoryPostcardCover } from '@/components/wedding/SignatureBatch4Covers';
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
 * Mẫu 4: Chibi Ngọt Ngào - Ký Ức Đôi Mình.
 * Phong cách trẻ trung, bo tròn ấm áp với bảng màu san hô và kem dịu.
 */
export function ChibiSweetTemplate({
  payload,
  guestName,
  preferredSide = null,
}: TemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const customQuoteText = copy.quote('');
  const displayQuote = customQuoteText || wedding.custom_config.invitation_quote;
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
  const groomPortrait = resolveCuratedHeroPhoto(wedding.groom_info.avatar_url, PHOTO_SETS.garden.groom);
  const bridePortrait = resolveCuratedHeroPhoto(wedding.bride_info.avatar_url, PHOTO_SETS.garden.bride);
  const curatedAlbum = resolveCuratedAlbumRecords(
    wedding.cover_image_url,
    sorted_album,
    buildCuratedAlbumObjects('garden', { includeSoloPortraits: true }),
  );

  const heroCoverPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    template.thumbnail_url || PHOTO_SETS.garden.hero,
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <ChibiSweetMemoryPostcardCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={wedding.groom_info.short_name}
          brideName={wedding.bride_info.short_name}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={heroCoverPhoto}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => (
        <div>
          {/* Phần mở đầu Chibi trẻ trung với khung bo tròn mềm mại */}
          <header className="relative overflow-hidden px-4 pb-16 pt-12 sm:pt-16">
            <div
              className="mx-auto max-w-4xl rounded-[2.25rem] border-2 bg-white p-6 shadow-sm sm:p-10"
              style={{ borderColor: `${theme.primary_color}33` }}
            >
              <div className="grid items-center gap-8 md:grid-cols-12">
                <div className="text-center md:col-span-6 md:text-left">
                  <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                    <span
                      className="inline-block rounded-full px-4 py-1 text-xs font-semibold tracking-wider"
                      style={{
                        backgroundColor: theme.secondary_color,
                        color: theme.primary_color,
                      }}
                    >
                      Lời Mời Chung Đôi
                    </span>

                    <h1
                      className="mt-4 text-4xl font-bold leading-tight sm:text-5xl"
                      style={{
                        color: theme.primary_color,
                        fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif',
                      }}
                    >
                      {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
                    </h1>

                    <p className="mt-3 text-sm font-medium opacity-75">
                      {formatVietnamSolarDateDisplay(primaryEvent.solar_date)} ({primaryEvent.lunar_date})
                    </p>
                  </ScrollReveal>

                  <ScrollReveal
                    variant="slide-up"
                    delayMs={110}
                    ready={isIntroReady}
                    requireScroll={false}
                  >
                    <div
                      className="mt-6 rounded-2xl p-5"
                      style={{ backgroundColor: theme.secondary_color }}
                    >
                      <p className="text-xs uppercase tracking-[0.2em] opacity-70">
                        {copy.heroInvite('Trân trọng kính mời')}
                      </p>
                      <p
                        className="mt-1.5 break-words text-2xl font-semibold"
                        style={{ color: theme.primary_color }}
                      >
                        {resolvedGuestName}
                      </p>
                      {displayQuote && (
                        <p className="mt-2.5 text-xs leading-relaxed opacity-80">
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
                    <div
                      className="overflow-hidden rounded-[2rem] border-4 p-2 shadow-md"
                      style={{
                        borderColor: theme.secondary_color,
                        backgroundColor: '#FFFDF9',
                      }}
                    >
                      <img
                        src={template.thumbnail_url || wedding.cover_image_url || ''}
                        alt={`${wedding.groom_info.short_name} và ${wedding.bride_info.short_name}`}
                        decoding="async"
                        className="aspect-[4/5] w-full rounded-[1.5rem] object-cover"
                      />
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </header>

          {/* Giới thiệu hai bên gia đình */}
          <section className="px-4 py-12">
            <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
              {[
                { label: 'Gia đình Nhà Trai', person: wedding.groom_info, portraitUrl: groomPortrait },
                { label: 'Gia đình Nhà Gái', person: wedding.bride_info, portraitUrl: bridePortrait },
              ].map(({ label, person, portraitUrl }, idx) => (
                <ScrollReveal
                  key={label}
                  variant={idx === 0 ? 'slide-left' : 'slide-right'}
                  delayMs={idx * 100}
                  ready={isIntroReady}
                >
                  <div
                    className="h-full rounded-3xl border bg-white p-7 text-center shadow-sm"
                    style={{ borderColor: `${theme.primary_color}26` }}
                  >
                    <img
                      src={portraitUrl}
                      alt={person.full_name}
                      loading="lazy"
                      decoding="async"
                      className="mx-auto h-28 w-28 rounded-full border-4 object-cover object-top"
                      style={{ borderColor: theme.secondary_color }}
                    />
                    <p
                      className="mt-4 text-xs font-semibold uppercase tracking-[0.2em]"
                      style={{ color: theme.primary_color }}
                    >
                      {label}
                    </p>
                    <h3
                      className="mt-1.5 text-2xl font-semibold"
                      style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {person.full_name}
                    </h3>
                    <div className="mt-3 space-y-1 text-xs opacity-75">
                      {person.father_name && <p>Ông {person.father_name.replace(/^Ông\s+/i, '')}</p>}
                      {person.mother_name && <p>Bà {person.mother_name.replace(/^Bà\s+/i, '')}</p>}
                      {person.family_address && <p className="pt-1">{person.family_address}</p>}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* Câu chuyện tình yêu tùy chỉnh (nếu có) */}
          {sections.love_story && customStoryText && (
            <section className="px-4 py-10 text-center">
              <div className="mx-auto max-w-2xl rounded-2xl bg-white/80 p-6 shadow-xs">
                <h2 className="text-xl font-semibold" style={{ color: theme.primary_color }}>
                  {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-85">{customStoryText}</p>
              </div>
            </section>
          )}

          {/* Đếm ngược và Lịch tháng */}
          {sections.countdown && (
            <div className="bg-white/75">
              <CountdownTimer
                solarDate={primaryEvent.solar_date}
                timeRange={primaryEvent.time_range}
                ceremonyLabel={`${primaryEvent.ceremony_name} - ${formatVietnamSolarDateDisplay(primaryEvent.solar_date)}`}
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

          {/* Nghi lễ & Bản đồ */}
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
            <div className="bg-white/75">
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
            <div className="bg-white/75">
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

          <footer className="border-t border-black/10 py-10 text-center text-xs opacity-65">
            <ScrollReveal variant="text-reveal" ready={isIntroReady}>
              {copy.thankYou('') && (
                <p className="mx-auto mb-2 max-w-md text-xs leading-relaxed opacity-85">
                  {copy.thankYou('')}
                </p>
              )}
              <p>
                {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
              </p>
            </ScrollReveal>
          </footer>
        </div>
      )}
    </WeddingInvitationShell>
  );
}
