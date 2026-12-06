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
import { LongPhungDoGateCover } from '@/components/wedding/SignatureBatch2Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedAlbumPhotos, resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface LongPhungDoTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'letter', label: 'Lời ngỏ' },
  { id: 'family-info', label: 'Thông tin hai họ' },
  { id: 'ceremony', label: 'Lễ thành hôn' },
  { id: 'reception', label: 'Tiệc cưới' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'timeline', label: 'Lịch trình tiệc' },
  { id: 'dress-code', label: 'Trang phục' },
  { id: 'album', label: 'Album ảnh cưới' },
  { id: 'gift', label: 'Hộp mừng cưới' },
  { id: 'rsvp', label: 'Sổ lưu bút' },
];

const DEFAULT_ALBUM_PHOTOS = [
  '/templates/long-phung-do/images/asset_4.jpg',
  '/templates/long-phung-do/images/asset_5.jpg',
  '/templates/long-phung-do/images/asset_6.jpg',
  '/templates/long-phung-do/images/asset_7.jpg',
  '/templates/long-phung-do/images/asset_8.jpg',
];

const DRESS_CODES = [
  { color: '#8B0000', label: 'Đỏ Truyền Thống' },
  { color: '#D4AF37', label: 'Vàng Kim Hoàng Gia' },
  { color: '#FFF8DC', label: 'Trắng Kem Quý Phái' },
  { color: '#2B1B17', label: 'Nâu Trầm Cổ Điển' },
];

const TIMELINE_STEPS = [
  {
    time: '10:00',
    title: 'Đón khách',
    subTitle: '賓客迎接',
    desc: 'Đón tiếp quan viên hai họ, bạn bè và chụp hình kỷ niệm cùng cô dâu chú rể',
    icon: '/templates/long-phung-do/images/asset_9.webp',
  },
  {
    time: '10:30',
    title: 'Khai tiệc',
    subTitle: '開席',
    desc: 'Cử hành nghi thức hôn lễ truyền thống, chúc phúc trăm năm hòa hợp',
    icon: '/templates/long-phung-do/images/asset_16.webp',
  },
  {
    time: '10:45',
    title: 'Rót rượu & Cắt bánh',
    subTitle: '敬酒、切蛋糕',
    desc: 'Nâng ly rượu giao bôi, thắt chặt mối lương duyên sắc son bền chặt',
    icon: '/templates/long-phung-do/images/asset_12.webp',
  },
  {
    time: '11:00',
    title: 'Phục vụ món chính',
    subTitle: '上主菜',
    desc: 'Thưởng thức mâm cỗ cưới thịnh soạn trong không gian ấm áp, thân tình',
    icon: '/templates/long-phung-do/images/asset_10.webp',
  },
  {
    time: '13:00',
    title: 'Kết thúc tiệc',
    subTitle: '宴會結束',
    desc: 'Gia đình gửi lời cảm ơn chân thành và trao quà lưu niệm tới quý khách',
    icon: '/templates/long-phung-do/images/asset_13.webp',
  },
];

