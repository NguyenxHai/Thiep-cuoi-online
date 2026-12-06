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
import { SongHyHongLienArchCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface SongHyHongLienTemplateProps {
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

const GALLERY_PHOTOS = [
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNDd3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzMyXzJ4N3o2a2Q1MjFt.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNDN3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMjU4X3U1N2dpNWQ2Nm9h.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNjN3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzUxX25veGhmc3h5YzJq.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtMTV3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzk3X3JkNm52N3E5Y3M.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNTl3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzY1X2d2bnNxenc5M29l.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtMHdhdGVybWFya2VkXzE3ODE2NzEzMjMzMTdfNThyYWhkZ2xsN2E.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNDh3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzU3XzllemptbHVvbmFl.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtNDl3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzM5X2lxZmhrcDdmNzNy.jpg',
  '/templates/song-hy-hong-lien/images/aW1hZ2UtMjd3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMzAxX3RvZzk3dm1yM2pw.jpg',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '10:00', title: 'Đón tiếp khách mời', desc: 'Đón chào quan viên hai họ và bạn bè thân hữu' },
  { time: '10:30', title: 'Chụp ảnh lưu niệm', desc: 'Ghi lại những khoảnh khắc đẹp tại Photo Booth' },
  { time: '11:00', title: 'Cử hành hôn lễ', desc: 'Nghi thức trao nhẫn cưới và hẹn ước trọn đời' },
  { time: '11:30', title: 'Cắt bánh & Rót rượu', desc: 'Nâng ly chúc mừng hạnh phúc lứa đôi' },
  { time: '12:00', title: 'Khai tiệc mừng', desc: 'Thưởng thức tiệc mừng cùng gia đình hai họ' },
  { time: '13:30', title: 'Tiễn khách & Cảm ơn', desc: 'Gửi lời triân và lời chúc bình an đến quý khách' },
];

const DRESS_CODES = [
  { color: '#D7CCB8', label: 'Tone Be' },
  { color: '#FFFFFF', label: 'Tone Trắng' },
  { color: '#7BA7D9', label: 'Tone Xanh' },
];

/**
 * Giao diện mẫu thiệp Song Hỷ - Hồng Liên:
 * - Phong cách Á Đông hiện đại với tông đỏ son (#800001) và nền kem ấm (#FFFDF9).
 * - Biểu tượng chữ Song Hỷ 囍 nghệ thuật, khung ảnh vòm cung uốn lượn phong cách studio sang trọng.
 * - Đầy đủ các phần: Bìa mở đầu, Lời ngỏ, Thông tin hai nhà, Lịch cưới, Sự kiện, Lịch trình, Trang phục, Album ảnh, Mừng cưới, Sổ lưu bút và Lời cảm ơn.
 */
export function SongHyHongLienTemplate({
  payload,
  guestName,
  preferredSide,
}: SongHyHongLienTemplateProps) {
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

  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/song-hy-hong-lien/images/aW1hZ2UtMTd3YXRlcm1hcmtlZF8xNzgxNjcxMzIzMjAyX2ZwYXMweGltZGQ.jpg',
  );
  const albumImages = resolveCuratedAlbumPhotos(
    wedding.cover_image_url,
    wedding.album_urls ?? [],
    GALLERY_PHOTOS,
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
        <SongHyHongLienArchCover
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
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#FFFDF9] text-[#2C2320] shadow-2xl selection:bg-[#800001] selection:text-white">
            
            {/* 1. KHỐI BÌA CHÍNH (HERO COVER SẮC NÉT VỚI CHỮ SONG HỶ 囍 NGHỆ THUẬT) */}
            <section id="cover" className="relative flex flex-col items-center px-4 pt-10 pb-8 text-center bg-gradient-to-b from-[#FAF4EE] via-[#FFFDF9] to-[#FFFDF9]">
              
              {/* Biểu tượng Song Hỷ */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="scale-pop" className="flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center w-16 h-16 rounded-full border border-[#800001]/30 bg-[#800001]/5 text-[#800001] shadow-inner">
                  <span className="font-serif text-3xl font-bold tracking-tight">囍</span>
                </div>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#800001]">
                  Trân Trọng Kính Mời
                </p>
              </ScrollReveal>

              {/* Tên cô dâu chú rể & Tiêu đề Hôn Lễ */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={80} variant="text-reveal" className="mt-4 space-y-1">
                <h1 className="font-serifEditorial text-3xl sm:text-4xl font-bold text-[#800001] tracking-wide">
                  {groomFullName || 'Tuấn Phúc'} &amp; {brideFullName || 'Hoài Oanh'}
                </h1>
                <p className="font-serif text-sm italic text-[#6E5D57]">
                  Lễ Thành Hôn
                </p>
              </ScrollReveal>

              {/* Ngày tháng nghệ thuật */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={130} variant="text-reveal" className="my-5 flex items-center justify-center gap-3 text-xs tracking-widest text-[#800001] font-medium uppercase">
                <span className="h-px w-8 bg-[#800001]/30" />
                <span>{primaryEvent.solar_date}</span>
                <span className="h-px w-8 bg-[#800001]/30" />
              </ScrollReveal>

              {/* Khung ảnh cưới studio uốn vòm đỏ son */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="scale-pop" className="relative w-full max-w-[380px] aspect-[3/4.2] rounded-t-[160px] rounded-b-2xl overflow-hidden p-2 bg-gradient-to-b from-[#800001]/20 to-[#800001]/5 shadow-xl border border-[#800001]/20">
                <div className="relative w-full h-full rounded-t-[152px] rounded-b-xl overflow-hidden">
                  <Image
                    src={heroImage}
                    alt={`${groomFullName} & ${brideFullName}`}
                    fill
                    priority
                    sizes="(max-width: 500px) 100vw, 500px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 inset-x-0 text-center text-white">
                    <p className="text-xs tracking-[0.2em] font-light uppercase opacity-90">
                      {copy.title('save_the_date', 'Save Our Date')}
                    </p>
                    <p className="font-serifEditorial text-lg font-bold">
                      {primaryEvent.solar_date}
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Hai nút hành động nhanh đầu trang */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={240} variant="slide-up" className="mt-6 flex items-center justify-center gap-3 text-xs">
                <a
                  href="#events"
                  className="rounded-full bg-[#800001] px-5 py-2 font-medium text-white shadow-sm transition hover:bg-[#680001]"
                >
                  Sự kiện cưới
                </a>
                <a
                  href="#gift"
                  className="rounded-full bg-white px-5 py-2 font-medium text-[#800001] border border-[#800001]/30 shadow-sm transition hover:bg-[#FAF4EE]"
                >
                  Gửi mừng cưới
                </a>
              </ScrollReveal>
            </section>

            {/* 2. LỜI NGỎ YÊU THƯƠNG */}
            <section id="letter" className="px-6 py-12 border-t border-[#800001]/10 bg-white text-center">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-sm">
                <div className="inline-block px-4 py-1 text-xs font-semibold tracking-widest text-[#800001] uppercase border-y border-[#800001]/30">
                  Lời Ngỏ Yêu Thương
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#5A4D48] italic font-serif">
                  {copy.quote(
                    '“Chúng tôi đã gặp được người khiến mỗi ngày trôi qua đều trở nên dịu dàng hơn. Từ những điều bình dị, yêu thương lớn dần và trở thành lời hẹn ước trăm năm. Rất mong được đón tiếp quý vị đến chung vui và chứng kiến thời khắc ý nghĩa này.”',
                  )}
                </p>

                {resolvedGuestName && (
                  <div className="mt-6 inline-flex flex-col items-center p-3.5 rounded-xl border border-[#800001]/20 bg-[#FAF4EE] w-full">
                    <span className="text-[11px] uppercase tracking-wider text-[#800001]/80 font-medium">
                      {copy.heroInvite('Kính gửi đến')}
                    </span>
                    <span className="mt-1 font-serifEditorial text-base font-bold text-[#800001]">
                      {resolvedGuestName}
                    </span>
                  </div>
                )}
              </ScrollReveal>
            </section>

            {/* 3. THÔNG TIN HAI NHÀ GIA ĐÌNH */}
            <section id="family-info" className="border-t border-[#800001]/10 bg-[#FAF4EE] px-6 py-12 text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                  Gia Đình Hai Họ
                </span>
                <h2 className="mt-1 font-serifEditorial text-2xl font-bold text-[#2C2320]">
                  Thông Tin Đại Diện
                </h2>
              </ScrollReveal>

              <div className="grid grid-cols-2 gap-4 text-left">
                {/* Nhà Trai */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm">
                  <p className="font-serifEditorial text-lg font-semibold text-[#800001]">
                    {groomFullName || 'Ngô Tuấn Phúc'}
                  </p>
                  <p className="mt-1 text-[11px] font-bold tracking-widest text-[#800001]/80 uppercase">
                    Nhà Trai
                  </p>
                  <div className="mt-2 text-xs leading-relaxed text-[#5A4D48] space-y-0.5">
                    <p>{wedding.groom_info.father_name ? `Ông: ${wedding.groom_info.father_name}` : 'Ông: Ngô Thanh Hùng'}</p>
                    <p>{wedding.groom_info.mother_name ? `Bà: ${wedding.groom_info.mother_name}` : 'Bà: Dương Thu Mai'}</p>
                    <p className="mt-1.5 text-[11px] text-[#7A6D68]">
                      {wedding.groom_info.family_address || '195 Hai Bà Trưng, Quận Hải Châu, Đà Nẵng'}
                    </p>
                  </div>
                </ScrollReveal>

                {/* Nhà Gái */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm">
                  <p className="font-serifEditorial text-lg font-semibold text-[#800001]">
                    {brideFullName || 'Lý Hoài Oanh'}
                  </p>
                  <p className="mt-1 text-[11px] font-bold tracking-widest text-[#800001]/80 uppercase">
                    Nhà Gái
                  </p>
                  <div className="mt-2 text-xs leading-relaxed text-[#5A4D48] space-y-0.5">
                    <p>{wedding.bride_info.father_name ? `Ông: ${wedding.bride_info.father_name}` : 'Ông: Lý Đức Bình'}</p>
                    <p>{wedding.bride_info.mother_name ? `Bà: ${wedding.bride_info.mother_name}` : 'Bà: Ngô Ngọc Hoa'}</p>
                    <p className="mt-1.5 text-[11px] text-[#7A6D68]">
                      {wedding.bride_info.family_address || '36 Nguyễn Huệ, Quận 3, TP. Hồ Chí Minh'}
                    </p>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 4. LỊCH CƯỚI & ĐỒNG HỒ ĐẾM NGƯỢC */}
            <section id="calendar" className="border-t border-[#800001]/10 bg-white px-6 py-12 text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                  Ngày Hạnh Phúc
                </span>
                <h2 className="mt-1 font-serifEditorial text-2xl font-bold text-[#2C2320]">
                  Lịch Cưới &amp; Đếm Ngược
                </h2>
              </ScrollReveal>

              <div className="space-y-4">
                {sections.countdown && (
                  <div className="p-4 rounded-2xl bg-[#FAF4EE] border border-[#800001]/15 shadow-sm">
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

                <div className="p-4 rounded-2xl bg-[#FAF4EE] border border-[#800001]/15 shadow-sm">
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

            {/* 5. SỰ KIỆN CƯỚI & BẢN ĐỒ CHỈ ĐƯỜNG */}
            <section id="events" className="border-t border-[#800001]/10 bg-[#FAF4EE] px-6 py-12">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                  Sự Kiện Trọng Đại
                </span>
                <h2 className="mt-1 font-serifEditorial text-2xl font-bold text-[#2C2320]">
                  Thời Gian &amp; Địa Điểm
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
              <section className="border-t border-[#800001]/10 bg-white px-6 py-10 text-center">
                <div className="mx-auto max-w-sm">
                  <h2 className="font-serifEditorial text-2xl font-bold text-[#800001]">
                    {copy.title('our_story', 'Câu Chuyện Tình Yêu')}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#5A4D48]">{customStoryText}</p>
                </div>
              </section>
            )}

            {/* 6. LỊCH TRÌNH NGÀY CƯỚI (TIMELINE) */}
            {sections.timeline && (
              <section id="timeline" className="border-t border-[#800001]/10 bg-white px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                    Thời Gian Biểu
                  </span>
                  <h2 className="mt-1 font-serifEditorial text-2xl font-bold text-[#2C2320]">
                    {copy.title('timeline', 'Lịch Trình Hôn Lễ')}
                  </h2>
                </ScrollReveal>

                <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#800001]/20">
                  {timelineItems.map((item, idx) => (
                    <ScrollReveal key={idx} ready={isIntroReady} delayMs={idx * 70} variant="slide-up" className="relative pl-4">
                      <span className="absolute -left-[21px] top-1.5 w-3 h-3 rounded-full border-2 border-white bg-[#800001] shadow" />
                      <div className="p-3.5 rounded-xl bg-[#FAF4EE] border border-[#800001]/15 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-serifEditorial font-bold text-[#800001] text-base">
                            {item.title}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#800001]/10 text-[#800001]">
                            {item.time}
                          </span>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs text-[#6E5D57] leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* 7. QUY ĐỊNH TRANG PHỤC (DRESS CODE) */}
            {sections.dresscode && (
              <section id="dress-code" className="border-t border-[#800001]/10 bg-[#FAF4EE] px-6 py-8 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#800001]">
                    Khuyến Nghị
                  </p>
                  <h3 className="mt-1 font-serifEditorial text-xl font-bold text-[#2C2320]">
                    {copy.title('dress_code', 'Trang Phục Tham Dự')}
                  </h3>
                  <p className="mt-2 text-xs text-[#6E5D57] max-w-xs mx-auto">
                    {copy.dresscodeNote(
                      'Để tạo nên những bức ảnh kỷ niệm đồng điệu và đẹp mắt, quý khách có thể ưu tiên các tông màu dưới đây:',
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
                    {dresscodeSwatches.map((dc, i) => (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <div
                          className="w-10 h-10 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: dc.color }}
                        />
                        <span className="text-[11px] font-medium text-[#5A4D48]">{dc.label}</span>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* 8. ALBUM ẢNH CƯỚI NGHỆ THUẬT */}
            {sections.album && (
              <section id="album" className="border-t border-[#800001]/10 bg-white px-4 py-12 text-center">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-6">
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                    Khoảnh Khắc Kỷ Niệm
                  </span>
                  <h2 className="mt-1 font-serifEditorial text-2xl font-bold text-[#2C2320]">
                    {copy.title('album', 'Album Ảnh Cưới')}
                  </h2>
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
                        className={`relative w-full overflow-hidden rounded-lg bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#800001] transition-transform active:scale-95 ${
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

            {/* 9. VIDEO KỶ NIỆM (NẾU CÓ TRONG GÓI PREMIUM) */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* 10. HỘP MỪNG CƯỚI TRỰC TUYẾN */}
            {sections.bank_qr && (
              <section id="gift" className="border-t border-[#800001]/10 bg-[#FAF4EE] px-6 py-12 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="max-w-sm mx-auto space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#800001]">
                    Mừng Cưới
                  </span>
                  <h2 className="font-serifEditorial text-2xl font-bold text-[#2C2320]">
                    Hộp Mừng Cưới Trực Tuyến
                  </h2>
                  <p className="text-xs text-[#6E5D57] leading-relaxed">
                    Sự hiện diện và lời chúc phúc của quý khách là món quà trân quý nhất dành cho hai bạn. Nếu không thể đến dự trực tiếp, quý khách có thể gửi mừng cưới qua thông tin bên dưới:
                  </p>

                  <div className="pt-3 flex justify-center">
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

            {/* 11. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT */}
            {sections.rsvp && (
              <section id="rsvp" className="border-t border-[#800001]/10 bg-white px-6 py-12">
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

            {/* 12. LỜI CẢM ƠN & BÌA KẾT THÚC (ENDING) */}
            <footer className="relative px-6 py-12 text-center bg-gradient-to-b from-white via-[#FAF4EE] to-[#FAF4EE] border-t border-[#800001]/10">
              <div className="max-w-sm mx-auto space-y-5">
                
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-36 h-48 mx-auto rounded-t-full rounded-b-lg overflow-hidden border-2 border-[#800001]/20 shadow-md">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn từ cô dâu và chú rể"
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="space-y-2">
                  <p className="font-serif text-3xl font-bold text-[#800001]">
                    囍
                  </p>
                  <h3 className="font-serifEditorial text-2xl font-bold text-[#800001]">
                    {copy.title('thank_you', 'Chân Thành Cảm Ơn')}
                  </h3>
                  <p className="text-xs text-[#5A4D48] leading-relaxed font-serif italic max-w-xs mx-auto">
                    {copy.thankYou(
                      'Cảm ơn quý khách đã luôn yêu thương, đồng hành và hiện diện cùng chúng tôi trong ngày khởi đầu cho một hành trình hạnh phúc mới.',
                    )}
                  </p>
                </ScrollReveal>

                <div className="pt-4 border-t border-[#800001]/10 text-[11px] text-[#800001]/70 tracking-widest uppercase">
                  {groomShortName} &amp; {brideShortName}
                </div>

              </div>
            </footer>

            {/* POPUP PHÓNG TO XEM ẢNH */}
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
