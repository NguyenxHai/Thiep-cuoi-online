'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { PhongDoILoveYouCinemaCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface PhongDoILoveYouTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'intro', label: 'Giới thiệu đôi lứa' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'love-quote', label: 'Tuyên ngôn tình yêu' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Địa điểm & Sự kiện' },
  { id: 'album', label: 'Khoảnh khắc yêu' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/phong-do-i-love-you/images/img_4.jpeg',
  '/templates/phong-do-i-love-you/images/img_5.jpeg',
  '/templates/phong-do-i-love-you/images/img_18.jpeg',
  '/templates/phong-do-i-love-you/images/img_9.png',
];

const DRESS_CODES = [
  { color: '#B71C1C', label: 'Đỏ Rượu' },
  { color: '#D32F2F', label: 'Đỏ Tươi' },
  { color: '#FFFFFF', label: 'Trắng Kem' },
  { color: '#FFD54F', label: 'Vàng Gold' },
];

export function PhongDoILoveYouTemplate({
  payload,
  guestName,
  preferredSide,
}: PhongDoILoveYouTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const copy = resolveWeddingCopy(wedding);
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);
  const customTimelineItems = copy.timelineItems([]);
  const customStoryText = copy.overrides.love_story_text?.trim() || '';

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  const albumImages = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    wedding.album_urls ?? [],
    DEFAULT_ALBUM_PHOTOS,
  );

  const endingPhoto: string =
    albumImages[albumImages.length - 1] ||
    resolveCuratedHeroPhoto(wedding.cover_image_url, DEFAULT_ALBUM_PHOTOS[0]!);

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <PhongDoILoveYouCinemaCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          couplePhoto={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative min-h-screen bg-[#900C3F] text-white font-sans selection:bg-[#FFD54F] selection:text-[#B71C1C] pb-24 overflow-x-hidden">
            {/* CSS Animation keyframes cho Phông Đỏ I Love You */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes red-glow {
                0%, 100% { filter: drop-shadow(0 0 10px rgba(255, 213, 79, 0.4)); }
                50% { filter: drop-shadow(0 0 20px rgba(255, 213, 79, 0.8)); }
              }
              @keyframes red-heartbeat {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.06); }
              }
              @keyframes red-shine {
                0% { background-position: -200% 0; }
                100% { background-position: 200% 0; }
              }
              .red-glow {
                animation: red-glow 3s ease-in-out infinite;
              }
              .red-heartbeat {
                animation: red-heartbeat 2s ease-in-out infinite;
              }
            `}} />

            {/* 1. SECTION COVER: Phông đỏ điện ảnh & Wedding Invitation */}
            <section
              id="cover"
              className="relative pt-10 pb-14 px-4 flex flex-col items-center text-center overflow-hidden bg-gradient-to-b from-[#7A0C2E] via-[#900C3F] to-[#A31244]"
            >
              {/* Hiệu ứng lấp lánh ánh sao */}
              <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#FFE082_1px,transparent_1px)] [background-size:16px_16px]"></div>

              {/* Tag Wedding Invitation */}
              <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-black/25 border border-[#FFD54F]/40 text-[#FFD54F] text-xs font-semibold tracking-[0.25em] uppercase shadow-sm">
                Wedding Invitation
              </div>

              {/* Tên cặp đôi cách điệu */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="my-6 space-y-2">
                <div className="flex items-center justify-center gap-3">
                  <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-wide">
                    {groomShortName}
                  </h1>
                  <span className="text-xl sm:text-2xl text-[#FFD54F] font-light">&amp;</span>
                  <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-wide">
                    {brideShortName}
                  </h1>
                </div>
                <p className="text-xs tracking-widest text-[#FFE082] uppercase">
                  {primaryEvent?.solar_date ? primaryEvent.solar_date.replace(/-/g, ' . ') : '2026 . 08 . 20'}
                </p>
              </ScrollReveal>

              {/* Khách mời danh dự */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={80} variant="slide-up" className="px-6 py-2.5 rounded-2xl bg-black/30 border border-[#FFD54F]/30 shadow-md inline-block max-w-xs mb-8">
                <span className="text-[11px] text-[#FFE082] uppercase tracking-wider block mb-0.5">
                  {copy.heroInvite('Trân trọng kính mời')}
                </span>
                <span className="text-base font-semibold text-white">
                  {resolvedGuestName || 'Quý Khách & Gia Đình'}
                </span>
              </ScrollReveal>

              {/* Khung đôi giới thiệu Ông xã của Tôi & Bà xã của Tôi */}
              <div id="intro" className="w-full max-w-md space-y-4">
                {/* Khung ảnh 1: Bà xã của Tôi */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={140} variant="scale-pop" className="relative rounded-2xl overflow-hidden border-2 border-[#FFD54F]/40 shadow-xl bg-black/40 group">
                  <div className="relative w-full aspect-[16/10]">
                    <Image
                      src={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
                      alt="Bà xã của Tôi"
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-left">
                      <span className="text-[11px] text-[#FFE082] uppercase tracking-wider font-medium">
                        Xin giới thiệu
                      </span>
                      <h3 className="text-lg font-bold text-white">
                        Bà xã của Tôi: {brideFullName || brideShortName}
                      </h3>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Khung ảnh 2: Ông xã của Tôi */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="scale-pop" className="relative rounded-2xl overflow-hidden border-2 border-[#FFD54F]/40 shadow-xl bg-black/40 group">
                  <div className="relative w-full aspect-[16/10]">
                    <Image
                      src={albumImages[1] || DEFAULT_ALBUM_PHOTOS[1] || albumImages[0]!}
                      alt="Ông xã của Tôi"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-left">
                      <span className="text-[11px] text-[#FFE082] uppercase tracking-wider font-medium">
                        Xin giới thiệu
                      </span>
                      <h3 className="text-lg font-bold text-white">
                        Ông xã của Tôi: {groomFullName || groomShortName}
                      </h3>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 2. SECTION LỜI NGỎ: 100% Độ ngọt ngào */}
            <section id="letter" className="py-12 px-5 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative p-6 sm:p-8 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-xl text-center">
                <span className="text-xs uppercase tracking-widest text-[#FFD54F] font-semibold">
                  Hello! We Are Getting Married!
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-2 mb-4">
                  100% Độ Ngọt Ngào
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#FFF3E0] font-normal space-y-2">
                  {copy.hasCustomQuote ? (
                    <span>{copy.quote('')}</span>
                  ) : (
                    <>
                      <span>
                        Đây là một tấm thiệp mời mang theo 100% sự chân thành và ngọt ngào của tụi mình.
                      </span>
                      <br />
                      <span className="block mt-2">
                        Trân trọng kính mời bạn đến chứng kiến khoảnh khắc hạnh phúc nhất và nâng ly chúc mừng cho ngày hai đứa chính thức về chung một mái nhà.
                      </span>
                    </>
                  )}
                </p>

                <div className="mt-6 flex items-center justify-center gap-3 text-xs tracking-widest uppercase font-semibold text-[#FFD54F]">
                  <span className="h-px w-8 bg-[#FFD54F]/40"></span>
                  <span>Hẹn gặp bạn tại đám cưới tụi mình nhé!</span>
                  <span className="h-px w-8 bg-[#FFD54F]/40"></span>
                </div>
              </ScrollReveal>
            </section>

            {/* 3. SECTION TUYÊN NGÔN TÌNH YÊU: Thơ tình lãng mạn & I LOVE YOU */}
            {sections.love_story && (
              <section id="love-quote" className="py-10 px-4 max-w-xl mx-auto text-center space-y-6">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 rounded-3xl bg-black/20 border border-white/10">
                  {customStoryText ? (
                    <p className="text-sm sm:text-base font-serif italic text-[#FFE082] leading-relaxed">
                      {customStoryText}
                    </p>
                  ) : (
                    <p className="text-base sm:text-lg italic font-serif text-[#FFE082] leading-relaxed">
                      “Em như chiếc lá đầu đông<br />
                      Anh là cơn gió theo lòng lặng ru<br />
                      Yêu nhau qua những mùa thu<br />
                      Nhẹ như nắng rụng, dịu như lời thầm.”
                    </p>
                  )}
                </ScrollReveal>

              {/* Typography I LOVE YOU lớn */}
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="py-6">
                <div className="text-4xl sm:text-6xl font-serif font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#FFD54F] via-white to-[#FFD54F] red-glow">
                  I LOVE YOU
                </div>
                <p className="text-xs sm:text-sm text-[#FFCC80] tracking-wider mt-2">
                  Sun for morning, Moon for night, and You forever.
                </p>
              </ScrollReveal>

              {/* Bức thông điệp vĩnh hằng */}
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 rounded-2xl bg-white/5 border border-white/10 text-xs sm:text-sm text-[#FFF3E0] leading-relaxed">
                Vĩnh hằng không phải là một khoảng cách xa xôi, mà là một sự lựa chọn của hai trái tim. Chúng ta chọn cùng nhau đồng hành, trân trọng và giữ gìn trọn đời.
              </ScrollReveal>
            </section>
            )}

            {/* 4. SECTION LỊCH CƯỚI & ĐẾM NGƯỢC */}
            <section id="calendar" className="py-10 px-4 max-w-xl mx-auto">
              <div className="p-6 rounded-3xl bg-white text-[#4A2810] shadow-xl text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <span className="text-xs uppercase tracking-widest text-[#B71C1C] font-semibold">
                    Wedding Information
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#7A0C2E] mt-1 mb-6">
                    Lịch Ngày Thành Hôn
                  </h2>
                </ScrollReveal>

                <CalendarHighlight
                  solarDate={primaryEvent.solar_date}
                  lunarDate={primaryEvent.lunar_date}
                  ceremonyTitle={primaryEvent.ceremony_name || 'Lễ Thành Hôn'}
                  theme={theme}
                  styleCategory={template.style_category}
                  revealOnScroll
                  revealReady={isIntroReady}
                />

                {sections.countdown && (
                  <div className="mt-8 pt-6 border-t border-[#F5DADA]">
                    <CountdownTimer
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      ceremonyLabel={primaryEvent.ceremony_name || 'Lễ Thành Hôn'}
                      theme={theme}
                      styleCategory={template.style_category}
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* 5. SECTION SỰ KIỆN TIỆC CƯỚI & BẢN ĐỒ CHỈ ĐƯỜNG */}
            <section id="events" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-xs uppercase tracking-widest text-[#FFD54F] font-semibold">
                  Event Details
                </span>
                <h2 className="text-2xl font-serif font-bold text-white">
                  Địa Điểm Tổ Chức
                </h2>
              </ScrollReveal>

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
            </section>

            {/* 6. SECTION ALBUM ẢNH CƯỚI ĐỎ RỰC RỠ */}
            {sections.timeline && customTimelineItems.length > 0 && (
              <section className="py-8 px-4 max-w-xl mx-auto">
                <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-white space-y-3">
                  <h3 className="text-center text-lg font-serif font-bold text-[#FFD54F]">
                    {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                  </h3>
                  {customTimelineItems.map((item, idx) => (
                    <div key={idx} className="flex items-baseline justify-between border-b border-white/10 pb-2 text-xs sm:text-sm">
                      <span className="font-semibold">{item.title}</span>
                      <span className="font-mono text-[#FFE082]">{item.time}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.album && (
              <section id="album" className="py-10 px-4 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-xs uppercase tracking-widest text-[#FFD54F] font-semibold">
                    Sweet Gallery
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-white">
                    {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
                  </h2>
                </ScrollReveal>

              <div className="grid grid-cols-2 gap-3">
                {albumImages.map((src, idx) => (
                  <ScrollReveal
                    key={idx}
                    ready={isIntroReady}
                    delayMs={(idx % 2) * 90}
                    variant="scale-pop"
                  >
                    <div
                      onClick={() => setSelectedPhotoIndex(idx)}
                      className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg cursor-pointer border-2 border-[#FFD54F]/40 hover:opacity-95 transition-transform active:scale-95 bg-black/40"
                    >
                      <Image
                        src={src}
                        alt={`Ảnh cưới ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </ScrollReveal>
                ))}
              </div>

              {/* Lightbox xem ảnh lớn */}
              {selectedPhotoIndex !== null && (
                <div
                  className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
                  onClick={() => setSelectedPhotoIndex(null)}
                >
                  <div className="relative max-w-lg w-full aspect-[3/4] max-h-[85vh]">
                    <Image
                      src={albumImages[selectedPhotoIndex]!}
                      alt="Phóng to ảnh cưới"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              )}
              </section>
            )}

            {/* 7. SECTION VIDEO KỶ NIỆM (NẾU CÓ) */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* 8. SECTION HỘP MỪNG CƯỚI (GIFT BOX MODAL TRIGGER) */}
            {sections.bank_qr && (
              <section id="gift" className="py-10 px-4 max-w-xl mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-8 rounded-3xl bg-white text-[#4A2810] shadow-xl">
                  <span className="text-xs uppercase tracking-widest text-[#B71C1C] font-semibold">
                    Wedding Gift
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#7A0C2E] mt-1 mb-3">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5D4037] leading-relaxed max-w-md mx-auto mb-6">
                    Sự hiện diện của quý khách là niềm vinh hạnh lớn nhất của chúng mình. Nếu muốn gửi mừng cưới từ xa, bạn có thể chuyển khoản trực tiếp qua thông tin bên dưới:
                  </p>

                  <div className="pt-2 flex justify-center">
                    <GiftBoxModal
                      bankInfo={wedding.bank_info}
                      theme={theme}
                      styleCategory={template.style_category}
                      preferredSide={resolvedSide}
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* 9. SECTION SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
            {sections.rsvp && (
              <section id="rsvp" className="py-10 px-4 max-w-xl mx-auto">
                <div className="p-6 rounded-3xl bg-white text-[#4A2810] shadow-xl">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName}
                    defaultEventSide={resolvedSide || 'groom'}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    styleCategory={template.style_category}
                    sectionTitle="Gửi Lời Chúc & Xác Nhận Tham Dự"
                    singleColumn={true}
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </div>
              </section>
            )}

            {/* Gợi ý Dresscode (khi tùy chỉnh hoặc bật mục Trang phục) */}
            {sections.dresscode && (copy.dresscodeNote('') || copy.dresscodeColors([]).length > 0) && (
              <section className="py-6 px-4 max-w-xl mx-auto text-center">
                <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-white">
                  <h4 className="text-xs uppercase tracking-widest font-bold text-[#FFD54F] mb-2">
                    {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                  </h4>
                  {copy.dresscodeNote('') && (
                    <p className="text-xs text-[#FFF3E0]/90 mb-3">{copy.dresscodeNote('')}</p>
                  )}
                  <div className="flex items-center justify-center gap-4 flex-wrap">
                    {dresscodeSwatches.map((dc, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs">
                        <span className="w-4 h-4 rounded-full border border-white/40" style={{ backgroundColor: dc.color }} />
                        <span>{dc.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Lời cảm ơn chân thành cuối thiệp */}
            <footer className="pt-8 pb-16 text-center text-[#FFE082] text-xs space-y-2">
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto mb-4 rounded-2xl overflow-hidden shadow-lg border-2 border-[#FFD54F]/40">
                <Image
                  src={endingPhoto}
                  alt="Lời cảm ơn từ cô dâu chú rể"
                  fill
                  className="object-cover"
                />
              </ScrollReveal>
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <div className="text-3xl font-serif font-bold text-white mb-1 red-glow">
                  {copy.title('thank_you', 'Welcome & Thank You!')}
                </div>
                <p className="text-[#FFE082]/80">
                  {copy.thankYou(
                    `Cảm ơn bạn đã là một phần tươi đẹp trong ngày trọng đại của ${groomShortName} & ${brideShortName}`,
                  )}
                </p>
              </ScrollReveal>
            </footer>
          </div>
        );

        return (
          <DesktopSplitInvitationLayout
            groomShortName={groomShortName}
            brideShortName={brideShortName}
            solarDate={primaryEvent.solar_date}
            lunarDate={primaryEvent.lunar_date}
            timeRange={primaryEvent.time_range}
            ceremonyName={primaryEvent.ceremony_name}
            sections={TOC_SECTIONS}
            theme={theme}
          >
            {weddingContent}
          </DesktopSplitInvitationLayout>
        );
      }}
    </WeddingInvitationShell>
  );
}
