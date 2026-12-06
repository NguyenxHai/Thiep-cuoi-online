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
import { PhongBiXanhReuPolaroidCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface PhongBiXanhReuTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa phong bì' },
  { id: 'announcement', label: 'Báo tin mừng' },
  { id: 'couple', label: 'Cô dâu & Chú rể' },
  { id: 'family-info', label: 'Thông tin hai nhà' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'timeline', label: 'Lịch trình' },
  { id: 'dress-code', label: 'Trang phục' },
  { id: 'album', label: 'Album Polaroid' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/phong-bi-xanh-reu/images/img_27.jpg',
  '/templates/phong-bi-xanh-reu/images/img_09.jpg',
  '/templates/phong-bi-xanh-reu/images/img_10.jpg',
  '/templates/phong-bi-xanh-reu/images/img_14.jpg',
  '/templates/phong-bi-xanh-reu/images/img_15.jpg',
  '/templates/phong-bi-xanh-reu/images/img_17.jpg',
  '/templates/phong-bi-xanh-reu/images/img_18.jpg',
  '/templates/phong-bi-xanh-reu/images/img_19.jpg',
  '/templates/phong-bi-xanh-reu/images/img_22.jpg',
  '/templates/phong-bi-xanh-reu/images/img_26.jpg',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '09:00', title: 'Lễ Thành Hôn', desc: 'Nghi lễ trao duyên trang trọng tại tư gia nhà trai' },
  { time: '16:00', title: 'Đón tiếp khách quý', desc: 'Đón chào quan viên hai họ và bạn bè tại sảnh tiệc' },
  { time: '17:00', title: 'Khai mạc tiệc mừng', desc: 'Cô dâu chú rể bước vào lễ đường trong tiếng vỗ tay chúc phúc' },
  { time: '17:30', title: 'Nghi thức cắt bánh & Nâng ly', desc: 'Rót rượu champage và cùng nâng ly chúc mừng ngày thành đôi' },
  { time: '19:00', title: 'Chụp hình kỷ niệm', desc: 'Lưu giữ những khoảnh khắc quý giá cùng khách quý' },
];

const DRESS_CODES = [
  { color: '#2E3D2E', label: 'Xanh Rêu' },
  { color: '#5C6E5C', label: 'Xanh Sage' },
  { color: '#FAF7F2', label: 'Trắng Kem' },
  { color: '#D4AF37', label: 'Vàng Đồng' },
];

/**
 * Giao diện mẫu thiệp cưới Phong Bì Xanh Rêu - Ảnh Polaroid (phong-bi-xanh-reu):
 * - Phong cách: Vintage Polaroid kết hợp phong bì thư xanh rêu cổ điển quý phái (#2E3D2E).
 * - Nền giấy mỹ thuật màu kem ngà hoài niệm (#FAF7F2), khung ảnh polaroid viền trắng xoay nghiêng ngẫu hứng.
 * - Con dấu sáp niêm phong vàng đồng dập nổi, nhành lá olive xanh rêu mộc mạc tinh tế.
 */
