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
import { HoangKimIiDoImperialCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface HoangKimIiDoTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa hoàng gia' },
  { id: 'announcement', label: 'Báo tin mừng' },
  { id: 'couple', label: 'Cô dâu & Chú rể' },
  { id: 'family-info', label: 'Thông tin hai nhà' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'timeline', label: 'Lịch trình' },
  { id: 'dress-code', label: 'Trang phục' },
  { id: 'album', label: 'Album ảnh cưới' },
  { id: 'gift', label: 'Hộp quà mừng' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  PHOTO_SETS.crimson.groom,
  PHOTO_SETS.crimson.bride,
  PHOTO_SETS.crimson.portraits[1],
  PHOTO_SETS.crimson.portraits[2],
  PHOTO_SETS.crimson.portraits[3],
  PHOTO_SETS.crimson.portraits[4],
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '17:00', title: 'Đón tiếp khách quý', description: 'Đón chào quan viên hai họ và bạn bè tại sảnh tiệc hoàng gia', icon: '/templates/hoang-kim-ii-do/images/asset_11.webp' },
  { time: '18:00', title: 'Khai mạc tiệc mừng', description: 'Âm nhạc vang lên, cô dâu chú rể bước vào lễ đường', icon: '/templates/hoang-kim-ii-do/images/asset_12.webp' },
  { time: '18:30', title: 'Nghi thức thành hôn', description: 'Trao nhẫn cưới nguyện ước và cắt bánh hạnh phúc', icon: '/templates/hoang-kim-ii-do/images/asset_13.webp' },
  { time: '19:00', title: 'Nâng ly chúc mừng', description: 'Khai tiệc chiêu đãi và cùng nâng ly chúc phúc', icon: '/templates/hoang-kim-ii-do/images/asset_12.webp' },
  { time: '20:30', title: 'Chụp hình kỷ niệm', description: 'Lưu lại những khoảnh khắc quý giá cùng hai nhân vật chính', icon: '/templates/hoang-kim-ii-do/images/asset_11.webp' },
];

const DRESS_CODES = [
  { color: '#6B0B14', label: 'Đỏ Hoàng Gia' },
  { color: '#D4AF37', label: 'Vàng Kim' },
  { color: '#FFE491', label: 'Ánh Kim' },
  { color: '#FFF8EE', label: 'Trắng Kem' },
];

/**
 * Giao diện mẫu thiệp cưới Hoàng Kim II - Đỏ (hoang-kim-ii-do):
 * - Phong cách: Hoàng gia sang trọng quý phái kết hợp đỏ nhung hoàng tộc (#2B0305 - #45080C) và ánh kim vàng đồng (#D4AF37, #FFE491).
 * - Hoa văn mẫu đơn lá vàng bung nở cùng các khung viền ánh kim uốn lượn cung đình cổ điển.
 * - Hiệu ứng keyframes: hk2dc-glow, hk2d-float, hk2dc-sway-b, hk2d-sparkle lung linh hoàng tộc.
 */
