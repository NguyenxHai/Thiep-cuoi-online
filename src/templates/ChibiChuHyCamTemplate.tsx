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
import { ChibiChuHyCamCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ChibiChuHyCamTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'couple', label: 'Cô dâu & Chú rể' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Địa điểm & Sự kiện' },
  { id: 'timeline', label: 'Lịch trình' },
  { id: 'notes', label: 'Lưu ý nhỏ' },
  { id: 'album', label: 'Album ảnh cưới' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/chibi-chu-hy-cam/images/asset_21.jpg',
  '/templates/chibi-chu-hy-cam/images/asset_22.jpg',
  '/templates/chibi-chu-hy-cam/images/asset_24.jpg',
  '/templates/chibi-chu-hy-cam/images/asset_26.jpg',
];

const TIMELINE_STEPS = [
  { time: '10:30', title: 'Đón khách quý', desc: 'Chào đón người thân, bạn bè tới chung vui và chụp hình kỷ niệm' },
  { time: '11:10', title: 'Chụp ảnh lưu niệm', desc: 'Cùng nhau lưu lại những khoảnh khắc rạng rỡ và đáng nhớ' },
  { time: '11:50', title: 'Nghi thức lễ cưới', desc: 'Cô dâu chú rể bước vào lễ đường cử hành hôn lễ thiêng liêng' },
  { time: '12:00', title: 'Khai tiệc mừng', desc: 'Nâng ly chúc mừng hạnh phúc và thưởng thức bữa tiệc thân mật' },
];

const DRESS_CODES = [
  { color: '#FF7A30', label: 'Cam Pastel' },
  { color: '#FFB085', label: 'Cam Đào' },
  { color: '#FFFFFF', label: 'Trắng Kem' },
  { color: '#FFF3E0', label: 'Vàng Mơ' },
];

export function ChibiChuHyCamTemplate({
  payload,
  guestName,
  preferredSide,
}: ChibiChuHyCamTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const timelineSteps = copy.timelineItems(
    TIMELINE_STEPS.map((s) => ({ time: s.time, title: s.title, description: s.desc })),
  );
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);
  const customStoryText = copy.overrides.love_story_text?.trim() || '';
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
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <ChibiChuHyCamCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative min-h-screen bg-[#FFF9F2] text-[#4A2810] font-sans selection:bg-[#FFE0B2] selection:text-[#E64A19] pb-24 overflow-x-hidden">
            {/* CSS Animation keyframes cục bộ cho Chibi Chữ Hỷ Cam */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes cb-bounce-soft {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-8px); }
              }
              @keyframes cb-wiggle {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(-4deg); }
                75% { transform: rotate(4deg); }
              }
              @keyframes cb-heartbeat {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.08); }
              }
              @keyframes cb-float {
                0%, 100% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-10px) rotate(3deg); }
              }
              .cb-bounce {
                animation: cb-bounce-soft 2.5s ease-in-out infinite;
              }
              .cb-wiggle {
                animation: cb-wiggle 3s ease-in-out infinite;
              }
              .cb-heartbeat {
                animation: cb-heartbeat 2s ease-in-out infinite;
              }
              .cb-float {
                animation: cb-float 4s ease-in-out infinite;
              }
            `}} />

            {/* 1. SECTION COVER: Chữ Hỷ Cam rực rỡ & Cặp đôi Chibi */}
            <section
              id="cover"
              className="relative pt-8 pb-12 px-4 flex flex-col items-center text-center overflow-hidden bg-gradient-to-b from-[#FEEACA] via-[#FFF3E0] to-[#FFF9F2]"
            >
              {/* Họa tiết banner hoa văn trên cùng */}
              <div className="w-full max-w-sm mb-4 opacity-90">
                <Image
                  src="/templates/chibi-chu-hy-cam/images/asset_12.png"
                  alt="Trang trí đầu trang"
                  width={420}
                  height={48}
                  className="w-full h-auto object-contain mx-auto"
                  priority
                />
              </div>

              {/* Ngày cưới số dạng điểm nhấn */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#FFCC80] text-[#E64A19] text-sm font-semibold tracking-widest shadow-sm">
                <span>{primaryEvent?.solar_date ? primaryEvent.solar_date.replace(/-/g, '.') : '2026.05.20'}</span>
              </div>

              {/* Khung Chữ Hỷ Cam lớn trung tâm + Sticker Chibi */}
              <div className="relative w-full max-w-[340px] my-6">
                <div className="relative w-full aspect-square flex items-center justify-center">
                  <Image
                    src="/templates/chibi-chu-hy-cam/images/asset_7.png"
                    alt="Chữ Hỷ Cam"
                    width={460}
                    height={450}
                    className="w-full h-full object-contain cb-heartbeat"
                    priority
                  />
                  {/* Sticker hoa quả / trái tim bay quanh */}
                  <div className="absolute -top-2 right-4 w-9 h-9 cb-wiggle">
                    <Image
                      src="/templates/chibi-chu-hy-cam/images/asset_5.png"
                      alt="Sticker cam"
                      width={36}
                      height={36}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="absolute bottom-4 -left-2 w-8 h-8 cb-float">
                    <Image
                      src="/templates/chibi-chu-hy-cam/images/asset_18.png"
                      alt="Sticker trái tim"
                      width={32}
                      height={32}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Tên cô dâu chú rể & Cá nhân hóa lời mời */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="space-y-3 z-10">
                <div className="text-xs uppercase tracking-[0.3em] font-medium text-[#D84315]">
                  {copy.title('save_the_date', 'Save Our Date')}
                </div>
                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#BF360C] tracking-wide">
                  {groomShortName} <span className="text-[#FF7A30] font-light">&</span> {brideShortName}
                </h1>

                {/* Hộp kính gửi khách quý cá nhân hóa */}
                <div className="mt-4 px-6 py-2.5 rounded-2xl bg-white/90 border border-[#FFE0B2] shadow-sm inline-block max-w-xs">
                  <span className="text-xs text-[#8D6E63] uppercase tracking-wider block mb-0.5">
                    {copy.heroInvite('Trân trọng kính mời')}
                  </span>
                  <span className="text-base font-semibold text-[#E64A19]">
                    {resolvedGuestName || 'Quý Khách & Gia Đình'}
                  </span>
                </div>
              </ScrollReveal>

              {/* Ảnh cưới chân dung chính của cặp đôi với khung chibi */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={140} variant="scale-pop" className="relative mt-8 w-full max-w-[320px] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-white p-2">
                <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden">
                  <Image
                    src={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
                    alt={`${groomShortName} & ${brideShortName}`}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                {/* Sticker Chibi cô dâu chú rể góc ảnh */}
                <div className="absolute -bottom-2 -right-2 w-20 h-20 cb-bounce">
                  <Image
                    src="/templates/chibi-chu-hy-cam/images/asset_23.png"
                    alt="Chibi trang trí"
                    width={80}
                    height={80}
                    className="w-full h-full object-contain drop-shadow-md"
                  />
                </div>
              </ScrollReveal>
            </section>

            {/* 2. SECTION LỜI NGỎ: Bức thư mời cưới chân thành */}
            <section id="letter" className="py-12 px-5 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative p-6 sm:p-8 rounded-3xl bg-white border border-[#FFE0B2] shadow-sm text-center">
                <div className="w-16 h-16 mx-auto mb-3 cb-bounce">
                  <Image
                    src="/templates/chibi-chu-hy-cam/images/asset_6.png"
                    alt="Họa tiết trang trí"
                    width={64}
                    height={64}
                    className="w-full h-full object-contain mx-auto"
                  />
                </div>

                <h2 className="text-2xl font-serif font-bold text-[#E64A19] mb-4">
                  Lời Mời Chân Thành
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#5D4037] font-normal space-y-2">
                  {copy.hasCustomQuote ? (
                    <span>{copy.quote('')}</span>
                  ) : (
                    <>
                      <span>
                        Đây là lời thông báo chính thức, đồng thời cũng là lời mời chân thành từ tận đáy lòng của chúng mình.
                      </span>
                      <br />
                      <span className="block mt-2">
                        Với tình yêu và sự tin tưởng son sắt trong trái tim, chúng mình cùng hướng tới một tương lai hạnh phúc trọn vẹn. Chân thành mời bạn và gia đình đến chung vui trong ngày trọng đại nhất của hai đứa mình!
                      </span>
                    </>
                  )}
                </p>

                <div className="mt-6 flex items-center justify-center gap-3 text-xs tracking-widest uppercase font-semibold text-[#FF7A30]">
                  <span className="h-px w-8 bg-[#FFCC80]"></span>
                  <span>Hẹn gặp bạn tại lễ cưới</span>
                  <span className="h-px w-8 bg-[#FFCC80]"></span>
                </div>
              </ScrollReveal>
            </section>

            {/* 3. SECTION CÔ DÂU & CHÚ RỂ (Chibi Avatar & Giới thiệu hai nhà) */}
            <section id="couple" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                  Happy Couple
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#BF360C]">
                  Cô Dâu & Chú Rể
                </h2>
              </ScrollReveal>

              <div className="grid grid-cols-2 gap-4">
                {/* Chú Rể */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="p-5 rounded-2xl bg-white border border-[#FFE0B2] shadow-sm text-center flex flex-col items-center">
                  <div className="w-20 h-20 mb-3 relative cb-wiggle">
                    <Image
                      src="/templates/chibi-chu-hy-cam/images/asset_14.png"
                      alt="Chú rể Chibi"
                      width={80}
                      height={80}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs font-medium text-[#FF7A30] uppercase">Chú Rể</span>
                  <h3 className="text-lg font-bold text-[#BF360C] mt-1">{groomFullName || groomShortName}</h3>
                  {wedding.groom_info.father_name && wedding.groom_info.mother_name && (
                    <p className="text-xs text-[#8D6E63] mt-2 leading-relaxed">
                      Con ông: {wedding.groom_info.father_name}<br />
                      Con bà: {wedding.groom_info.mother_name}
                    </p>
                  )}
                </ScrollReveal>

                {/* Cô Dâu */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="p-5 rounded-2xl bg-white border border-[#FFE0B2] shadow-sm text-center flex flex-col items-center">
                  <div className="w-20 h-20 mb-3 relative cb-wiggle">
                    <Image
                      src="/templates/chibi-chu-hy-cam/images/asset_13.png"
                      alt="Cô dâu Chibi"
                      width={80}
                      height={80}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs font-medium text-[#FF7A30] uppercase">Cô Dâu</span>
                  <h3 className="text-lg font-bold text-[#BF360C] mt-1">{brideFullName || brideShortName}</h3>
                  {wedding.bride_info.father_name && wedding.bride_info.mother_name && (
                    <p className="text-xs text-[#8D6E63] mt-2 leading-relaxed">
                      Con ông: {wedding.bride_info.father_name}<br />
                      Con bà: {wedding.bride_info.mother_name}
                    </p>
                  )}
                </ScrollReveal>
              </div>
            </section>

            {/* 4. SECTION LỊCH CƯỚI & ĐẾM NGƯỢC */}
            <section id="calendar" className="py-10 px-4 max-w-xl mx-auto">
              <div className="p-6 rounded-3xl bg-white border border-[#FFE0B2] shadow-sm text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                    Wedding Date
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#BF360C] mt-1 mb-6">
                    Lịch Ngày Chung Đôi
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
                  <div className="mt-8 pt-6 border-t border-[#FFF3E0]">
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
                <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                  Locations
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#BF360C]">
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

            {/* CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) */}
            {sections.love_story && customStoryText && (
              <section className="py-8 px-4 max-w-xl mx-auto">
                <div className="p-6 rounded-3xl bg-white border border-[#FFE0B2] shadow-sm text-center">
                  <h2 className="text-xl font-serif font-bold text-[#BF360C]">
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#5D4037]">{customStoryText}</p>
                </div>
              </section>
            )}

            {/* 6. SECTION TIMELINE LỊCH TRÌNH TIỆC CƯỚI */}
            {(sections.timeline || sections.dresscode) && (
              <section id="timeline" className="py-10 px-4 max-w-xl mx-auto">
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#FFE0B2] shadow-sm">
                  {sections.timeline && (
                    <>
                      <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                        <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                          Wedding Process
                        </span>
                        <h2 className="text-2xl font-serif font-bold text-[#BF360C]">
                          {copy.title('timeline', 'Lịch Trình Tiệc Cưới')}
                        </h2>
                      </ScrollReveal>

                      <div className="relative pl-6 sm:pl-8 border-l-2 border-[#FFE0B2] space-y-6">
                        {timelineSteps.map((step, idx) => (
                          <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative group">
                            <div className="absolute -left-[31px] sm:-left-[39px] top-1 w-6 h-6 rounded-full bg-[#FF7A30] border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
                              {idx + 1}
                            </div>
                            <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF3E0] text-[#E64A19] text-xs font-bold mb-1">
                              {step.time}
                            </div>
                            <h4 className="text-base font-bold text-[#BF360C]">{step.title}</h4>
                            {step.description && (
                              <p className="text-xs sm:text-sm text-[#795548] leading-relaxed mt-0.5">{step.description}</p>
                            )}
                          </ScrollReveal>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Trang phục gợi ý Dress Code */}
                  {sections.dresscode && (
                    <ScrollReveal ready={isIntroReady} variant="slide-up" className={`${sections.timeline ? 'mt-8 pt-6 border-t border-[#FFF3E0]' : ''} text-center`}>
                      <h4 className="text-xs uppercase tracking-widest font-bold text-[#E64A19] mb-3">
                        {copy.title('dress_code', 'Trang phục gợi ý (Dress Code)')}
                      </h4>
                      {copy.dresscodeNote('') && (
                        <p className="text-xs text-[#795548] mb-3">{copy.dresscodeNote('')}</p>
                      )}
                      <div className="flex items-center justify-center gap-4 flex-wrap">
                        {dresscodeSwatches.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-xs text-[#5D4037]">
                            <span
                              className="w-4 h-4 rounded-full border border-black/10 shadow-inner"
                              style={{ backgroundColor: item.color }}
                            ></span>
                            <span>{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </ScrollReveal>
                  )}
                </div>
              </section>
            )}

            {/* 7. SECTION LƯU Ý NHỎ DÀNH CHO KHÁCH MỜI */}
            <section id="notes" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 rounded-3xl bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] border border-[#FFCC80] shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-bold text-[#BF360C]">Lưu Ý Nhỏ Cho Bạn</h3>
                </div>
                <ul className="text-xs sm:text-sm text-[#5D4037] space-y-2.5 leading-relaxed list-disc pl-5">
                  <li>Nếu quý vị ở xa hoặc bận công việc không thể tham dự, chúng mình vẫn luôn cảm kích và trân trọng lời chúc từ phương xa.</li>
                  <li>Khi tới tham dự, xin hãy mang theo một tâm trạng thật vui vẻ và nụ cười rạng rỡ để chung vui cùng hai đứa nhé!</li>
                  <li>Đám cưới sẽ có thợ chụp hình và quay phim chuyên nghiệp, mọi người hãy cùng ghi lại thật nhiều khoảnh khắc đáng yêu cùng chúng mình.</li>
                  <li>Buổi lễ có thể sẽ rất đông vui và bận rộn, nếu có bất kỳ điều gì sơ suất kính mong quý khách lượng thứ và thông cảm!</li>
                </ul>
              </ScrollReveal>
            </section>

            {/* 8. SECTION ALBUM ẢNH CƯỚI */}
            {sections.album && (
              <section id="album" className="py-10 px-4 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                    Sweet Moments
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#BF360C]">
                    {copy.title('album', 'Album Ảnh Cưới')}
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
                      className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md cursor-pointer border-2 border-white hover:opacity-95 transition-transform active:scale-95 bg-white"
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

              {/* Modal xem ảnh phóng to */}
              {selectedPhotoIndex !== null && (
                <div
                  className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm"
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

            {/* 9. SECTION VIDEO KỶ NIỆM (NẾU GÓI CƯỚC HỖ TRỢ HOẶC CÓ VIDEO) */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* 10. SECTION HỘP MỪNG CƯỚI (GIFT BOX MODAL TRIGGER) */}
            {sections.bank_qr && (
              <section id="gift" className="py-10 px-4 max-w-xl mx-auto text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-8 rounded-3xl bg-white border border-[#FFE0B2] shadow-sm">
                  <div className="w-16 h-16 mx-auto mb-3 cb-bounce">
                    <Image
                      src="/templates/chibi-chu-hy-cam/images/asset_2.png"
                      alt="Hộp mừng cưới"
                      width={64}
                      height={64}
                      className="w-full h-full object-contain mx-auto"
                    />
                  </div>
                  <span className="text-xs uppercase tracking-widest text-[#FF7A30] font-semibold">
                    Wedding Gift
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#BF360C] mt-1 mb-3">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs sm:text-sm text-[#795548] leading-relaxed max-w-md mx-auto mb-6">
                    Sự hiện diện và lời chúc phúc của quý khách là món quà ý nghĩa nhất đối với chúng mình. Nếu muốn gửi mừng cưới từ xa, bạn có thể gửi qua số tài khoản hai họ bên dưới:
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

            {/* 11. SECTION SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
            {sections.rsvp && (
              <section id="rsvp" className="py-10 px-4 max-w-xl mx-auto">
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
              </section>
            )}

            {/* Lời cảm ơn chân thành cuối thiệp */}
            <footer className="pt-8 pb-16 text-center text-[#8D6E63] text-xs space-y-2">
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto mb-4 rounded-2xl overflow-hidden shadow-md border-2 border-[#FFE0B2]">
                <Image
                  src={endingPhoto}
                  alt="Lời cảm ơn từ cô dâu chú rể"
                  fill
                  className="object-cover"
                />
              </ScrollReveal>
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <div className="text-2xl font-serif font-bold text-[#BF360C] mb-1">
                  {copy.title('thank_you', 'Thank you!')}
                </div>
                <p className="text-[#A1887F]">
                  {copy.thankYou(`Cảm ơn bạn đã luôn đồng hành và chia sẻ niềm vui cùng ${groomShortName} & ${brideShortName}`)}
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
