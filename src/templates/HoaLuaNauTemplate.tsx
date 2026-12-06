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
import { HoaLuaNauSilkCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface HoaLuaNauTemplateProps {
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
  '/templates/hoa-lua-nau/images/img_9.webp',
  '/templates/hoa-lua-nau/images/img_18.webp',
  '/templates/hoa-lua-nau/images/img_36.webp',
  '/templates/hoa-lua-nau/images/img_45.webp',
  '/templates/hoa-lua-nau/images/img_54.webp',
  '/templates/hoa-lua-nau/images/img_27.webp',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '17:30', title: 'Đón tiếp khách mời', desc: 'Đón chào quan viên hai họ và các vị khách quý tại sảnh tiệc' },
  { time: '18:30', title: 'Cử hành hôn lễ', desc: 'Nghi thức bắt đầu, trao nhẫn cưới và hẹn ước trọn đời' },
  { time: '18:45', title: 'Rót rượu & Cắt bánh', desc: 'Nâng ly chúc mừng hạnh phúc trăm năm của đôi uyên ương' },
  { time: '19:00', title: 'Khai tiệc mừng', desc: 'Thưởng thức tiệc cưới ấm cúng trong không gian lãng mạn' },
  { time: '21:00', title: 'Tiễn khách & Chụp ảnh', desc: 'Chụp hình kỷ niệm và gửi lời tri ân sâu sắc đến quý khách' },
];

const DRESS_CODES = [
  { color: '#7A4A33', label: 'Nâu Trầm' },
  { color: '#996247', label: 'Nâu Ấm' },
  { color: '#FAF3EA', label: 'Trắng Kem' },
  { color: '#D2B48C', label: 'Tone Be' },
];

/**
 * Giao diện mẫu thiệp Hoa Lụa - Nâu:
 * - Phong cách thiết kế mềm mại, tinh tế với dải lụa nâu óng ả uốn lượn kết hợp hoa lụa thanh tao.
 * - Tông màu nâu ấm thượng lưu (#7A4A33, #996247), nền kem be nhung lụa (#FAF3EA, #FFFFFF), chữ nâu thẫm cổ điển (#3E271D).
 * - Hiệu ứng lụa đung đưa hln-sway, chữ typography viết tay nghệ thuật hln-write, layout tạp chí sang trọng.
 */
