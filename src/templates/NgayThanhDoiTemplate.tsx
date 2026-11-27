'use client';

import { useState } from 'react';
import Image from 'next/image';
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

interface NgayThanhDoiTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'duo-portraits', label: 'Cô dâu chú rể' },
  { id: 'family-info', label: 'Thông tin hai nhà' },
  { id: 'album', label: 'Album ảnh cưới' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'rsvp', label: 'Xác nhận tham dự' },
];

const GALLERY_PHOTOS = [
  '/templates/ngay-thanh-doi/images/d5eb14fc55-aW1hZ2UtMTZ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTA3X3ZvcXhlczkzbXg.jpg',
  '/templates/ngay-thanh-doi/images/895d8b3c17-aW1hZ2UtMjR3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTAyX3V6NGNuZ3dhMWc.jpg',
  '/templates/ngay-thanh-doi/images/52cc05f0d7-aW1hZ2UtN3dhdGVybWFya2VkXzE3OTAzNDQzMDY4NTVfaTU2dHE3NXNseA.jpg',
  '/templates/ngay-thanh-doi/images/4dcec21f6b-aW1hZ2UtMzJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2ODE2XzlpaTF4M3oxbjVr.jpg',
  '/templates/ngay-thanh-doi/images/befa8f27a9-aW1hZ2UtNTJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2Nzk1X2toMmk3OHQxdjhu.jpg',
  '/templates/ngay-thanh-doi/images/f9474f6c98-aW1hZ2UtMjV3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzcyX3NvYjBieHo0ZHpq.jpg',
];

/**
 * Giao diện mẫu thiệp Ngày Thành Đôi:
 * - Phong cách Hàn Quốc thanh lịch, tông xám ấm - kem tối giản (#F3F2EE).
 * - Bìa ảnh cưới tràn viền kết hợp chữ viết tay Happy Wedding ánh vàng.
 * - Bộ ảnh đôi uốn góc mềm mại, xấp ảnh xếp tầng và các nút bo tròn hiện đại.
 */
