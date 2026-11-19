'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { TimelineAndDresscode } from '@/components/wedding/TimelineAndDresscode';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface TemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 2: Truyền thống Son sắc (Sen Đỏ - Vàng Đồng).
 * Bố cục khung viền cổ điển Việt Nam, tôn vinh song thân hai họ và nghi lễ Vu Quy - Thành Hôn.
 */
export function TraditionalCrimsonTemplate({
  payload,
  guestName,
  preferredSide = null,
}: TemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;

  return (
    <WeddingInvitationShell
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened }) => (
        <div>
          {/* Phần mở đầu khung viền cổ điển */}
          <header className="px-4 py-12 sm:py-16">
            <div className="relative mx-auto max-w-4xl border-2 border-[#D4AF37] bg-[#FFFDF8] p-6 shadow-xl sm:p-12">
              <div className="pointer-events-none absolute inset-2.5 border border-[#9E1B24]/35" />

              <div className="relative text-center">
                <ScrollReveal ready={isOpened} delayMs={0}>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#9E1B24]">
                    Trân Trọng Báo Tin Lễ Thành Hôn
                  </p>
                </ScrollReveal>

                {/* Song thân hai họ trang trọng */}
                <ScrollReveal ready={isOpened} delayMs={100}>
                  <div className="mt-8 grid gap-6 border-y border-[#D4AF37]/50 py-6 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#9E1B24]">
                        Nhà Trai
                      </p>
                      {wedding.groom_info.father_name && (
                        <p className="mt-2 font-medium">{wedding.groom_info.father_name}</p>
                      )}
                      {wedding.groom_info.mother_name && (
                        <p className="mt-0.5 font-medium">{wedding.groom_info.mother_name}</p>
                      )}
                      {wedding.groom_info.family_address && (
                        <p className="mt-1.5 text-xs opacity-75">
                          {wedding.groom_info.family_address}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#9E1B24]">
                        Nhà Gái
                      </p>
                      {wedding.bride_info.father_name && (
                        <p className="mt-2 font-medium">{wedding.bride_info.father_name}</p>
                      )}
                      {wedding.bride_info.mother_name && (
                        <p className="mt-0.5 font-medium">{wedding.bride_info.mother_name}</p>
                      )}
                      {wedding.bride_info.family_address && (
                        <p className="mt-1.5 text-xs opacity-75">
                          {wedding.bride_info.family_address}
                        </p>
                      )}
                    </div>
                  </div>
                </ScrollReveal>

                {/* Tên cô dâu chú rể */}
                <ScrollReveal ready={isOpened} delayMs={180} variant="pop">
                  <h1
                    className="mt-8 break-words text-4xl font-semibold leading-[1.2] text-[#7A131A] sm:text-5xl"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    {wedding.groom_info.full_name}
                    <span className="my-2 block text-2xl font-normal italic text-[#B8860B]">
                      &amp;
                    </span>
                    {wedding.bride_info.full_name}
                  </h1>

                  <p className="mt-3 text-xs uppercase tracking-[0.22em] opacity-75">
                    {wedding.groom_info.birth_order || 'Chú rể'} &amp;{' '}
                    {wedding.bride_info.birth_order || 'Cô dâu'}
                  </p>
                </ScrollReveal>

                {/* Kính mời cá nhân hóa */}
                <ScrollReveal ready={isOpened} delayMs={260}>
                  <div className="mx-auto mt-8 max-w-lg border border-[#D4AF37]/70 bg-[#FFF8EE] px-6 py-5">
                    <p className="text-xs uppercase tracking-[0.22em] text-[#9E1B24]">
                      Trân trọng kính mời
                    </p>
                    <p className="mt-1.5 break-words text-2xl font-semibold text-[#5E0E14]">
                      {resolvedGuestName}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed opacity-80">
                      Đến dự bữa cơm thân mật chung vui cùng gia đình chúng tôi vào ngày{' '}
                      {primaryEvent.solar_date} ({primaryEvent.lunar_date})
                    </p>
                  </div>
                </ScrollReveal>

                {wedding.cover_image_url && (
                  <ScrollReveal ready={isOpened} delayMs={320} variant="pop">
                    <div className="mx-auto mt-9 max-w-2xl border-2 border-[#D4AF37]/70 bg-white p-2">
                      <img
                        src={wedding.cover_image_url}
                        alt="Ảnh cưới truyền thống"
                        decoding="async"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  </ScrollReveal>
                )}
              </div>
            </div>
          </header>

          {/* Chân dung cô dâu chú rể */}
          <section className="bg-[#FDF4E7] py-12 px-4">
            <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
              {[
                { title: 'Chú rể', profile: wedding.groom_info },
                { title: 'Cô dâu', profile: wedding.bride_info },
              ].map(({ title, profile }, index) => (
                <ScrollReveal key={title} ready={isOpened} delayMs={index * 120} variant="pop">
                  <div className="border border-[#D4AF37]/70 bg-[#FFFDF8] p-6 text-center">
                    {profile.avatar_url && (
                      <div className="mx-auto h-44 w-36 border-2 border-[#D4AF37] bg-white p-1">
                        <img
                          src={profile.avatar_url}
                          alt={profile.full_name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="mt-4 text-xs uppercase tracking-[0.22em] text-[#9E1B24]">{title}</p>
                    <h3
                      className="mt-1 text-2xl font-semibold"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {profile.full_name}
                    </h3>
                    {profile.bio && (
                      <p className="mt-2 text-sm leading-relaxed opacity-80">{profile.bio}</p>
                    )}
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* Đếm ngược & Lịch tháng */}
          {sections.countdown && (
            <div className="bg-[#FFF9F2]">
              <ScrollReveal ready={isOpened}>
                <CountdownTimer
                  solarDate={primaryEvent.solar_date}
                  timeRange={primaryEvent.time_range}
                  ceremonyLabel={`${primaryEvent.ceremony_name} (${primaryEvent.lunar_date})`}
                  theme={theme}
                  styleCategory={template.style_category}
                />
              </ScrollReveal>
              <ScrollReveal ready={isOpened} delayMs={90}>
                <CalendarHighlight
                  solarDate={primaryEvent.solar_date}
                  lunarDate={primaryEvent.lunar_date}
                  ceremonyTitle={primaryEvent.ceremony_name}
                  theme={theme}
                  styleCategory={template.style_category}
                />
              </ScrollReveal>
            </div>
          )}

          {/* Chi tiết Nhà Trai & Nhà Gái */}
          <div className="bg-[#FDF4E7]">
            <ScrollReveal ready={isOpened}>
              <EventsAndMapSection
                groomEvent={wedding.groom_event}
                brideEvent={wedding.bride_event}
                showMap={sections.map}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
              />
            </ScrollReveal>
          </div>

          {/* Lịch trình & Trang phục gợi ý */}
          {sections.timeline && (
            <ScrollReveal ready={isOpened}>
              <TimelineAndDresscode
                timeline={wedding.timeline}
                dresscode={wedding.custom_config.dresscode}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
              />
            </ScrollReveal>
          )}

          {/* Album Lightbox */}
          {sections.album && (
            <div className="bg-[#FDF4E7]">
              <AlbumLightboxGallery
                photos={sorted_album}
                theme={theme}
                styleCategory={template.style_category}
                revealOnScroll
                revealReady={isOpened}
              />
            </div>
          )}

          {/* Hộp mừng cưới */}
          {sections.bank_qr && (
            <ScrollReveal ready={isOpened} variant="pop">
              <GiftBoxModal
                bankInfo={wedding.bank_info}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
              />
            </ScrollReveal>
          )}

          {/* Sổ lưu bút & Xác nhận tham dự */}
          {sections.rsvp && (
            <div className="bg-[#FDF4E7]">
              <ScrollReveal ready={isOpened}>
                <RsvpWishSection
                  weddingId={wedding.id}
                  initialWishes={wishes}
                  initialPagination={wishes_pagination}
                  defaultGuestName={resolvedGuestName}
                  defaultEventSide={resolvedSide ?? 'both'}
                  canSubmit={sections.can_submit_rsvp}
                  theme={theme}
                  styleCategory={template.style_category}
                />
              </ScrollReveal>
            </div>
          )}

          <footer className="border-t border-[#D4AF37]/50 bg-[#72141D] py-9 text-center text-xs text-[#FFF3DC]">
            <ScrollReveal ready={isOpened}>
              <p>
                Gia đình hai họ trân trọng đón tiếp - {wedding.groom_info.short_name} &amp;{' '}
                {wedding.bride_info.short_name}
              </p>
            </ScrollReveal>
          </footer>
        </div>
      )}
    </WeddingInvitationShell>
  );
}
