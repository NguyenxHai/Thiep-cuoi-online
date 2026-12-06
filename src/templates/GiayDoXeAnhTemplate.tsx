'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import {
  TornPaperHeartsParticles,
  TornPaperEnvelope,
} from '@/components/wedding/GiayDoXeAnhArtwork';
import { CalendarHighlight } from '@/components/wedding/CalendarHighlight';
import { CountdownTimer } from '@/components/wedding/CountdownTimer';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { EventsAndMapSection } from '@/components/wedding/EventsAndMapSection';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface GiayDoXeAnhTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'gallery-bw', label: 'Ảnh cưới Film' },
  { id: 'quotes', label: 'Dành cho nhau' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Địa điểm & Hai họ' },
  { id: 'notes', label: 'Dặn dò bạn thân' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/giay-do-xe-anh/images/img_4.jpeg',
  '/templates/giay-do-xe-anh/images/img_6.jpeg',
  '/templates/giay-do-xe-anh/images/img_8.jpeg',
  '/templates/giay-do-xe-anh/images/img_11.jpeg',
  '/templates/giay-do-xe-anh/images/img_12.jpeg',
  '/templates/giay-do-xe-anh/images/img_13.jpeg',
];

const DRESS_CODES = [
  { color: '#8B1E2D', label: 'Đỏ Đô' },
  { color: '#2B2B2B', label: 'Đen Classic' },
  { color: '#FFFFFF', label: 'Trắng Sơ Mi' },
  { color: '#D4AF37', label: 'Vàng Đồng' },
];

export function GiayDoXeAnhTemplate({
  payload,
  guestName,
  preferredSide,
}: GiayDoXeAnhTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
  const customTimelineItems = copy.timelineItems([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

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
      disableDefaultAmbient
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <TornPaperEnvelope
          isOpen={isOpened}
          onOpen={onOpen}
          coupleTitle={`${groomShortName} & ${brideShortName}`}
          guestName={resolvedGuestName || guestName || 'Quý Khách'}
          weddingDate={
            primaryEvent?.solar_date ? primaryEvent.solar_date.replace(/-/g, ' . ') : '2026 . 05 . 20'
          }
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative min-h-screen bg-[#801825] text-white font-sans selection:bg-[#F5C26B] selection:text-[#801825] pb-24 overflow-x-hidden">
            {/* Hiệu ứng hạt tim đỏ vàng bay bổng */}
            <TornPaperHeartsParticles />

            {/* CSS Animation keyframes và hiệu ứng xé giấy */}
            <style dangerouslySetInnerHTML={{
              __html: `
              @keyframes torn-sway {
                0%, 100% { transform: rotate(0deg); }
                50% { transform: rotate(1deg); }
              }
              .torn-border {
                filter: drop-shadow(0 4px 12px rgba(0,0,0,0.35));
              }
              .paper-texture {
                background-color: #FBF7F0;
                background-image: radial-gradient(#E8DFC8 1px, transparent 1px);
                background-size: 12px 12px;
              }
            `}} />

            {/* 1. SECTION COVER: Tiêu đề Báo chí Indie & Khung ảnh xé đen trắng */}
            <section
              id="cover"
              className="relative pt-8 pb-12 px-4 flex flex-col items-center text-center overflow-hidden bg-gradient-to-b from-[#69111C] via-[#801825] to-[#8C1B2A]"
            >
              {/* Header dòng tạp chí */}
              <div className="w-full flex items-center justify-between border-b border-white/20 pb-3 mb-6 px-2 text-[11px] text-[#F5C26B] tracking-wider uppercase font-mono">
                <span>OUR WEDDING</span>
                <span>{primaryEvent?.solar_date ? primaryEvent.solar_date.replace(/-/g, ' . ') : '2026 . 05 . 20'}</span>
              </div>

              {/* Tên cặp đôi & Tagline */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="space-y-1 mb-6">
                <span className="text-[10px] tracking-[0.3em] uppercase text-white/70 block">
                  From Hanoi With Love
                </span>
                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-wide">
                  {groomShortName} <span className="text-[#F5C26B] font-light">&amp;</span> {brideShortName}
                </h1>
                <span className="text-xs uppercase tracking-[0.25em] text-[#F5C26B] block pt-1">
                  WEDDING INVITATION
                </span>
              </ScrollReveal>

              {/* Hộp gửi khách mời cá nhân hóa */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={90} variant="slide-up" className="px-6 py-2 rounded-xl bg-black/35 border border-[#F5C26B]/40 shadow-md inline-block max-w-xs mb-8">
                <span className="text-[10px] text-[#F5C26B] uppercase tracking-wider block">
                  Kính mời
                </span>
                <span className="text-base font-semibold text-white">
                  {resolvedGuestName || 'Quý Khách & Gia Đình'}
                </span>
              </ScrollReveal>

              {/* Ảnh cưới đen trắng phong cách Indie với viền xé giấy */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={160} variant="scale-pop" className="relative w-full max-w-[340px] rounded-2xl overflow-hidden p-2 bg-[#FBF7F0] text-[#333] shadow-2xl torn-border">
                <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden filter grayscale contrast-110">
                  <Image
                    src={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
                    alt={`${groomShortName} & ${brideShortName}`}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="pt-3 pb-1 text-center font-mono text-[11px] tracking-widest text-[#555] uppercase">
                  {groomFullName || groomShortName} &amp; {brideFullName || brideShortName}
                </div>
              </ScrollReveal>

              {/* Trình phát nhạc phong cách băng đĩa Mini */}
              <div className="mt-8 px-5 py-2.5 rounded-full bg-black/40 border border-white/20 flex items-center gap-3 text-xs font-mono text-[#F5C26B]">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Autumn Leaf - Replus (Playing...)</span>
              </div>
            </section>

            {/* 2. SECTION LỜI NGỎ: Bức thư Hiiiii & Xác suất 0.00487 */}
            <section id="letter" className="py-12 px-5 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative p-6 sm:p-8 rounded-3xl paper-texture text-[#3E1A20] shadow-xl border-4 border-white/80">
                <div className="text-center mb-4">
                  <span className="text-2xl font-serif font-black tracking-wider text-[#801825] block">
                    Hiiiii!
                  </span>
                  <div className="h-0.5 w-12 bg-[#801825] mx-auto mt-1 mb-4 opacity-50"></div>
                </div>

                {sections.love_story && (
                  <p className="text-sm sm:text-base leading-relaxed text-[#4A2026] font-serif space-y-3">
                    {customStoryText ? (
                      <span className="block">{customStoryText}</span>
                    ) : (
                      <>
                        <span className="block">
                          Khi bạn nhận được tấm thiệp này, ngày cưới của chúng tớ đã đến rất gần rồi. Giữa hàng vạn ngày trong đời, chúng tớ sẽ hạnh phúc biết bao khi có bạn ở bên vào khoảnh khắc đặc biệt này!
                        </span>
                        <span className="block italic text-[#801825] font-semibold text-center py-2">
                          “Với xác suất gặp nhau chỉ 0.00487, chúng mình đã vượt qua mọi rào cản để cùng nhau bước vào hành trình phiêu lưu trọn đời.”
                        </span>
                        <span className="block text-center text-xs font-mono uppercase tracking-widest text-[#731724]">
                          Lâu lắm rồi không gặp, đám cưới mình nhất định phải tới nha!
                        </span>
                      </>
                    )}
                  </p>
                )}
              </ScrollReveal>
            </section>

            {/* 3. SECTION ẢNH CƯỚI FILM ĐEN TRẮNG & THƠ TÌNH */}
            {sections.album && (
              <section id="gallery-bw" className="py-10 px-4 max-w-xl mx-auto space-y-8">
              {/* Ảnh film 1 kèm câu thơ Trọn vẹn */}
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="p-4 rounded-3xl bg-black/25 border border-white/10 space-y-4">
                <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden filter grayscale contrast-115">
                  <Image
                    src={albumImages[1] || DEFAULT_ALBUM_PHOTOS[1]!}
                    alt="Khoảnh khắc cưới"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="text-center px-4">
                  <span className="text-xs uppercase tracking-widest text-[#F5C26B] font-bold block mb-1">
                    【Trọn Vẹn】
                  </span>
                  <p className="text-xs sm:text-sm text-[#F5EBE6] italic font-serif leading-relaxed">
                    “Tên của anh chỉ vỏn vẹn vài chữ, dù có rời rạc chẳng thành câu, nhưng trong tim em luôn ấp ủ, chỉ nguyện bên nhau mãi một đời.”
                  </p>
                </div>
              </ScrollReveal>

              {/* Lưới 2 ảnh cưới film nghệ thuật */}
              <div className="grid grid-cols-2 gap-3">
                <ScrollReveal ready={isIntroReady} variant="slide-left">
                  <div
                    onClick={() => setSelectedPhotoIndex(2)}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden filter grayscale contrast-110 shadow-lg cursor-pointer border border-white/20"
                  >
                    <Image
                      src={albumImages[2] || DEFAULT_ALBUM_PHOTOS[2]!}
                      alt="Khoảnh khắc film 2"
                      fill
                      className="object-cover"
                    />
                  </div>
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right">
                  <div
                    onClick={() => setSelectedPhotoIndex(3)}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden filter grayscale contrast-110 shadow-lg cursor-pointer border border-white/20"
                  >
                    <Image
                      src={albumImages[3] || DEFAULT_ALBUM_PHOTOS[3] || albumImages[0]!}
                      alt="Khoảnh khắc film 3"
                      fill
                      className="object-cover"
                    />
                  </div>
                </ScrollReveal>
              </div>

              {/* Câu nói quote nổi tiếng */}
              <ScrollReveal ready={isIntroReady} variant="slide-up">
                <div id="quotes" className="p-6 rounded-2xl bg-white/10 text-center border border-white/15">
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#F5C26B] mb-2">
                    At this moment
                  </p>
                  <p className="text-sm sm:text-base font-serif italic text-white leading-relaxed">
                    {copy.quote('“Ngay giây phút này, chúng ta vừa yêu, và vừa được yêu.”')}
                  </p>
                </div>
              </ScrollReveal>
            </section>
            )}

            {/* 4. SECTION LỊCH CƯỚI & ĐẾM NGƯỢC */}
            <section id="calendar" className="py-10 px-4 max-w-xl mx-auto">
              <div className="p-6 rounded-3xl paper-texture text-[#3E1A20] shadow-xl">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <span className="text-xs uppercase tracking-widest text-[#801825] font-semibold block text-center">
                    Wedding Calendar
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#801825] text-center mt-1 mb-6">
                    Ngày Thành Hôn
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
                  <div className="mt-8 pt-6 border-t border-[#D9CDB8]">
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

            {/* 5. SECTION THÔNG TIN HAI NHÀ & ĐỊA ĐIỂM TIỆC CƯỚI */}
            <section id="events" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-xs uppercase tracking-widest text-[#F5C26B] font-semibold">
                  Two Families &amp; Locations
                </span>
                <h2 className="text-2xl font-serif font-bold text-white">
                  Thông Tin Hai Nhà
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

            {/* 6. SECTION DẶN DÒ BẠN THÂN (5 LƯU Ý DỄ THƯƠNG) */}
            <section id="notes" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 sm:p-8 rounded-3xl paper-texture text-[#3E1A20] shadow-xl">
                <div className="text-center mb-6">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#801825] font-bold">
                    For Our Best Friends
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#801825] mt-1">
                    Bạn Thân Mến...
                  </h3>
                </div>

                <div className="space-y-3.5 text-xs sm:text-sm text-[#4A2026] leading-relaxed">
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[#801825] font-bold">01.</span>
                    <p>Nếu bạn đang ở một thành phố khác hoặc bận rộn công việc không thể đến dự, đừng lo, chúng mình đã nhận được trọn vẹn lời chúc của bạn rồi nhé.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[#801825] font-bold">02.</span>
                    <p>Nếu bạn có thời gian, hãy chuẩn bị một tâm trạng thật vui vẻ và một chiếc bụng đói, rồi thoải mái đến chung vui cùng chúng mình nhé.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[#801825] font-bold">03.</span>
                    <p>Chúng mình đã chuẩn bị một chút nhạc nhẹ cho buổi lễ, kèm theo vài món bánh ngọt và đồ uống. Rất mong bạn ghé qua thưởng thức.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[#801825] font-bold">04.</span>
                    <p>Sẽ có những góc chụp ảnh cực đẹp tại buổi lễ, mong chờ những bức hình lung linh của bạn đó!</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[#801825] font-bold">05.</span>
                    <p>Hôm đó tụi mình sẽ khá bận rộn, nếu có gì sơ suất mong bạn thông cảm cho chúng mình nha!</p>
                  </div>
                </div>

                {/* Lịch trình tùy chỉnh (khi nhập) */}
                {sections.timeline && customTimelineItems.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-[#D9CDB8] text-left">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#801825] text-center mb-3">
                      {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                    </h4>
                    <div className="space-y-2">
                      {customTimelineItems.map((item, idx) => (
                        <div key={idx} className="flex items-baseline justify-between text-xs text-[#3E1A20]">
                          <span className="font-semibold">{item.title}</span>
                          <span className="font-mono text-[#801825]">{item.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gợi ý trang phục */}
                {sections.dresscode && (
                  <div className="mt-8 pt-6 border-t border-[#D9CDB8] text-center">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-[#801825] mb-3">
                      {copy.title('dress_code', 'Dress Code Gợi Ý')}
                    </h4>
                    {copy.dresscodeNote('') && (
                      <p className="text-xs text-[#4A2026] mb-3">{copy.dresscodeNote('')}</p>
                    )}
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                      {dresscodeSwatches.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-[#3E1A20]">
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 shadow-inner"
                            style={{ backgroundColor: item.color }}
                          ></span>
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ScrollReveal>
            </section>

            {/* 7. SECTION VIDEO KỶ NIỆM (NẾU CÓ) */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* 8. SECTION HỘP MỪNG CƯỚI (GIFT BOX MODAL TRIGGER) */}
            {sections.bank_qr && (
              <section id="gift" className="py-10 px-4 max-w-xl mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-8 rounded-3xl paper-texture text-[#3E1A20] shadow-xl">
                  <span className="text-xs uppercase tracking-widest text-[#801825] font-semibold">
                    Wedding Gift
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#801825] mt-1 mb-3">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A2026] leading-relaxed max-w-md mx-auto mb-6">
                    Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi mừng cưới từ xa, bạn có thể gửi qua số tài khoản hai họ bên dưới:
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
                <div className="p-6 rounded-3xl paper-texture text-[#3E1A20] shadow-xl">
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
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </div>
              </section>
            )}

            {/* Lời cảm ơn chân thành cuối thiệp */}
            <footer className="pt-8 pb-16 text-center text-[#F5C26B] text-xs space-y-2">
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto mb-4 rounded-2xl overflow-hidden shadow-xl border-2 border-[#F5C26B]/50 filter grayscale contrast-115">
                <Image
                  src={endingPhoto}
                  alt="Lời cảm ơn từ cô dâu chú rể"
                  fill
                  className="object-cover"
                />
              </ScrollReveal>
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <div className="text-2xl font-serif font-bold text-white mb-1">
                  {copy.title('thank_you', 'Thank You So Much!')}
                </div>
                <p className="text-[#F5EBE6]/80 max-w-xs mx-auto leading-relaxed">
                  {copy.thankYou(
                    'Suốt chặng đường đã qua, cảm ơn vì có bạn bên cạnh, cùng chúng mình bắt đầu hành trình mới.',
                  )}
                </p>
              </ScrollReveal>
            </footer>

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
