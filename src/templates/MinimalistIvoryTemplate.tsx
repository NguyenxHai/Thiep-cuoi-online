'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { MinimalistIvorySilkCover } from '@/components/wedding/SignatureBatch4Covers';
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
 * Mẫu 3: Tối giản Tinh khôi (Lụa Ngà - Xanh Olive).
 * Đề cao khoảng thở không gian, đường nét mảnh thanh lịch và typography cân đối.
 */
export function MinimalistIvoryTemplate({
  payload,
  guestName,
  preferredSide = null,
}: TemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const displayQuote = copy.quote('') || wedding.custom_config.invitation_quote;
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
  const heroPhotoUrl = resolveCuratedHeroPhoto(wedding.cover_image_url, PHOTO_SETS.drape.landscapes[0]!);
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
        <MinimalistIvorySilkCover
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
          {/* Phần mở đầu tối giản cân đối */}
          <header className="border-b border-[#E4E0D8] px-4 py-14 sm:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <ScrollReveal variant="text-reveal" ready={isIntroReady} requireScroll={false}>
                <p
                  className="text-xs uppercase tracking-[0.32em]"
                  style={{ color: theme.primary_color }}
                >
                  Lễ Thành Hôn &amp; Vu Quy
                </p>

                <h1
                  className="mt-5 break-words text-4xl font-medium leading-[1.2] tracking-tight sm:text-6xl"
                  style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                >
                  {wedding.groom_info.short_name} — {wedding.bride_info.short_name}
                </h1>

                <p className="mt-4 text-sm tracking-widest opacity-70">
                  {formatVietnamSolarDateDisplay(primaryEvent.solar_date)} | {primaryEvent.lunar_date}
                </p>
              </ScrollReveal>

              <ScrollReveal
                variant="scale-pop"
                delayMs={90}
                ready={isIntroReady}
                requireScroll={false}
              >
                <div className="mx-auto mt-10 max-w-xl border border-[#DCD8CF] bg-white p-3">
                  <img
                    src={heroPhotoUrl}
                    alt={`${wedding.groom_info.short_name} và ${wedding.bride_info.short_name}`}
                    decoding="async"
                    className="aspect-[16/11] w-full object-cover object-top"
                  />
                </div>
              </ScrollReveal>

              <ScrollReveal
                variant="slide-up"
                delayMs={150}
                ready={isIntroReady}
                requireScroll={false}
              >
                <div className="mx-auto mt-10 max-w-md border-t border-[#DCD8CF] pt-7">
                  <p className="text-[11px] uppercase tracking-[0.26em] opacity-65">
                    {copy.heroInvite('Kính mời trân trọng')}
                  </p>
                  <p
                    className="mt-2 break-words text-2xl font-medium"
                    style={{
                      color: theme.primary_color,
                      fontFamily: 'var(--font-lora), "Times New Roman", Times, serif',
                    }}
                  >
                    {resolvedGuestName}
                  </p>
                  {displayQuote && (
                    <p className="mt-3 text-sm leading-relaxed opacity-75">
                      {displayQuote}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            </div>
          </header>

          {/* Giới thiệu hai gia đình gọn gàng */}
          <section className="border-b border-[#E4E0D8] bg-white py-14 px-4">
            <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-2">
              {[
                { side: 'Nhà Trai', person: wedding.groom_info, portraitUrl: groomPortrait },
                { side: 'Nhà Gái', person: wedding.bride_info, portraitUrl: bridePortrait },
              ].map(({ side, person, portraitUrl }, idx) => (
                <ScrollReveal
                  key={side}
                  variant={idx === 0 ? 'slide-left' : 'slide-right'}
                  delayMs={idx * 100}
                  ready={isIntroReady}
                >
                  <div className="flex h-full flex-col items-center border border-[#E4E0D8] bg-[#FAFAF8] p-7 text-center">
                    <img
                      src={portraitUrl}
                      alt={person.full_name}
                      loading="lazy"
                      decoding="async"
                      className="h-32 w-32 rounded-full border border-[#D4CFC5] object-cover object-top"
                    />
                    <p
                      className="mt-5 text-[11px] uppercase tracking-[0.24em]"
                      style={{ color: theme.primary_color }}
                    >
                      {side}
                    </p>
                    <h3
                      className="mt-1.5 text-2xl font-medium"
                      style={{ fontFamily: 'var(--font-lora), "Times New Roman", Times, serif' }}
                    >
                      {person.full_name}
                    </h3>
                    <div className="mt-4 space-y-1 text-xs opacity-75">
                      {person.father_name && <p>Ông {person.father_name.replace(/^Ông\s+/i, '')}</p>}
                      {person.mother_name && <p>Bà {person.mother_name.replace(/^Bà\s+/i, '')}</p>}
                      {person.family_address && <p className="pt-1">{person.family_address}</p>}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* Câu chuyện tình yêu (khi tùy chỉnh) */}
          {sections.love_story && customStoryText && (
            <section className="border-b border-[#E4E0D8] px-4 py-12 text-center">
              <div className="mx-auto max-w-2xl">
                <h2
                  className="text-2xl font-medium"
                  style={{
                    color: theme.primary_color,
                    fontFamily: 'var(--font-lora), "Times New Roman", Times, serif',
                  }}
                >
                  {copy.title('our_story', 'Câu chuyện của chúng tôi')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-80">{customStoryText}</p>
              </div>
            </section>
          )}

          {/* Đếm ngược và Lịch tháng */}
          {sections.countdown && (
            <div className="border-b border-[#E4E0D8]">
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
          <div className="border-b border-[#E4E0D8] bg-white">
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
          </div>

          {/* Lịch trình & Trang phục gợi ý */}
          {(sections.timeline || sections.dresscode) && (
            <div className="border-b border-[#E4E0D8]">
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
            <div className="border-b border-[#E4E0D8] bg-white">
              <AlbumLightboxGallery
                photos={curatedAlbum}
                theme={theme}
                styleCategory={template.style_category}
                revealOnScroll
                revealReady={isIntroReady}
              />
            </div>
          )}

          {/* Hộp mừng cưới */}
          {sections.bank_qr && (
            <div className="border-b border-[#E4E0D8]">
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
            <div className="bg-white">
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
            </div>
          )}

          <footer className="border-t border-[#E4E0D8] py-10 text-center text-xs opacity-65">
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
