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
import { ToDuyenXanhLilyCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface ToDuyenXanhTemplateProps {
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
  '/templates/to-duyen-xanh/images/img_36.jpg',
  '/templates/to-duyen-xanh/images/img_45.jpg',
  '/templates/to-duyen-xanh/images/img_54.webp',
  '/templates/to-duyen-xanh/images/img_63.webp',
  '/templates/to-duyen-xanh/images/img_72.webp',
  '/templates/to-duyen-xanh/images/img_81.webp',
  '/templates/to-duyen-xanh/images/img_90.webp',
  '/templates/to-duyen-xanh/images/img_99.webp',
  '/templates/to-duyen-xanh/images/img_108.webp',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '17:30', title: 'Đón khách', desc: 'Đón tiếp quan viên hai họ và bạn bè thân hữu tại sảnh tiệc' },
  { time: '18:30', title: 'Khai tiệc', desc: 'Nghi thức bắt đầu, cô dâu chú rể bước vào lễ đường' },
  { time: '18:45', title: 'Rót rượu & Cắt bánh', desc: 'Nâng ly chúc mừng hạnh phúc trăm năm của đôi uyên ương' },
  { time: '19:00', title: 'Phục vụ món chính', desc: 'Thưởng thức tiệc cưới ấm cúng cùng âm nhạc lãng mạn' },
  { time: '21:00', title: 'Kết thúc tiệc', desc: 'Chụp ảnh lưu niệm và gửi lời cảm ơn quý khách' },
];

const DRESS_CODES = [
  { color: '#5E813C', label: 'Xanh Rêu' },
  { color: '#A9BE86', label: 'Xanh Nhạt' },
  { color: '#FAF4EE', label: 'Trắng Ngà' },
  { color: '#C5D3A0', label: 'Tone Be' },
];

/**
 * Giao diện mẫu thiệp Tơ Duyên - Xanh:
 * - Phong cách tạp chí thời trang hiện đại với dải lụa xanh rêu uốn lượn và hoa rum trắng ngà.
 * - Tông màu xanh rêu thanh lịch (#5E813C), nền trắng ngà trang nhã (#FAF9F5), chữ xanh rêu sâu thẳm (#1A3500).
 * - Hiệu ứng cánh hoa rum & lá xanh rơi nhẹ nhàng, typography lớn ấn tượng phong cách editorial.
 */
