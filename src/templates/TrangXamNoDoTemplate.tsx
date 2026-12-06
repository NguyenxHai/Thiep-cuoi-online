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
import { TrangXamNoDoRibbonCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface TrangXamNoDoTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'announcement', label: 'Báo tin mừng' },
  { id: 'couple', label: 'Cô dâu & Chú rể' },
  { id: 'family-info', label: 'Thông tin hai nhà' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'timeline', label: 'Lịch trình' },
  { id: 'dress-code', label: 'Trang phục' },
  { id: 'album', label: 'Album Studio' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/trang-xam-no-do/images/img_26.jpeg',
  '/templates/trang-xam-no-do/images/img_05.jpeg',
  '/templates/trang-xam-no-do/images/img_08.jpeg',
  '/templates/trang-xam-no-do/images/img_09.jpeg',
  '/templates/trang-xam-no-do/images/img_12.jpeg',
  '/templates/trang-xam-no-do/images/img_15.jpeg',
  '/templates/trang-xam-no-do/images/img_17.jpeg',
  '/templates/trang-xam-no-do/images/img_19.jpeg',
  '/templates/trang-xam-no-do/images/img_21.jpeg',
  '/templates/trang-xam-no-do/images/img_22.jpeg',
];

const WEDDING_TIMELINE_ITEMS = [
  { time: '09:00', title: 'Lễ Thành Hôn', desc: 'Nghi thức trao duyên cử hành trang trọng tại tư gia nhà trai' },
  { time: '10:00', title: 'Đón tiếp khách quý', desc: 'Chào đón gia đình hai họ, người thân và bạn bè tại sảnh tiệc' },
  { time: '11:00', title: 'Khai mạc tiệc mừng', desc: 'Cô dâu chú rể bước vào lễ đường trong tiếng chúc phúc reo vang' },
  { time: '11:30', title: 'Rót rượu & Cắt bánh', desc: 'Cùng nâng ly champage chúc mừng ngày khởi đầu trọn vẹn' },
  { time: '12:30', title: 'Chụp hình kỷ niệm', desc: 'Ghi lại những khoảnh khắc đáng nhớ cùng hai nhân vật chính' },
];

const DRESS_CODES = [
  { color: '#FFFFFF', label: 'Trắng Kem' },
  { color: '#E9ECEF', label: 'Xám Nhạt' },
  { color: '#495057', label: 'Xám Đậm' },
  { color: '#D32F2F', label: 'Đỏ Ruby' },
];

/**
 * Giao diện mẫu thiệp cưới Trắng Xám - Nơ Đỏ (trang-xam-no-do):
 * - Phong cách: Tối giản thanh lịch phong cách Studio Hàn Quốc kết hợp tông nền trắng xám hiện đại.
 * - Điểm nhấn: Chiếc nơ đỏ ruy băng nhỏ xinh xắn nổi bật trên nền váy cưới trắng tinh khôi.
 * - Khung ảnh vòm cong cổ điển, font chữ serif trang nhã và bố cục editorial tạp chí.
 */