export function NgayThanhDoiTemplate({
  payload,
  guestName,
  preferredSide,
}: NgayThanhDoiTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;

  return (
    <WeddingInvitationShell
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      showEnvelope={false}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide }) => {
        const weddingContent = (
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#F4F3EF] text-[#333333] shadow-2xl selection:bg-[#687268]/20">
            {/* 1. KHỐI BÌA CHÍNH (HERO COVER SẮC NÉT VỚI CHỮ VIẾT TAY ÁNH VÀNG) */}
            <section id="cover" className="relative aspect-[3/4] w-full overflow-hidden bg-[#2C2E2B]">
              <Image
                src="/templates/ngay-thanh-doi/images/d5eb14fc55-aW1hZ2UtMTZ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTA3X3ZvcXhlczkzbXg.jpg"
                alt={`Ảnh cưới ${groomShortName} & ${brideShortName}`}
                fill
                priority
                sizes="(max-width: 500px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1C1A]/85 via-transparent to-black/20" />

              <div className="absolute bottom-8 left-0 right-0 px-6 text-center text-white">
                <p
                  className="text-4xl text-[#F3E7C4] drop-shadow-md sm:text-5xl"
                  style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                >
                  Happy wedding
                </p>
                <h1 className="font-serifEditorial mt-2 text-2xl font-light tracking-wide text-[#FFFFFF] sm:text-3xl">
                  {groomFullName || 'Mạnh Đức'} & {brideFullName || 'Hà Nhi'}
                </h1>
                <p className="mt-1 font-mono text-xs tracking-widest text-[#E5E3DC]">
                  {primaryEvent.solar_date}
                </p>

                {/* Hai nút hành động nhanh đầu trang */}
                <div className="mt-6 flex items-center justify-center gap-3 text-xs">
                  <a
                    href="#events"
                    className="rounded-full bg-white/20 px-5 py-2 font-medium text-white backdrop-blur-md transition hover:bg-white/30"
                  >
                    Sự kiện cưới
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsGiftModalOpen(true)}
                    className="rounded-full bg-white/90 px-5 py-2 font-medium text-[#2C2E2B] shadow-sm transition hover:bg-white"
                  >
                    Gửi mừng cưới
                  </button>
                </div>
              </div>
            </section>

            {/* 2. CHÙM ẢNH ĐÔI NGOẠI CẢNH BO GÓC MỀM MẠI */}
            <section className="space-y-4 px-6 py-12">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/60 shadow-sm">
                <Image
                  src="/templates/ngay-thanh-doi/images/895d8b3c17-aW1hZ2UtMjR3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTAyX3V6NGNuZ3dhMWc.jpg"
                  alt="Ảnh cưới thiên nhiên lãng mạn"
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/60 shadow-sm">
                <Image
                  src="/templates/ngay-thanh-doi/images/52cc05f0d7-aW1hZ2UtN3dhdGVybWFya2VkXzE3OTAzNDQzMDY4NTVfaTU2dHE3NXNseA.jpg"
                  alt="Khoảnh khắc hạnh phúc"
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/60 shadow-sm">
                <Image
                  src="/templates/ngay-thanh-doi/images/4dcec21f6b-aW1hZ2UtMzJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2ODE2XzlpaTF4M3oxbjVr.jpg"
                  alt="Ánh nhìn đong đầy yêu thương"
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              </div>
            </section>

            {/* 3. CHÚ RỂ & CÔ DÂU (HAI KHỐI CHÂN DUNG + THÔNG TIN HAI NHÀ) */}
            <section id="duo-portraits" className="border-t border-[#E5E3DC] bg-[#EBE9E3] px-6 py-14 text-center">
              <div className="mx-auto mb-2 flex justify-center">
                <Image
                  src="/templates/ngay-thanh-doi/images/02acaa3f58-mdu8kt63g3ri.png"
                  alt="Họa tiết hoa cành"
                  width={24}
                  height={24}
                  className="opacity-70"
                />
              </div>
              <p
                className="text-2xl text-[#6B7268] sm:text-3xl"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                Chú rể & Cô dâu
              </p>

              {/* Hai ảnh chân dung uốn vòm */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border-2 border-white shadow-md">
                  <Image
                    src="/templates/ngay-thanh-doi/images/befa8f27a9-aW1hZ2UtNTJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2Nzk1X2toMmk3OHQxdjhu.jpg"
                    alt={groomFullName || 'Chú rể'}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>

                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border-2 border-white shadow-md">
                  <Image
                    src="/templates/ngay-thanh-doi/images/f9474f6c98-aW1hZ2UtMjV3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzcyX3NvYjBieHo0ZHpq.jpg"
                    alt={brideFullName || 'Cô dâu'}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Tên và thông tin gia đình hai bên */}
              <div id="family-info" className="mt-8 grid grid-cols-2 gap-6 text-left">
                <div className="rounded-2xl border border-white bg-white/70 p-4 shadow-sm">
                  <p className="font-serifEditorial text-lg font-semibold text-[#2C2E2B]">
                    {groomFullName || 'Lê Mạnh Đức'}
                  </p>
                  <p className="mt-1 text-[11px] font-bold tracking-widest text-[#7B8579] uppercase">
                    Nhà Trai
                  </p>
                  <div className="mt-2 text-xs leading-relaxed text-[#4A4E49]">
                    <p>{wedding.groom_info.father_name || 'Ông: Lê Văn Thiền'}</p>
                    <p>{wedding.groom_info.mother_name || 'Bà: Trần Ngọc Như'}</p>
                    <p className="mt-1 text-[11px] text-[#7A7E78]">
                      {wedding.groom_info.family_address || 'Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white bg-white/70 p-4 shadow-sm">
                  <p className="font-serifEditorial text-lg font-semibold text-[#2C2E2B]">
                    {brideFullName || 'Vũ Hà Nhi'}
                  </p>
                  <p className="mt-1 text-[11px] font-bold tracking-widest text-[#7B8579] uppercase">
                    Nhà Gái
                  </p>
                  <div className="mt-2 text-xs leading-relaxed text-[#4A4E49]">
                    <p>{wedding.bride_info.father_name || 'Ông: Vũ Anh Đức'}</p>
                    <p>{wedding.bride_info.mother_name || 'Bà: Lê Ngọc Như'}</p>
                    <p className="mt-1 text-[11px] text-[#7A7E78]">
                      {wedding.bride_info.family_address || 'Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. ALBUM ẢNH CƯỚI NGHỆ THUẬT */}
            <section id="album" className="px-6 py-14 text-center">
              <p
                className="text-2xl text-[#6B7268] sm:text-3xl"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                Album Ảnh Cưới
              </p>
              <div className="mx-auto my-3 h-[1px] w-12 bg-[#6B7268]/30" />

              <div className="mt-8 grid grid-cols-2 gap-3">
                {GALLERY_PHOTOS.map((src, index) => (
                  <div
                    key={src}
                    className={`relative overflow-hidden rounded-2xl border border-white shadow-sm ${
                      index === 0 || index === 3 ? 'col-span-2 aspect-[16/10]' : 'aspect-square'
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`Ảnh kỷ niệm ${index + 1}`}
                      fill
                      sizes="500px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 5. LỊCH CƯỚI & ĐẾM NGƯỢC THỜI GIAN */}
            <section id="calendar" className="border-t border-[#E5E3DC] bg-[#EBE9E3] px-6 py-12">
              <div className="text-center">
                <p
                  className="text-2xl text-[#6B7268] sm:text-3xl"
                  style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                >
                  Lịch Cưới
                </p>
              </div>

              <div className="mt-6">
                <CalendarHighlight
                  solarDate={primaryEvent.solar_date}
                  lunarDate={primaryEvent.lunar_date}
                  ceremonyTitle={primaryEvent.ceremony_name}
                  theme={theme}
                  styleCategory={template.style_category}
                />
              </div>

              <div className="mt-4">
                <CountdownTimer
                  solarDate={primaryEvent.solar_date}
                  timeRange={primaryEvent.time_range}
                  ceremonyLabel={primaryEvent.ceremony_name}
                  theme={theme}
                  styleCategory={template.style_category}
                />
              </div>
            </section>

            {/* 6. SỰ KIỆN CƯỚI (TIỆC CƯỚI NHÀ TRAI & LỄ THÀNH HÔN) */}
            <section id="events" className="px-6 py-12 text-center">
              <p
                className="text-2xl text-[#6B7268] sm:text-3xl"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                Sự kiện cưới
              </p>
              <p className="mt-1 text-xs tracking-wider text-[#7A7E78]">
                Hân hạnh đón tiếp Quý khách!
              </p>

              <div className="mt-8 space-y-5 text-left">
                {/* Tiệc Cưới Nhà Trai */}
                <div className="rounded-2xl border border-[#D5D2C8] bg-[#687268] p-6 text-white shadow-md">
                  <p className="font-serifEditorial text-lg font-semibold text-[#F4F3EF]">
                    Tiệc Cưới Nhà Trai
                  </p>
                  <p className="mt-2 text-xs text-[#E2E6E2]">
                    {wedding.groom_event.time_range || '16:30'} - {wedding.groom_event.solar_date}
                  </p>
                  <p className="mt-1 text-xs text-[#D1D8D1]">
                    {wedding.groom_event.address || 'Tư gia nhà trai - Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <a
                      href="#events"
                      className="rounded-full bg-white/20 px-4 py-1.5 font-medium text-white transition hover:bg-white/30"
                    >
                      Xem bản đồ
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsGiftModalOpen(true)}
                      className="rounded-full bg-white px-4 py-1.5 font-medium text-[#4B534B] shadow-sm transition hover:bg-[#F3F2EE]"
                    >
                      Gửi mừng cưới
                    </button>
                  </div>
                </div>

                {/* Lễ Thành Hôn */}
                <div className="rounded-2xl border border-[#D5D2C8] bg-[#687268] p-6 text-white shadow-md">
                  <p className="font-serifEditorial text-lg font-semibold text-[#F4F3EF]">
                    Lễ Thành Hôn
                  </p>
                  <p className="mt-2 text-xs text-[#E2E6E2]">
                    {wedding.groom_event.time_range || '16:30'} - {wedding.groom_event.solar_date}
                  </p>
                  <p className="mt-1 text-xs text-[#D1D8D1]">
                    {wedding.groom_event.address || 'Tư gia nhà trai - Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <a
                      href="#events"
                      className="rounded-full bg-white/20 px-4 py-1.5 font-medium text-white transition hover:bg-white/30"
                    >
                      Xem bản đồ
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsGiftModalOpen(true)}
                      className="rounded-full bg-white px-4 py-1.5 font-medium text-[#4B534B] shadow-sm transition hover:bg-[#F3F2EE]"
                    >
                      Gửi mừng cưới
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. BẢN ĐỒ CHỈ ĐƯỜNG */}
            {sections.map && (
              <section className="border-t border-[#E5E3DC] bg-[#EBE9E3] px-6 py-12">
                <EventsAndMapSection
                  groomEvent={wedding.groom_event}
                  brideEvent={wedding.bride_event}
                  showMap={sections.map}
                  theme={theme}
                  styleCategory={template.style_category}
                  preferredSide={resolvedSide}
                />
              </section>
            )}

            {/* 8. VIDEO KỶ NIỆM (GÓI PREMIUM) */}
            <WeddingVideoShowcase theme={theme} />

            {/* 9. HỘP MỪNG CƯỚI DẠNG HỘP QUÀ TỐI GIẢN */}
            {sections.bank_qr && (
              <section id="gift" className="relative overflow-hidden bg-[#586158] px-6 py-14 text-center text-white">
                <p
                  className="text-2xl text-[#F4F3EF] sm:text-3xl"
                  style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                >
                  Hộp Mừng Cưới
                </p>
                <p className="mt-2 text-xs text-[#D9DFD9]">
                  Vợ chồng xin cảm ơn tất cả tình cảm của mọi người ạ ♥
                </p>

                <div className="mt-8 flex justify-center">
                  <GiftBoxModal
                    bankInfo={wedding.bank_info}
                    theme={theme}
                    styleCategory={template.style_category}
                    preferredSide={resolvedSide}
                  />
                </div>
              </section>
            )}

            {/* 10. LỜI NGỎ TỪ CÔ DÂU CHÚ RỂ */}
            <section id="letter" className="px-6 py-14 text-center">
              <div className="mx-auto mb-2 flex justify-center">
                <Image
                  src="/templates/ngay-thanh-doi/images/02acaa3f58-mdu8kt63g3ri.png"
                  alt="Họa tiết cành lá"
                  width={24}
                  height={24}
                  className="opacity-70"
                />
              </div>
              <p
                className="text-2xl text-[#6B7268] sm:text-3xl"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                Lời Ngỏ
              </p>
              <div className="mx-auto my-3 h-[1px] w-12 bg-[#6B7268]/30" />

              <div className="mx-auto max-w-md space-y-3 text-xs leading-relaxed text-[#4A4E49]">
                <p>
                  Cảm ơn bạn đã luôn dành tình cảm yêu thương cho vợ chồng mình. Chúng mình hiểu rằng mỗi người đều có những bộn bề riêng, bận rộn với công việc, cuộc sống và cả những lo toan cho gia đình.
                </p>
                <p>
                  Nhưng sẽ thật tuyệt vời biết bao nếu trong ngày Hạnh Phúc của chúng mình có sự hiện diện của bạn và người thương. Vợ chồng mình rất mong được đón bạn đến chung vui, cùng chứng kiến khoảnh khắc ý nghĩa và sẻ chia niềm hạnh phúc trong ngày đặc biệt này.
                </p>
                <p className="font-medium text-[#2C2E2B]">
                  Sự có mặt của bạn chính là một món quà vô cùng quý giá đối với chúng mình. Một lần nữa, xin chân thành cảm ơn tất cả mọi người ❤️
                </p>
              </div>

              {/* Bức ảnh kết nối dưới lời ngỏ */}
              <div className="relative mx-auto mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white shadow-sm">
                <Image
                  src="/templates/ngay-thanh-doi/images/1336dde183-aW1hZ2UtNDl3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NjQ2X3Y4YTR2dG1nbTJm.jpg"
                  alt="Cảm ơn quý khách"
                  fill
                  sizes="500px"
                  className="object-cover"
                />
              </div>
            </section>

            {/* 11. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT */}
            <section id="rsvp" className="border-t border-[#E5E3DC] bg-[#EBE9E3] px-6 py-12">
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

            {/* 12. BÌA KẾT THÚC THANK YOU */}
            <section className="relative aspect-[3/4] w-full overflow-hidden bg-[#2C2E2B] text-center text-white">
              <Image
                src="/templates/ngay-thanh-doi/images/72b413040d-aW1hZ2UtNTZ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzA0X3dubzhvZHZxcDdn.jpg"
                alt="Lời tri ân Thank You"
                fill
                sizes="(max-width: 500px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-12 left-0 right-0 px-6">
                <p
                  className="text-4xl text-[#F3E7C4] drop-shadow-md sm:text-5xl"
                  style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
                >
                  Thank You!
                </p>
                <p className="mt-2 font-serifEditorial text-xl font-light text-white">
                  {groomShortName} & {brideShortName}
                </p>
                <p className="mt-1 text-xs text-[#E5E3DC]">
                  Rất hân hạnh được đón tiếp quý vị!
                </p>
              </div>
            </section>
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