export function ToDuyenXanhTemplate({
  payload,
  guestName,
  preferredSide,
}: ToDuyenXanhTemplateProps) {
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

  const albumImages = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    wedding.album_urls ?? [],
    DEFAULT_ALBUM_PHOTOS,
  );
  const heroImage1 = albumImages[0] || '/templates/to-duyen-xanh/images/img_36.jpg';
  const heroImage2 = albumImages[1] || '/templates/to-duyen-xanh/images/img_45.jpg';
  const lilyBannerImage = '/templates/to-duyen-xanh/images/img_18.webp';

  const endingPhoto: string =
    albumImages[albumImages.length - 1] ||
    heroImage1;

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <ToDuyenXanhLilyCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          photoUrl1={heroImage1}
          photoUrl2={heroImage2}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#FFFFFF] text-[#1A3500] shadow-2xl selection:bg-[#E2EBD2] selection:text-[#1A3500]">
            
            {/* Style & Animation nội tại của mẫu Tơ Duyên - Xanh */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes tdx-fade-up { 0% { opacity: 0; transform: translateY(26px); } 100% { opacity: 1; transform: translateY(0); } }
              @keyframes tdx-photo-drop { 0% { opacity: 0; transform: translateY(-46px) scale(0.9); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
              @keyframes tdx-name-left { 0% { opacity: 0; transform: translateX(-44px); filter: blur(4px); } 100% { opacity: 1; transform: translateX(0); filter: blur(0); } }
              @keyframes tdx-name-right { 0% { opacity: 0; transform: translateX(44px); filter: blur(4px); } 100% { opacity: 1; transform: translateX(0); filter: blur(0); } }
              @keyframes tdx-amp-in { 0% { opacity: 0; transform: translate(-50%, -50%) scale(0.55) rotate(-12deg); } 100% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(0deg); } }
              @keyframes tdx-lily-in { 0% { opacity: 0; transform: translate(30px, -30px) scale(0.85); } 100% { opacity: 1; transform: translate(0, 0) scale(1); } }
              @keyframes tdx-sway { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
              @keyframes tdx-fall {
                0% { transform: translateY(-5vh) translateX(0) rotate(0deg); opacity: 0; }
                10% { opacity: 0.6; }
                50% { transform: translateY(50vh) translateX(25px) rotate(180deg); opacity: 0.7; }
                90% { opacity: 0.5; }
                100% { transform: translateY(105vh) translateX(0) rotate(360deg); opacity: 0; }
              }
              .tdx-hero-item { animation: tdx-fade-up 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .tdx-photo-l { animation: tdx-photo-drop 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .tdx-photo-r { animation: tdx-photo-drop 1.4s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards; }
              .tdx-name-l { animation: tdx-name-left 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .tdx-name-r { animation: tdx-name-right 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .tdx-amp { animation: tdx-amp-in 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .tdx-lily { animation: tdx-lily-in 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards, tdx-sway 8s ease-in-out 1.4s infinite; }
            ` }} />

            {/* ==================== 1. BÌA THIỆP / HERO SECTION (TẠP CHÍ TƠ DUYÊN) ==================== */}
            <section id="cover" className="relative isolate overflow-hidden pt-8 pb-12 px-4 sm:px-6 border-b border-[#E8EFE0]">
              
              {/* Dải lụa xanh rêu & hoa rum trắng vắt góc trên */}
              <div className="pointer-events-none absolute -top-4 -right-6 w-[65%] max-w-[340px] z-20">
                <Image
                  src={lilyBannerImage}
                  alt="Dải lụa xanh rêu và hoa rum trắng"
                  width={500}
                  height={500}
                  priority
                  className="tdx-lily w-full h-auto object-contain drop-shadow-md"
                />
              </div>

              <div className="relative mx-auto max-w-[440px] z-10">
                
                {/* Lời đề tặng & Khách mời cá nhân hóa */}
                <div className="tdx-hero-item text-center sm:text-left mb-6">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] uppercase font-semibold tracking-[0.25em] bg-[#F3F7EA] text-[#5E813C] border border-[#D4DFA0]">
                    WEDDING INVITATION
                  </span>
                  <div className="mt-3 flex items-center justify-center sm:justify-start gap-2 text-xs tracking-[0.2em] text-[#7D9663] uppercase">
                    <span>SAVE THE DATE</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5E813C]" />
                    <span className="font-semibold text-[#1A3500]">
                      {primaryEvent.solar_date}
                    </span>
                  </div>
                  {resolvedGuestName && (
                    <p className="mt-2 text-xs text-[#7D9663] italic">
                      Kính mời: <span className="font-semibold not-italic text-[#1A3500]">{resolvedGuestName}</span>
                    </p>
                  )}
                </div>

                {/* Khung 2 ảnh Polaroid / Magazine chồng lệch */}
                <div className="relative mx-auto w-full aspect-[4/3] max-w-[380px] my-6">
                  {/* Ảnh 1 - Khung lệch trái */}
                  <div className="tdx-photo-l absolute left-2 top-0 w-[54%] aspect-[178/230] bg-white p-2 rounded-lg shadow-[0_14px_30px_rgba(26,53,0,0.18)] border border-[#D4DFA0] rotate-[-4deg]">
                    <div className="relative w-full h-full overflow-hidden rounded">
                      <Image
                        src={heroImage1}
                        alt="Ảnh cưới cô dâu chú rể 1"
                        fill
                        priority
                        className="object-cover"
                        sizes="220px"
                      />
                    </div>
                  </div>

                  {/* Ảnh 2 - Khung lệch phải chồng nhẹ */}
                  <div className="tdx-photo-r absolute right-2 bottom-0 w-[52%] aspect-[178/230] bg-white p-2 rounded-lg shadow-[0_16px_32px_rgba(26,53,0,0.22)] border border-[#A9BE86] rotate-[3deg]">
                    <div className="relative w-full h-full overflow-hidden rounded">
                      <Image
                        src={heroImage2}
                        alt="Ảnh cưới cô dâu chú rể 2"
                        fill
                        priority
                        className="object-cover"
                        sizes="220px"
                      />
                    </div>
                  </div>
                </div>

                {/* Ký tự & mờ trang trí & Tên cô dâu chú rể Typography phong cách tạp chí */}
                <div className="relative mt-8 text-center pt-2 pb-4">
                  <span
                    className="tdx-amp pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 font-serif text-[140px] sm:text-[165px] font-thin leading-none select-none"
                    style={{ color: 'rgba(94, 129, 60, 0.13)' }}
                    aria-hidden="true"
                  >
                    &amp;
                  </span>
                  <div className="relative z-10 flex flex-col items-center">
                    <h1 className="tdx-name-l font-serif text-[26px] sm:text-[32px] font-bold italic tracking-wide uppercase text-[#1A3500] leading-tight">
                      {groomFullName || groomShortName}
                    </h1>
                    <span className="my-2 text-[12px] sm:text-[13px] tracking-[0.3em] uppercase text-[#7D9663] font-serif">
                      VÀ
                    </span>
                    <h1 className="tdx-name-r font-serif text-[26px] sm:text-[32px] font-bold italic tracking-wide uppercase text-[#5E813C] leading-tight">
                      {brideFullName || brideShortName}
                    </h1>
                  </div>
                </div>

                {/* Nút tác vụ nhanh */}
                <div className="mt-4 flex items-center justify-center gap-3 text-xs">
                  <a
                    href="#events"
                    className="rounded-full bg-[#5E813C] px-5 py-2 font-medium text-white shadow-sm transition hover:bg-[#4D6D2E]"
                  >
                    Sự kiện cưới
                  </a>
                  <a
                    href="#gift"
                    className="rounded-full bg-white px-5 py-2 font-medium text-[#5E813C] border border-[#D4DFA0] shadow-sm transition hover:bg-[#F3F7EA]"
                  >
                    Gửi mừng cưới
                  </a>
                </div>

              </div>
            </section>

            {/* ==================== 2. LỜI NGỎ & THÔNG TIN HAI NHÀ ==================== */}
            <section id="letter" className="py-12 px-6 bg-[#FAF9F5] border-b border-[#E8EFE0]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="mx-auto max-w-sm text-center">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                  TRÂN TRỌNG BÁO TIN
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#1A3500]">
                  {primaryEvent.ceremony_name || 'Lễ Thành Hôn'}
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#A9BE86]" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#7D9663] italic">
                  {copy.quote(
                    '“Tình yêu không chỉ là nhìn về nhau, mà là cùng nhau nhìn về một hướng. Chúng tôi hạnh phúc được đồng hành cùng nhau trên chặng đường đời phía trước.”',
                  )}
                </p>

                {resolvedGuestName && (
                  <div className="mt-5 p-3 rounded-xl border border-[#D4DFA0] bg-white inline-block w-full">
                    <span className="text-[11px] uppercase tracking-wider text-[#7D9663]">
                      {copy.heroInvite('Kính gửi đến')}
                    </span>
                    <p className="font-serif text-base font-bold text-[#5E813C] mt-0.5">{resolvedGuestName}</p>
                  </div>
                )}
              </ScrollReveal>

              {/* Thông tin phụ mẫu hai họ */}
              <div id="family-info" className="mt-8 grid grid-cols-2 gap-3 text-left">
                {/* Nhà Trai */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="p-4 rounded-xl bg-white border border-[#D4DFA0] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#1A3500]">{groomFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#5E813C] mt-0.5">Nhà Trai</p>
                  <div className="mt-2 text-xs text-[#7D9663] space-y-0.5">
                    <p>{wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.groom_info.family_address && (
                      <p className="text-[11px] text-[#A9BE86] pt-1">{wedding.groom_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>

                {/* Nhà Gái */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="p-4 rounded-xl bg-white border border-[#D4DFA0] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#5E813C]">{brideFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#5E813C] mt-0.5">Nhà Gái</p>
                  <div className="mt-2 text-xs text-[#7D9663] space-y-0.5">
                    <p>{wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.bride_info.family_address && (
                      <p className="text-[11px] text-[#A9BE86] pt-1">{wedding.bride_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* ==================== 3. LỊCH CƯỚI & ĐẾM NGƯỢC ==================== */}
            <section id="calendar" className="py-12 px-6 bg-white border-b border-[#E8EFE0] text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                  {copy.title('save_the_date', 'SAVE OUR DATE')}
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#1A3500]">
                  {copy.title('countdown', 'Cùng Đếm Ngược')}
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#A9BE86]" />
              </ScrollReveal>

              <div className="mt-6 space-y-4 max-w-sm mx-auto">
                {sections.countdown && (
                  <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#D4DFA0] shadow-sm">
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

                <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#D4DFA0] shadow-sm">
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
            <section id="events" className="py-12 px-6 bg-[#FAF9F5] border-b border-[#E8EFE0]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                  THÔNG TIN TIỆC CƯỚI
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#1A3500]">
                  Thời Gian &amp; Địa Điểm
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#A9BE86]" />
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
              <section className="py-10 px-6 bg-white border-b border-[#E8EFE0] text-center">
                <div className="mx-auto max-w-sm">
                  <h2 className="font-serif text-2xl font-bold text-[#1A3500]">
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#7D9663]">{customStoryText}</p>
                </div>
              </section>
            )}

            {/* ==================== 5. LỊCH TRÌNH NGÀY CƯỚI ==================== */}
            {sections.timeline && (
              <section id="timeline" className="py-12 px-6 bg-white border-b border-[#E8EFE0]">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                    WEDDING SCHEDULE
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#1A3500]">
                    {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#A9BE86]" />
                </ScrollReveal>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#5E813C]/20">
                  {timelineItems.map((item, idx) => (
                    <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative pl-3">
                      <span className="absolute -left-[19px] top-1.5 w-3 h-3 rounded-full border-2 border-white bg-[#5E813C] shadow" />
                      <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#D4DFA0] shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#1A3500]">
                            {item.title}
                          </span>
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F3F7EA] text-[#5E813C] border border-[#D4DFA0]">
                            {item.time}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs text-[#7D9663] leading-relaxed">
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
              <section id="dress-code" className="py-10 px-6 bg-[#FAF9F5] border-b border-[#E8EFE0] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                    DRESS CODE
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-bold text-[#1A3500]">
                    {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#7D9663] max-w-xs mx-auto">
                    {copy.dresscodeNote(
                      'Để những khung hình kỷ niệm thêm phần đồng điệu, quý khách có thể chọn trang phục theo gợi ý:',
                    )}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-5">
                    {dresscodeSwatches.map((dc, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <div
                          className="w-9 h-9 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: dc.color }}
                        />
                        <span className="text-[11px] font-medium text-[#1A3500]">{dc.label}</span>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* ==================== 7. ALBUM ẢNH CƯỚI NGHỆ THUẬT ==================== */}
            {sections.album && (
              <section id="album" className="py-12 px-4 sm:px-6 bg-white border-b border-[#E8EFE0] text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                    MEMORIES &amp; GALLERY
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#1A3500]">
                    {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#A9BE86]" />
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
                        className={`relative w-full overflow-hidden rounded-lg bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#5E813C] transition-transform active:scale-95 ${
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
              <section id="gift" className="py-12 px-6 bg-[#FAF9F5] border-b border-[#E8EFE0] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="max-w-sm mx-auto space-y-3">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#5E813C] font-semibold">
                    WEDDING GIFT
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#1A3500]">
                    Hộp Mừng Cưới
                  </h2>
                  <p className="text-xs text-[#7D9663] leading-relaxed">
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
              <section id="rsvp" className="py-12 px-6 bg-white border-b border-[#E8EFE0]">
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
            <footer className="relative px-6 py-12 text-center bg-gradient-to-b from-white via-[#FAF9F5] to-[#FAF9F5]">
              <div className="max-w-sm mx-auto space-y-4">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto rounded-xl overflow-hidden shadow-md border-2 border-[#D4DFA0]">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn từ cô dâu chú rể"
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3 className="font-serif text-2xl font-bold text-[#1A3500]">
                    {copy.title('thank_you', 'Thank You!')}
                  </h3>
                  <div className="mx-auto w-10 h-px bg-[#5E813C]" />
                  <p className="text-xs text-[#7D9663] leading-relaxed max-w-xs mx-auto">
                    {copy.thankYou(
                      'Cảm ơn quý khách đã luôn yêu thương, đồng hành và hiện diện cùng chúng tôi trong ngày khởi đầu cho một hành trình hạnh phúc mới.',
                    )}
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#5E813C] pt-2">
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
