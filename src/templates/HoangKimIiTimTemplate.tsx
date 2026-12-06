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
import { HoangKimIiTimRoyalCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { PHOTO_SETS } from '@/utils/photo-sets';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface HoangKimIiTimTemplateProps {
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
  PHOTO_SETS.drape.groom,
  PHOTO_SETS.drape.bride,
  PHOTO_SETS.drape.portraits[1],
  PHOTO_SETS.drape.portraits[2],
  PHOTO_SETS.drape.portraits[3],
  PHOTO_SETS.drape.portraits[4],
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '17:00', title: 'Đón tiếp khách quý', desc: 'Đón chào quan viên hai họ và bạn bè tại sảnh tiệc hoàng gia', icon: '/templates/hoang-kim-ii-tim/images/asset_11.webp' },
  { time: '18:00', title: 'Khai mạc tiệc mừng', desc: 'Âm nhạc vang lên, cô dâu chú rể bước vào lễ đường', icon: '/templates/hoang-kim-ii-tim/images/asset_12.webp' },
  { time: '18:30', title: 'Nghi thức thành hôn', desc: 'Trao nhẫn cưới nguyện ước và cắt bánh hạnh phúc', icon: '/templates/hoang-kim-ii-tim/images/asset_13.webp' },
  { time: '19:00', title: 'Nâng ly chúc mừng', desc: 'Khai tiệc chiêu đãi và cùng nâng ly chúc phúc', icon: '/templates/hoang-kim-ii-tim/images/asset_12.webp' },
  { time: '20:30', title: 'Chụp hình kỷ niệm', desc: 'Lưu lại những khoảnh khắc quý giá cùng hai nhân vật chính', icon: '/templates/hoang-kim-ii-tim/images/asset_11.webp' },
];

const DRESS_CODES = [
  { color: '#190C1F', label: 'Tím Hoàng Gia' },
  { color: '#B1804C', label: 'Vàng Đồng' },
  { color: '#FFE491', label: 'Ánh Kim' },
  { color: '#FFFFFF', label: 'Trắng Kem' },
];

/**
 * Giao diện mẫu thiệp cưới Hoàng Kim II - Tím (hoang-kim-ii-tim):
 * - Phong cách: Hoàng gia sang trọng quý phái kết hợp tím than sâu lắng (#190C1F) và ánh kim vàng đồng (#B1804C, #FFE491).
 * - Hoa văn mẫu đơn tím lá vàng bung nở cùng các khung viền ánh kim uốn lượn cổ điển.
 * - Hiệu ứng keyframes: hk2tc-glow, hk2t-float, hk2tc-sway-b, hk2t-sparkle lung linh hoàng tộc.
 */
