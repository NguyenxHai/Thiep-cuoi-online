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
import { AnhDaoHongSakuraCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface AnhDaoHongTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'family-info', label: 'Thông tin hai nhà' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'timeline', label: 'Lịch trình' },
  { id: 'dress-code', label: 'Trang phục' },
  { id: 'album', label: 'Album ảnh cưới' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/anh-dao-hong/images/img_27.jpg',
  '/templates/anh-dao-hong/images/img_37.jpg',
  '/templates/anh-dao-hong/images/img_46.jpg',
  '/templates/anh-dao-hong/images/img_55.jpg',
  '/templates/anh-dao-hong/images/img_64.jpg',
  '/templates/anh-dao-hong/images/img_73.jpg',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '09:00', title: 'Lễ Thành Hôn', desc: 'Nghi thức trao duyên cử hành trang trọng tại tư gia' },
  { time: '17:30', title: 'Đón tiếp khách quý', desc: 'Đón chào quan viên hai họ và bạn bè tại sảnh tiệc' },
  { time: '18:30', title: 'Khai tiệc mừng', desc: 'Cô dâu chú rể bước vào lễ đường trong giai điệu lãng mạn' },
  { time: '18:45', title: 'Rót rượu & Cắt bánh', desc: 'Nâng ly chúc mừng ngày thành đôi trọn vẹn hạnh phúc' },
  { time: '20:30', title: 'Giao lưu & Chụp hình', desc: 'Lưu giữ những khoảnh khắc ngọt ngào cùng người thân' },
];

const DRESS_CODES = [
  { color: '#C96868', label: 'Hồng Đào' },
  { color: '#FAD4D4', label: 'Hồng Phấn' },
  { color: '#FFFFFF', label: 'Trắng Kem' },
  { color: '#E8D5C4', label: 'Tone Be' },
];

/**
 * Giao diện mẫu thiệp Anh Đào - Hồng:
 * - Phong cách lãng mạn ngọt ngào với cành hoa anh đào bung nở tinh khôi và sắc hồng dịu dàng.
 * - Tông màu hồng anh đào (#C96868, #AE4C51), nền trắng ngọc pha hồng phấn (#FFF8F8, #FFFFFF), chữ nâu đỏ quý phái (#4A1D24).
 * - Hiệu ứng cành hoa đung đưa adh-sway, chữ viết tay nghệ thuật adh-write, khung ảnh polaroid xoay nghiêng duyên dáng.
 */
