'use client';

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
import { NightSkyParticleCanvas } from '@/components/wedding/NightSkyParticleCanvas';
import { RsvpWishSection } from '@/components/wedding/RsvpWishSection';
import { KhungDemDiuEmNightCover } from '@/components/wedding/SignatureBatch3Covers';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { resolveCuratedHeroPhoto } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface KhungDemDiuEmTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'invitation', label: 'Lời mời' },
  { id: 'ceremonies', label: 'Nghi lễ' },
  { id: 'families', label: 'Hai bên gia đình' },
  { id: 'interview', label: 'Tâm sự' },
  { id: 'calendar', label: 'Lịch cưới' },
  { id: 'story', label: 'Chuyện đôi mình' },
  { id: 'schedule', label: 'Lịch trình' },
  { id: 'map', label: 'Địa điểm' },
  { id: 'rsvp', label: 'Xác nhận tham dự' },
  { id: 'gift', label: 'Mừng cưới' },
];

const INTERVIEW_QUESTIONS = [
  {
    q: 'Q1. Hãy giới thiệu chú rể và cô dâu',
    groomText:
      'Chú rể là người điềm tĩnh, lên kế hoạch chu đáo và luôn âm thầm che chở bằng hành động. Với cô dâu, anh là điểm tựa bình yên vững chãi nhất.',
    brideText:
      'Cô dâu là cô gái ấm áp, tràn đầy năng lượng tươi vui, nụ cười rạng rỡ và luôn mang lại tiếng cười ngọt ngào cho chú rể mỗi ngày.',
  },
  {
    q: 'Q2. Hai người đã gặp nhau như thế nào?',
    groomText:
      'Vào một chiều ấm áp khi cả hai còn chưa quen biết, chúng tôi đã ngồi trò chuyện cùng nhau. Cuộc nói chuyện tự nhiên ấy đã trở thành khởi đầu của một mối duyên lành.',
  },
  {
    q: 'Q3. Cơ duyên nào khiến hai người quyết định kết hôn?',
    groomText:
      'Sau bao năm gắn bó, cùng nhau sẻ chia từng bữa cơm bình dị, chúng tôi nhận ra đối phương chính là mái ấm thân thương nhất mà mình luôn muốn trở về.',
  },
  {
    q: 'Q4. Lời hứa cho tương lai của hai bạn?',
    groomText:
      'Dù cuộc sống có những ngày nắng hay mưa, chúng tôi sẽ luôn nắm chặt tay, nhường nhịn và đồng lòng cùng nhau xây đắp một tổ ấm ngập tràn hạnh phúc.',
  },
];

const STORY_TIMELINE = [
  {
    tag: 'Khởi đầu',
    title: 'Chúng ta đã gặp nhau vào lúc ngày dần khép lại',
    desc: 'Một buổi chiều nhuốm sắc ấm áp, những câu chuyện trao nhau thật tự nhiên đã trở thành khởi đầu của một mối duyên.',
    image: '/templates/khung-dem-diu-em/images/OG5TZ01kM0RzVV8xNzg5MjQ0MDM3XzUzZw.png',
  },
  {
    tag: 'Gắn kết',
    title: 'Thấm vào từng ngày của nhau',
    desc: 'Từ một khoảnh khắc nào đó, đôi ta nhẹ nhàng len vào cuộc sống của nhau và thời gian bên nhau trở nên quen thuộc.',
    image: '/templates/khung-dem-diu-em/images/ZmFIdU84SWtEeV8xNzg5MjQ0MDM3X2ozNw.png',
  },
  {
    tag: 'Bình yên',
    title: 'Đã trở thành người mang lại cảm giác an yên nhất',
    desc: 'Hơn cả những khoảnh khắc đặc biệt, thời gian cùng nhau trong những ngày bình dị đã trở nên vô cùng quý giá.',
    image: '/templates/khung-dem-diu-em/images/V05Dd2EzcFBBbl8xNzg5MjQ0MDI3X3Y2eA.jpg',
  },
  {
    tag: 'Lời hẹn ước',
    title: 'Nếu được cùng người ấy',
    desc: 'Trong những tháng ngày đã qua, chỉ cần được sánh bước cùng người ấy, tôi biết mọi điều trong đời đều trở nên vẹn tròn.',
    image: '/templates/khung-dem-diu-em/images/VFN3WGJMeU8wUF8xNzg5MjQ0MDM3X25wcQ.png',
  },
];

