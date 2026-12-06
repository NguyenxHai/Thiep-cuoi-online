'use client';

import type { ReactNode } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import { AlbumLightboxGallery } from '@/components/wedding/AlbumLightboxGallery';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { FamilySection } from '@/components/wedding/FamilySection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { HeroCoverSection } from '@/components/wedding/HeroCoverSection';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { TimelineAndDresscode } from '@/components/wedding/TimelineAndDresscode';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import {
  AI_TEMPLATE_SCHEMA_VERSION,
  REQUIRED_SECTION_BLOCKS,
  type AiDynamicTemplateConfig,
  type AmbientEffect,
  type SectionBlockId,
} from '@/types/ai-template.types';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

const CLIENT_FALLBACK_AI_CONFIG: AiDynamicTemplateConfig = {
  schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
  fontPair: 'playfair-be-vietnam',
  animationProfile: 'editorial-slide',
  ambientEffect: 'none',
  tokens: {
    bgPrimary: '#FFFDFD',
    bgSurface: '#FFFFFF',
    textPrimary: '#2D2426',
    textMuted: '#6A5C5F',
    accent: '#8C3B4A',
    accentText: '#FFFFFF',
    overlayOpacity: 0.35,
  },
  layoutVariants: {
    heroVariant: 'centered-crest',
    albumVariant: 'masonry-grid',
    familyVariant: 'side-by-side',
    eventVariant: 'timeline-cards',
  },
  requiredSections: [...REQUIRED_SECTION_BLOCKS],
  optionalSections: ['envelope', 'countdown', 'calendar', 'family', 'love_story', 'timeline', 'dresscode', 'album', 'music', 'map', 'thankyou'],
  sectionOrder: ['hero', 'countdown', 'family', 'love_story', 'events', 'timeline', 'calendar', 'album', 'rsvp', 'giftbox', 'thankyou'],
  styleCopy: {
    openingEyebrow: 'Trân Trọng Báo Tin Lễ Thành Hôn',
    openingSubtitle: 'Hạnh phúc lớn nhất là được đón tiếp người thương trong ngày trọng đại.',
    invitationHeadline: 'Trân Trọng Kính Mời',
    eventsSectionTitle: 'Thời Gian & Địa Điểm Tổ Chức',
    familySectionTitle: 'Thông Tin Hai Gia Đình',
    albumSectionTitle: 'Khoảnh Khắc Hạnh Phúc',
    rsvpSectionTitle: 'Xác Nhận Tham Dự & Gửi Lời Chúc',
    giftSectionTitle: 'Hộp Mừng Cưới',
    thankYouNote: 'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.',
  },
};

interface DynamicStudioTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const SECTION_TOC_LABELS: Partial<Record<SectionBlockId, string>> = {
  hero: 'Bìa thiệp mời',
  countdown: 'Đếm ngược',
  calendar: 'Lịch ngày cưới',
  family: 'Gia đình hai họ',
  events: 'Thời gian & Địa điểm',
  timeline: 'Lịch trình & Trang phục',
  love_story: 'Câu chuyện tình yêu',
  album: 'Album ảnh cưới',
  rsvp: 'Sổ lưu bút',
  giftbox: 'Hộp mừng cưới',
  thankyou: 'Lời cảm ơn',
};