export function HoaLuaNauTemplate({
  payload,
  guestName,
  preferredSide,
}: HoaLuaNauTemplateProps) {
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

  const ribbonBannerImage = '/templates/hoa-lua-nau/images/img_27.webp';
  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/hoa-lua-nau/images/img_9.webp',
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
        <HoaLuaNauSilkCover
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
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#FAF3EA] text-[#3E271D] shadow-2xl selection:bg-[#7A4A33] selection:text-white">
            
            {/* Style & Animation nội tại của mẫu Hoa Lụa - Nâu */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes hln-rise { 0% { opacity: 0; transform: translateY(24px); filter: blur(4px); } 100% { opacity: 1; transform: translateY(0); filter: blur(0); } }
              @keyframes hln-write { 0% { opacity: 0; clip-path: inset(0 100% 0 0); transform: translateX(-6px); } 100% { opacity: 1; clip-path: inset(0 -10% 0 0); transform: translateX(0); } }
              @keyframes hln-bloom { 0% { opacity: 0; transform: translateX(14%) rotate(6deg) scale(.94); } 100% { opacity: 1; transform: translateX(0) rotate(0) scale(1); } }
              @keyframes hln-sway { 0%, 100% { rotate: 0deg; } 50% { rotate: -1.8deg; } }
              @keyframes hln-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
              @keyframes hln-heartbeat { 0%, 100% { transform: scale(1); } 15% { transform: scale(1.14); } 30% { transform: scale(1); } 45% { transform: scale(1.08); } }
              @keyframes hln-shine { 0% { background-position: 160% 0; } 55%, 100% { background-position: -60% 0; } }
              
              .hln-hero-ribbon { animation: hln-bloom 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards, hln-sway 8s ease-in-out 1.4s infinite; }
              .hln-rise { animation: hln-rise 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .hln-write { animation: hln-write 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
              .hln-float { animation: hln-float 6s ease-in-out infinite; }
              .hln-heartbeat { animation: hln-heartbeat 2s ease-in-out infinite; }
              
              .hln-btn { position: relative; isolation: isolate; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; }
              .hln-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(122,74,51,.32); }
              .hln-btn:active { transform: scale(.96); }
              .hln-btn::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(100deg, transparent 35%, rgba(255,255,255,.35) 50%, transparent 65%) no-repeat; background-size: 250% 100%; animation: hln-shine 3.4s ease-in-out infinite; pointer-events: none; }
            ` }} />

            {/* ==================== 1. BÌA THIỆP / HERO SECTION (HOA LỤA NÂU) ==================== */}
            <section id="cover" className="relative isolate overflow-hidden pt-10 pb-12 px-6 border-b border-[#E8DBCF] bg-gradient-to-b from-[#FFFDF9] via-[#FAF3EA] to-[#FAF3EA]">
              
              {/* Dải lụa nâu óng ả vắt góc trên bên phải */}
              <div className="pointer-events-none absolute -top-4 -right-12 w-[85%] max-w-[420px] z-20">
                <Image
                  src={ribbonBannerImage}
                  alt="Dải hoa lụa nâu óng ả"
                  width={600}
                  height={600}
                  priority
                  className="hln-hero-ribbon w-full h-auto object-contain drop-shadow-md"
                />
              </div>

              <div className="relative z-10 max-w-[420px] mx-auto text-left">
                
                {/* Lời đề tặng & Tiêu đề đầu thiệp */}
                <div className="hln-rise mb-6">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] uppercase font-bold tracking-[0.25em] bg-[#996247]/10 text-[#7A4A33] border border-[#996247]/20">
                    THE WEDDING OF
                  </span>
                  <div className="mt-2 text-xs tracking-[0.2em] text-[#996247] uppercase font-semibold">
                    <span>{copy.title('save_the_date', 'SAVE THE DATE')}</span> · <span>{primaryEvent.solar_date}</span>
                  </div>
                </div>

                {/* Tên cô dâu chú rể Typography nghệ thuật */}
                <div className="my-6 space-y-1">
                  <h1 className="hln-write font-serif text-[38px] sm:text-[46px] font-bold text-[#3E271D] leading-none tracking-tight">
                    {groomFullName || groomShortName}
                  </h1>
                  <div className="flex items-center gap-3 my-2 text-xl font-serif italic text-[#996247]">
                    <span className="h-px w-8 bg-[#996247]/30" />
                    <span>&amp;</span>
                    <span className="h-px w-8 bg-[#996247]/30" />
                  </div>
                  <h1 className="hln-write font-serif text-[38px] sm:text-[46px] font-bold text-[#7A4A33] leading-none tracking-tight">
                    {brideFullName || brideShortName}
                  </h1>
                </div>

                {/* Khung ảnh cưới chính với viền lụa mềm mại */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={120} variant="scale-pop" className="relative mt-8 mb-6 aspect-[3/4] w-full rounded-2xl overflow-hidden shadow-xl border-4 border-white">
                  <Image
                    src={heroImage}
                    alt={`${groomFullName} & ${brideFullName}`}
                    fill
                    priority
                    sizes="(max-width: 500px) 100vw, 500px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 inset-x-0 text-center text-white">
                    <p className="font-serif text-sm tracking-widest uppercase opacity-90">
                      {primaryEvent.solar_date}
                    </p>
                  </div>
                </ScrollReveal>

                {/* Khách mời cá nhân hóa */}
                {resolvedGuestName && (
                  <div className="p-3.5 rounded-xl border border-[#996247]/20 bg-white/80 backdrop-blur-sm text-center shadow-sm">
                    <span className="text-[11px] uppercase tracking-wider text-[#996247] font-medium">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </span>
                    <p className="font-serif text-base font-bold text-[#7A4A33] mt-0.5">{resolvedGuestName}</p>
                  </div>
                )}

                {/* Nút hành động nhanh */}
                <div className="mt-6 flex items-center justify-center gap-3 text-xs">
                  <a
                    href="#events"
                    className="hln-btn rounded-full bg-[#7A4A33] px-6 py-2.5 font-medium text-white shadow-sm"
                  >
                    Sự kiện cưới
                  </a>
                  <a
                    href="#gift"
                    className="hln-btn rounded-full bg-white px-6 py-2.5 font-medium text-[#7A4A33] border border-[#996247]/30 shadow-sm"
                  >
                    Gửi mừng cưới
                  </a>
                </div>

              </div>
            </section>

            {/* ==================== 2. LỜI NGỎ & THÔNG TIN HAI NHÀ ==================== */}
            <section id="letter" className="py-12 px-6 bg-white border-b border-[#E8DBCF]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="mx-auto max-w-sm text-center">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                  LỜI NGỎ YÊU THƯƠNG
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#3E271D]">
                  {primaryEvent.ceremony_name || 'Lễ Thành Hôn'}
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#996247]/40" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#6E4E40] italic font-serif">
                  {copy.quote(
                    '“Như đóa hoa lụa dịu êm vẹn nguyên theo năm tháng, tình yêu của chúng tôi đơm hoa kết trái từ những sẻ chia chân thành nhất. Trân trọng kính mời quý khách đến chung vui và chứng kiến thời khắc thiêng liêng này.”',
                  )}
                </p>
              </ScrollReveal>

              {/* Thông tin phụ mẫu hai họ */}
              <div id="family-info" className="mt-8 grid grid-cols-2 gap-3 text-left">
                {/* Nhà Trai */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="p-4 rounded-xl bg-[#FAF3EA] border border-[#E8DBCF] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#3E271D]">{groomFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#7A4A33] mt-0.5">Nhà Trai</p>
                  <div className="mt-2 text-xs text-[#6E4E40] space-y-0.5">
                    <p>{wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.groom_info.family_address && (
                      <p className="text-[11px] text-[#996247] pt-1">{wedding.groom_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>

                {/* Nhà Gái */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="p-4 rounded-xl bg-[#FAF3EA] border border-[#E8DBCF] shadow-sm">
                  <p className="font-serif font-bold text-base text-[#7A4A33]">{brideFullName}</p>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#7A4A33] mt-0.5">Nhà Gái</p>
                  <div className="mt-2 text-xs text-[#6E4E40] space-y-0.5">
                    <p>{wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ông: Thân phụ'}</p>
                    <p>{wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Bà: Thân mẫu'}</p>
                    {wedding.bride_info.family_address && (
                      <p className="text-[11px] text-[#996247] pt-1">{wedding.bride_info.family_address}</p>
                    )}
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* ==================== 3. LỊCH CƯỚI & ĐẾM NGƯỢC ==================== */}
            <section id="calendar" className="py-12 px-6 bg-[#FAF3EA] border-b border-[#E8DBCF] text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                  SAVE OUR DATE
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#3E271D]">
                  Lịch Cưới &amp; Đếm Ngược
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#996247]/40" />
              </ScrollReveal>

              <div className="mt-6 space-y-4 max-w-sm mx-auto">
                {sections.countdown && (
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DBCF] shadow-sm">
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

                <div className="p-4 rounded-2xl bg-white border border-[#E8DBCF] shadow-sm">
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
            <section id="events" className="py-12 px-6 bg-white border-b border-[#E8DBCF]">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                  THÔNG TIN TIỆC CƯỚI
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#3E271D]">
                  Thời Gian &amp; Địa Điểm
                </h2>
                <div className="mx-auto my-3 w-10 h-px bg-[#996247]/40" />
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

            {/* ==================== 5. LỊCH TRÌNH NGÀY CƯỚI ==================== */}
            {/* ==================== CÂU CHUYỆN TÌNH YÊU (KHI TÙY CHỈNH) ==================== */}
            {sections.love_story && customStoryText && (
              <section className="py-10 px-6 bg-[#FAF3EA] border-b border-[#E8DBCF] text-center">
                <div className="mx-auto max-w-sm">
                  <h2 className="font-serif text-2xl font-bold text-[#3E271D]">
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#6E4E40]">{customStoryText}</p>
                </div>
              </section>
            )}

            {sections.timeline && (
              <section id="timeline" className="py-12 px-6 bg-[#FAF3EA] border-b border-[#E8DBCF]">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                    WEDDING SCHEDULE
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#3E271D]">
                    {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#996247]/40" />
                </ScrollReveal>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#7A4A33]/20">
                  {timelineItems.map((item, idx) => (
                    <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative pl-3">
                      <span className="absolute -left-[19px] top-1.5 w-3 h-3 rounded-full border-2 border-white bg-[#7A4A33] shadow" />
                      <div className="p-3.5 rounded-xl bg-white border border-[#E8DBCF] shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm text-[#3E271D]">
                            {item.title}
                          </span>
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FAF3EA] text-[#7A4A33] border border-[#E8DBCF]">
                            {item.time}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs text-[#6E4E40] leading-relaxed">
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
              <section id="dress-code" className="py-10 px-6 bg-white border-b border-[#E8DBCF] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                    DRESS CODE
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-bold text-[#3E271D]">
                    {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                  </h2>
                  <p className="mt-1.5 text-xs text-[#6E4E40] max-w-xs mx-auto">
                    {copy.dresscodeNote(
                      'Để tạo nên những bức ảnh kỷ niệm đồng điệu và đẹp mắt, quý khách có thể ưu tiên các tông màu dưới đây:',
                    )}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-5">
                    {dresscodeSwatches.map((dc, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <div
                          className="w-9 h-9 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: dc.color }}
                        />
                        <span className="text-[11px] font-medium text-[#3E271D]">{dc.label}</span>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* ==================== 7. ALBUM ẢNH CƯỚI NGHỆ THUẬT ==================== */}
            {sections.album && (
              <section id="album" className="py-12 px-4 sm:px-6 bg-[#FAF3EA] border-b border-[#E8DBCF] text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                    MEMORIES &amp; GALLERY
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#3E271D]">
                    {copy.title('album', 'Khoảnh Khắc Kỷ Niệm')}
                  </h2>
                  <div className="mx-auto my-3 w-10 h-px bg-[#996247]/40" />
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
                        className={`relative w-full overflow-hidden rounded-lg bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#7A4A33] transition-transform active:scale-95 ${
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
              <section id="gift" className="py-12 px-6 bg-white border-b border-[#E8DBCF] text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="max-w-sm mx-auto space-y-3">
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A4A33] font-semibold">
                    WEDDING GIFT
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#3E271D]">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs text-[#6E4E40] leading-relaxed">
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
              <section id="rsvp" className="py-12 px-6 bg-[#FAF3EA] border-b border-[#E8DBCF]">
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
            <footer className="relative px-6 py-12 text-center bg-gradient-to-b from-[#FAF3EA] via-white to-white">
              <div className="max-w-sm mx-auto space-y-4">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-32 h-44 mx-auto rounded-xl overflow-hidden shadow-md border-2 border-[#E8DBCF]">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn từ cô dâu chú rể"
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </ScrollReveal>
                <ScrollReveal ready={isIntroReady} variant="text-reveal">
                  <h3 className="font-serif text-2xl font-bold text-[#7A4A33]">
                    {copy.title('thank_you', 'Chân Thành Cảm Ơn')}
                  </h3>
                  <div className="mx-auto w-10 h-px bg-[#7A4A33]" />
                  <p className="text-xs text-[#6E4E40] leading-relaxed max-w-xs mx-auto">
                    {copy.thankYou(
                      'Cảm ơn quý khách đã luôn yêu thương, đồng hành và hiện diện cùng chúng tôi trong ngày khởi đầu cho một hành trình hạnh phúc mới.',
                    )}
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#7A4A33] pt-2">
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