const SCHEDULE_STEPS = [
  { time: '10:00', title: 'Đón khách', desc: 'Chào đón quý quan khách và người thân' },
  { time: '10:30', title: 'Chụp ảnh kỷ niệm', desc: 'Lưu giữ khoảnh khắc tại Photo Booth' },
  { time: '11:00', title: 'Làm lễ Thành Hôn', desc: 'Nghi thức trao nhẫn và kết duyên trăm năm' },
  { time: '11:30', title: 'Cắt bánh & Rót rượu', desc: 'Nghi thức chúc mừng hạnh phúc lứa đôi' },
  { time: '12:00', title: 'Khai tiệc mừng', desc: 'Thưởng thức tiệc mừng chung vui cùng hai họ' },
  { time: '13:30', title: 'Tiễn khách', desc: 'Cảm ơn và trao gửi lời tri ân quý khách' },
];

/**
 * Giao diện mẫu thiệp Khung Đêm Dịu Êm:
 * Thiết kế tối giản, tông xanh lá - đêm dịu mát, khung ảnh oval thanh lịch, hiệu ứng hạt bụi sáng lơ lửng.
 */
export function KhungDemDiuEmTemplate({
  payload,
  guestName,
  preferredSide,
}: KhungDemDiuEmTemplateProps) {
  const { wedding, template, theme, sections, wishes, wishes_pagination } = payload;
  const copy = resolveWeddingCopy(wedding);
  const dresscodeSwatches = copy.dresscodeSwatches([]);
  const customDresscodeNote = copy.dresscodeNote('');

  const groomShortName = wedding.groom_info.short_name;
  const brideShortName = wedding.bride_info.short_name;
  const groomFullName = wedding.groom_info.full_name;
  const brideFullName = wedding.bride_info.full_name;
  const heroCoverPhoto = resolveCuratedHeroPhoto(
    wedding.cover_image_url,
    '/templates/khung-dem-diu-em/images/Zmpub2NqZERIel8xNzg5MjQ0MDY0XzF1eA.png',
  );

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      customEnvelope={({ isOpened, onOpen, primaryEvent, resolvedGuestName }) => (
        <KhungDemDiuEmNightCover
          isOpen={isOpened}
          onOpen={onOpen}
          groomName={groomShortName}
          brideName={brideShortName}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          coverPhotoUrl={heroCoverPhoto}
        />
      )}
    >
      {({ primaryEvent, resolvedGuestName, resolvedSide, isIntroReady }) => {
        const weddingContent = (
          <div className="relative mx-auto max-w-[500px] overflow-hidden bg-[#FAF9F6] text-[#2C3E35] shadow-2xl selection:bg-[#4A6B5D]/20">
            {/* 1. KHỐI BÌA CHÍNH (HERO COVER OVAL) VỚI HIỆU ỨNG HẠT BỤI ĐÊM */}
            <section id="cover" className="relative overflow-hidden bg-[#1E2E27] px-6 pb-16 pt-12 text-[#FAF9F6]">
              <NightSkyParticleCanvas />

              {/* Tiêu đề thanh lịch đầu trang */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} variant="text-reveal" className="relative z-20 text-center">
                <p className="font-serifEditorial text-2xl tracking-[0.25em] text-[#E2ECE7] sm:text-3xl">
                  TWO OF US
                </p>
                <div className="mx-auto my-3 h-[1px] w-12 bg-[#8CA499]/40" />
              </ScrollReveal>

              {/* Khung ảnh Oval đặc trưng */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={90} variant="scale-pop" className="relative z-20 mx-auto mt-6 aspect-[9/14] w-[88%] max-w-[340px] overflow-hidden rounded-[160px] border-[2px] border-[#8CA499]/50 shadow-2xl">
                <Image
                  src="/templates/khung-dem-diu-em/images/Zmpub2NqZERIel8xNzg5MjQ0MDY0XzF1eA.png"
                  alt={`Ảnh cưới ${groomShortName} & ${brideShortName}`}
                  fill
                  priority
                  sizes="(max-width: 500px) 90vw, 340px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14201B]/80 via-transparent to-[#14201B]/30" />
                <div className="absolute bottom-6 left-0 right-0 px-4 text-center">
                  <p className="font-serifEditorial text-lg tracking-wider text-[#FAF9F6]">
                    {primaryEvent.solar_date}
                  </p>
                  <p className="mt-1 text-xs tracking-widest text-[#C8D6D0] uppercase">
                    {copy.quote('We invite you to be part of our story')}
                  </p>
                </div>
              </ScrollReveal>

              {/* Tên cô dâu chú rể dưới khung ảnh */}
              <ScrollReveal ready={isIntroReady} requireScroll={false} delayMs={180} variant="text-reveal" className="relative z-20 mt-8 text-center">
                <p className="text-xs font-light tracking-[0.28em] text-[#A6BCB2] uppercase">
                  Lễ Thành Hôn
                </p>
                <h1 className="font-serifEditorial mt-2 text-3xl font-normal text-[#FAF9F6] sm:text-4xl">
                  {groomShortName} <span className="font-light text-[#8CA499]">&</span> {brideShortName}
                </h1>
                <p className="mt-2 text-sm text-[#C8D6D0]">
                  {primaryEvent.solar_date}
                </p>
              </ScrollReveal>
            </section>

            {/* 2. LỜI MỜI TRÂN TRỌNG */}
            <section id="invitation" className="px-6 py-14 text-center">
              <ScrollReveal ready={isIntroReady} variant="slide-up">
                <p className="text-xs font-medium tracking-[0.22em] text-[#5A7A6D] uppercase">
                  {copy.heroInvite('Trân trọng kính mời những người thân yêu')}
                </p>
                <h2 className="font-serifEditorial mt-3 text-2xl font-semibold text-[#1E2E27] sm:text-3xl">
                  {resolvedGuestName || 'Quý Khách'}
                </h2>
                <div className="mx-auto my-4 h-[1px] w-12 bg-[#5A7A6D]/30" />
                <div className="mx-auto max-w-sm space-y-3 text-sm leading-relaxed text-[#4A5D54]">
                  <p>Chúng tôi đã gặp được người khiến mỗi ngày trở nên dịu dàng hơn.</p>
                  <p>Từ những điều bình dị, yêu thương lớn lên và trở thành lời hẹn ước trăm năm.</p>
                  <p className="pt-2">Nay chúng tôi cùng nhau bước vào một hành trình mới.</p>
                  <p>Rất mong được đón tiếp quý vị đến chung vui, chứng kiến và gửi lời chúc phúc cho ngày trọng đại của chúng tôi.</p>
                </div>
              </ScrollReveal>
            </section>

            {/* 3. THÔNG TIN NGHI LỄ HAI NHÀ */}
            <section id="ceremonies" className="border-t border-[#E8EDE9] bg-[#F4F6F4] px-6 py-12">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                  Thông tin lễ cưới
                </p>
                <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                  Thời Gian & Địa Điểm
                </h3>
              </ScrollReveal>

              <div className="mt-8 space-y-6">
                {/* Lễ Vu Quy */}
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-2xl border border-[#D5E0DA] bg-white p-6 text-center shadow-sm">
                  <span className="inline-block rounded-full bg-[#E8EDE9] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
                    {wedding.bride_event.ceremony_name || 'Lễ Vu Quy (Nhà Gái)'}
                  </span>
                  <div className="mt-4 font-serifEditorial text-3xl font-bold text-[#1E2E27]">
                    {wedding.bride_event.solar_date.split('-')[2] || '13'}
                  </div>
                  <p className="mt-1 text-xs text-[#6A7F75] uppercase">
                    Tháng {wedding.bride_event.solar_date.split('-')[1] || '09'} / {wedding.bride_event.solar_date.split('-')[0] || '2027'}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#2C3E35]">
                    {wedding.bride_event.time_range || '17:30'}
                  </p>
                  <p className="mt-1 text-xs text-[#82968D]">
                    {wedding.bride_event.lunar_date || '(Tức ngày 13 tháng 8 năm Đinh Mùi)'}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A5D54]">
                    {wedding.bride_event.address || wedding.bride_info.family_address || '105 Phan Đình Phùng, TP. Nha Trang, Khánh Hòa'}
                  </p>
                </ScrollReveal>

                {/* Lễ Thành Hôn */}
                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-2xl border border-[#D5E0DA] bg-white p-6 text-center shadow-sm">
                  <span className="inline-block rounded-full bg-[#E8EDE9] px-3 py-1 text-xs font-medium text-[#4A6B5D]">
                    {wedding.groom_event.ceremony_name || 'Lễ Thành Hôn (Nhà Trai)'}
                  </span>
                  <div className="mt-4 font-serifEditorial text-3xl font-bold text-[#1E2E27]">
                    {wedding.groom_event.solar_date.split('-')[2] || '13'}
                  </div>
                  <p className="mt-1 text-xs text-[#6A7F75] uppercase">
                    Tháng {wedding.groom_event.solar_date.split('-')[1] || '09'} / {wedding.groom_event.solar_date.split('-')[0] || '2027'}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#2C3E35]">
                    {wedding.groom_event.time_range || '09:30'}
                  </p>
                  <p className="mt-1 text-xs text-[#82968D]">
                    {wedding.groom_event.lunar_date || '(Tức ngày 13 tháng 8 năm Đinh Mùi)'}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A5D54]">
                    {wedding.groom_event.address || wedding.groom_info.family_address || '104 Võ Thị Sáu, TP. Thủ Đức, TP. Hồ Chí Minh'}
                  </p>
                </ScrollReveal>
              </div>
            </section>

            {/* 4. TRÂN TRỌNG BÁO TIN & THÔNG TIN HAI BÊN GIA ĐÌNH */}
            <section id="families" className="px-6 py-12 text-center">
              <ScrollReveal ready={isIntroReady} variant="text-reveal">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                  Trân trọng báo tin
                </p>
                <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                  Hai Bên Gia Đình
                </h3>
              </ScrollReveal>

              <div className="mt-8 grid grid-cols-2 gap-4 text-left">
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="rounded-xl border border-[#E8EDE9] bg-white p-4">
                  <p className="text-xs font-semibold text-[#5A7A6D] uppercase">Nhà Trai</p>
                  <p className="mt-2 text-sm font-medium text-[#1E2E27]">
                    {wedding.groom_info.father_name || 'Ông: Vũ Văn Hùng'}
                  </p>
                  <p className="text-sm font-medium text-[#1E2E27]">
                    {wedding.groom_info.mother_name || 'Bà: Phạm Hoài My'}
                  </p>
                  <p className="mt-2 text-xs text-[#7A8E84]">
                    {wedding.groom_info.family_address || '104 Võ Thị Sáu, TP. Thủ Đức, TP. HCM'}
                  </p>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="rounded-xl border border-[#E8EDE9] bg-white p-4">
                  <p className="text-xs font-semibold text-[#5A7A6D] uppercase">Nhà Gái</p>
                  <p className="mt-2 text-sm font-medium text-[#1E2E27]">
                    {wedding.bride_info.father_name || 'Ông: Phạm Tuấn Bình'}
                  </p>
                  <p className="text-sm font-medium text-[#1E2E27]">
                    {wedding.bride_info.mother_name || 'Bà: Vũ Thu Dung'}
                  </p>
                  <p className="mt-2 text-xs text-[#7A8E84]">
                    {wedding.bride_info.family_address || '105 Phan Đình Phùng, TP. Nha Trang'}
                  </p>
                </ScrollReveal>
              </div>

              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="mt-8">
                <p className="text-xs tracking-widest text-[#7A8E84] uppercase">Hôn Lễ Của</p>
                <p className="font-serifEditorial mt-2 text-3xl font-medium text-[#1E2E27]">
                  {groomFullName || 'Vũ Hữu Quân'}
                </p>
                <p className="my-1 font-serifEditorial text-lg italic text-[#5A7A6D]">&</p>
                <p className="font-serifEditorial text-3xl font-medium text-[#1E2E27]">
                  {brideFullName || 'Phạm Thị Anh'}
                </p>
              </ScrollReveal>
            </section>

            {/* 5. ẢNH LƯU NIỆM DẠNG LƯỢN SÓNG (MIDDLE PHOTO WAVE) */}
            <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative my-4 aspect-[4/5] w-full overflow-hidden bg-[#1E2E27]">
              <Image
                src="/templates/khung-dem-diu-em/images/a3pRNUxjdkdDVl8xNzg5MjQwOTE5X2g4cQ.png"
                alt="Ảnh cưới lưu niệm"
                fill
                sizes="(max-width: 500px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E2E27]/60 via-transparent to-transparent" />
            </ScrollReveal>

            {/* 6. PHỎNG VẤN ĐÔI BẠN (CÂU CHUYỆN CỦA HAI CHÚNG TÔI) */}
            {sections.love_story && (
              <section id="interview" className="border-t border-[#E8EDE9] bg-[#F7F9F8] px-6 py-14">
              <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                  Câu chuyện của hai chúng tôi
                </p>
                <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                  Tâm Sự Trước Thềm Hôn Lễ
                </h3>
              </ScrollReveal>

              {/* Hai ảnh chân dung đôi bạn */}
              <div className="mt-8 grid grid-cols-2 gap-3">
                <ScrollReveal ready={isIntroReady} variant="slide-left" className="relative aspect-[3/4] overflow-hidden rounded-xl border border-[#D5E0DA]">
                  <Image
                    src="/templates/khung-dem-diu-em/images/S0l4Y1NPaDFDd18xNzg5MjQ0MDQ5X2x6Yg.png"
                    alt={brideFullName || 'Cô dâu'}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  <div className="absolute bottom-2 left-0 right-0 text-center">
                    <span className="rounded bg-[#1E2E27]/80 px-2 py-0.5 text-[11px] text-[#FAF9F6]">
                      Cô dâu {brideShortName}
                    </span>
                  </div>
                </ScrollReveal>

                <ScrollReveal ready={isIntroReady} delayMs={90} variant="slide-right" className="relative aspect-[3/4] overflow-hidden rounded-xl border border-[#D5E0DA]">
                  <Image
                    src="/templates/khung-dem-diu-em/images/WkNWTUNyeWxBWV8xNzg5MjQ0MDYxX2E4ZA.png"
                    alt={groomFullName || 'Chú rể'}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  <div className="absolute bottom-2 left-0 right-0 text-center">
                    <span className="rounded bg-[#1E2E27]/80 px-2 py-0.5 text-[11px] text-[#FAF9F6]">
                      Chú rể {groomShortName}
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Các câu hỏi phỏng vấn */}
              <div className="mt-8 space-y-4">
                {INTERVIEW_QUESTIONS.map((item, idx) => (
                  <ScrollReveal
                    key={item.q}
                    ready={isIntroReady}
                    delayMs={idx * 70}
                    variant="slide-up"
                    className="rounded-2xl border border-[#E2EBE5] bg-white p-5 shadow-sm"
                  >
                    <p className="font-serifEditorial text-base font-semibold text-[#1E2E27]">
                      {item.q}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A5D54]">
                      {item.groomText}
                    </p>
                    {item.brideText && (
                      <p className="mt-2 border-t border-[#E8EDE9] pt-2 text-xs leading-relaxed text-[#4A5D54]">
                        {item.brideText}
                      </p>
                    )}
                  </ScrollReveal>
                ))}
              </div>
            </section>
            )}

            {/* 7. LỊCH THÁNG & ĐẾM NGƯỢC NGÀY CƯỚI */}
            <section id="calendar" className="px-6 py-12">
              <CalendarHighlight
                solarDate={primaryEvent.solar_date}
                lunarDate={primaryEvent.lunar_date}
                ceremonyTitle={primaryEvent.ceremony_name}
                theme={theme}
                styleCategory={template.style_category}
                revealOnScroll
                revealReady={isIntroReady}
              />

              {sections.countdown && (
                <div className="mt-4">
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
            </section>

            {/* 8. DÒNG THỜI GIAN TÌNH YÊU (TỪ GẶP GỠ ĐẾN YÊU THƯƠNG) */}
            {sections.love_story && (
              <section id="story" className="border-t border-[#E8EDE9] bg-[#F7F9F8] px-6 py-14">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                    Từ gặp gỡ đến yêu thương
                  </p>
                  <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                    {copy.title('our_story', 'Những Khoảnh Khắc Đẹp Nhất')}
                  </h3>
                </ScrollReveal>

                {copy.hasCustomStory && (
                  <p className="mx-auto mt-5 rounded-2xl border border-[#E2EBE5] bg-white p-4 text-center text-xs leading-relaxed text-[#4A5D54] shadow-sm">
                    {copy.story('')}
                  </p>
                )}

                <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative mx-auto mt-6 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#D5E0DA]">
                  <Image
                    src="/templates/khung-dem-diu-em/images/ODc2QVJyVjBPMV8xNzg5MjQ0MDQ5X2NleQ.png"
                    alt="Khoảnh khắc làm nên chúng ta"
                    fill
                    sizes="500px"
                    className="object-cover"
                  />
                </ScrollReveal>

                <div className="mt-8 space-y-6">
                  {STORY_TIMELINE.map((item, idx) => (
                    <ScrollReveal
                      key={item.title}
                      ready={isIntroReady}
                      delayMs={idx * 70}
                      variant="slide-up"
                      className="flex flex-col gap-4 rounded-2xl border border-[#E2EBE5] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-[#D5E0DA] sm:w-28">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <span className="inline-block rounded bg-[#E8EDE9] px-2 py-0.5 text-[10px] font-medium text-[#4A6B5D] uppercase">
                          {item.tag}
                        </span>
                        <p className="font-serifEditorial mt-1 text-base font-semibold text-[#1E2E27]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#4A5D54]">
                          {item.desc}
                        </p>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* 9. LỊCH TRÌNH NGÀY CƯỚI */}
            {sections.timeline && (
              <section id="schedule" className="px-6 py-12">
                <ScrollReveal ready={isIntroReady} variant="text-reveal" className="text-center">
                  <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                    Lịch trình ngày cưới
                  </p>
                  <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                    {copy.title('timeline', 'Trọn Vẹn Từng Khoảnh Khắc')}
                  </h3>
                </ScrollReveal>

                <div className="relative mt-8 pl-6 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-[2px] before:bg-[#8CA499]/40">
                  {copy.timelineItems(
                    SCHEDULE_STEPS.map((s) => ({ time: s.time, title: s.title, description: s.desc })),
                  ).map((step, idx) => (
                    <ScrollReveal key={`${step.time}-${idx}`} ready={isIntroReady} delayMs={idx * 65} variant="slide-up" className="relative mb-6 last:mb-0">
                      <div className="absolute -left-6 top-1.5 h-3 w-3 rounded-full border-2 border-[#1E2E27] bg-[#FAF9F6]" />
                      <span className="font-mono text-xs font-bold text-[#4A6B5D]">
                        {step.time}
                      </span>
                      <p className="font-serifEditorial text-base font-semibold text-[#1E2E27]">
                        {step.title}
                      </p>
                      {step.description && <p className="text-xs text-[#5A6F65]">{step.description}</p>}
                    </ScrollReveal>
                  ))}
                </div>
              </section>
            )}

            {/* 9B. TRANG PHỤC DỰ TIỆC (KHI ĐƯỢC TÙY CHỈNH) */}
            {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
              <section className="border-t border-[#E8EDE9] bg-[#F7F9F8] px-6 py-10 text-center">
                <p className="text-xs font-semibold tracking-[0.24em] text-[#5A7A6D] uppercase">
                  Dress Code
                </p>
                <h3 className="font-serifEditorial mt-1 text-2xl text-[#1E2E27]">
                  {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
                </h3>
                {customDresscodeNote && (
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#4A5D54]">
                    {customDresscodeNote}
                  </p>
                )}
                {dresscodeSwatches.length > 0 && (
                  <div className="mt-5 flex flex-wrap justify-center gap-4">
                    {dresscodeSwatches.map((swatch, idx) => (
                      <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                        <span
                          className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-[#1E2E27]/15"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="text-[11px] font-medium text-[#1E2E27]">{swatch.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 10. ĐỊA ĐIỂM TỔ CHỨC & BẢN ĐỒ CHỈ ĐƯỜNG */}
            {sections.map && (
              <section id="map" className="border-t border-[#E8EDE9] bg-[#F4F6F4] px-6 py-12">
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
            )}

            {/* 11. VIDEO KỶ NIỆM (CHO GÓI PREMIUM) */}
            <WeddingVideoShowcase theme={theme} revealOnScroll revealReady={isIntroReady} />

            {/* 12. XÁC NHẬN THAM DỰ & SỔ LƯU BÚT */}
            {sections.rsvp && (
              <section id="rsvp" className="border-t border-[#E8EDE9] px-6 py-12">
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

            {/* 13. HỘP MỪNG CƯỚI / TÀI KHOẢN NGÂN HÀNG */}
            {sections.bank_qr && (
              <section id="gift" className="border-t border-[#E8EDE9] bg-[#1E2E27] px-6 py-14 text-center text-[#FAF9F6]">
                <ScrollReveal ready={isIntroReady} variant="slide-up">
                  <p className="text-xs font-semibold tracking-[0.24em] text-[#8CA499] uppercase">
                    Thông tin mừng cưới
                  </p>
                  <h3 className="font-serifEditorial mt-2 text-2xl text-[#FAF9F6]">
                    Hộp Mừng Cưới Hai Họ
                  </h3>
                  <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-[#C8D6D0]">
                    Sự hiện diện và lời chúc phúc của quý vị là món quà quý giá nhất đối với chúng tôi.
                    Nếu không thể đến dự, quý vị có thể gửi quà mừng qua mã chuyển khoản.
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
                </ScrollReveal>
              </section>
            )}

            {/* 14. BỨC ẢNH KẾT THÚC & LỜI CẢM ƠN (ENDING PHOTO) */}
            <ScrollReveal ready={isIntroReady} variant="scale-pop" className="relative aspect-[3/4] w-full overflow-hidden bg-[#1E2E27] text-center text-[#FAF9F6]">
              <Image
                src="/templates/khung-dem-diu-em/images/RGdPcFF0dFpVUF8xNzg5MjQ0MDUyXzJhNA.png"
                alt="Lời cảm ơn từ cô dâu chú rể"
                fill
                sizes="(max-width: 500px) 100vw, 500px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14201B] via-[#14201B]/40 to-transparent" />
              <div className="absolute bottom-10 left-0 right-0 px-6">
                <p className="text-xs font-light tracking-[0.28em] text-[#A6BCB2] uppercase">
                  {copy.title('thank_you', 'Thank You')}
                </p>
                <p className="font-serifEditorial mt-2 text-xl font-medium text-[#FAF9F6]">
                  Cảm ơn vì đã hiện diện trong ngày đặc biệt của chúng tôi!
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#C8D6D0]">
                  {copy.thankYou('Mỗi lời chúc và nụ cười của quý vị sẽ là kỷ niệm thật đẹp trên hành trình mới.')}
                </p>
              </div>
            </ScrollReveal>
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