function AmbientParticleBackdrop({ effect }: { effect: AmbientEffect }) {
  if (effect === 'none') {
    return null;
  }

  const particles = [
    { left: '8%', top: '12%', delay: '0s', size: '10px' },
    { left: '24%', top: '34%', delay: '1.1s', size: '8px' },
    { left: '72%', top: '18%', delay: '0.6s', size: '11px' },
    { left: '86%', top: '48%', delay: '1.8s', size: '9px' },
    { left: '16%', top: '72%', delay: '2.2s', size: '10px' },
    { left: '64%', top: '80%', delay: '0.9s', size: '8px' },
  ];

  const isHeart = effect === 'floating-hearts';
  const isSparkle = effect === 'soft-sparkles';

  return (
    <ViewportAnimationPause className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <div aria-hidden="true" className="relative h-full w-full">
        {particles.map((item, idx) => (
          <span
            key={idx}
            className="absolute animate-pulse opacity-30"
            style={{
              left: item.left,
              top: item.top,
              animationDelay: item.delay,
              color: 'var(--t-accent)',
              width: item.size,
              height: item.size,
              borderRadius: isHeart || isSparkle ? '9999px' : '60% 40% 60% 40%',
              backgroundColor: 'currentColor',
              transform: isHeart ? 'rotate(45deg)' : undefined,
            }}
          />
        ))}
      </div>
    </ViewportAnimationPause>
  );
}

/**
 * Bộ lắp ghép mẫu động (Dynamic Studio Template):
 * - Ngang hàng với 4 mẫu code tay cũ, nhận dữ liệu đã làm sạch từ tầng Server.
 * - Tách màn hình chờ mở phong bì (SplashEnvelope) & nút bật/tắt nhạc nổi cố định ngoài mảng sắp xếp.
 * - Duyệt mảng thứ tự khối (sectionOrder) qua Component Registry, tự bỏ qua nếu ID không hợp lệ.
 * - Tuyệt đối không dùng background-attachment: fixed để tránh lag/vỡ ảnh trên iOS & Zalo WebView.
 */