export function HoangKimIiDoTemplate({
  payload,
  guestName,
  preferredSide,
}: HoangKimIiDoTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const copy = resolveWeddingCopy(wedding);
  const timelineIcons = WEDDING_TIMELINE_ITEMS.map((item) => item.icon);
  const timelineItems = copy.timelineItems(
    WEDDING_TIMELINE_ITEMS.map((item) => ({
      time: item.time,
      title: item.title,
      description: item.description,
    })),
  );
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    PHOTO_SETS.crimson.hero,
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
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <HoangKimIiDoImperialCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          heroImage={heroImage}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div
            className="hk2d-root relative min-h-screen text-[#FFFFFF] selection:bg-[#D4AF37] selection:text-[#2B0305]"
            style={{
              backgroundColor: '#240204',
              fontFamily: 'var(--font-playfair), var(--font-cormorant), var(--font-lora), "Times New Roman", Times, serif',
            }}
          >
            {/* Style Keyframes & Animation dành riêng cho Hoàng Kim II - Đỏ */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes hk2dc-glow {
                0%, 100% { box-shadow: 0 0 18px 4px rgba(212,175,55,.35), 0 0 40px 12px rgba(212,175,55,.12); transform: scale(1); }
                50% { box-shadow: 0 0 28px 8px rgba(255,228,145,.45), 0 0 60px 20px rgba(212,175,55,.2); transform: scale(1.04); }
              }
              @keyframes hk2dc-sway-b { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(4deg); } }
              @keyframes hk2d-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
              @keyframes hk2d-heart { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.12); } }
              @keyframes hk2d-glow { 0%, 100% { opacity: .82; } 50% { opacity: 1; } }
              @keyframes hk2d-sparkle { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1.15); } }
              @keyframes hk2d-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,.5); } 70% { box-shadow: 0 0 0 14px rgba(212,175,55,0); } }
              .hk2d-glow { animation: hk2d-glow 3.2s ease-in-out infinite; }
              .hk2d-btn { transition: transform .2s ease, box-shadow .2s ease, filter .2s ease; }
              .hk2d-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(212,175,55,.38); filter: brightness(1.08); }
              .hk2d-btn:active { transform: scale(.96); }
              .hk2d-photo img { transition: transform .8s cubic-bezier(.22,1,.36,1); }
              .hk2d-photo:hover img { transform: scale(1.05); }
              .hk2d-border-gold {
                border: 1px solid rgba(212, 175, 55, 0.45);
              }
            ` }} />

            <div className="mx-auto max-w-[480px] overflow-hidden shadow-2xl">
              {/* 1. SECTION COVER: BÌA HOÀNG GIA */}
              <section id="cover" className="relative min-h-[640px] overflow-hidden bg-gradient-to-b from-[#380508] via-[#2B0305] to-[#1F0103] px-5 py-12 text-center">
                {/* Nền hoa lá hoàng kim bay bổng */}
                <div className="pointer-events-none absolute inset-0 z-0 opacity-35">
                  <Image
                    src="/templates/hoang-kim-ii-do/images/asset_02.webp"
                    alt="Họa tiết hoa hoàng kim"
                    fill
                    className="object-cover object-top"
                    priority
                  />
                </div>

                {/* Cành hoa đung đưa phía trên bên phải */}
                <div className="pointer-events-none absolute -right-6 -top-6 z-10 w-44 origin-top-right" style={{ animation: 'hk2dc-sway-b 8s ease-in-out infinite' }}>
                  <Image
                    src="/templates/hoang-kim-ii-do/images/asset_04.webp"
                    alt="Cành hoa vàng"
                    width={300}
                    height={330}
                    className="h-auto w-full object-contain"
                  />
                </div>

                {/* Khung viền hoàng kim chính giữa */}
                <div className="relative z-10 mx-auto mt-6 rounded-2xl border border-[#D4AF37]/60 bg-[#360508]/85 p-6 shadow-2xl backdrop-blur-sm">
                  {/* Họa tiết Save Our Date */}
                  <div className="mx-auto mb-4 w-48">
                    <Image
                      src="/templates/hoang-kim-ii-do/images/asset_05.webp"
                      alt="Save Our Date"
                      width={300}
                      height={70}
                      className="h-auto w-full object-contain filter drop-shadow"
                    />
                  </div>

                  <p className="text-xs uppercase tracking-[0.25em] text-[#FFE491]">
                    Lễ Thành Hôn
                  </p>

                  <div className="my-5 flex items-center justify-center gap-3">
                    <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                    <span className="text-sm font-semibold tracking-wider text-[#F5E6CC]">WEDDING INVITATION</span>
                    <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]" />
                  </div>

                  {/* Tên cô dâu chú rể phong cách viết tay hoàng gia */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="my-6 space-y-1">
                    <h1 className="text-3xl font-bold tracking-wide text-[#FFFFFF] sm:text-4xl">
                      {groomFullName}
                    </h1>
                    <div className="flex items-center justify-center gap-3 py-1">
                      <span className="h-[1px] w-8 bg-[#D4AF37]" />
                      <span className="text-xl italic text-[#FFE491]">&</span>
                      <span className="h-[1px] w-8 bg-[#D4AF37]" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-wide text-[#FFFFFF] sm:text-4xl">
                      {brideFullName}
                    </h1>
                  </ScrollReveal>

                  {/* Ảnh cưới chân dung đại diện */}
                  <ScrollReveal
                    ready={isIntroReady}
                    requireScroll={false}
                    delayMs={110}
                    variant="scale-pop"
                    className="relative mx-auto my-5 aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-xl border-2 border-[#D4AF37] shadow-lg"
                  >
                    <Image
                      src={heroImage}
                      alt="Ảnh cưới cặp đôi"
                      fill
                      className="object-cover"
                      priority
                    />
                  </ScrollReveal>

                  {/* Lời trân trọng kính mời khách */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="slide-up" className="mt-4 rounded-lg bg-[#46070B]/90 p-3.5 border border-[#D4AF37]/35">
                    <p className="text-xs uppercase tracking-wider text-[#F5E6CC]">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#FFE491]">
                      {resolvedGuestName}
                    </p>
                    <p className="mt-1 text-xs text-[#EAD7BC]">
                      Đến dự {primaryEvent.ceremony_name?.toLowerCase() || 'buổi tiệc'} chung vui cùng gia đình chúng tôi
                    </p>
                  </ScrollReveal>

                  {/* Dải phân cách viền phát sáng */}
                  <div className="mx-auto mt-5 w-40 hk2d-glow">
                    <Image
                      src="/templates/hoang-kim-ii-do/images/asset_06.webp"
                      alt="Hoa văn phân cách"
                      width={240}
                      height={40}
                      className="h-auto w-full object-contain"
                    />
                  </div>
                </div>
              </section>

              {/* 2. SECTION ANNOUNCEMENT: BÁO TIN MỪNG & LỜI NGỎ */}
              <section id="announcement" className="relative bg-[#240204] px-6 py-10 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#D4AF37]/40 bg-[#380508]/80 p-6 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Báo Tin Mừng
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-[#FFFFFF]">
                    Thông Tin Lễ Cưới
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />

                  {sections.love_story && (
                    <p className="mt-4 text-sm leading-relaxed text-[#F5E6CC]">
                      {copy.story(
                        'Trải qua bao thăng trầm và kỷ niệm đáng nhớ, chúng tôi hạnh phúc khi tìm thấy nửa kia của cuộc đời. Tình yêu không chỉ là nhìn nhau, mà là cùng nhau nhìn về một hướng.',
                      )}
                    </p>
                  )}

                  <div className="mt-5 border-t border-[#D4AF37]/25 pt-4 text-xs italic text-[#FFE491]">
                    {copy.quote(
                      '"Hạnh phúc trọn vẹn nhất là khi được bên cạnh người mình yêu thương và nhận được lời chúc phúc từ những người thân quý."',
                    )}
                  </div>
                </ScrollReveal>
              </section>

              {/* 3. SECTION COUPLE: CÔ DÂU & CHÚ RỂ */}
              <section id="couple" className="relative bg-[#240204] px-6 py-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Cặp Đôi
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    Chú Rể & Cô Dâu
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                </ScrollReveal>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {/* Chú rể */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#D4AF37]/40 bg-[#380508]/90 p-4 text-center">
                    <div className="relative mx-auto aspect-square w-full max-w-[140px] overflow-hidden rounded-full border-2 border-[#D4AF37] shadow-md">
                      <Image
                        src={albumImages[0] || heroImage}
                        alt={groomFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#FFFFFF]">
                      {groomFullName}
                    </h3>
                    <p className="text-xs text-[#FFE491]">Chú rể</p>
                    <p className="mt-1 text-xs text-[#F5E6CC]">
                      {wedding.groom_info.birth_order || 'Trưởng Nam'}
                    </p>
                  </ScrollReveal>

                  {/* Cô dâu */}
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#D4AF37]/40 bg-[#380508]/90 p-4 text-center">
                    <div className="relative mx-auto aspect-square w-full max-w-[140px] overflow-hidden rounded-full border-2 border-[#D4AF37] shadow-md">
                      <Image
                        src={albumImages[1] || heroImage}
                        alt={brideFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#FFFFFF]">
                      {brideFullName}
                    </h3>
                    <p className="text-xs text-[#FFE491]">Cô dâu</p>
                    <p className="mt-1 text-xs text-[#F5E6CC]">
                      {wedding.bride_info.birth_order || 'Út Nữ'}
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. SECTION FAMILY: THÔNG TIN HAI NHÀ */}
              <section id="family-info" className="relative bg-[#240204] px-6 py-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Thông Tin
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    Đại Diện Hai Nhà
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                </ScrollReveal>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {/* Nhà Trai */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#D4AF37]/40 bg-[#380508]/90 p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FFE491]">
                      Nhà Trai
                    </p>
                    <div className="mt-3 space-y-1.5 text-xs text-[#F5E6CC]">
                      <div>
                        <span className="block opacity-75">Thân phụ:</span>
                        <strong className="text-sm font-semibold text-[#FFFFFF]">{wedding.groom_info.father_name || 'Ông Nguyễn Văn A'}</strong>
                      </div>
                      <div>
                        <span className="block opacity-75">Thân mẫu:</span>
                        <strong className="text-sm font-semibold text-[#FFFFFF]">{wedding.groom_info.mother_name || 'Bà Trần Thị B'}</strong>
                      </div>
                    </div>
                  </ScrollReveal>

                  {/* Nhà Gái */}
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#D4AF37]/40 bg-[#380508]/90 p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FFE491]">
                      Nhà Gái
                    </p>
                    <div className="mt-3 space-y-1.5 text-xs text-[#F5E6CC]">
                      <div>
                        <span className="block opacity-75">Thân phụ:</span>
                        <strong className="text-sm font-semibold text-[#FFFFFF]">{wedding.bride_info.father_name || 'Ông Lê Văn C'}</strong>
                      </div>
                      <div>
                        <span className="block opacity-75">Thân mẫu:</span>
                        <strong className="text-sm font-semibold text-[#FFFFFF]">{wedding.bride_info.mother_name || 'Bà Phạm Thị D'}</strong>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 5. SECTION CALENDAR: LỊCH CƯỚI & ĐẾM NGƯỢC */}
              <section id="calendar" className="relative bg-[#240204] px-6 py-10">
                <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#380508]/85 p-6 backdrop-blur-sm">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Lịch Cưới
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('save_the_date', 'Lưu Giữ Ngày Trọng Đại')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                  </ScrollReveal>

                  {/* Lịch tháng hoàng kim */}
                  <div className="mt-4 rounded-xl border border-[#D4AF37]/30 bg-[#250204]/90 p-4">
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

                  {/* Đồng hồ đếm ngược */}
                  {sections.countdown && (
                    <div className="mt-6 text-center">
                      <p className="text-xs uppercase tracking-wider text-[#F5E6CC]">
                        {copy.title('countdown', 'Cùng đếm ngược ngày trọng đại')}
                      </p>
                      <div className="mt-3">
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
                    </div>
                  )}
                </div>
              </section>

              {/* 6. SECTION EVENTS: SỰ KIỆN CƯỚI & BẢN ĐỒ */}
              <section id="events" className="relative bg-[#240204] px-6 py-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Sự Kiện
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    Thời Gian & Địa Điểm
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                </ScrollReveal>

                <div className="mt-6">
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
              </section>

              {/* 7. SECTION TIMELINE: LỊCH TRÌNH NGÀY CƯỚI */}
              {sections.timeline && (
                <section id="timeline" className="relative bg-[#240204] px-6 py-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Lịch Trình
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('timeline', 'Thời Gian Tiệc Cưới')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                  </ScrollReveal>

                  <div className="mt-6 space-y-4">
                    {timelineItems.map((item, idx) => (
                      <ScrollReveal
                        key={idx}
                        ready={isIntroReady}
                        delayMs={idx * 65}
                        variant="slide-up"
                        className="flex items-center gap-4 rounded-xl border border-[#D4AF37]/35 bg-[#380508]/90 p-4 transition duration-200 hover:border-[#D4AF37]"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4AF37] bg-[#240204] shadow">
                          <Image
                            src={timelineIcons[idx % timelineIcons.length]!}
                            alt={item.title}
                            width={24}
                            height={24}
                            className="h-6 w-6 object-contain filter invert sepia saturate-200 hue-rotate-15"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-baseline justify-between">
                            <h3 className="text-sm font-bold text-[#FFFFFF]">
                              {item.title}
                            </h3>
                            <span className="text-xs font-semibold text-[#FFE491]">
                              {item.time}
                            </span>
                          </div>
                          {item.description && (
                            <p className="mt-1 text-xs text-[#F5E6CC]/80">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </section>
              )}

              {/* 8. SECTION DRESS CODE: TRANG PHỤC GỢI Ý */}
              {sections.dresscode && (
                <section id="dress-code" className="relative bg-[#240204] px-6 py-10 text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#D4AF37]/40 bg-[#380508]/85 p-6 backdrop-blur-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Trang Phục
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('dress_code', 'Gợi Ý Dress Code')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                    <p className="text-xs text-[#F5E6CC] mt-2">
                      {copy.dresscodeNote(
                        'Kính mời quý khách lựa chọn trang phục theo tông màu để cùng tạo nên những bức hình kỷ niệm thật đẹp',
                      )}
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-4">
                      {dresscodeSwatches.map((dc, idx) => (
                        <div key={idx} className="flex flex-col items-center">
                          <div
                            className="h-12 w-12 rounded-full border-2 border-[#D4AF37] shadow-md transition-transform hover:scale-110"
                            style={{ backgroundColor: dc.color }}
                          />
                          <span className="mt-2 text-xs font-medium text-[#F5E6CC]">
                            {dc.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 9. SECTION ALBUM: BỘ SƯU TẬP ẢNH CƯỚI */}
              {sections.album && (
                <section id="album" className="relative bg-[#240204] px-6 py-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Khoảnh Khắc
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('album', 'Album Ảnh Cưới')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {albumImages.map((src, index) => (
                      <ScrollReveal
                        key={index}
                        ready={isIntroReady}
                        delayMs={(index % 3) * 80}
                        variant="scale-pop"
                      >
                        <div
                          onClick={() => setSelectedPhotoIndex(index)}
                          className="hk2d-photo group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl border border-[#D4AF37]/40 shadow-md"
                        >
                          <Image
                            src={src}
                            alt={`Ảnh cưới ${index + 1}`}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-black/25 opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </section>
              )}

              {/* 10. SECTION GIFT: HỘP QUÀ MỪNG */}
              {sections.bank_qr && (
                <section id="gift" className="relative bg-[#240204] px-6 py-10 text-center">
                  <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#380508]/85 p-6 backdrop-blur-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Mừng Cưới
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      Hộp Quà Mừng Cưới
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#D4AF37]" />
                    <p className="text-xs text-[#F5E6CC] mt-2 max-w-xs mx-auto leading-relaxed">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà quý giá nhất đối với chúng tôi.
                    </p>

                    <div className="mt-6 flex justify-center">
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory={template.style_category}
                        preferredSide={resolvedSide}
                        revealOnScroll
                        revealReady={isIntroReady}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* 11. SECTION RSVP: SỔ LƯU BÚT & XÁC NHẬN */}
              {sections.rsvp && (
                <section id="rsvp" className="relative bg-[#240204] px-4 py-10">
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
                    singleColumn={true}
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </section>
              )}

              {/* FOOTER: LỜI CẢM ƠN */}
              <footer className="relative border-t border-[#D4AF37]/30 bg-[#1A0103] px-6 py-12 text-center">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto mb-4 aspect-square w-24 overflow-hidden rounded-full border-2 border-[#D4AF37] shadow-lg">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn"
                    fill
                    className="object-cover"
                  />
                </ScrollReveal>
                <h3 className="text-2xl font-bold text-[#FFFFFF]">
                  {copy.title('thank_you', 'Thank You!')}
                </h3>
                <p className="mt-2 text-xs text-[#F5E6CC] max-w-xs mx-auto leading-relaxed">
                  {copy.thankYou(
                    'Cảm ơn quý khách đã dành thời gian và tình cảm quý báu đến chung vui cùng gia đình chúng tôi!',
                  )}
                </p>
                <p className="mt-4 text-sm font-semibold tracking-wider text-[#FFE491]">
                  {groomShortName} & {brideShortName}
                </p>
              </footer>
            </div>

            {/* Lightbox Modal phóng to ảnh */}
            {selectedPhotoIndex !== null && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm cursor-pointer"
                onClick={() => setSelectedPhotoIndex(null)}
              >
                <div className="relative aspect-[3/4] w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#D4AF37]">
                  <Image
                    src={albumImages[selectedPhotoIndex]!}
                    alt="Ảnh cưới phóng to"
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