export function PhongBiXanhReuTemplate({
  payload,
  guestName,
  preferredSide,
}: PhongBiXanhReuTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const copy = resolveWeddingCopy(wedding);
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
    '/templates/phong-bi-xanh-reu/images/img_27.jpg',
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
        <PhongBiXanhReuPolaroidCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          heroImage={heroImage}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div
            className="pbxr-root relative min-h-screen text-[#1C261C] selection:bg-[#2E3D2E] selection:text-[#FFFFFF]"
            style={{
              backgroundColor: '#FAF7F2',
              fontFamily: '"EB Garamond", "Cormorant Garamond", "Times New Roman", Times, serif',
            }}
          >
            {/* Style Keyframes & Animations của phong bì xanh rêu & polaroid */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes pbxr-float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-6px); }
              }
              @keyframes pbxr-sway {
                0%, 100% { transform: rotate(-2deg); }
                50% { transform: rotate(2deg); }
              }
              @keyframes pbxr-seal-pulse {
                0%, 100% { transform: scale(1); filter: drop-shadow(0 4px 10px rgba(46,61,46,0.35)); }
                50% { transform: scale(1.05); filter: drop-shadow(0 6px 16px rgba(184,147,90,0.5)); }
              }
              .pbxr-seal { animation: pbxr-seal-pulse 3.5s ease-in-out infinite; }
              .pbxr-polaroid-1 { transform: rotate(-3deg); transition: transform 0.3s ease; }
              .pbxr-polaroid-2 { transform: rotate(2.5deg); transition: transform 0.3s ease; }
              .pbxr-polaroid-3 { transform: rotate(-1.5deg); transition: transform 0.3s ease; }
              .pbxr-polaroid-1:hover, .pbxr-polaroid-2:hover, .pbxr-polaroid-3:hover {
                transform: rotate(0deg) scale(1.03);
                z-index: 20;
              }
            ` }} />

            <div className="mx-auto max-w-[480px] overflow-hidden bg-[#FAF7F2] shadow-2xl">
              {/* 1. SECTION COVER: PHONG BÌ XANH RÊU VÀ ẢNH POLAROID */}
              <section id="cover" className="relative isolate overflow-hidden bg-[#2E3D2E] px-5 py-12 text-center text-[#FFFFFF]">
                {/* Họa tiết trang trí nhành lá rêu góc trên */}
                <div className="pointer-events-none absolute -left-10 -top-10 z-0 w-44 opacity-40">
                  <Image
                    src="/templates/phong-bi-xanh-reu/images/img_23.png"
                    alt="Nhành lá xanh rêu"
                    width={250}
                    height={250}
                    className="h-auto w-full object-contain"
                    priority
                  />
                </div>
                <div className="pointer-events-none absolute -right-12 -bottom-10 z-0 w-48 opacity-30">
                  <Image
                    src="/templates/phong-bi-xanh-reu/images/img_24.png"
                    alt="Nhành lá rêu trang trí"
                    width={280}
                    height={280}
                    className="h-auto w-full object-contain"
                  />
                </div>

                <div className="relative z-10 mx-auto">
                  {/* Con dấu sáp niêm phong vàng đồng */}
                  <div className="pbxr-seal mx-auto mb-4 h-16 w-16">
                    <Image
                      src="/templates/phong-bi-xanh-reu/images/img_05.png"
                      alt="Con dấu sáp niêm phong"
                      width={100}
                      height={100}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                    Wedding Invitation
                  </p>
                  <p className="mt-1 text-xs tracking-widest text-[#E1D7C6]">
                    LỄ THÀNH HÔN
                  </p>

                  {/* Tên cô dâu chú rể */}
                  <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="my-6 space-y-1">
                    <h1 className="text-3xl font-bold tracking-wide text-[#FFFFFF] sm:text-4xl">
                      {groomFullName}
                    </h1>
                    <div className="flex items-center justify-center gap-3 py-1">
                      <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
                      <span className="text-xl italic text-[#D4AF37]">&</span>
                      <span className="h-[1px] w-8 bg-[#D4AF37]/60" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-wide text-[#FFFFFF] sm:text-4xl">
                      {brideFullName}
                    </h1>
                  </ScrollReveal>

                  {/* Khung ảnh Polaroid chính giữa kèm ghim vintage */}
                  <ScrollReveal
                    ready={isIntroReady}
                    requireScroll={false}
                    delayMs={110}
                    variant="scale-pop"
                    className="relative mx-auto my-6 max-w-[320px] p-3 pb-8 bg-white shadow-2xl pbxr-polaroid-1 rounded-sm"
                  >
                    {/* Ảnh Polaroid */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100">
                      <Image
                        src={heroImage}
                        alt="Ảnh cưới Polaroid"
                        fill
                        className="object-cover"
                        priority
                      />
                    </div>
                    {/* Dòng chữ dưới ảnh polaroid */}
                    <div className="mt-4 text-center">
                      <p className="text-base font-bold text-[#2E3D2E]">
                        {groomShortName} &amp; {brideShortName}
                      </p>
                      <p className="text-xs italic text-[#5C6E5C]">
                        Our Happy Beginning
                      </p>
                    </div>
                  </ScrollReveal>

                  {/* Thiệp mời đề tên khách */}
                  <ScrollReveal
                    ready={isIntroReady}
                    requireScroll={false}
                    delayMs={180}
                    variant="slide-up"
                    className="mx-auto mt-6 max-w-[320px] rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] p-4 text-[#2E3D2E] shadow-md"
                  >
                    <p className="text-xs uppercase tracking-wider text-[#5C6E5C]">
                      {copy.heroInvite('Trân trọng kính mời')}
                    </p>
                    <p className="mt-1 text-lg font-bold text-[#2E3D2E]">
                      {resolvedGuestName}
                    </p>
                    <p className="mt-1 text-xs text-[#5C6E5C]">
                      Đến dự {primaryEvent.ceremony_name?.toLowerCase() || 'buổi tiệc'} chung vui cùng gia đình chúng tôi
                    </p>
                  </ScrollReveal>
                </div>
              </section>

              {/* 2. SECTION ANNOUNCEMENT: LỜI NGỎ & BÁO TIN MỪNG */}
              <section id="announcement" className="relative bg-[#FAF7F2] px-6 py-12 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-sm rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                    Lời Ngỏ Yêu Thương
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                    Ngày Chung Đôi
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />

                  <p className="mt-4 text-sm italic leading-relaxed text-[#2E3D2E]">
                    {copy.quote('"Em là bình yên anh muốn giữ / Anh là hạnh phúc em muốn trao."')}
                  </p>

                  {sections.love_story && (
                    <p className="mt-4 text-xs leading-relaxed text-[#5C6E5C]">
                      {copy.story(
                        'Hạnh phúc lớn nhất trong đời là tìm thấy một người để cùng sẻ chia từng niềm vui, nỗi buồn và cùng nhau bước qua mọi chặng đường tương lai.',
                      )}
                    </p>
                  )}
                </ScrollReveal>
              </section>

              {/* 3. SECTION COUPLE: CÔ DÂU & CHÚ RỂ POLAROID */}
              <section id="couple" className="relative bg-[#F3EDE2] px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                    Hai Nhân Vật Chính
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                    Chú Rể &amp; Cô Dâu
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
                </ScrollReveal>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  {/* Chú rể */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="pbxr-polaroid-1 rounded-sm bg-white p-2.5 pb-5 shadow-lg">
                    <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
                      <Image
                        src={albumImages[0] || heroImage}
                        alt={groomFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-3 text-center">
                      <h3 className="text-sm font-bold text-[#2E3D2E]">
                        {groomFullName}
                      </h3>
                      <p className="text-xs text-[#5C6E5C]">Chú Rể</p>
                      <p className="mt-0.5 text-[11px] text-[#8C9E8C]">
                        {wedding.groom_info.birth_order || 'Trưởng Nam'}
                      </p>
                    </div>
                  </ScrollReveal>

                  {/* Cô dâu */}
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="pbxr-polaroid-2 rounded-sm bg-white p-2.5 pb-5 shadow-lg">
                    <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
                      <Image
                        src={albumImages[1] || heroImage}
                        alt={brideFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-3 text-center">
                      <h3 className="text-sm font-bold text-[#2E3D2E]">
                        {brideFullName}
                      </h3>
                      <p className="text-xs text-[#5C6E5C]">Cô Dâu</p>
                      <p className="mt-0.5 text-[11px] text-[#8C9E8C]">
                        {wedding.bride_info.birth_order || 'Út Nữ'}
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. SECTION FAMILY: THÔNG TIN HAI NHÀ */}
              <section id="family-info" className="relative bg-[#FAF7F2] px-6 py-10">
                <div className="rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                      Thông Tin Hai Họ
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                      Đại Diện Gia Đình
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-left">
                    {/* Nhà trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#2E3D2E]/10 bg-[#FAF7F2] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#2E3D2E]">
                        Nhà Trai
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#1C261C]">
                        {wedding.groom_info.father_name && `Ông: ${wedding.groom_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#1C261C]">
                        {wedding.groom_info.mother_name && `Bà: ${wedding.groom_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#5C6E5C]">
                        {wedding.groom_event.address}
                      </p>
                    </ScrollReveal>

                    {/* Nhà gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#2E3D2E]/10 bg-[#FAF7F2] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#2E3D2E]">
                        Nhà Gái
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#1C261C]">
                        {wedding.bride_info.father_name && `Ông: ${wedding.bride_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#1C261C]">
                        {wedding.bride_info.mother_name && `Bà: ${wedding.bride_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#5C6E5C]">
                        {wedding.bride_event.address}
                      </p>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* 5. SECTION CALENDAR: LỊCH CƯỚI & ĐẾM NGƯỢC */}
              <section id="calendar" className="relative bg-[#F3EDE2] px-6 py-12 text-center">
                <div className="rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                      Thời Gian Hôn Lễ
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                      {copy.title('save_the_date', 'Lịch Cưới & Đếm Ngược')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
                  </ScrollReveal>

                  {/* Lịch nổi bật */}
                  <div className="mt-6 rounded-xl border border-[#2E3D2E]/10 bg-[#FAF7F2] p-4">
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

                  {/* Đếm ngược */}
                  {sections.countdown && (
                    <div className="mt-6">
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
                </div>
              </section>

              {/* 6. SECTION EVENTS: SỰ KIỆN CƯỚI & BẢN ĐỒ CHỈ ĐƯỜNG */}
              <section id="events" className="relative bg-[#FAF7F2] px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                    Địa Điểm Tổ Chức
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                    Sự Kiện Cưới &amp; Chỉ Đường
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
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
                <section id="timeline" className="relative bg-[#F3EDE2] px-6 py-12">
                  <div className="rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                        Chương Trình
                      </p>
                      <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                        {copy.title('timeline', 'Lịch Trình Tiệc Cưới')}
                      </h2>
                      <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
                    </ScrollReveal>

                    <div className="mt-6 space-y-4">
                      {timelineItems.map((item, idx) => (
                        <ScrollReveal
                          key={idx}
                          ready={isIntroReady}
                          delayMs={idx * 65}
                          variant="slide-up"
                          className="flex items-center gap-4 rounded-xl border border-[#2E3D2E]/10 bg-[#FAF7F2] p-3.5 transition hover:border-[#2E3D2E]/40"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2E3D2E] text-xs font-bold text-white shadow-sm">
                            {item.time}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-bold text-[#2E3D2E]">
                              {item.title}
                            </h4>
                            {item.description && (
                              <p className="mt-0.5 text-xs text-[#5C6E5C]">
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
                <section id="dress-code" className="relative bg-[#FAF7F2] px-6 py-10 text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                      Trang Phục Gợi Ý
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#2E3D2E]">
                      {copy.title('dress_code', 'Dress Code')}
                    </h2>
                    <p className="mt-2 text-xs text-[#5C6E5C]">
                      {copy.dresscodeNote(
                        'Để có những khung hình kỷ niệm hài hòa và đồng điệu, quý khách có thể lựa chọn các tông màu trang nhã dưới đây:',
                      )}
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-5">
                      {dresscodeSwatches.map((dc, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                          <span
                            className="h-10 w-10 rounded-full border-2 border-white shadow-md ring-1 ring-black/10"
                            style={{ backgroundColor: dc.color }}
                          />
                          <span className="text-xs font-medium text-[#2E3D2E]">{dc.label}</span>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 9. VIDEO SHOWCASE (NẾU ĐƯỢC BẬT) */}
              <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

              {/* 10. SECTION ALBUM: ALBUM ẢNH POLAROID NGHỆ THUẬT */}
              {sections.album && (
                <section id="album" className="relative bg-[#F3EDE2] px-6 py-12 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                      Bộ Sưu Tập Kỷ Niệm
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                      {copy.title('album', 'Album Ảnh Cưới')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />
                  </ScrollReveal>

                  <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {albumImages.map((url, index) => {
                      const rotClass = index % 3 === 0 ? 'pbxr-polaroid-1' : index % 3 === 1 ? 'pbxr-polaroid-2' : 'pbxr-polaroid-3';
                      return (
                        <ScrollReveal
                          key={index}
                          ready={isIntroReady}
                          delayMs={(index % 3) * 80}
                          variant="scale-pop"
                        >
                          <div
                            onClick={() => setSelectedPhotoIndex(index)}
                            className={`cursor-pointer rounded-sm bg-white p-2 pb-5 shadow-lg ${rotClass}`}
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
                              <Image
                                src={url}
                                alt={`Khoảnh khắc cưới ${index + 1}`}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <p className="mt-2 text-[11px] italic text-[#5C6E5C]">
                              Love Story #{index + 1}
                            </p>
                          </div>
                        </ScrollReveal>
                      );
                    })}
                  </div>

                  {/* Modal xem ảnh lớn (Lightbox) */}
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

              {/* 11. SECTION GIFT: HỘP MỪNG CƯỚI TRỰC TUYẾN */}
              {sections.bank_qr && (
                <section id="gift" className="relative bg-[#FAF7F2] px-6 py-12 text-center">
                  <div className="rounded-2xl border border-[#2E3D2E]/15 bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#5C6E5C]">
                      Mừng Cưới
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#2E3D2E]">
                      Hộp Quà Mừng Trực Tuyến
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#2E3D2E]/30" />

                    <p className="mt-3 text-xs leading-relaxed text-[#5C6E5C]">
                      Sự hiện diện và lời chúc phúc của quý khách là niềm vinh hạnh lớn nhất của gia đình.
                      Nếu không thể đến tham dự trực tiếp, quý khách có thể gửi mừng cưới qua mã chuyển khoản dưới đây.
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

              {/* 12. SECTION RSVP: SỔ LƯU BÚT & XÁC NHẬN THAM DỰ */}
              {sections.rsvp && (
                <section id="rsvp" className="relative bg-[#F3EDE2] px-6 py-12">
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

              {/* 13. LỜI CẢM ƠN KẾT THIỆP */}
              <footer className="relative bg-[#2E3D2E] px-6 py-14 text-center text-white">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="pbxr-polaroid-1 relative mx-auto aspect-[4/5] w-full max-w-[240px] rounded-sm bg-white p-2 pb-6 shadow-2xl">
                  <div className="relative h-full w-full overflow-hidden bg-gray-100">
                    <Image
                      src={endingPhoto}
                      alt="Lời cảm ơn từ cô dâu chú rể"
                      fill
                      className="object-cover"
                    />
                  </div>
                </ScrollReveal>

                <h3 className="mt-8 text-2xl font-bold text-[#D4AF37]">
                  {copy.title('thank_you', 'Thank You!')}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#E1D7C6]">
                  {copy.thankYou(
                    'Chân thành cảm ơn tình cảm, sự hiện diện và những lời chúc tốt đẹp nhất của quý khách dành cho hai chúng mình!',
                  )}
                </p>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#D4AF37]">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#2E3D2E]">Groom &amp; Bride</span>
                  <span>{groomShortName} &amp; {brideShortName}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#2E3D2E]">Groom &amp; Bride</span>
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
