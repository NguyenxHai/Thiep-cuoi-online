'use client';

import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { TimelineAndDresscode } from '@/components/wedding/TimelineAndDresscode';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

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

  return (
    <WeddingInvitationShell
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide }) => (
        <div>
          {/* Phần mở đầu phong cách tạp chí */}
          <header className="px-4 pb-14 pt-10 sm:pt-14">
            <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-6 text-center md:text-left">
                <p
                  className="text-xs uppercase tracking-[0.28em]"
                  style={{ color: theme.primary_color }}
                >
                  Save The Date - {formatVietnamSolarDateDisplay(primaryEvent.solar_date)}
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

                <div
                  className="mt-7 rounded-2xl border p-5"
                  style={{
                    borderColor: `${theme.primary_color}30`,
                    backgroundColor: `${theme.secondary_color}65`,
                  }}
                >
                  <p className="text-xs uppercase tracking-[0.2em] opacity-70">
                    Trân trọng kính mời
                  </p>
                  <p
                    className="mt-1.5 break-words text-xl font-semibold"
                    style={{ color: theme.primary_color }}
                  >
                    {resolvedGuestName}
                  </p>
                  {wedding.custom_config.invitation_quote && (
                    <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                      {wedding.custom_config.invitation_quote}
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-6">
                {wedding.cover_image_url && (
                  <div className="relative overflow-hidden rounded-[2rem] border border-black/5 shadow-xl">
                    <img
                      src={wedding.cover_image_url}
                      alt={`${wedding.groom_info.short_name} và ${wedding.bride_info.short_name}`}
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Giới thiệu cô dâu chú rể và song thân */}
          <section
            className="py-14 px-4"
            style={{ backgroundColor: `${theme.secondary_color}55` }}
          >
            <div className="mx-auto max-w-5xl">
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

              <div className="mt-10 grid gap-8 md:grid-cols-2">
                {[
                  { label: 'Chú rể', profile: wedding.groom_info },
                  { label: 'Cô dâu', profile: wedding.bride_info },
                ].map(({ label, profile }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center rounded-2xl bg-white p-7 text-center shadow-sm"
                  >
                    {profile.avatar_url && (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        loading="lazy"
                        decoding="async"
                        className="h-36 w-36 rounded-full border-4 object-cover shadow"
                        style={{ borderColor: theme.secondary_color }}
                      />
                    )}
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
                ))}
              </div>
            </div>
          </section>

          {/* Câu chuyện tình yêu */}
          {sections.love_story && (
            <section className="py-14 px-4">
              <div className="mx-auto max-w-4xl">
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
                    Câu Chuyện Tình Yêu
                  </h2>
                </div>

                <div className="mt-10 space-y-8">
                  {wedding.love_story.map((story, idx) => (
                    <div
                      key={`${story.date}-${idx}`}
                      className="grid items-center gap-6 rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:grid-cols-12 sm:p-6"
                    >
                      {story.image_url && (
                        <div className="sm:col-span-5">
                          <img
                            src={story.image_url}
                            alt={story.title}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[4/3] w-full rounded-xl object-cover"
                          />
                        </div>
                      )}
                      <div className={story.image_url ? 'sm:col-span-7' : 'sm:col-span-12'}>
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
              />
              <CalendarHighlight
                solarDate={primaryEvent.solar_date}
                lunarDate={primaryEvent.lunar_date}
                ceremonyTitle={primaryEvent.ceremony_name}
                theme={theme}
                styleCategory={template.style_category}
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
          />

          {/* Lịch trình & Trang phục gợi ý */}
          {sections.timeline && (
            <div style={{ backgroundColor: `${theme.secondary_color}45` }}>
              <TimelineAndDresscode
                timeline={wedding.timeline}
                dresscode={wedding.custom_config.dresscode}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
              />
            </div>
          )}

          {/* Thư viện ảnh cưới Lightbox */}
          {sections.album && (
            <AlbumLightboxGallery
              photos={sorted_album}
              theme={theme}
              styleCategory={template.style_category}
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
            />
          )}

          <footer className="border-t border-black/10 py-10 text-center text-xs opacity-70">
            <p>
              {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name} - Trân trọng
              cảm ơn
            </p>
          </footer>
        </div>
      )}
    </WeddingInvitationShell>
  );
}