export function AnhDaoHongTemplate({
  payload,
  guestName,
  preferredSide,
}: AnhDaoHongTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const copy = resolveWeddingCopy(wedding);
  const timelineItems = copy.timelineItems(
    WEDDING_TIMELINE_ITEMS.map((item) => ({ time: item.time, title: item.title, description: item.desc })),
  );
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);
  const customStoryText = copy.overrides.love_story_text?.trim() || '';

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  const sakuraBranchImage = '/templates/anh-dao-hong/images/img_18.webp';
  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/anh-dao-hong/images/img_27.jpg',
  );

  const albumImages = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    wedding.album_urls ?? [],
    DEFAULT_ALBUM_PHOTOS,
  );

  const endingPhoto: string =
    albumImages[albumImages.length - 1] ||
    heroImage;

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <AnhDaoHongSakuraCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={heroImage}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#FFF8F8] text-[#4A1D24] shadow-2xl selection:bg-[#C96868] selection:text-white">
            
            {/* Style & Animation nội tại của mẫu Anh Đào - Hồng */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes adh-rise { 0% { opacity: 0; transform: translateY(24px); filter: blur(4px); } 100% { opacity: 1; transform: translateY(0); filter: blur(0); } }
              @keyframes adh-write { 0% { opacity: 0; clip-path: inset(0 100% 0 0); transform: translateX(-8px); } 100% { opacity: 1; clip-path: inset(-20% -10% -20% 0); transform: translateX(0); } }
              @keyframes adh-polaroid { 0% { opacity: 0; transform: translateY(40px) rotate(-14deg) scale(.9); } 70% { opacity: 1; transform: translateY(-4px) rotate(7deg) scale(1.01); } 100% { opacity: 1; transform: translateY(0) rotate(5deg) scale(1); } }
              @keyframes adh-sway { 0%, 100% { rotate: 0deg; } 50% { rotate: 2.5deg; } }
              @keyframes adh-fall {
                0% { transform: translateY(-5vh) translateX(0) rotate(0deg); opacity: 0; }
                10% { opacity: 0.6; }
                50% { transform: translateY(50vh) translateX(25px) rotate(180deg); opacity: 0.7; }
                90% { opacity: 0.5; }
                100% { transform: translateY(105vh) translateX(0) rotate(360deg); opacity: 0; }
              }
              
              .adh-branch { animation: adh-rise 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards, adh-sway 8s ease-in-out 1.4s infinite; }
              .adh-rise { animation: adh-rise 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .adh-write { animation: adh-write 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .adh-polaroid { animation: adh-polaroid 1.3s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              
              .adh-btn { position: relative; isolation: isolate; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; }
              .adh-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(201, 104, 104, 0.35); }
              .adh-btn:active { transform: scale(.96); }
            ` }} />

            {/* ==================== 1. BÌA THIỆP / HERO SECTION (ANH ĐÀO HỒNG) ==================== */}
            <section id="cover" className="relative isolate overflow-hidden pt-8 pb-12 px-6 border-b border-[#F5DADA] bg-gradient-to-b from-white via-[#FFF8F8] to-[#FFF8F8]">
              
              {/* Cành hoa anh đào bung nở ở góc trên */}
              <div className="pointer-events-none absolute -top-6 -right-10 w-[80%] max-w-[380px] z-20">
                <Image
                  src={sakuraBranchImage}
                  alt="Cành hoa anh đào bung nở"
                  width={600}
                  height={600}
                  priority
                  className="adh-branch w-full h-auto object-contain drop-shadow-sm"
                />
              </div>

              <div className="relative z-10 max-w-[420px] mx-auto text-left">
                
                {/* Lời đề tặng đầu thiệp */}
                <div className="adh-rise mb-6">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] uppercase font-bold tracking-[0.25em] bg-[#C96868]/10 text-[#C96868] border border-[#C96868]/20">
                    {copy.title('save_the_date', 'SAVE THE DATE')}
                  </span>
                  <div className="mt-2 text-xs tracking-[0.2em] text-[#8C5E64] uppercase font-semibold">
                    <span>{primaryEvent.ceremony_name?.toUpperCase() || 'THE WEDDING OF'}</span> · <span>{primaryEvent.solar_date}</span>
                  </div>
                </div>

                {/* Tên cô dâu chú rể Typography nghệ thuật */}
                <div className="my-6 space-y-1">
                  <h1 className="adh-write font-serif text-[38px] sm:text-[46px] font-bold text-[#4A1D24] leading-none tracking-tight">
                    {groomFullName || groomShortName}
                  </h1>
                  <div className="flex items-center gap-3 my-2 text-xl font-serif italic text-[#C96868]">
                    <span className="h-px w-8 bg-[#C96868]/30" />
                    <span>&amp;</span>
                    <span className="h-px w-8 bg-[#C96868]/30" />
                  </div>
                  <h1 className="adh-write font-serif text-[38px] sm:text-[46px] font-bold text-[#C96868] leading-none tracking-tight">
                    {brideFullName || brideShortName}
                  </h1>
                </div>

                {/* Khung ảnh cưới phong cách Polaroid xoay nhẹ 5 độ */}
                <div className="adh-polaroid relative mt-8 mb-6 mx-auto w-[88%] aspect-[3/3.8] bg-white p-3 pb-8 rounded-xl shadow-[0_18px_36px_rgba(201,104,104,0.18)] border border-[#F5DADA] rotate-[4deg]">
                  <div className="relative w-full h-full overflow-hidden rounded-lg">
                    <Image
                      src={heroImage}
                      alt={`${groomFullName} & ${brideFullName}`}
                      fill
                      priority
                      sizes="(max-width: 500px) 100vw, 450px"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="absolute bottom-2.5 inset-x-0 text-center">
                    <p className="font-serif text-xs text-[#8C5E64] tracking-widest uppercase">
                      Forever Love · {primaryEvent.solar_date}
                    </p>
                  </div>
                </div>

                {/* Khách mời cá nhân hóa */}
                {resolvedGuestName && (
                  <div className="p-3.5 rounded-xl border border-[#C96868]/20 bg-white/90 backdrop-blur-sm text-center shadow-sm">
                    <span className="text-[11px] uppercase tracking-wider text-[#8C5E64] font-medium">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </span>
                    <p className="font-serif text-base font-bold text-[#C96868] mt-0.5">{resolvedGuestName}</p>
                  </div>
                )}

                {/* Nút hành động nhanh */}
                <div className="mt-6 flex items-center justify-center gap-3 text-xs">
                  <a
                    href="#events"
                    className="adh-btn rounded-full bg-[#C96868] px-6 py-2.5 font-medium text-white shadow-sm hover:bg-[#B55757]"
                  >
                    Sự kiện cưới
                  </a>
                  <a
                    href="#gift"
                    className="adh-btn rounded-full bg-white px-6 py-2.5 font-medium text-[#C96868] border border-[#C96868]/30 shadow-sm hover:bg-[#FFF8F8]"
                  >
                    Gửi mừng cưới
                  </a>
                </div>

              </div>
            </section>

            {/* ==================== 2. LỜI NGỎ & THÔNG TIN HAI NHÀ ==================== */}
            <section id="letter" className="py-12 px-6 bg-white border-b border-[#F5DADA]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="mx-auto max-w-sm text-center">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                  LỜI NGỎ YÊU THƯƠNG
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#4A1D24]">
                  {primaryEvent.ceremony_name || 'Lễ Thành Hôn'}
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#C96868]/40" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#8C5E64] italic font-serif">
                  {copy.quote(
                    '“Tình yêu như những đóa hoa anh đào trong nắng sớm, ngọt ngào, tinh khôi và trọn vẹn. Chúng tôi vô cùng hạnh phúc được chia sẻ niềm vui trong ngày trọng đại này cùng quý khách.”',
                  )}
                </p>
              </ScrollReveal>

              {/* Thông tin phụ mẫu hai họ */}
              <div id="family-info" className="mt-8 grid grid-cols-2 gap-3 text-left">
                {/* Nhà Trai */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="p-4 rounded-xl bg-[#FFF8F8] border border-[#F5DADA] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#4A1D24]">{groomFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#C96868] mt-0.5">Nhà Trai</p>
                  <div className="mt-2 text-xs text-[#8C5E64] space-y-0.5">
                    <p>{wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.groom_info.family_address && (
                      <p className="text-[11px] text-[#AE4C51] pt-1">{wedding.groom_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>

                {/* Nhà Gái */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="p-4 rounded-xl bg-[#FFF8F8] border border-[#F5DADA] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#C96868]">{brideFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#C96868] mt-0.5">Nhà Gái</p>
                  <div className="mt-2 text-xs text-[#8C5E64] space-y-0.5">
                    <p>{wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.bride_info.family_address && (
                      <p className="text-[11px] text-[#AE4C51] pt-1">{wedding.bride_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* ==================== 3. LỊCH CƯỚI & ĐẾM NGƯỢC ==================== */}
            <section id="calendar" className="py-12 px-6 bg-[#FFF8F8] border-b border-[#F5DADA] text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                  SAVE OUR DATE
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#4A1D24]">
                  Lịch Cưới &amp; Đếm Ngược
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#C96868]/40" />
              </ScrollReveal>

              <div className="mt-6 space-y-4 max-w-sm mx-auto">
                {sections.countdown && (
                  <div className="p-4 rounded-2xl bg-white border border-[#F5DADA] shadow-sm">
                    <CountdownTimer
                      solarDate={primaryEvent.solar_date}
                      timeRange={primaryEvent.time_range}
                      ceremonyLabel={primaryEvent.ceremony_name}
                      theme={theme}
                      styleCategory={template.style_category}
                      revealOnScroll
                      revealReady={isIntroReady}
                    />
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-white border border-[#F5DADA] shadow-sm">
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
              </div>
            </section>

            {/* ==================== 4. SỰ KIỆN CƯỚI & BẢN ĐỒ ==================== */}
            <section id="events" className="py-12 px-6 bg-white border-b border-[#F5DADA]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                  THÔNG TIN TIỆC CƯỚI
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#4A1D24]">
                  Thời Gian &amp; Địa Điểm
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#C96868]/40" />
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

            {/* ==================== CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) ==================== */}
            {sections.love_story && customStoryText && (
              <section className="py-10 px-6 bg-[#FFF8F8] border-b border-[#F5DADA] text-center">
                <div className="mx-auto max-w-sm">
                  <h2 className="font-serif text-2xl font-bold text-[#4A1D24]">
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#8C5E64]">{customStoryText}</p>
                </div>
              </section>
            )}

            {/* ==================== 5. LỊCH TRÌNH NGÀY CƯỚI ==================== */}
            {sections.timeline && (
              <section id="timeline" className="py-12 px-6 bg-[#FFF8F8] border-b border-[#F5DADA]">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                    WEDDING SCHEDULE
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#4A1D24]">
                    {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#C96868]/40" />
                </ScrollReveal>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#C96868]/20">
                  {timelineItems.map((item, idx) => (
                    <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative pl-3">
                      <span className="absolute -left-[19px] top-1.5 w-3 h-3 rounded-full border-2 border-white bg-[#C96868] shadow" />
                      <div className="p-3.5 rounded-xl bg-white border border-[#F5DADA] shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#4A1D24]">
                            {item.title}
                          </span>
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FFF8F8] text-[#C96868] border border-[#F5DADA]">
                            {item.time}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs text-[#8C5E64] leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* ==================== 6. TRANG PHỤC DỰ TIỆC (DRESS CODE) ==================== */}
            {sections.dresscode && (
              <section id="dress-code" className="py-10 px-6 bg-white border-b border-[#F5DADA] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                    DRESS CODE
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-bold text-[#4A1D24]">
                    {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#8C5E64] max-w-xs mx-auto">
                    {copy.dresscodeNote(
                      'Để tạo nên những bức ảnh kỷ niệm ngọt ngào và rạng rỡ, quý khách có thể ưu tiên các tông màu sau:',
                    )}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-5">
                    {dresscodeSwatches.map((dc, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <div
                          className="w-9 h-9 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: dc.color }}
                        />
                        <span className="text-[11px] font-medium text-[#4A1D24]">{dc.label}</span>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* ==================== 7. ALBUM ẢNH CƯỚI NGHỆ THUẬT ==================== */}
            {sections.album && (
              <section id="album" className="py-12 px-4 sm:px-6 bg-[#FFF8F8] border-b border-[#F5DADA] text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                    MEMORIES &amp; GALLERY
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#4A1D24]">
                    {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#C96868]/40" />
                </ScrollReveal>

                <div className="grid grid-cols-3 gap-2">
                  {albumImages.map((url, index) => (
                    <ScrollReveal
                      key={index}
                      ready={isIntroReady}
                      delayMs={(index % 3) * 80}
                      variant="scale-pop"
                      className={index === 0 ? 'col-span-2 row-span-2' : ''}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedPhotoIndex(index)}
                        className={`relative w-full overflow-hidden rounded-lg bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#C96868] transition-transform active:scale-95 ${
                          index === 0 ? 'h-full aspect-[3/3.8]' : 'aspect-[3/4]'
                        }`}
                      >
                        <Image
                          src={url}
                          alt={`Ảnh cưới ${index + 1}`}
                          fill
                          sizes="(max-width: 500px) 33vw, 160px"
                          className="object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </button>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* Video kỷ niệm */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* ==================== 8. HỘP MỪNG CƯỚI TRỰC TUYẾN ==================== */}
            {sections.bank_qr && (
              <section id="gift" className="py-12 px-6 bg-white border-b border-[#F5DADA] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="max-w-sm mx-auto space-y-3">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#C96868] font-semibold">
                    WEDDING GIFT
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#4A1D24]">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs text-[#8C5E64] leading-relaxed">
                    Sự hiện diện và lời chúc phúc của quý khách là món quà trân quý nhất đối với chúng tôi.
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

            {/* ==================== 9. SỔ LƯU BÚT & XÁC NHẬN THAM DỰ (RSVP) ==================== */}
            {sections.rsvp && (
              <section id="rsvp" className="py-12 px-6 bg-[#FFF8F8] border-b border-[#F5DADA]">
                <RsvpWishSection
                  weddingId={wedding.id}
                  initialWishes={wishes}
                  initialPagination={wishes_pagination}
                  defaultGuestName={resolvedGuestName}
                  defaultEventSide={resolvedSide ?? 'both'}
                  canSubmit={sections.can_submit_rsvp}
                  theme={theme}
                  styleCategory={template.style_category}
                  sectionTitle="Sổ Lưu Bút & Xác Nhận Tham Dự"
                  revealOnScroll
                  revealReady={isIntroReady}
                />
              </section>
            )}

            {/* ==================== 10. LỜI CẢM ƠN (THANK YOU) ==================== */}
            <footer className="relative px-6 py-12 text-center bg-gradient-to-b from-[#FFF8F8] via-white to-white">
              <div className="max-w-sm mx-auto space-y-4">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto rounded-xl overflow-hidden shadow-md border-2 border-[#F5DADA]">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn từ cô dâu chú rể"
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3 className="font-serif text-2xl font-bold text-[#C96868]">
                    {copy.title('thank_you', 'Chân Thành Cảm Ơn')}
                  </h3>
                  <div className="mx-auto w-10 h-px bg-[#C96868]" />
                  <p className="text-xs text-[#8C5E64] leading-relaxed max-w-xs mx-auto">
                    {copy.thankYou(
                      'Cảm ơn quý khách đã luôn yêu thương, đồng hành và hiện diện cùng chúng tôi trong ngày khởi đầu cho một hành trình hạnh phúc mới.',
                    )}
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#C96868] pt-2">
                    {groomShortName} &amp; {brideShortName}
                  </p>
                </ScrollReveal>
              </div>
            </footer>

            {/* Lightbox xem ảnh lớn */}
            {selectedPhotoIndex !== null && (
              <div
                role="dialog"
                aria-modal="true"
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                onClick={() => setSelectedPhotoIndex(null)}
              >
                <div className="relative max-h-[85vh] max-w-[90vw] aspect-[3/4]">
                  <Image
                    src={albumImages[selectedPhotoIndex]!}
                    alt="Ảnh cưới xem lớn"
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