export function LongPhungDoTemplate({
  payload,
  guestName,
  preferredSide,
}: LongPhungDoTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const customDresscodeNote = copy.dresscodeNote('');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const groomShortName = wedding.groom_info.short_name || 'Hoài Nam';
  const brideShortName = wedding.bride_info.short_name || 'Ngọc Linh';
  const groomFullName = wedding.groom_info.full_name || 'Phan Hoài Nam';
  const brideFullName = wedding.bride_info.full_name || 'Lê Ngọc Linh';

  const groomDad = wedding.groom_info.father_name || 'Phan Tiến Minh';
  const groomMom = wedding.groom_info.mother_name || 'Vương Thị Hồng';
  const groomAddress = wedding.groom_info.family_address || 'Số 85 Nguyễn Thái Sơn, Phường 4, Gò Vấp, TP. Hồ Chí Minh';

  const brideDad = wedding.bride_info.father_name || 'Lê Đăng Khoa';
  const brideMom = wedding.bride_info.mother_name || 'Nguyễn Kim Oanh';
  const brideAddress = wedding.bride_info.family_address || 'Ngõ 95 Láng Hạ, Láng Hạ, Đống Đa, Hà Nội';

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
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <LongPhungDoGateCover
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
            className="relative min-h-screen bg-[#680E0E] text-[#E9CE9E] font-serifLora selection:bg-[#E9CE9E] selection:text-[#680E0E] pb-24 overflow-x-hidden"
            style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
          >
            {/* Background texture & CSS Keyframe Animations */}
            <style dangerouslySetInnerHTML={{
              __html: `
              @keyframes lpdc-rise {
                0% { transform: translateY(4vh); opacity: 0; }
                15% { opacity: 0.6; }
                60% { transform: translateY(-40vh) translateX(12px); opacity: 0.6; }
                100% { transform: translateY(-90vh); opacity: 0; }
              }
              @keyframes lpd-glow {
                0%, 100% { filter: drop-shadow(0 0 10px rgba(233, 206, 158, 0.4)); }
                50% { filter: drop-shadow(0 0 24px rgba(233, 206, 158, 0.8)); }
              }
              @keyframes lpd-float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-6px); }
              }
              .gold-border {
                border: 1px solid rgba(233, 206, 158, 0.4);
                box-shadow: 0 0 20px rgba(0,0,0,0.4), inset 0 0 15px rgba(233, 206, 158, 0.15);
              }
              .gold-gradient-text {
                background: linear-gradient(135deg, #FFE8B8 0%, #E9CE9E 50%, #C9A464 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
              }
            `}} />

            {/* Các hạt pháo hoa hoàng kim lơ lửng */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 opacity-40">
              <span className="absolute left-[15%] bottom-[10%] w-2 h-2 rounded-full bg-[#E9CE9E] animate-[lpdc-rise_7s_infinite_ease-out]" />
              <span className="absolute left-[70%] bottom-[15%] w-1.5 h-1.5 rounded-full bg-[#FFE8B8] animate-[lpdc-rise_9s_infinite_ease-out_1.5s]" />
              <span className="absolute left-[40%] bottom-[5%] w-2.5 h-2.5 rounded-full bg-[#C9A464] animate-[lpdc-rise_8s_infinite_ease-out_3s]" />
              <span className="absolute left-[85%] bottom-[8%] w-1.5 h-1.5 rounded-full bg-[#E9CE9E] animate-[lpdc-rise_11s_infinite_ease-out_2s]" />
            </div>

            {/* 1. SECTION BÌA THIỆP HOÀNG GIA - LONG PHỤNG ĐỎ */}
            <section
              id="cover"
              className="relative pt-8 pb-12 px-4 flex flex-col items-center text-center overflow-hidden bg-gradient-to-b from-[#4A0808] via-[#680E0E] to-[#590C0C]"
            >
              {/* Tiêu đề song ngữ đầu trang */}
              <div className="w-full max-w-sm flex items-center justify-between border-b border-[#E9CE9E]/30 pb-3 mb-6 px-2 text-[11px] text-[#E9CE9E]/80 tracking-widest uppercase font-sansModern">
                <span>{copy.heroInvite('Trân Trọng Kính Mời')}</span>
                <span>誠摯邀請</span>
              </div>

              {/* Huy hiệu Song Hỷ mạ vàng */}
              <div className="relative w-20 h-20 mb-4 animate-[lpd-float_4s_infinite_ease-in-out]">
                <Image
                  src="/templates/long-phung-do/images/asset_16.webp"
                  alt="Song Hỷ dát vàng"
                  fill
                  className="object-contain filter drop-shadow-[0_4px_16px_rgba(233,206,158,0.5)]"
                  priority
                />
              </div>

              {/* Tên cặp đôi & Tagline */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="space-y-2 mb-6">
                <span className="text-xs uppercase tracking-[0.2em] text-[#E9CE9E]/70 block font-sansModern">
                  Lễ Thành Hôn
                </span>
                <h1
                  className="text-3xl sm:text-5xl font-bold tracking-normal gold-gradient-text font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  {groomShortName} <span className="text-[#E9CE9E] font-light">&amp;</span> {brideShortName}
                </h1>
                <div className="text-sm tracking-widest text-[#E9CE9E]/90 pt-1 font-sansModern">
                  {primaryEvent?.solar_date
                    ? primaryEvent.solar_date.replace(/-/g, ' . ')
                    : '30 . 05 . 2026'}
                  <span className="block text-xs text-[#E9CE9E]/60 mt-0.5">2026年5月30日</span>
                </div>
              </ScrollReveal>

              {/* Tên khách mời cá nhân hóa */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={90} variant="slide-up" className="px-6 py-2.5 rounded-2xl bg-black/40 border border-[#E9CE9E]/40 shadow-lg inline-block max-w-xs mb-8 backdrop-blur-sm">
                <span className="text-[11px] text-[#E9CE9E]/80 tracking-widest block uppercase font-sansModern">
                  Thân Mời / 誠摯邀請
                </span>
                <span
                  className="text-base sm:text-lg font-bold text-white block mt-0.5 font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  {resolvedGuestName || 'Quý Khách & Gia Đình'}
                </span>
              </ScrollReveal>

              {/* Bìa hoa văn Long Phụng Dát Vàng */}
              <ScrollReveal
                ready={isIntroReady}
                requireScroll={false}
                delayMs={150}
                variant="scale-pop"
                className="relative w-full max-w-[340px] aspect-[1/1.25] rounded-3xl overflow-hidden p-3 gold-border bg-[#520A0A] shadow-2xl"
              >
                <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#E9CE9E]/30">
                  <Image
                    src={albumImages[0] || DEFAULT_ALBUM_PHOTOS[0]!}
                    alt={`${groomShortName} & ${brideShortName}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                  <div className="absolute bottom-3 left-0 right-0 text-center px-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#FFE8B8] font-sansModern">
                      Long Phụng Hòa Minh
                    </p>
                    <p
                      className="text-sm font-serifLora text-white font-medium"
                      style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      Trăm Năm Hạnh Phúc
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </section>

            {/* 2. SECTION LỜI NGỎ CHÂN THÀNH */}
            <section id="letter" className="py-12 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="relative p-6 sm:p-8 rounded-3xl bg-[#520A0A] gold-border text-center shadow-xl">
                {/* Họa tiết quạt xếp dát vàng */}
                <div className="w-10 h-10 mx-auto mb-3 opacity-90">
                  <Image
                    src="/templates/long-phung-do/images/asset_10.webp"
                    alt="Họa tiết truyền thống"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                </div>

                <h2
                  className="text-xl sm:text-2xl font-bold gold-gradient-text tracking-[0.05em] uppercase mb-2 font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  Trân Trọng Kính Mời
                </h2>
                <span className="text-xs tracking-widest text-[#E9CE9E]/70 block mb-4 font-sansModern">
                  誠摯邀請
                </span>

                <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#E9CE9E]/50 to-transparent mx-auto mb-6" />

                <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#F3E5D0] font-sansModern font-light">
                  <p className="font-medium text-[#FFE8B8]">
                    Thân gửi {resolvedGuestName || 'Quý Khách & Gia Đình'},
                  </p>
                  <p>
                    {copy.quote(
                      'Chúng tôi vô cùng hạnh phúc được chia sẻ niềm vui trong ngày trọng đại nhất của cuộc đời. Sự hiện diện và lời chúc phúc của quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.',
                    )}
                  </p>
                  {sections.love_story && copy.hasCustomStory && (
                    <p className="text-sm text-[#F3E5D0]">{copy.story('')}</p>
                  )}
                  <p className="italic text-[#E9CE9E]">
                    Trân trọng kính mời quý khách đến chung vui và chứng kiến khoảnh khắc kết duyên trăm năm!
                  </p>
                </div>
              </ScrollReveal>
            </section>

            {/* 3. SECTION THÔNG TIN HAI HỌ (NHÀ TRAI - NHÀ GÁI) */}
            <section id="family-info" className="py-10 px-4 max-w-xl mx-auto">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                <h2
                  className="text-2xl sm:text-3xl font-bold gold-gradient-text font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  Thông Tin Lễ Cưới
                </h2>
                <span className="text-xs tracking-widest text-[#E9CE9E]/70 uppercase block mt-1 font-sansModern">
                  婚禮資訊
                </span>
                <div className="h-px w-16 bg-[#E9CE9E]/40 mx-auto mt-3" />
              </ScrollReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nhà trai */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="p-5 rounded-3xl bg-[#520A0A] gold-border text-center space-y-2.5">
                  <span className="text-xs font-sansModern tracking-widest uppercase text-[#FFE8B8] font-bold block pb-1 border-b border-[#E9CE9E]/20">
                    Nhà Trai / 男方
                  </span>
                  <p className="text-xs text-[#E9CE9E]/70 font-sansModern">Ông Bà / 先生與女士</p>
                  <p
                    className="text-base font-bold text-white font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {groomDad}
                  </p>
                  <p
                    className="text-base font-bold text-white font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {groomMom}
                  </p>
                  <p className="text-[11px] text-[#E9CE9E]/70 font-sansModern pt-1 leading-snug">
                    {groomAddress}
                  </p>
                  <div className="pt-2 border-t border-[#E9CE9E]/20">
                    <span className="text-xs font-sansModern text-[#FFE8B8] block">Tân Lang / 新郎:</span>
                    <span
                      className="text-lg font-bold text-white font-serifLora"
                      style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {groomFullName}
                    </span>
                  </div>
                </ScrollReveal>

                {/* Nhà gái */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="p-5 rounded-3xl bg-[#520A0A] gold-border text-center space-y-2.5">
                  <span className="text-xs font-sansModern tracking-widest uppercase text-[#FFE8B8] font-bold block pb-1 border-b border-[#E9CE9E]/20">
                    Nhà Gái / 女方
                  </span>
                  <p className="text-xs text-[#E9CE9E]/70 font-sansModern">Ông Bà / 先生與女士</p>
                  <p
                    className="text-base font-bold text-white font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {brideDad}
                  </p>
                  <p
                    className="text-base font-bold text-white font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {brideMom}
                  </p>
                  <p className="text-[11px] text-[#E9CE9E]/70 font-sansModern pt-1 leading-snug">
                    {brideAddress}
                  </p>
                  <div className="pt-2 border-t border-[#E9CE9E]/20">
                    <span className="text-xs font-sansModern text-[#FFE8B8] block">Tân Nương / 新娘:</span>
                    <span
                      className="text-lg font-bold text-white font-serifLora"
                      style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                    >
                      {brideFullName}
                    </span>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 4. SECTION LỄ THÀNH HÔN & TIỆC CƯỚI CHI TIẾT */}
            <section id="ceremony" className="py-10 px-4 max-w-xl mx-auto space-y-6">
              {/* Lễ Thành Hôn tại tư gia */}
              <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 rounded-3xl bg-[#520A0A] gold-border text-center space-y-3">
                <span className="text-xs uppercase tracking-widest text-[#FFE8B8] font-bold font-sansModern block">
                  Lễ Thành Hôn / 婚禮儀式
                </span>
                <h3
                  className="text-xl font-bold text-white font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  Được Cử Hành Tại Tư Gia
                </h3>
                <div className="py-2 inline-block px-6 rounded-full bg-black/30 border border-[#E9CE9E]/30 font-sansModern">
                  <span className="text-sm font-semibold text-[#FFE8B8]">
                    09:00 - Chủ Nhật, Ngày 01 / 02 / 2026
                  </span>
                  <span className="block text-[11px] text-[#E9CE9E]/70">
                    (Nhằm ngày 14 tháng 12 năm Ất Tỵ / 農曆乙巳年臘月十四)
                  </span>
                </div>
              </ScrollReveal>

              {/* Tiệc cưới chính */}
              <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-up" className="p-6 rounded-3xl bg-[#520A0A] gold-border text-center space-y-3">
                <span className="text-xs uppercase tracking-widest text-[#FFE8B8] font-bold font-sansModern block">
                  Thông Tin Tiệc Cưới / 婚宴資訊
                </span>
                <h3
                  className="text-xl font-bold text-white font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  Tiệc Cưới Mừng Hạnh Phúc
                </h3>
                <div className="py-2 inline-block px-6 rounded-full bg-black/30 border border-[#E9CE9E]/30 font-sansModern">
                  <span className="text-sm font-semibold text-[#FFE8B8]">
                    10:30 - Thứ Bảy, Ngày 30 / 05 / 2026
                  </span>
                  <span className="block text-[11px] text-[#E9CE9E]/70">
                    Khai tiệc mừng / 開席
                  </span>
                </div>
              </ScrollReveal>
            </section>

            {/* 5. SECTION LỊCH CƯỚI & ĐẾM NGƯỢC COUNTDOWN */}
            <section id="calendar" className="py-10 px-4 max-w-xl mx-auto">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#520A0A] gold-border shadow-xl space-y-6">
                <div className="text-center">
                  <h3
                    className="text-xl font-bold gold-gradient-text uppercase tracking-[0.03em] font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    Lịch Cưới &amp; Đếm Ngược
                  </h3>
                  <span className="text-xs text-[#E9CE9E]/70 font-sansModern block mt-1">
                    Thời gian đến ngày trọng đại
                  </span>
                </div>

                {/* Calendar Highlight */}
                <div className="p-4 rounded-2xl bg-black/30 border border-[#E9CE9E]/20">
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

                {/* Countdown Timer */}
                {sections.countdown && (
                  <div className="pt-2 text-center">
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

            {/* 6. SECTION SỰ KIỆN & BẢN ĐỒ CHỈ ĐƯỜNG */}
            <section id="events" className="py-10 px-4 max-w-xl mx-auto">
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

            {/* 7. SECTION LỊCH TRÌNH TIỆC CƯỚI (TIMELINE) */}
            {sections.timeline && (
              <section id="timeline" className="py-10 px-4 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                  <h2
                    className="text-2xl font-bold gold-gradient-text font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('timeline', 'Lịch Trình Ngày Cưới')}
                  </h2>
                  <span className="text-xs tracking-widest text-[#E9CE9E]/70 uppercase block mt-1 font-sansModern">
                    婚禮當日流程
                  </span>
                  <div className="h-px w-16 bg-[#E9CE9E]/40 mx-auto mt-3" />
                </ScrollReveal>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#E9CE9E]/30">
                  {copy.timelineItems(
                    TIMELINE_STEPS.map((s) => ({ time: s.time, title: s.title, description: s.desc })),
                  ).map((step, idx) => (
                    <ScrollReveal
                      key={`${step.time}-${idx}`}
                      ready={isIntroReady}
                      delayMs={idx * 70}
                      variant="slide-up"
                      className="relative flex items-start gap-4"
                    >
                      <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-[#E9CE9E] text-[#680E0E] flex items-center justify-center text-[10px] font-bold font-sansModern ring-4 ring-[#520A0A]">
                        {idx + 1}
                      </div>
                      <div className="p-4 rounded-2xl bg-[#520A0A] gold-border flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#FFE8B8] bg-black/30 px-2 py-0.5 rounded-md font-sansModern">
                            {step.time}
                          </span>
                          {TIMELINE_STEPS[idx]?.subTitle && (
                            <span className="text-[11px] text-[#E9CE9E]/60 font-sansModern">
                              {TIMELINE_STEPS[idx].subTitle}
                            </span>
                          )}
                        </div>
                        <h4
                          className="font-bold text-white text-sm pt-0.5 font-serifLora"
                          style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                        >
                          {step.title}
                        </h4>
                        {step.description && (
                          <p className="text-xs text-[#E9CE9E]/80 font-sansModern leading-relaxed">
                            {step.description}
                          </p>
                        )}
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* 8. SECTION TRANG PHỤC TIỆC CƯỚI (DRESS CODE) */}
            {sections.dresscode && (
              <section id="dress-code" className="py-10 px-4 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="slide-up" className="p-6 rounded-3xl bg-[#520A0A] gold-border text-center shadow-md">
                  <h3
                    className="text-lg font-bold gold-gradient-text uppercase tracking-[0.03em] mb-1 font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('dress_code', 'Trang Phục Gợi Ý / 服裝規範')}
                  </h3>
                  <p className="text-xs text-[#E9CE9E]/80 font-sansModern mb-5">
                    {customDresscodeNote || 'Để những bức hình lưu niệm được hài hòa và trang trọng nhất'}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {copy.dresscodeColorLabels(DRESS_CODES).map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-black/25 border border-[#E9CE9E]/20 flex flex-col items-center gap-2"
                      >
                        <div
                          className="w-8 h-8 rounded-full border-2 border-[#E9CE9E] shadow-sm"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs font-sansModern text-white font-medium text-center leading-tight">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {/* 9. SECTION ALBUM ẢNH CƯỚI (GALLERY) */}
            {sections.album && (
              <section id="album" className="py-10 px-4 max-w-xl mx-auto">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center mb-8">
                  <h2
                    className="text-2xl font-bold gold-gradient-text font-serifLora"
                    style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                  >
                    {copy.title('album', 'Khoảnh Khắc Hạnh Phúc')}
                  </h2>
                <span className="text-xs tracking-widest text-[#E9CE9E]/70 uppercase block mt-1 font-sansModern">
                  相簿 / Wedding Gallery
                </span>
                <div className="h-px w-16 bg-[#E9CE9E]/40 mx-auto mt-3" />
              </ScrollReveal>

              <div className="grid grid-cols-2 gap-3">
                {albumImages.map((photo, idx) => (
                  <ScrollReveal
                    key={idx}
                    ready={isIntroReady}
                    delayMs={(idx % 4) * 75}
                    variant="scale-pop"
                    className={idx === 0 ? 'col-span-2' : ''}
                  >
                    <div
                      onClick={() => setSelectedPhotoIndex(idx)}
                      className={`group relative rounded-2xl overflow-hidden cursor-pointer gold-border bg-[#520A0A] ${idx === 0 ? 'aspect-[16/10]' : 'aspect-square'
                        }`}
                    >
                      <Image
                        src={photo}
                        alt={`Ảnh cưới ${idx + 1}`}
                        fill
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[#680E0E] text-xs bg-[#E9CE9E] font-sansModern font-semibold px-3 py-1 rounded-full shadow-md">
                          Xem ảnh
                        </span>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </section>
            )}

            {/* Video cưới nếu có */}
            <div className="max-w-xl mx-auto px-4">
              <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />
            </div>

            {/* 10. SECTION HỘP MỪNG CƯỚI (GIFT BOX MODAL) */}
            {sections.bank_qr && (
              <section id="gift" className="py-10 px-4 max-w-xl mx-auto text-center">
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#520A0A] to-[#3B0707] gold-border shadow-xl space-y-4">
                <div className="w-12 h-12 mx-auto">
                  <Image
                    src="/templates/long-phung-do/images/asset_13.webp"
                    alt="Hộp mừng cưới"
                    width={48}
                    height={48}
                    className="object-contain"
                  />
                </div>
                <h3
                  className="text-xl font-bold gold-gradient-text uppercase tracking-[0.03em] font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  Hộp Quà Mừng / 禮物盒
                </h3>
                <p className="text-xs text-[#E9CE9E]/80 font-sansModern max-w-sm mx-auto leading-relaxed">
                  Sự hiện diện của quý khách là món quà quý giá nhất. Nếu quý khách có nhã ý gửi quà mừng từ xa, xin vui lòng nhấn mở tại đây.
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
                  defaultEventSide={resolvedSide ?? 'both'}
                  canSubmit={sections.can_submit_rsvp}
                  theme={theme}
                  styleCategory={template.style_category}
                  sectionTitle={copy.title('rsvp', 'Sổ Lưu Bút / 賓客留言')}
                  revealOnScroll
                  revealReady={isIntroReady}
                />
              </section>
            )}

            {/* LỜI CẢM ƠN CHÂN THÀNH TỪ HAI GIA ĐÌNH */}
            <footer className="pt-8 pb-16 px-4 text-center space-y-3 border-t border-[#E9CE9E]/20 bg-[#4A0808]">
              <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative w-28 h-36 mx-auto mb-3 rounded-2xl overflow-hidden gold-border shadow-md">
                <Image
                  src={endingPhoto}
                  alt="Lời cảm ơn từ cô dâu chú rể"
                  fill
                  className="object-cover"
                />
              </ScrollReveal>
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="space-y-3">
                <h4
                  className="text-xl font-bold gold-gradient-text font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  {copy.title('thank_you', 'Xin Chân Thành Cảm Ơn')}
                </h4>
                <p className="text-xs text-[#E9CE9E]/80 font-sansModern max-w-xs mx-auto leading-relaxed">
                  {copy.thankYou(
                    'Gia đình xin chân thành cảm ơn quý khách đã đến chung vui và chúc phúc cho ngày trọng đại của chúng tôi!',
                  )}
                </p>
                <p className="text-[11px] text-[#E9CE9E]/60 font-sansModern">
                  您的蒞臨是我們最大的榮幸！
                </p>
                <p
                  className="text-base font-bold gold-gradient-text pt-1 font-serifLora"
                  style={{ fontFamily: 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif' }}
                >
                  {groomShortName} &amp; {brideShortName}
                </p>
              </ScrollReveal>
            </footer>

            {/* Lightbox phóng to ảnh cưới */}
            {selectedPhotoIndex !== null && (
              <div
                onClick={() => setSelectedPhotoIndex(null)}
                className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
              >
                <div className="relative max-w-2xl max-h-[85vh] w-full h-full">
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

export default LongPhungDoTemplate;