export function TrangXamNoDoTemplate({
  payload,
  guestName,
  preferredSide,
}: TrangXamNoDoTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  const heroImage = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/trang-xam-no-do/images/img_26.jpeg',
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
        <TrangXamNoDoRibbonCover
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
            className="txnd-root relative min-h-screen text-[#212529] selection:bg-[#D32F2F] selection:text-white"
            style={{
              backgroundColor: '#F8F9FA',
              fontFamily: '"Playfair Display", "Times New Roman", "Be Vietnam Pro", serif',
            }}
          >
            {/* Style Keyframes & Animation nơ đỏ */}
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes txnd-float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-5px); }
              }
              @keyframes txnd-ribbon {
                0%, 100% { transform: rotate(-2deg); }
                50% { transform: rotate(2deg); }
              }
              .txnd-ribbon { animation: txnd-ribbon 4s ease-in-out infinite; }
              .txnd-arch {
                border-radius: 120px 120px 16px 16px;
              }
            ` }} />

            <div className="mx-auto max-w-[480px] overflow-hidden bg-[#F8F9FA] shadow-2xl">
              {/* 1. SECTION COVER: BÌA STUDIO NƠ ĐỎ */}
              <section id="cover" className="relative isolate overflow-hidden bg-[#FFFFFF] px-5 pb-12 pt-10 text-center">
                {/* Chiếc nơ đỏ nhỏ xinh xắn trên cùng */}
                <div className="txnd-ribbon mx-auto mb-3 h-10 w-16">
                  <Image
                    src="/templates/trang-xam-no-do/images/img_06.png"
                    alt="Nơ đỏ ruy băng"
                    width={80}
                    height={50}
                    className="h-full w-full object-contain"
                    priority
                  />
                </div>

                <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#6C757D]">
                  The Wedding of
                </p>

                {/* Tên cô dâu chú rể phong cách chữ hoa thanh mảnh */}
                <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="my-4 space-y-1">
                  <h1 className="text-3xl font-normal tracking-wider text-[#212529] sm:text-4xl">
                    {groomFullName}
                  </h1>
                  <p className="text-lg italic text-[#D32F2F]">&amp;</p>
                  <h1 className="text-3xl font-normal tracking-wider text-[#212529] sm:text-4xl">
                    {brideFullName}
                  </h1>
                </ScrollReveal>

                {/* Khung ảnh vòm Studio phong cách Hàn Quốc */}
                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={110}
                  variant="scale-pop"
                  className="txnd-arch relative mx-auto my-6 aspect-[3/4] w-full max-w-[340px] overflow-hidden border-4 border-white shadow-xl ring-1 ring-black/5"
                >
                  <Image
                    src={heroImage}
                    alt="Ảnh cưới studio"
                    fill
                    className="object-cover"
                    priority
                  />
                  {/* Nơ đỏ gắn góc ảnh */}
                  <div className="pointer-events-none absolute right-4 top-4 z-10 w-10">
                    <Image
                      src="/templates/trang-xam-no-do/images/img_07.png"
                      alt="Nơ đỏ trang trí"
                      width={50}
                      height={40}
                      className="h-auto w-full object-contain filter drop-shadow"
                    />
                  </div>
                </ScrollReveal>

                {/* Ngày tháng cưới thanh lịch */}
                <div className="my-4 flex items-center justify-center gap-3 text-xs tracking-widest text-[#495057]">
                  <span className="h-[1px] w-10 bg-[#CED4DA]" />
                  <span>{primaryEvent.solar_date}</span>
                  <span className="h-[1px] w-10 bg-[#CED4DA]" />
                </div>

                {/* Khung mời khách trân trọng */}
                <ScrollReveal
                  ready={isIntroReady}
                  requireScroll={false}
                  delayMs={180}
                  variant="slide-up"
                  className="mx-auto mt-6 max-w-[340px] rounded-2xl border border-[#E9ECEF] bg-[#F8F9FA] p-4 text-[#212529] shadow-sm"
                >
                  <p className="text-xs uppercase tracking-wider text-[#6C757D]">
                    {copy.heroInvite('Thư mời tiệc cưới')}
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#D32F2F]">
                    {resolvedGuestName}
                  </p>
                  <p className="mt-1 text-xs text-[#6C757D]">
                    Rất hân hạnh được đón tiếp bạn trong ngày vui của chúng mình
                  </p>
                </ScrollReveal>
              </section>

              {/* 2. SECTION ANNOUNCEMENT: LỜI NGỎ & BÁO TIN MỪNG */}
              <section id="announcement" className="relative bg-[#F8F9FA] px-6 py-12 text-center">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="mx-auto max-w-sm rounded-2xl border border-[#E9ECEF] bg-white p-6 shadow-sm">
                  {/* Nơ đỏ trang trí tiêu đề */}
                  <div className="mx-auto mb-2 h-7 w-12">
                    <Image
                      src="/templates/trang-xam-no-do/images/img_10.png"
                      alt="Nơ đỏ"
                      width={60}
                      height={35}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                    Báo Tin Mừng
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                    Ngày Hạnh Phúc
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />

                  <p className="mt-4 text-sm italic leading-relaxed text-[#212529]">
                    {copy.hasCustomQuote ? (
                      copy.quote('')
                    ) : (
                      <>
                        &quot;Hữu duyên nên nghĩa vợ chồng,<br />
                        Trăm năm giữ trọn tấm lòng cùng nhau.&quot;
                      </>
                    )}
                  </p>

                  {sections.love_story && (
                    <p className="mt-4 text-xs leading-relaxed text-[#6C757D]">
                      {copy.story(
                        'Sau những ngày tháng cùng sẻ chia và gắn kết, chúng mình quyết định bước tiếp cùng nhau trên con đường phía trước với tư cách là vợ chồng.',
                      )}
                    </p>
                  )}
                </ScrollReveal>
              </section>

              {/* 3. SECTION COUPLE: CHÚ RỂ & CÔ DÂU */}
              <section id="couple" className="relative bg-[#FFFFFF] px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                    Cô Dâu &amp; Chú Rể
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                    Cặp Đôi
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />
                </ScrollReveal>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  {/* Chú rể */}
                  <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-2xl border border-[#E9ECEF] bg-[#F8F9FA] p-3 text-center shadow-sm">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-gray-100">
                      <Image
                        src={albumImages[0] || heroImage}
                        alt={groomFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-3">
                      <h3 className="text-sm font-bold text-[#212529]">
                        {groomFullName}
                      </h3>
                      <p className="text-xs text-[#D32F2F]">Chú Rể</p>
                      <p className="mt-0.5 text-[11px] text-[#6C757D]">
                        {wedding.groom_info.birth_order || 'Trưởng Nam'}
                      </p>
                    </div>
                  </ScrollReveal>

                  {/* Cô dâu */}
                  <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-2xl border border-[#E9ECEF] bg-[#F8F9FA] p-3 text-center shadow-sm">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-gray-100">
                      <Image
                        src={albumImages[1] || heroImage}
                        alt={brideFullName}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="mt-3">
                      <h3 className="text-sm font-bold text-[#212529]">
                        {brideFullName}
                      </h3>
                      <p className="text-xs text-[#D32F2F]">Cô Dâu</p>
                      <p className="mt-0.5 text-[11px] text-[#6C757D]">
                        {wedding.bride_info.birth_order || 'Út Nữ'}
                      </p>
                    </div>
                  </ScrollReveal>
                </div>
              </section>

              {/* 4. SECTION FAMILY: THÔNG TIN HAI NHÀ */}
              <section id="family-info" className="relative bg-[#F8F9FA] px-6 py-10">
                <div className="rounded-2xl border border-[#E9ECEF] bg-white p-6 shadow-sm">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                      Thông Tin Hai Họ
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                      Đại Diện Gia Đình
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />
                  </ScrollReveal>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-left">
                    {/* Nhà trai */}
                    <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#E9ECEF] bg-[#F8F9FA] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#D32F2F]">
                        Nhà Trai
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#212529]">
                        {wedding.groom_info.father_name && `Ông: ${wedding.groom_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#212529]">
                        {wedding.groom_info.mother_name && `Bà: ${wedding.groom_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6C757D]">
                        {wedding.groom_event.address}
                      </p>
                    </ScrollReveal>

                    {/* Nhà gái */}
                    <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#E9ECEF] bg-[#F8F9FA] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#D32F2F]">
                        Nhà Gái
                      </p>
                      <p className="mt-2 text-xs font-semibold text-[#212529]">
                        {wedding.bride_info.father_name && `Ông: ${wedding.bride_info.father_name}`}
                      </p>
                      <p className="text-xs font-semibold text-[#212529]">
                        {wedding.bride_info.mother_name && `Bà: ${wedding.bride_info.mother_name}`}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6C757D]">
                        {wedding.bride_event.address}
                      </p>
                    </ScrollReveal>
                  </div>
                </div>
              </section>

              {/* 5. SECTION CALENDAR: LỊCH CƯỚI & ĐẾM NGƯỢC */}
              <section id="calendar" className="relative bg-[#FFFFFF] px-6 py-12 text-center">
                <div className="rounded-2xl border border-[#E9ECEF] bg-[#F8F9FA] p-6 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                    Thời Gian Hôn Lễ
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                    Lịch Cưới &amp; Đếm Ngược
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />

                  {/* Lịch nổi bật */}
                  <div className="mt-6 rounded-xl border border-[#E9ECEF] bg-white p-4">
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
              <section id="events" className="relative bg-[#F8F9FA] px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                    Địa Điểm Tổ Chức
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                    Sự Kiện Cưới &amp; Chỉ Đường
                  </h2>
                  <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />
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
                <section id="timeline" className="relative bg-[#FFFFFF] px-6 py-12">
                  <div className="rounded-2xl border border-[#E9ECEF] bg-[#F8F9FA] p-6 shadow-sm">
                    <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                        Chương Trình
                      </p>
                      <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                        {copy.title('timeline', 'Lịch Trình Tiệc Cưới')}
                      </h2>
                      <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />
                    </ScrollReveal>

                    <div className="mt-6 space-y-4">
                      {copy.timelineItems(WEDDING_TIMELINE_ITEMS).map((item, idx) => {
                        const itemDesc =
                          (item as { description?: string; desc?: string }).description ||
                          (item as { desc?: string }).desc ||
                          '';
                        return (
                          <ScrollReveal
                            key={idx}
                            ready={isIntroReady}
                            delayMs={idx * 65}
                            variant="slide-up"
                            className="flex items-center gap-4 rounded-xl border border-[#E9ECEF] bg-white p-3.5 transition hover:border-[#D32F2F]/50 shadow-sm"
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D32F2F] text-xs font-bold text-white shadow-sm">
                              {item.time}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-bold text-[#212529]">
                                {item.title}
                              </h4>
                              {itemDesc && (
                                <p className="mt-0.5 text-xs text-[#6C757D]">
                                  {itemDesc}
                                </p>
                              )}
                            </div>
                          </ScrollReveal>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* 8. SECTION DRESS CODE: TRANG PHỤC GỢI Ý */}
              {sections.dresscode && (
                <section id="dress-code" className="relative bg-[#F8F9FA] px-6 py-10 text-center">
                  <ScrollReveal ready={isIntroReady} variant="slide-up" className="rounded-2xl border border-[#E9ECEF] bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                      Trang Phục Gợi Ý
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#212529]">
                      {copy.title('dress_code', 'Dress Code')}
                    </h2>
                    <p className="mt-2 text-xs text-[#6C757D]">
                      {copy.dresscodeNote(
                        'Quý khách có thể ưu tiên các gam màu trang nhã dưới đây để cùng tạo nên những khung hình đẹp nhất:',
                      )}
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-5">
                      {copy.dresscodeColorLabels(DRESS_CODES).map((dc, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5">
                          <span
                            className="h-10 w-10 rounded-full border-2 border-white shadow-md ring-1 ring-black/10"
                            style={{ backgroundColor: dc.color }}
                          />
                          <span className="text-xs font-medium text-[#212529]">{dc.label}</span>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </section>
              )}

              {/* 9. VIDEO SHOWCASE (NẾU ĐƯỢC BẬT) */}
              <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

              {/* 10. SECTION ALBUM: BỘ SƯU TẬP STUDIO */}
              {sections.album && (
                <section id="album" className="relative bg-[#FFFFFF] px-6 py-12 text-center">
                  <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                    <div className="mx-auto mb-2 h-7 w-12">
                      <Image
                        src="/templates/trang-xam-no-do/images/img_11.png"
                        alt="Nơ đỏ"
                        width={60}
                        height={35}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                      Kỷ Niệm Tình Yêu
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                      {copy.title('album', 'Album Ảnh Cưới')}
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />
                  </ScrollReveal>

                  <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {albumImages.map((url, index) => (
                      <ScrollReveal
                        key={index}
                        ready={isIntroReady}
                        delayMs={(index % 3) * 80}
                        variant="scale-pop"
                      >
                        <div
                          onClick={() => setSelectedPhotoIndex(index)}
                          className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl border border-[#E9ECEF] bg-gray-100 shadow-sm"
                        >
                          <Image
                            src={url}
                            alt={`Ảnh studio ${index + 1}`}
                            fill
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Modal xem ảnh lớn */}
                  {selectedPhotoIndex !== null && (
                    <div
                      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                      onClick={() => setSelectedPhotoIndex(null)}
                    >
                      <div className="relative max-h-[90vh] max-w-[90vw]">
                        <Image
                          src={albumImages[selectedPhotoIndex] || heroImage}
                          alt="Ảnh cưới xem lớn"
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
                <section id="gift" className="relative bg-[#F8F9FA] px-6 py-12 text-center">
                  <div className="rounded-2xl border border-[#E9ECEF] bg-white p-6 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#6C757D]">
                      Mừng Cưới
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-[#212529]">
                      Hộp Quà Mừng Trực Tuyến
                    </h2>
                    <div className="mx-auto my-3 h-[1px] w-12 bg-[#D32F2F]" />

                    <p className="mt-3 text-xs leading-relaxed text-[#6C757D]">
                      Sự hiện diện và lời chúc phúc của quý khách là món quà quý giá nhất.
                      Quý khách có thể gửi mừng cưới qua số tài khoản hoặc mã chuyển khoản tiện lợi dưới đây.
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
                <section id="rsvp" className="relative bg-[#FFFFFF] px-6 py-12">
                  <RsvpWishSection
                    weddingId={wedding.id}
                    initialWishes={wishes}
                    initialPagination={wishes_pagination}
                    defaultGuestName={resolvedGuestName}
                    defaultEventSide={resolvedSide ?? 'both'}
                    canSubmit={sections.can_submit_rsvp}
                    theme={theme}
                    styleCategory={template.style_category}
                    sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút & Xác Nhận Tham Dự')}
                    revealOnScroll
                    revealReady={isIntroReady}
                  />
                </section>
              )}

              {/* 13. LỜI CẢM ƠN KẾT THIỆP */}
              <footer className="relative bg-[#212529] px-6 py-14 text-center text-white">
                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto aspect-[3/4] w-full max-w-[220px] overflow-hidden rounded-xl border-2 border-white/20 shadow-xl">
                  <Image
                    src={endingPhoto}
                    alt="Lời cảm ơn"
                    fill
                    className="object-cover"
                  />
                </ScrollReveal>

                <div className="mx-auto mt-6 h-8 w-14">
                  <Image
                    src="/templates/trang-xam-no-do/images/img_13.png"
                    alt="Nơ đỏ"
                    width={60}
                    height={35}
                    className="h-full w-full object-contain"
                  />
                </div>

                <h3 className="mt-3 text-2xl font-normal tracking-wide text-white">
                  {copy.title('thank_you', 'Thank You!')}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#ADB5BD]">
                  {copy.thankYou(
                    'Chân thành cảm ơn sự hiện diện và những lời chúc tốt đẹp nhất của bạn dành cho chúng mình!',
                  )}
                </p>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#D32F2F]">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#D32F2F]">Groom &amp; Bride</span>
                  <span className="text-white">{groomShortName} &amp; {brideShortName}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#D32F2F]">Groom &amp; Bride</span>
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