export function HoangKimIiTimTemplate({
  payload,
  guestName,
  preferredSide,
}: HoangKimIiTimTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const copy = resolveWeddingCopy(wedding);
  const timelineIcons = WEDDING_TIMELINE_ITEMS.map((item) => item.icon);
  const timelineItems = copy.timelineItems(
    WEDDING_TIMELINE_ITEMS.map((item) => ({ time: item.time, title: item.title, description: item.desc })),
  );
  const dresscodeSwatches = copy.dresscodeColorLabels(DRESS_CODES);

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    PHOTO_SETS.drape.hero,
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
        <HoangKimIiTimRoyalCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div
            className="hk2t-root relative min-h-screen text-[#FFFFFF] selection:bg-[#B1804C] selection:text-[#FFFFFF]"
            style={{
              backgroundColor: '#190C1F',
              fontFamily: '"EB Garamond", "Cormorant Garamond", "Times New Roman", Times, serif',
            }}
          >
            {/* Style Keyframes & Animation dành riêng cho Hoàng Kim II - Tím */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes hk2tc-glow {
                0%, 100% { box-shadow: 0 0 18px 4px rgba(177,128,76,.35), 0 0 40px 12px rgba(177,128,76,.12); transform: scale(1); }
                50% { box-shadow: 0 0 28px 8px rgba(255,228,145,.4), 0 0 60px 20px rgba(177,128,76,.18); transform: scale(1.04); }
              }
              @keyframes hk2tc-sway-b { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(4deg); } }
              @keyframes hk2t-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
              @keyframes hk2t-heart { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.12); } }
              @keyframes hk2t-glow { 0%, 100% { opacity: .82; } 50% { opacity: 1; } }
              @keyframes hk2t-sparkle { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1.15); } }
              @keyframes hk2t-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(177,128,76,.5); } 70% { box-shadow: 0 0 0 14px rgba(177,128,76,0); } }
              .hk2t-glow { animation: hk2t-glow 3.2s ease-in-out infinite; }
              .hk2t-btn { transition: transform .2s ease, box-shadow .2s ease, filter .2s ease; }
              .hk2t-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 26px rgba(177,128,76,.38); filter: brightness(1.08); }
              .hk2t-btn:active { transform: scale(.96); }
              .hk2t-photo img { transition: transform .8s cubic-bezier(.22,1,.36,1); }
              .hk2t-photo:hover img { transform: scale(1.05); }
              .hk2t-border-gold {
                border: 1px solid rgba(177, 128, 76, 0.45);
              }
            ` }} />

            <div className="mx-auto max-w-[480px] overflow-hidden shadow-2xl">
              {/* 1. SECTION COVER: BÌA HOÀNG GIA */}
              <section id="cover" className="relative min-h-[640px] overflow-hidden bg-[#190C1F] px-5 py-12 text-center">
                {/* Nền hoa lá hoàng kim bay bổng */}
                <div className="pointer-events-none absolute inset-0 z-0 opacity-40">
                  <Image
                    src="/templates/hoang-kim-ii-tim/images/asset_02.webp"
                    alt="Họa tiết hoa hoàng kim"
                    fill
                    className="object-cover object-top"
                    priority
                  />
                </div>

                {/* Cành hoa đung đưa phía trên bên phải */}
                <div className="pointer-events-none absolute -right-6 -top-6 z-10 w-44 origin-top-right" style={{ animation: 'hk2tc-sway-b 8s ease-in-out infinite' }}>
                  <Image
                    src="/templates/hoang-kim-ii-tim/images/asset_04.webp"
                    alt="Cành hoa vàng"
                    width={300}
                    height={330}
                    className="h-auto w-full object-contain"
                  />
                </div>

                {/* Khung viền hoàng kim chính giữa */}
                <div className="relative z-10 mx-auto mt-6 rounded-2xl border border-[#B1804C]/60 bg-[#190C1F]/85 p-6 shadow-2xl backdrop-blur-sm">
                  {/* Họa tiết Save Our Date */}
                  <div className="mx-auto mb-4 w-48">
                    <Image
                      src="/templates/hoang-kim-ii-tim/images/asset_05.webp"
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
                    <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#B1804C]" />
                    <span className="text-sm font-semibold tracking-wider text-[#C9B8D2]">WEDDING INVITATION</span>
                    <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#B1804C]" />
                  </div>

                  {/* Tên cô dâu chú rể phong cách viết tay hoàng gia */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="my-6 space-y-1">
                    <h1 className="text-3xl font-bold tracking-wide text-[#FFFFFF] sm:text-4xl">
                      {groomFullName}
                    </h1>
                    <div className="flex items-center justify-center gap-3 py-1">
                      <span className="h-[1px] w-8 bg-[#B1804C]" />
                      <span className="text-xl italic text-[#FFE491]">&</span>
                      <span className="h-[1px] w-8 bg-[#B1804C]" />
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
                    className="relative mx-auto my-5 aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-xl border-2 border-[#B1804C] shadow-lg"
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
                  <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="slide-up" className="mt-4 rounded-lg bg-[#25112E]/90 p-3.5 border border-[#B1804C]/30">
                    <p className="text-xs uppercase tracking-wider text-[#C9B8D2]">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#FFE491]">
                      {resolvedGuestName}
                    </p>
                    <p className="mt-1 text-xs text-[#C9B8D2]">
                      Đến dự {primaryEvent.ceremony_name?.toLowerCase() || 'buổi tiệc'} chung vui cùng gia đình chúng tôi
                    </p>
                  </ScrollReveal>

                  {/* Dải phân cách viền phát sáng */}
                  <div className="mx-auto mt-5 w-40 hk2t-glow">
                    <Image
                      src="/templates/hoang-kim-ii-tim/images/asset_06.webp"
                      alt="Hoa văn phân cách"
                      width={240}
                      height={40}
                      className="h-auto w-full object-contain"
                    />
                  </div>
                </div>
              </section>

              {/* 2. SECTION ANNOUNCEMENT: BÁO TIN MỪNG & LỜI NGỎ */}
              <section id="announcement" className="relative bg-[#190C1F] px-6 py-10 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/80 p-6 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Báo Tin Mừng
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-[#FFFFFF]">
                    Thông Tin Lễ Cưới
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />

                  {sections.love_story && (
                    <p className="mt-4 text-sm leading-relaxed text-[#C9B8D2]">
                      {copy.story(
                        'Trải qua bao thăng trầm và kỷ niệm đáng nhớ, chúng tôi hạnh phúc khi tìm thấy nửa kia của cuộc đời. Tình yêu không chỉ là nhìn nhau, mà là cùng nhau nhìn về một hướng.',
                      )}
                    </p>
                  )}

                  <div className="mt-5 border-t border-[#B1804C]/25 pt-4 text-xs italic text-[#FFE491]">
                    {copy.quote(
                      '"Hạnh phúc trọn vẹn nhất là khi được bên cạnh người mình yêu thương và nhận được lời chúc phúc từ những người thân quý."',
                    )}
                  </div>
                </ScrollReveal>
              </section>

              {/* 3. SECTION COUPLE: CÔ DÂU & CHÚ RỂ */}
              <section id="couple" className="relative bg-[#190C1F] px-6 py-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Cặp Đôi
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    Chú Rể & Cô Dâu
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
                </ScrollReveal>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {/* Chú rể */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#B1804C]/40 bg-[#25112E]/90 p-4 text-center">
                    <div className="relative mx-auto aspect-square w-full max-w-[140px] overflow-hidden rounded-full border-2 border-[#B1804C] shadow-md">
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
                    <p className="mt-1 text-xs text-[#C9B8D2]">
                      {wedding.groom_info.birth_order || 'Trưởng Nam'}
                    </p>
                  </ScrollReveal>

                  {/* Cô dâu */}
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#B1804C]/40 bg-[#25112E]/90 p-4 text-center">
                    <div className="relative mx-auto aspect-square w-full max-w-[140px] overflow-hidden rounded-full border-2 border-[#B1804C] shadow-md">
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
                    <p className="mt-1 text-xs text-[#C9B8D2]">
                      {wedding.bride_info.birth_order || 'Út Nữ'}
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. SECTION FAMILY: THÔNG TIN HAI NHÀ */}
              <section id="family-info" className="relative bg-[#190C1F] px-6 py-10">
                <div className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/80 p-6 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Thông Tin Hai Họ
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      Đại Diện Hai Gia Đình
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-left">
                    {/* Nhà Trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-lg border border-[#B1804C]/25 bg-[#190C1F]/60 p-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FFE491]">
                        Nhà Trai
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#FFFFFF]">
                        {wedding.groom_info.father_name && `Ông: ${wedding.groom_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#FFFFFF]">
                        {wedding.groom_info.mother_name && `Bà: ${wedding.groom_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#C9B8D2]">
                        {wedding.groom_event.address}
                      </p>
                    </ScrollReveal>

                    {/* Nhà Gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-lg border border-[#B1804C]/25 bg-[#190C1F]/60 p-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FFE491]">
                        Nhà Gái
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#FFFFFF]">
                        {wedding.bride_info.father_name && `Ông: ${wedding.bride_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#FFFFFF]">
                        {wedding.bride_info.mother_name && `Bà: ${wedding.bride_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#C9B8D2]">
                        {wedding.bride_event.address}
                      </p>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* 5. SECTION CALENDAR: LỊCH CƯỚI & ĐẾM NGƯỢC */}
              <section id="calendar" className="relative bg-[#190C1F] px-6 py-10 text-center">
                <div className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/90 p-6">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Thời Gian
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('save_the_date', 'Lịch Cưới & Đếm Ngược')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
                  </ScrollReveal>

                  {/* Khối lịch nổi bật */}
                  <div className="mt-6 rounded-xl border border-[#B1804C]/30 bg-[#190C1F]/70 p-4">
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
                    <div className="mt-6">
                      <ScrollReveal ready={isIntroReady} variant="text-reveal">
                        <p className="text-xs uppercase tracking-wider text-[#C9B8D2]">
                          {copy.title('countdown', 'Cùng đếm ngược ngày trọng đại')}
                        </p>
                      </ScrollReveal>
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

              {/* 6. SECTION EVENTS: SỰ KIỆN CƯỚI & BẢN ĐỒ CHỈ ĐƯỜNG */}
              <section id="events" className="relative bg-[#190C1F] px-6 py-10">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                    Địa Điểm
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                    Sự Kiện Cưới & Chỉ Đường
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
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
                <section id="timeline" className="relative bg-[#190C1F] px-6 py-10">
                  <div className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/80 p-6">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                        Chương Trình
                      </p>
                      <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                        {copy.title('timeline', 'Lịch Trình Tiệc Cưới')}
                      </h2>
                      <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
                    </ScrollReveal>

                    <div className="mt-6 space-y-4">
                      {timelineItems.map((item, index) => (
                        <ScrollReveal
                          key={index}
                          ready={isIntroReady}
                          delayMs={index * 70}
                          variant="slide-up"
                          className="flex items-center gap-4 rounded-xl border border-[#B1804C]/25 bg-[#190C1F]/60 p-3.5 transition hover:border-[#FFE491]/50"
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#B1804C] bg-[#25112E] p-2">
                            <Image
                              src={timelineIcons[index % timelineIcons.length]!}
                              alt={item.title}
                              width={40}
                              height={40}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <h4 className="text-sm font-bold text-[#FFE491]">
                                {item.title}
                              </h4>
                              <span className="text-xs font-semibold text-[#FFFFFF]">
                                {item.time}
                              </span>
                            </div>
                            {item.description && (
                              <p className="mt-0.5 text-xs text-[#C9B8D2]">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </ScrollReveal>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* 8. SECTION DRESS CODE: TRANG PHỤC GỢI Ý */}
              {sections.dresscode && (
                <section id="dress-code" className="relative bg-[#190C1F] px-6 py-8 text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/80 p-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Trang Phục Dự Tiệc
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#FFFFFF]">
                      {copy.title('dress_code', 'Dress Code Gợi Ý')}
                    </h2>
                    <p className="mt-2 text-xs text-[#C9B8D2]">
                      {copy.dresscodeNote(
                        'Sự hiện diện của quý khách trong những gam màu trang nhã sẽ giúp buổi tiệc thêm trọn vẹn và đồng điệu.',
                      )}
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-4">
                      {dresscodeSwatches.map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1.5">
                          <span
                            className="h-9 w-9 rounded-full border-2 border-white/60 shadow-md"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-[11px] text-[#C9B8D2]">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 9. VIDEO SHOWCASE (NẾU ĐƯỢC BẬT) */}
              <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

              {/* 10. SECTION ALBUM: ALBUM ẢNH CƯỚI */}
              {sections.album && (
                <section id="album" className="relative bg-[#190C1F] px-6 py-10">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Album Ảnh
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      {copy.title('album', 'Khoảnh Khắc Ngọt Ngào')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {albumImages.map((photoUrl, idx) => (
                      <ScrollReveal
                        key={idx}
                        ready={isIntroReady}
                        delayMs={(idx % 3) * 80}
                        variant="scale-pop"
                      >
                        <div
                          onClick={() => setSelectedPhotoIndex(idx)}
                          className="hk2t-photo group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl border border-[#B1804C]/40 bg-[#25112E] shadow-md"
                        >
                          <Image
                            src={photoUrl}
                            alt={`Khoảnh khắc cưới ${idx + 1}`}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Modal xem ảnh phóng to (Lightbox) */}
                  {selectedPhotoIndex !== null && (
                    <div
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                      onClick={() => setSelectedPhotoIndex(null)}
                    >
                      <div className="relative max-h-[90vh] max-w-[90vw]">
                        <Image
                          src={albumImages[selectedPhotoIndex] || heroImage}
                          alt="Ảnh cưới phóng to"
                          width={800}
                          height={1200}
                          className="max-h-[85vh] w-auto rounded-lg object-contain"
                        />
                        <button
                          type="button"
                          className="absolute -top-10 right-0 text-sm font-semibold text-white"
                          onClick={() => setSelectedPhotoIndex(null)}
                        >
                          Đóng
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 11. SECTION GIFT: HỘP QUÀ MỪNG HOÀNG GIA */}
              {sections.bank_qr && (
                <section id="gift" className="relative bg-[#190C1F] px-6 py-10 text-center">
                  <div className="rounded-2xl border border-[#B1804C]/40 bg-[#25112E]/90 p-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE491]">
                      Mừng Cưới
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#FFFFFF]">
                      Hộp Quà Mừng Trực Tuyến
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-16 bg-[#B1804C]" />

                    <p className="mt-3 text-xs leading-relaxed text-[#C9B8D2]">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà quý giá nhất.
                      Nếu không thể đến tham dự trực tiếp, quý khách có thể gửi mừng cưới qua mã chuyển khoản dưới đây.
                    </p>

                    <div className="mt-6 flex justify-center">
                      <GiftBoxModal
                        bankInfo={wedding.bank_info}
                        theme={theme}
                        styleCategory={template.style_category}
                        preferredSide={resolvedSide}
                      />
                    </div>
                  </div>
                </section>
              )}

              {/* 12. SECTION RSVP: SỔ LƯU BÚT & LỜI CHÚC */}
              {sections.rsvp && (
                <section id="rsvp" className="hk2t-guestbook relative bg-[#190C1F] px-6 py-10">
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
                  />
                </section>
              )}

              {/* 13. LỜI CẢM ƠN KẾT THIỆP */}
              <footer className="relative bg-[#190C1F] px-6 py-12 text-center">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-xl border border-[#B1804C]/50 shadow-xl">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn"
                    fill
                    className="object-cover"
                  />
                </div>

                <h3 className="mt-6 text-2xl font-bold text-[#FFE491]">
                  {copy.title('thank_you', 'Thank You!')}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#C9B8D2]">
                  {copy.thankYou(
                    'Chân thành cảm ơn sự hiện diện và những lời chúc tốt đẹp nhất của quý khách dành cho hai chúng tôi!',
                  )}
                </p>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#B1804C]">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#5C2D66]">Groom &amp; Bride</span>
                  <span>{groomShortName} & {brideShortName}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#5C2D66]">Groom &amp; Bride</span>
                </div>
              </footer>
            </div>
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