export function DynamicStudioTemplate({
  payload,
  guestName,
  preferredSide = null,
}: DynamicStudioTemplateProps) {
  const {
    wedding,
    template,
    theme,
    sections,
    sorted_album,
    wishes,
    wishes_pagination,
    resolved_background_assets,
  } = payload;

  const aiConfig = payload.ai_config ?? CLIENT_FALLBACK_AI_CONFIG;
  const copy = resolveWeddingCopy(wedding);
  const sanitizedSvg = payload.ai_sanitized_svg ?? null;
  const showEnvelope = aiConfig.optionalSections.includes('envelope');

  const mainBgUrl = resolved_background_assets?.mainBackgroundUrl ?? null;
  const coverLayerUrl = resolved_background_assets?.coverLayerUrl ?? null;
  const patternLayerUrl = resolved_background_assets?.patternLayerUrl ?? null;
  const effectiveBackdropUrl = mainBgUrl || coverLayerUrl;
  const patternRepeat = resolved_background_assets?.patternRepeat ?? 'no-repeat';

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      aiConfig={aiConfig}
      showEnvelope={showEnvelope}
      ambientOverlay={<AmbientParticleBackdrop effect={aiConfig.ambientEffect} />}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isOpened, isIntroReady }) => {
        const optionalSet = new Set(aiConfig.optionalSections);
        const customStoryOverride = copy.overrides.love_story_text?.trim();
        const allowLoveStory = optionalSet.has('love_story') || Boolean(customStoryOverride);
        const allowTimeline = optionalSet.has('timeline');
        const allowDresscode = optionalSet.has('dresscode');
        const isTimelineOrDresscodeAvailable =
          (allowTimeline && sections.timeline) || (allowDresscode && sections.dresscode);
        const storyItemsToRender = customStoryOverride
          ? [{ date: 'OUR STORY', title: copy.title('our_story', 'Câu Chuyện Tình Yêu'), description: customStoryOverride }]
          : wedding.love_story;

        const renderedFlags = {
          loveStory: false,
          timelineAndDresscode: false,
          eventsWithMap: false,
        };

        const renderTimelineAndDresscodeBlock = (blockKey: 'timeline' | 'dresscode') => {
          if (renderedFlags.timelineAndDresscode || !isTimelineOrDresscodeAvailable) {
            return null;
          }
          const visibleTimeline = allowTimeline && sections.timeline ? wedding.timeline : [];
          const visibleDresscode =
            allowDresscode && sections.dresscode ? wedding.custom_config.dresscode : null;
          if (visibleTimeline.length === 0 && !visibleDresscode) {
            return null;
          }
          renderedFlags.timelineAndDresscode = true;
          return (
            <section key={blockKey} id="timeline" className="scroll-mt-6">
              <TimelineAndDresscode
                timeline={visibleTimeline}
                dresscode={visibleDresscode}
                theme={theme}
                styleCategory={template.style_category}
                preferredSide={resolvedSide}
                revealOnScroll
                revealReady={isOpened}
                singleColumn
              />
            </section>
          );
        };

        const registryHandlers: Partial<Record<SectionBlockId, () => ReactNode>> = {
          hero: () => (
            <HeroCoverSection
              key="hero"
              variant={aiConfig.layoutVariants.heroVariant}
              groomFullName={wedding.groom_info.full_name}
              groomShortName={wedding.groom_info.short_name}
              brideFullName={wedding.bride_info.full_name}
              brideShortName={wedding.bride_info.short_name}
              guestName={resolvedGuestName}
              solarDate={primaryEvent.solar_date}
              lunarDate={primaryEvent.lunar_date}
              coverImageUrl={wedding.cover_image_url}
              backgroundCoverImageUrl={coverLayerUrl || mainBgUrl}
              invitationQuote={wedding.custom_config.invitation_quote}
              styleCopy={aiConfig.styleCopy}
              sanitizedSvg={sanitizedSvg}
              revealReady={isIntroReady}
              singleColumn
            />
          ),
          countdown: () => {
            if (!optionalSet.has('countdown') || !sections.countdown) return null;
            return (
              <section key="countdown" id="countdown" className="scroll-mt-6">
                <CountdownTimer
                  solarDate={primaryEvent.solar_date}
                  timeRange={primaryEvent.time_range}
                  ceremonyLabel={`${primaryEvent.ceremony_name} (${primaryEvent.lunar_date})`}
                  theme={theme}
                  styleCategory={template.style_category}
                  revealOnScroll
                  revealReady={isOpened}
                />
              </section>
            );
          },
          calendar: () => {
            if (!optionalSet.has('calendar')) return null;
            return (
              <section key="calendar" id="calendar" className="scroll-mt-6">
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
            );
          },
          family: () => {
            if (!optionalSet.has('family')) return null;
            return (
              <FamilySection
                key="family"
                variant={aiConfig.layoutVariants.familyVariant}
                groomInfo={wedding.groom_info}
                brideInfo={wedding.bride_info}
                sectionTitle={aiConfig.styleCopy.familySectionTitle}
                revealReady={isOpened}
                singleColumn
              />
            );
          },
          love_story: () => {
            if (!allowLoveStory || !sections.love_story || storyItemsToRender.length === 0) {
              return null;
            }
            renderedFlags.loveStory = true;
            return (
              <section key="love_story" id="love_story" className="scroll-mt-6 px-4 py-12">
                <div className="mx-auto max-w-3xl">
                  <ScrollReveal ready={isOpened} variant="text-reveal">
                    <div className="text-center">
                      <p
                        className="text-xs uppercase tracking-[0.26em]"
                        style={{ color: 'var(--t-accent)' }}
                      >
                        Chặng đường bên nhau
                      </p>
                      <h2
                        className="mt-2 py-0.5 text-2xl font-semibold leading-[1.35] sm:text-3xl"
                        style={{ fontFamily: 'var(--t-font-heading)' }}
                      >
                        {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                      </h2>
                    </div>
                  </ScrollReveal>
                  <div className="mt-8 space-y-4">
                    {storyItemsToRender.map((item, idx) => (
                      <ScrollReveal key={`${item.date}-${idx}`} ready={isOpened} delayMs={idx * 70} variant="slide-up">
                        <div
                          className="p-5"
                          style={{
                            backgroundColor: 'var(--t-bg-surface)',
                            borderColor: 'var(--t-border-color)',
                            borderStyle: 'solid',
                            borderWidth: '1px',
                            borderRadius: 'var(--t-radius-card)',
                            boxShadow: 'var(--t-card-shadow)',
                          }}
                        >
                          <p
                            className="text-xs font-semibold uppercase tracking-wider"
                            style={{ color: 'var(--t-accent)' }}
                          >
                            {item.date}
                          </p>
                          <h3 className="mt-1 text-base font-semibold">{item.title}</h3>
                          <p
                            className="mt-1.5 text-sm leading-relaxed"
                            style={{ color: 'var(--t-text-muted)', opacity: 0.82 }}
                          >
                            {item.description}
                          </p>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>
              </section>
            );
          },
          events: () => {
            renderedFlags.eventsWithMap = true;
            return (
              <section key="events" id="events" className="scroll-mt-6">
                <EventsAndMapSection
                  groomEvent={wedding.groom_event}
                  brideEvent={wedding.bride_event}
                  showMap={sections.map && optionalSet.has('map')}
                  theme={theme}
                  styleCategory={template.style_category}
                  variant={aiConfig.layoutVariants.eventVariant}
                  sectionTitle={aiConfig.styleCopy.eventsSectionTitle}
                  preferredSide={resolvedSide}
                  revealOnScroll
                  revealReady={isOpened}
                  singleColumn
                />
              </section>
            );
          },
          map: () => {
            if (renderedFlags.eventsWithMap || !optionalSet.has('map')) {
              return null;
            }
            renderedFlags.eventsWithMap = true;
            return (
              <section key="map" id="events" className="scroll-mt-6">
                <EventsAndMapSection
                  groomEvent={wedding.groom_event}
                  brideEvent={wedding.bride_event}
                  showMap={sections.map}
                  theme={theme}
                  styleCategory={template.style_category}
                  variant={aiConfig.layoutVariants.eventVariant}
                  sectionTitle={aiConfig.styleCopy.eventsSectionTitle}
                  preferredSide={resolvedSide}
                  revealOnScroll
                  revealReady={isOpened}
                  singleColumn
                />
              </section>
            );
          },
          timeline: () =>
            allowTimeline ? renderTimelineAndDresscodeBlock('timeline') : null,
          dresscode: () =>
            allowDresscode ? renderTimelineAndDresscodeBlock('dresscode') : null,
          album: () => {
            if (!optionalSet.has('album') || !sections.album || sorted_album.length === 0) {
              return null;
            }
            return (
              <section key="album" id="album" className="scroll-mt-6">
                <AlbumLightboxGallery
                  photos={sorted_album}
                  theme={theme}
                  styleCategory={template.style_category}
                  variant={aiConfig.layoutVariants.albumVariant}
                  sectionTitle={copy.title('album', aiConfig.styleCopy.albumSectionTitle)}
                  revealOnScroll
                  revealReady={isOpened}
                  twoColumnsOnly
                />
              </section>
            );
          },
          rsvp: () => {
            if (!sections.rsvp) return null;
            return (
              <section key="rsvp" id="rsvp" className="scroll-mt-6">
                <RsvpWishSection
                  weddingId={wedding.id}
                  initialWishes={wishes}
                  initialPagination={wishes_pagination}
                  defaultGuestName={resolvedGuestName}
                  defaultEventSide={resolvedSide ?? 'both'}
                  canSubmit={sections.can_submit_rsvp}
                  theme={theme}
                  styleCategory={template.style_category}
                  sectionTitle={copy.title('rsvp', aiConfig.styleCopy.rsvpSectionTitle)}
                  revealOnScroll
                  revealReady={isOpened}
                  singleColumn
                />
              </section>
            );
          },
          giftbox: () => {
            if (!sections.bank_qr || wedding.bank_info.length === 0) return null;
            return (
              <section key="giftbox" id="giftbox" className="scroll-mt-6">
                <GiftBoxModal
                  bankInfo={wedding.bank_info}
                  theme={theme}
                  styleCategory={template.style_category}
                  sectionTitle={aiConfig.styleCopy.giftSectionTitle}
                  preferredSide={resolvedSide}
                  revealOnScroll
                  revealReady={isOpened}
                />
              </section>
            );
          },
          thankyou: () => {
            if (!optionalSet.has('thankyou')) return null;
            return (
              <footer key="thankyou" id="thankyou" className="scroll-mt-6 px-4 py-12 text-center">
                <ScrollReveal ready={isOpened} variant="text-reveal">
                  <div
                    className="mx-auto max-w-xl p-6"
                    style={{
                      backgroundColor: 'var(--t-bg-surface)',
                      borderColor: 'var(--t-border-color)',
                      borderStyle: 'solid',
                      borderWidth: '1px',
                      borderRadius: 'var(--t-radius-card)',
                    }}
                  >
                    <p
                      className="text-xs uppercase tracking-[0.26em]"
                      style={{ color: 'var(--t-accent)' }}
                    >
                      {copy.title('thank_you', 'Lời Cảm Ơn')}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed opacity-85">
                      {copy.thankYou(aiConfig.styleCopy.thankYouNote)}
                    </p>
                    <p
                      className="mt-4 py-0.5 text-2xl font-semibold leading-[1.35]"
                      style={{ fontFamily: 'var(--t-font-heading)' }}
                    >
                      {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
                    </p>
                  </div>
                </ScrollReveal>
              </footer>
            );
          },
        };

        const orderedBlocks: Array<{ id: string; node: ReactNode }> = [];
        for (const rawId of aiConfig.sectionOrder) {
          // Bỏ qua các phần cố định ngoài mảng sắp xếp và bỏ qua mọi ID không hợp lệ
          if (rawId === 'envelope' || rawId === 'music') {
            continue;
          }
          const renderer = registryHandlers[rawId];
          if (typeof renderer !== 'function') {
            continue;
          }
          const renderedNode = renderer();
          if (renderedNode !== null && renderedNode !== undefined) {
            orderedBlocks.push({ id: rawId, node: renderedNode });
          }
        }

        if (!renderedFlags.loveStory && Boolean(customStoryOverride) && sections.love_story) {
          const customStoryNode = registryHandlers.love_story?.();
          if (customStoryNode) {
            const insertAt = orderedBlocks.findIndex((item) => item.id === 'rsvp' || item.id === 'thankyou');
            if (insertAt >= 0) {
              orderedBlocks.splice(insertAt, 0, { id: 'love_story', node: customStoryNode });
            } else {
              orderedBlocks.push({ id: 'love_story', node: customStoryNode });
            }
          }
        }

        const tocSections: QuickTocSectionItem[] = orderedBlocks
          .map((item) => {
            const tocId = item.id === 'hero' ? 'mo-dau' : item.id === 'family' ? 'hai-ho' : item.id;
            const label = SECTION_TOC_LABELS[item.id as SectionBlockId];
            return label ? { id: tocId, label } : null;
          })
          .filter((item): item is QuickTocSectionItem => Boolean(item));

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
          >
            {/* Khung nội dung có lớp nền ảnh tĩnh bình thường + lớp phủ bán trong suốt (tuyệt đối không dùng background-attachment: fixed) */}
            <div className="relative overflow-x-clip">
              {effectiveBackdropUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${effectiveBackdropUrl})`,
                    backgroundAttachment: 'scroll',
                  }}
                />
              )}

              {patternLayerUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 opacity-25"
                  style={{
                    backgroundImage: `url(${patternLayerUrl})`,
                    backgroundRepeat: patternRepeat === 'repeat' ? 'repeat' : 'no-repeat',
                    backgroundSize: patternRepeat === 'cover' ? 'cover' : 'auto',
                    backgroundAttachment: 'scroll',
                  }}
                />
              )}

              {(effectiveBackdropUrl || patternLayerUrl) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    backgroundColor: 'var(--t-bg-primary)',
                    opacity: 'var(--t-overlay-opacity, 0.35)',
                  }}
                />
              )}

              <div className="relative z-10">
                {orderedBlocks.map((block) => block.node)}
              </div>
            </div>
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
