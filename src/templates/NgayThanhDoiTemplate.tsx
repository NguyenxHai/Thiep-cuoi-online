'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  DesktopSplitInvitationLayout,
  type QuickTocSectionItem,
} from '@/components/wedding/DesktopSplitInvitationLayout';
import { GiftBoxModal } from '@/components/wedding/GiftBoxModal';
import {
  NgayThanhDoiEnvelopeCover,
  NgayThanhDoiKeyframesStyle,
  ZenBottomToolbar,
  ZenCalendarGrid,
  ZenEntranceReveal,
  ZenFloatingWishesStream,
  ZenPhotoLightbox,
  ZenQuickWishModal,
} from '@/components/wedding/NgayThanhDoiArtwork';
import { WeddingInvitationShell } from '@/components/wedding/WeddingInvitationShell';
import { WeddingVideoShowcase } from '@/components/wedding/WeddingVideoShowcase';
import { useCountdownTimer } from '@/hooks/useCountdownTimer';
import { useRsvpForm } from '@/hooks/useRsvpForm';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import {
  extractStartTime,
  formatVietnamSolarDateDisplay,
  parseVietnamDateParts,
} from '@/utils/date-calendar';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { isCustomCouplePhotoUrl } from '@/utils/storage-url';
import { resolveWeddingCopy } from '@/utils/wedding-copy';

interface NgayThanhDoiTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

const WEEKDAY_NAMES_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

const TOC_SECTIONS: QuickTocSectionItem[] = [
  { id: 'cover', label: 'Bìa thiệp' },
  { id: 'intro-photos', label: 'Khoảnh khắc đôi' },
  { id: 'duo-portraits', label: 'Chú rể & Cô dâu' },
  { id: 'album', label: 'Album Ảnh Cưới' },
  { id: 'calendar', label: 'Lịch Cưới' },
  { id: 'events', label: 'Sự kiện cưới' },
  { id: 'hop-mung-cuoi', label: 'Hộp Mừng Cưới' },
  { id: 'letter', label: 'Lời Ngỏ' },
];

const CURATED_IMAGES = {
  heroBg:
    '/templates/ngay-thanh-doi/images/72b413040d-aW1hZ2UtNTZ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzA0X3dubzhvZHZxcDdn.jpg',
  happyWeddingOverlay: '/templates/ngay-thanh-doi/images/b5c9c63b62-nnfm5whxyjq2.webp',
  threeHearts: '/templates/ngay-thanh-doi/images/c0662def1e-p4tjunuwy4x2.png',
  botanicalSprig: '/templates/ngay-thanh-doi/images/86a5601574-es985izzfte0.webp',
  coupleLineArt: '/templates/ngay-thanh-doi/images/5901dadbb4-5x66ltaw6g70.png',
  calendarHeart: '/templates/ngay-thanh-doi/images/cceca0fa4c-mazxe4u8bwnz.png',
  clockWhite: '/templates/ngay-thanh-doi/images/0b23372f4b-8ra2i7btiws8.png',
  pinWhite: '/templates/ngay-thanh-doi/images/02acaa3f58-mdu8kt63g3ri.png',
  giftBoxWhite: '/templates/ngay-thanh-doi/images/4b945abf82-plybblqnrv1p.png',
  musicDiscIcon: '/templates/ngay-thanh-doi/images/music-4.png',
  autoScrollIcon: '/templates/ngay-thanh-doi/images/play-icon-3.png',
  showcasePortrait1:
    '/templates/ngay-thanh-doi/images/d5eb14fc55-aW1hZ2UtMTZ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTA3X3ZvcXhlczkzbXg.jpg',
  showcasePortrait2:
    '/templates/ngay-thanh-doi/images/f9474f6c98-aW1hZ2UtMjV3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzcyX3NvYjBieHo0ZHpq.jpg',
  showcaseWide3:
    '/templates/ngay-thanh-doi/images/4dcec21f6b-aW1hZ2UtMzJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2ODE2XzlpaTF4M3oxbjVr.jpg',
  groomPortrait:
    '/templates/ngay-thanh-doi/images/b6d2a1ed9f-aW1hZ2UtMzF3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzI1X2hsdHlxemFkamRv.jpg',
  bridePortrait:
    '/templates/ngay-thanh-doi/images/29ed3eb6e1-aW1hZ2UtOTJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NjQwX3ozNnZ4Yng3djc4.jpg',
  albumLeft1:
    '/templates/ngay-thanh-doi/images/befa8f27a9-aW1hZ2UtNTJ3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2Nzk1X2toMmk3OHQxdjhu.jpg',
  albumLeft2:
    '/templates/ngay-thanh-doi/images/6efe547b80-aW1hZ2UtNDR3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NTk3X2J6bm5pbzEwa2U0.jpg',
  albumLeft3:
    '/templates/ngay-thanh-doi/images/895d8b3c17-aW1hZ2UtMjR3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2OTAyX3V6NGNuZ3dhMWc.jpg',
  albumLeft4:
    '/templates/ngay-thanh-doi/images/52cc05f0d7-aW1hZ2UtN3dhdGVybWFya2VkXzE3OTAzNDQzMDY4NTVfaTU2dHE3NXNseA.jpg',
  albumLeft5:
    '/templates/ngay-thanh-doi/images/cdc7f22911-aW1hZ2UtNTh3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NTA3X3J2eW92MHI4MnNn.jpg',
  albumRightTop:
    '/templates/ngay-thanh-doi/images/1336dde183-aW1hZ2UtNDl3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NjQ2X3Y4YTR2dG1nbTJm.jpg',
  albumRightMid:
    '/templates/ngay-thanh-doi/images/8f564402e1-aW1hZ2UtNTR3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzM0X2Z5MTd1eWwyZDdy.jpg',
  albumRightBot:
    '/templates/ngay-thanh-doi/images/3ebc30836f-aW1hZ2UtNTV3YXRlcm1hcmtlZF8xNzkwMzQ0MzA2NzY1X2Qzdm03eXpodm9u.jpg',
};

function formatEventDateTimeLine(event: WeddingEventDetail): string {
  const { year, month, day } = parseVietnamDateParts(event.solar_date);
  const { hour, minute } = extractStartTime(event.time_range);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const weekday = WEEKDAY_NAMES_VI[dow] ?? 'Chủ Nhật';
  const timeText = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return `${timeText} ${weekday} ngày ${day} Tháng ${month}, ${year}`;
}

function resolveEventMapUrl(event: WeddingEventDetail): string {
  const raw = event.map_url?.trim();
  if (raw && /^https?:\/\/.+/i.test(raw)) {
    return raw;
  }
  if (event.coordinates) {
    return `https://maps.google.com/?q=${event.coordinates.lat},${event.coordinates.lng}`;
  }
  const query = [event.venue_name, event.address_text || event.address].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || 'Hà Nội')}`;
}

/**
 * Giao diện mẫu thiệp Ngày Thành Đôi:
 * - Tái hiện chuẩn phong cách Hàn Quốc tối giản trên nền trắng tinh khiết.
 * - Đủ chữ viết tay Nghệ thuật (Lumios Marker, Dancing Script, Mulish, Quicksand), họa tiết 3 trái tim đỏ, cành lá, bảng lịch Âm/Dương kèm tim vân tay, lưới Album lệch bất đối xứng và hai thẻ Sự kiện xám nhấn vàng kem.
 * - Tích hợp đầy đủ hiệu ứng xuất hiện khi cuộn, dải lời chúc tự chạy trôi lên, thanh gửi lời chúc nhanh, hộp mừng cưới QR, thả tim bay và nút tự động cuộn mượt.
 */
export function NgayThanhDoiTemplate({
  payload,
  guestName,
  preferredSide = null,
}: NgayThanhDoiTemplateProps) {
  const { wedding, template, theme, sections, sorted_album, wishes, wishes_pagination } = payload;

  const envelopeHeroPhoto =
    isCustomCouplePhotoUrl(wedding.cover_image_url) && wedding.cover_image_url
      ? wedding.cover_image_url
      : CURATED_IMAGES.heroBg;
  const envelopeGroomShort = wedding.groom_info.short_name || 'Mạnh Đức';
  const envelopeBrideShort = wedding.bride_info.short_name || 'Hà Nhi';

  return (
    <WeddingInvitationShell
      payload={payload}
      musicConfig={payload.music_config}
      guestName={guestName}
      preferredSide={preferredSide}
      disableDefaultAmbient
      hideDefaultMusicButton
      customEnvelope={({ primaryEvent, resolvedGuestName, isOpened, onOpen }) => (
        <NgayThanhDoiEnvelopeCover
          isOpen={isOpened}
          onOpen={onOpen}
          guestName={resolvedGuestName}
          formattedDate={formatVietnamSolarDateDisplay(primaryEvent.solar_date)}
          groomShort={envelopeGroomShort}
          brideShort={envelopeBrideShort}
          heroPhotoUrl={envelopeHeroPhoto}
          threeHeartsSrc={CURATED_IMAGES.threeHearts}
          botanicalSprigSrc={CURATED_IMAGES.botanicalSprig}
          coupleLineArtSrc={CURATED_IMAGES.coupleLineArt}
          happyWeddingOverlaySrc={CURATED_IMAGES.happyWeddingOverlay}
        />
      )}
    >
      {({
        primaryEvent,
        resolvedGuestName,
        resolvedSide,
        isOpened,
        isPlaying,
        hasMusic,
        toggleMusic,
      }) => (
        <NgayThanhDoiContent
          payload={payload}
          primaryEvent={primaryEvent}
          resolvedGuestName={resolvedGuestName}
          resolvedSide={resolvedSide}
          isOpened={isOpened}
          isPlaying={isPlaying}
          hasMusic={hasMusic}
          toggleMusic={toggleMusic}
          theme={theme}
          template={template}
          wedding={wedding}
          sections={sections}
          sortedAlbum={sorted_album}
          initialWishes={wishes}
          wishesPagination={wishes_pagination}
        />
      )}
    </WeddingInvitationShell>
  );
}

function NgayThanhDoiContent({
  primaryEvent,
  resolvedGuestName,
  resolvedSide,
  isOpened,
  isPlaying,
  hasMusic,
  toggleMusic,
  theme,
  template,
  wedding,
  sections,
  sortedAlbum,
  initialWishes,
  wishesPagination,
}: {
  payload: RenderedWeddingPayload;
  primaryEvent: WeddingEventDetail;
  resolvedGuestName: string;
  resolvedSide: PreferredGuestSide;
  isOpened: boolean;
  isPlaying: boolean;
  hasMusic: boolean;
  toggleMusic: () => void;
  theme: RenderedWeddingPayload['theme'];
  template: RenderedWeddingPayload['template'];
  wedding: RenderedWeddingPayload['wedding'];
  sections: RenderedWeddingPayload['sections'];
  sortedAlbum: RenderedWeddingPayload['sorted_album'];
  initialWishes: RenderedWeddingPayload['wishes'];
  wishesPagination: RenderedWeddingPayload['wishes_pagination'];
}) {
  const { countdown } = useCountdownTimer(primaryEvent.solar_date, primaryEvent.time_range);
  const copy = resolveWeddingCopy(wedding);
  const customTimelineItems = copy.timelineItems([]);
  const dresscodeSwatches = copy.dresscodeSwatches([]);
  const customDresscodeNote = copy.dresscodeNote('');
  const rsvpForm = useRsvpForm({
    weddingId: wedding.id,
    initialWishes,
    initialPagination: wishesPagination,
    defaultGuestName: resolvedGuestName,
    defaultEventSide: resolvedSide ?? 'both',
    canSubmit: sections.can_submit_rsvp,
  });

  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [giftSideFocus, setGiftSideFocus] = useState<PreferredGuestSide>(resolvedSide);
  const [isWishModalOpen, setIsWishModalOpen] = useState(false);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [isToolbarOpen, setIsToolbarOpen] = useState(true);
  const [isHeroOverlapOnDesktop, setIsHeroOverlapOnDesktop] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [burstHearts, setBurstHearts] = useState<Array<{ id: number; drift: number; rot: number }>>(
    [],
  );
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  const heartSeqRef = useRef(0);
  const userToggledMusicRef = useRef(false);
  const musicStateRef = useRef({ hasMusic, isPlaying, toggleMusic });
  musicStateRef.current = { hasMusic, isPlaying, toggleMusic };

  // Cho phép kích hoạt nhạc tự nhiên ngay khi khách chạm lần đầu sau khi đã mở phong bì nếu trình duyệt chặn phát tự động
  useEffect(() => {
    if (!isOpened) return undefined;

    const handleFirstInteraction = () => {
      const { hasMusic: canPlay, isPlaying: playingNow, toggleMusic: toggle } =
        musicStateRef.current;
      if (canPlay && !playingNow && !userToggledMusicRef.current) {
        toggle();
      }
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    return () => window.removeEventListener('pointerdown', handleFirstInteraction);
  }, [isOpened]);

  // Tránh che cụm nút ở đáy ảnh bìa Hero trên màn hình máy tính khi chưa cuộn xuống
  useEffect(() => {
    const syncDesktopOverlap = () => {
      const isDesktopView = window.innerWidth >= 1024;
      setIsHeroOverlapOnDesktop(isDesktopView && window.scrollY < 100);
    };
    syncDesktopOverlap();
    window.addEventListener('scroll', syncDesktopOverlap, { passive: true });
    window.addEventListener('resize', syncDesktopOverlap, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncDesktopOverlap);
      window.removeEventListener('resize', syncDesktopOverlap);
    };
  }, []);

  // Tự động cuộn trang mượt với tốc độ ~62px/giây, tự dừng khi người dùng tự cuộn tay hoặc hết trang
  useEffect(() => {
    if (!isAutoScrolling) return undefined;

    let rafId = 0;
    let lastTs = performance.now();
    let carryPx = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      carryPx += 62 * dt;
      const wholePx = Math.floor(carryPx);
      if (wholePx >= 1) {
        carryPx -= wholePx;
        const maxScroll =
          Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
          window.innerHeight;
        if (window.scrollY >= maxScroll - 2) {
          setIsAutoScrolling(false);
          return;
        }
        window.scrollBy(0, wholePx);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const stopByManualAction = () => setIsAutoScrolling(false);
    window.addEventListener('wheel', stopByManualAction, { passive: true });
    window.addEventListener('touchmove', stopByManualAction, { passive: true });

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopByManualAction);
      window.removeEventListener('touchmove', stopByManualAction);
    };
  }, [isAutoScrolling]);

  const showNotice = (text: string) => {
    setToastNotice(text);
    window.setTimeout(() => setToastNotice((curr) => (curr === text ? null : curr)), 2600);
  };

  const triggerHeartBurst = () => {
    setLikeCount((prev) => prev + 1);
    const created = Array.from({ length: 5 }, (_, idx) => {
      heartSeqRef.current += 1;
      return {
        id: heartSeqRef.current,
        drift: (idx % 2 === 0 ? 1 : -1) * (8 + ((idx * 7) % 18)),
        rot: (idx % 2 === 0 ? 1 : -1) * (8 + idx * 5),
      };
    });
    setBurstHearts((prev) => [...prev.slice(-14), ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((item) => item.id));
      setBurstHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1350);
  };

  const openGiftModalForSide = (side: PreferredGuestSide) => {
    if (!wedding.bank_info || wedding.bank_info.length === 0) {
      showNotice('Thiệp xem thử chưa gắn thông tin chuyển khoản ngân hàng.');
      return;
    }
    setGiftSideFocus(side);
    setIsGiftModalOpen(true);
  };

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Phân giải bộ ảnh đồng nhất: giữ nguyên bộ ảnh Nghệ thuật của Ngày Thành Đôi khi đang xem thử, hoặc thay bằng ảnh cưới thật của cặp đôi
  const isCustomWeddingCouple = isCustomCouplePhotoUrl(wedding.cover_image_url);
  const customAlbumUrls = useMemo(() => {
    if (!isCustomWeddingCouple) return [];
    return sortedAlbum
      .map((item) => item.full_url || item.url || item.thumb_url || '')
      .filter((url) => isCustomCouplePhotoUrl(url));
  }, [isCustomWeddingCouple, sortedAlbum]);

  const heroPhotoUrl =
    isCustomWeddingCouple && isCustomCouplePhotoUrl(wedding.cover_image_url)
      ? wedding.cover_image_url
      : CURATED_IMAGES.heroBg;

  const introPhoto1 = customAlbumUrls[0] || CURATED_IMAGES.showcasePortrait1;
  const introPhoto2 = customAlbumUrls[1] || CURATED_IMAGES.showcasePortrait2;
  const introPhoto3 = customAlbumUrls[2] || CURATED_IMAGES.showcaseWide3;

  const groomPortraitUrl =
    isCustomWeddingCouple && isCustomCouplePhotoUrl(wedding.groom_info.avatar_url)
      ? wedding.groom_info.avatar_url
      : CURATED_IMAGES.groomPortrait;
  const bridePortraitUrl =
    isCustomWeddingCouple && isCustomCouplePhotoUrl(wedding.bride_info.avatar_url)
      ? wedding.bride_info.avatar_url
      : CURATED_IMAGES.bridePortrait;

  const leftAlbumPhotos = [
    customAlbumUrls[0] || CURATED_IMAGES.albumLeft1,
    customAlbumUrls[1] || CURATED_IMAGES.albumLeft2,
    customAlbumUrls[2] || CURATED_IMAGES.albumLeft3,
    customAlbumUrls[3] || CURATED_IMAGES.albumLeft4,
    customAlbumUrls[4] || CURATED_IMAGES.albumLeft5,
  ];
  const rightAlbumTop = customAlbumUrls[5] || CURATED_IMAGES.albumRightTop;
  const rightAlbumMid = customAlbumUrls[6] || CURATED_IMAGES.albumRightMid;
  const rightAlbumBot = customAlbumUrls[7] || CURATED_IMAGES.albumRightBot;

  const giftSectionBackdropUrl = customAlbumUrls[4] || CURATED_IMAGES.albumLeft5;
  const letterBottomPhotoUrl = customAlbumUrls[2] || CURATED_IMAGES.showcaseWide3;
  const thankYouBackdropUrl = customAlbumUrls[7] || CURATED_IMAGES.albumRightBot;

  const groomShortName = wedding.groom_info.short_name || 'Mạnh Đức';
  const brideShortName = wedding.bride_info.short_name || 'Hà Nhi';
  const groomFullName = wedding.groom_info.full_name || groomShortName;
  const brideFullName = wedding.bride_info.full_name || brideShortName;
  const displayWeddingDate = formatVietnamSolarDateDisplay(primaryEvent.solar_date);
  const formattedLunar = primaryEvent.lunar_date.startsWith('(')
    ? primaryEvent.lunar_date
    : `(${primaryEvent.lunar_date})`;

  const floatingWishList = useMemo(
    () =>
      rsvpForm.wishes.map((w) => ({
        id: w.id,
        guest_name: w.guest_name,
        message: w.message || 'Chúc hai bạn trăm năm hạnh phúc!',
      })),
    [rsvpForm.wishes],
  );

  const eventCards = [
    {
      key: 'groom' as const,
      title: wedding.groom_event.ceremony_name || 'Tiệc Cưới Nhà Trai',
      event: wedding.groom_event,
    },
    {
      key: 'bride' as const,
      title: wedding.bride_event.ceremony_name || 'Lễ Thành Hôn',
      event: wedding.bride_event,
    },
  ];

  const mainContent = (
    <div
      className="relative mx-auto max-w-[500px] bg-white text-[#1C1C1C] shadow-[0_12px_36px_rgba(22,24,35,0.12)]"
      style={{
        overflowX: 'clip',
        fontFamily: 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
      }}
    >
      <NgayThanhDoiKeyframesStyle />

      {/* Thông báo nhanh khi thả tim hoặc xem thông tin mẫu */}
      {toastNotice && (
        <div className="pointer-events-none fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full bg-black/80 px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toastNotice}
        </div>
      )}

      {/* Nút điều khiển nhạc xoay tròn & nút tự động cuộn ghim góc trên phải khung thiệp */}
      <div className="pointer-events-none sticky top-0 z-40">
        <div className="relative h-0 overflow-visible">
          <div className="pointer-events-auto absolute right-[10px] top-[10px] flex flex-col items-center gap-2">
            {hasMusic && (
              <button
                type="button"
                onClick={() => {
                  userToggledMusicRef.current = true;
                  toggleMusic();
                }}
                aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
                className="flex h-[32px] w-[32px] items-center justify-center rounded-full p-[2px]"
                style={{
                  backgroundColor: 'rgba(165, 165, 165, 0.25)',
                  animation: isPlaying ? 'zenMusicRotate 5s linear infinite' : 'none',
                }}
              >
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#333333] shadow-sm">
                  <Image
                    src={CURATED_IMAGES.musicDiscIcon}
                    alt=""
                    width={16}
                    height={16}
                    className="h-4 w-4 object-contain"
                  />
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAutoScrolling((prev) => !prev)}
              aria-label={isAutoScrolling ? 'Dừng tự động cuộn' : 'Tự động cuộn thiệp'}
              title={isAutoScrolling ? 'Đang tự cuộn — bấm để dừng' : 'Tự động cuộn'}
              className={`relative flex h-[32px] w-[32px] items-center justify-center rounded-full shadow-md transition ${
                isAutoScrolling ? 'ring-2 ring-[#FF4969] ring-offset-1' : 'hover:scale-105'
              }`}
            >
              <Image
                src={CURATED_IMAGES.autoScrollIcon}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
            </button>
          </div>
        </div>
      </div>

      {/* 1. TRANG BÌA HERO */}
      <section
        id="cover"
        className="relative aspect-[2/3] w-full cursor-pointer overflow-hidden bg-[#2C2E2B]"
        onClick={() => setSelectedPhotoUrl(heroPhotoUrl)}
      >
        <Image
          src={heroPhotoUrl}
          alt={`Ảnh cưới ${groomShortName} & ${brideShortName}`}
          fill
          priority
          sizes="(max-width: 500px) 100vw, 500px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/35" />

        {/* Chữ viết tay Happy wedding ánh vàng */}
        <ZenEntranceReveal
          variant="zoomIn"
          durationSec={1.5}
          delaySec={0}
          immediate
          className="pointer-events-none absolute inset-x-[5%] top-[49%]"
        >
          <div className="relative aspect-[828/434] w-full">
            <Image
              src={CURATED_IMAGES.happyWeddingOverlay}
              alt="Happy wedding"
              fill
              priority
              sizes="(max-width: 500px) 90vw, 450px"
              className="object-contain"
            />
          </div>
        </ZenEntranceReveal>

        {/* Tên cô dâu chú rể & ngày cưới */}
        <div className="absolute inset-x-4 bottom-[16%] text-center text-white">
          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0} immediate>
            <h1
              className="text-[31px] font-bold leading-[1.3] tracking-[0.04em] drop-shadow-sm sm:text-[37px]"
              style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
            >
              {groomShortName} &amp; {brideShortName}
            </h1>
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0} immediate>
            <p
              className="mt-1.5 text-[18px] font-bold leading-[1.3] tracking-[0.05em] text-white sm:text-[21px]"
              style={{ fontFamily: 'var(--font-mulish), sans-serif' }}
            >
              {displayWeddingDate}
            </p>
          </ZenEntranceReveal>
        </div>

        {/* Hàng nút Sự kiện cưới - 3 trái tim đỏ - Gửi mừng cưới */}
        <div
          className="absolute inset-x-0 bottom-[3%] flex items-center justify-between px-[8%]"
          onClick={(e) => e.stopPropagation()}
        >
          <ZenEntranceReveal
            variant="fadeInLeft"
            durationSec={1.5}
            delaySec={0}
            immediate
            className="w-[33%]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('events')}
              className="w-full rounded-[8px] bg-white py-[5px] text-center text-[14px] font-normal text-black shadow-sm transition hover:bg-neutral-100 active:scale-95 sm:text-[15.5px]"
            >
              Sự kiện cưới
            </button>
          </ZenEntranceReveal>

          <button
            type="button"
            onClick={triggerHeartBurst}
            aria-label="Thả tim chúc phúc"
            className="flex h-[56px] w-[56px] shrink-0 items-center justify-center transition hover:scale-110 active:scale-95 sm:h-[66px] sm:w-[66px]"
          >
            <Image
              src={CURATED_IMAGES.threeHearts}
              alt=""
              width={66}
              height={66}
              className="h-full w-full object-contain"
            />
          </button>

          {sections.bank_qr ? (
            <ZenEntranceReveal
              variant="fadeInRight"
              durationSec={1.5}
              delaySec={0}
              immediate
              className="w-[33%]"
            >
              <button
                type="button"
                onClick={() => openGiftModalForSide(resolvedSide)}
                className="w-full rounded-[8px] bg-white py-[5px] text-center text-[14px] font-normal text-black shadow-sm transition hover:bg-neutral-100 active:scale-95 sm:text-[15.5px]"
              >
                Gửi mừng cưới
              </button>
            </ZenEntranceReveal>
          ) : (
            <div className="w-[33%]" />
          )}
        </div>
      </section>

      {/* 2. CHUỖI 3 ẢNH ĐƠN LỚN */}
      <section id="intro-photos" className="bg-white px-[8.5%] pb-12 pt-8">
        <div className="mx-auto mb-8 flex justify-center">
          <Image
            src={CURATED_IMAGES.botanicalSprig}
            alt="Họa tiết cành lá"
            width={94}
            height={51}
            className="h-auto w-[86px] object-contain"
          />
        </div>
        {(copy.hasCustomQuote || copy.heroInvite('') !== '') && (
          <div className="mb-8 text-center">
            {copy.heroInvite('') !== '' && (
              <p className="text-xs uppercase tracking-[0.2em] text-[#787878]">
                {copy.heroInvite('')}
              </p>
            )}
            {copy.hasCustomQuote && (
              <p className="mt-2 text-sm italic leading-relaxed text-[#4A4A4A]">
                &ldquo;{copy.quote('')}&rdquo;
              </p>
            )}
          </div>
        )}

        <div className="space-y-6">
          <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0} immediate>
            <button
              type="button"
              onClick={() => setSelectedPhotoUrl(introPhoto1)}
              className="relative block aspect-[828/1138] w-full overflow-hidden rounded-[15px] shadow-sm transition hover:opacity-95"
            >
              <Image
                src={introPhoto1}
                alt={`Ảnh cưới ${groomShortName} và ${brideShortName}`}
                fill
                sizes="(max-width: 500px) 84vw, 420px"
                className="object-cover"
              />
            </button>
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.25}>
            <button
              type="button"
              onClick={() => setSelectedPhotoUrl(introPhoto2)}
              className="relative block aspect-[828/1138] w-full overflow-hidden rounded-[15px] shadow-sm transition hover:opacity-95"
            >
              <Image
                src={introPhoto2}
                alt="Khoảnh khắc hạnh phúc"
                fill
                sizes="(max-width: 500px) 84vw, 420px"
                className="object-cover"
              />
            </button>
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.25}>
            <button
              type="button"
              onClick={() => setSelectedPhotoUrl(introPhoto3)}
              className="relative block aspect-[828/547] w-full overflow-hidden rounded-[15px] shadow-sm transition hover:opacity-95"
            >
              <Image
                src={introPhoto3}
                alt="Ánh nhìn yêu thương"
                fill
                sizes="(max-width: 500px) 84vw, 420px"
                className="object-cover object-top"
              />
            </button>
          </ZenEntranceReveal>
        </div>
      </section>

      {/* 3. CHÚ RỂ & CÔ DÂU + THÔNG TIN GIA ĐÌNH HAI BÊN */}
      <section id="duo-portraits" className="relative overflow-hidden bg-white px-6 pb-14 pt-10 text-center">
        {/* Ảnh nền mờ toàn khối */}
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <Image
            src={bridePortraitUrl}
            alt=""
            fill
            sizes="500px"
            className="object-cover"
          />
        </div>

        <div className="relative z-10">
          <div className="mx-auto flex justify-center">
            <Image
              src={CURATED_IMAGES.coupleLineArt}
              alt="Minh họa cô dâu chú rể"
              width={62}
              height={62}
              className="h-[54px] w-[54px] object-contain sm:h-[60px] sm:w-[60px]"
            />
          </div>

          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <h2
              className="mt-2 text-[25px] font-bold leading-[1.65] tracking-[0.04em] text-black sm:text-[28px]"
              style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
            >
              Chú rể &amp; Cô dâu
            </h2>
          </ZenEntranceReveal>

          {/* Hai ảnh chân dung đứng song song */}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2}>
              <button
                type="button"
                onClick={() => setSelectedPhotoUrl(groomPortraitUrl)}
                className="relative block aspect-[480/675] w-full overflow-hidden rounded-[14px] shadow-sm"
              >
                <Image
                  src={groomPortraitUrl}
                  alt={groomFullName}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </button>
            </ZenEntranceReveal>

            <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2}>
              <button
                type="button"
                onClick={() => setSelectedPhotoUrl(bridePortraitUrl)}
                className="relative block aspect-[480/675] w-full overflow-hidden rounded-[14px] shadow-sm"
              >
                <Image
                  src={bridePortraitUrl}
                  alt={brideFullName}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </button>
            </ZenEntranceReveal>
          </div>

          {/* Hai cột thông tin gia đình */}
          <div className="mt-7 grid grid-cols-2 gap-4 text-center text-black">
            <ZenEntranceReveal variant="fadeInLeft" durationSec={1.5} delaySec={0.2}>
              <p
                className="text-[26px] font-normal leading-[1.3] tracking-[0.03em] sm:text-[31px]"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                {groomShortName}
              </p>
              <div className="mx-auto mt-1.5 h-[7px] w-[124px]">
                <svg
                  viewBox="0 0 356.13 42.62"
                  preserveAspectRatio="none"
                  className="h-full w-full fill-black"
                  aria-hidden="true"
                >
                  <path d="M349,20.45C303.49-22.75,16.68,15.66,4.5,17.31a5.2,5.2,0,1,0,1.4,10.3c8.66-1.18,18.88-2.47,30.26-3.81C132.05,12.56,310.74-1.54,341.85,28c2.91,2.75,4.13,5.62,3.85,9,0,.07,0,.13,0,.2a5.19,5.19,0,0,0,4.75,5.4,3.1,3.1,0,0,0,.43,0,5.2,5.2,0,0,0,5.18-4.77C356.59,31.35,354.16,25.34,349,20.45Z" />
                </svg>
              </div>
              <p className="mt-4 text-[14.5px] font-normal tracking-[0.05em] uppercase sm:text-[16px]">
                NHÀ TRAI
              </p>
              <div className="mt-1.5 space-y-0.5 text-[13.5px] font-bold leading-[1.6] sm:text-[15px]">
                <p>{wedding.groom_info.father_name || 'Ông. Lê Văn Thiền'}</p>
                <p>{wedding.groom_info.mother_name || 'Bà. Trần Ngọc Như'}</p>
              </div>
              <p className="mt-2.5 px-1 text-[12px] font-normal leading-[1.55] sm:text-[13.5px]">
                {wedding.groom_info.family_address || 'Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
              </p>
            </ZenEntranceReveal>

            <ZenEntranceReveal variant="fadeInRight" durationSec={1.5} delaySec={0.2}>
              <p
                className="text-[26px] font-normal leading-[1.3] tracking-[0.03em] sm:text-[31px]"
                style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
              >
                {brideShortName}
              </p>
              <div className="mx-auto mt-1.5 h-[7px] w-[124px]">
                <svg
                  viewBox="0 0 356.13 42.62"
                  preserveAspectRatio="none"
                  className="h-full w-full fill-black"
                  aria-hidden="true"
                >
                  <path d="M349,20.45C303.49-22.75,16.68,15.66,4.5,17.31a5.2,5.2,0,1,0,1.4,10.3c8.66-1.18,18.88-2.47,30.26-3.81C132.05,12.56,310.74-1.54,341.85,28c2.91,2.75,4.13,5.62,3.85,9,0,.07,0,.13,0,.2a5.19,5.19,0,0,0,4.75,5.4,3.1,3.1,0,0,0,.43,0,5.2,5.2,0,0,0,5.18-4.77C356.59,31.35,354.16,25.34,349,20.45Z" />
                </svg>
              </div>
              <p className="mt-4 text-[14.5px] font-normal tracking-[0.05em] uppercase sm:text-[16px]">
                NHÀ GÁI
              </p>
              <div className="mt-1.5 space-y-0.5 text-[13.5px] font-bold leading-[1.6] sm:text-[15px]">
                <p>{wedding.bride_info.father_name || 'Ông. Vũ Anh Đức'}</p>
                <p>{wedding.bride_info.mother_name || 'Bà. Lê Ngọc Như'}</p>
              </div>
              <p className="mt-2.5 px-1 text-[12px] font-normal leading-[1.55] sm:text-[13.5px]">
                {wedding.bride_info.family_address || 'Làng Văn Hoá, Xã Đại Đồng, TP Yên Bái'}
              </p>
            </ZenEntranceReveal>
          </div>
        </div>
      </section>

      {/* 4. ALBUM ẢNH CƯỚI BẤT ĐỐI XỨNG */}
      {sections.album && (
        <section id="album" className="bg-white px-6 pb-14 pt-10 text-center">
          <div className="mx-auto flex justify-center">
            <Image
              src={CURATED_IMAGES.botanicalSprig}
              alt="Họa tiết cành lá"
              width={94}
              height={51}
              className="h-auto w-[86px] object-contain"
            />
          </div>

          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <h2
              className="mt-2 text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
              style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
            >
              {copy.title('album', 'Album Ảnh Cưới')}
            </h2>
          </ZenEntranceReveal>

          <div className="mt-4 grid grid-cols-[105fr_223fr] items-start gap-3">
            {/* Cột trái: 5 ảnh đứng nhỏ góc vuông sắc nét */}
            <div className="flex flex-col gap-3">
              {leftAlbumPhotos.map((src, idx) => (
                <ZenEntranceReveal key={`album-left-${idx}`} variant="zoomIn" durationSec={1.5} delaySec={0.2}>
                  <button
                    type="button"
                    onClick={() => setSelectedPhotoUrl(src)}
                    className="relative block aspect-[240/342] w-full overflow-hidden rounded-none transition hover:opacity-95"
                  >
                    <Image
                      src={src}
                      alt={`Ảnh album ${idx + 1}`}
                      fill
                      sizes="150px"
                      className="object-cover"
                    />
                  </button>
                </ZenEntranceReveal>
              ))}
            </div>

            {/* Cột phải: 1 ảnh ngang trên và 2 ảnh đứng lớn */}
            <div className="flex flex-col gap-3">
              <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2}>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoUrl(rightAlbumTop)}
                  className="relative block aspect-[480/332] w-full overflow-hidden rounded-none transition hover:opacity-95"
                >
                  <Image
                    src={rightAlbumTop}
                    alt="Khoảnh khắc album chính"
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </button>
              </ZenEntranceReveal>

              <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2}>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoUrl(rightAlbumMid)}
                  className="relative block aspect-[480/720] w-full overflow-hidden rounded-none transition hover:opacity-95"
                >
                  <Image
                    src={rightAlbumMid}
                    alt="Khoảnh khắc album 2"
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </button>
              </ZenEntranceReveal>

              <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2}>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoUrl(rightAlbumBot)}
                  className="relative block aspect-[480/720] w-full overflow-hidden rounded-none transition hover:opacity-95"
                >
                  <Image
                    src={rightAlbumBot}
                    alt="Khoảnh khắc album 3"
                    fill
                    sizes="300px"
                    className="object-cover"
                  />
                </button>
              </ZenEntranceReveal>
            </div>
          </div>
        </section>
      )}

      {/* 5. LỊCH CƯỚI & ĐẾM NGƯỢC */}
      <section id="calendar" className="bg-white px-4 pb-14 pt-6 text-center">
        <div className="mx-auto flex justify-center">
          <Image
            src={CURATED_IMAGES.calendarHeart}
            alt="Biểu tượng lịch cưới"
            width={50}
            height={50}
            className="h-[46px] w-[46px] object-contain"
          />
        </div>

        <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
          <h2
            className="mt-1 text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
            style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
          >
            {copy.title('save_the_date', 'Lịch Cưới')}
          </h2>
        </ZenEntranceReveal>

        <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2} className="mt-4">
          <ZenCalendarGrid solarDate={primaryEvent.solar_date} />
        </ZenEntranceReveal>

        <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
          <p className="mt-5 text-[17.5px] font-normal text-black sm:text-[19px]">
            {formatEventDateTimeLine(primaryEvent)}
          </p>
        </ZenEntranceReveal>

        <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
          <p className="mt-1 text-[15px] font-normal text-black sm:text-[16px]">{formattedLunar}</p>
        </ZenEntranceReveal>

        {/* Đếm ngược 4 cột nền trong suốt */}
        {sections.countdown && (
          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <div className="mx-auto mt-6 grid max-w-[300px] grid-cols-4 gap-2 text-black">
              {[
                { value: countdown.days, label: 'ngày' },
                { value: countdown.hours, label: 'giờ' },
                { value: countdown.minutes, label: 'phút' },
                { value: countdown.seconds, label: 'giây' },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <p className="text-[18px] font-normal tabular-nums sm:text-[20px]">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-[14.5px] font-normal sm:text-[15.5px]">{item.label}</p>
                </div>
              ))}
            </div>
          </ZenEntranceReveal>
        )}
      </section>

      {/* 6. SỰ KIỆN CƯỚI */}
      <section id="events" className="bg-[#F8F6F6] px-6 py-12 text-center">
        <div className="mx-auto flex justify-center">
          <Image
            src={CURATED_IMAGES.calendarHeart}
            alt="Biểu tượng sự kiện"
            width={50}
            height={50}
            className="h-[46px] w-[46px] object-contain"
          />
        </div>

        <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
          <h2
            className="mt-1 text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
            style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
          >
            Sự kiện cưới
          </h2>
        </ZenEntranceReveal>

        <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
          <p className="mt-0.5 text-[16.5px] font-normal text-[#787878] sm:text-[18px]">
            Hân hạnh đón tiếp Quý khách!
          </p>
        </ZenEntranceReveal>

        <div className="mt-7 space-y-5">
          {eventCards.map((item) => (
            <div
              key={item.key}
              className="rounded-[14px] bg-[#858585] px-6 py-5 text-left text-[#F8F6F6] shadow-sm"
            >
              <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
                <h3
                  className="text-[23px] font-normal leading-[1.45] tracking-[0.03em] text-[#EFCB84] sm:text-[25px]"
                  style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
                >
                  {item.title}
                </h3>
              </ZenEntranceReveal>

              <div className="mt-3 space-y-2.5 text-[14.5px] font-normal leading-[1.45] text-[#F8F6F6] sm:text-[15.5px]">
                <div className="flex items-start gap-2.5">
                  <Image
                    src={CURATED_IMAGES.clockWhite}
                    alt=""
                    width={19}
                    height={19}
                    className="mt-0.5 h-[19px] w-[19px] shrink-0 object-contain"
                  />
                  <span>{formatEventDateTimeLine(item.event)}</span>
                </div>

                <div className="flex items-start gap-2.5">
                  <Image
                    src={CURATED_IMAGES.pinWhite}
                    alt=""
                    width={19}
                    height={19}
                    className="mt-0.5 h-[19px] w-[19px] shrink-0 object-contain"
                  />
                  <div>
                    <p className="text-[13px] font-medium leading-snug sm:text-[14px]">
                      {item.event.venue_name || 'Tư gia gia đình'}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#F8F6F6]/90 sm:text-[12px]">
                      {item.event.address_text || item.event.address}
                    </p>
                  </div>
                </div>
              </div>

              {(sections.map || sections.bank_qr) && (
                <div className="mt-5 grid grid-cols-2 gap-4">
                  {sections.map && (
                    <ZenEntranceReveal variant="fadeInLeft" durationSec={1.5} delaySec={0.2}>
                      <a
                        href={resolveEventMapUrl(item.event)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full rounded-[8px] bg-white py-[5px] text-center text-[14px] font-normal text-black shadow-sm transition hover:bg-neutral-100 active:scale-95 sm:text-[15px]"
                      >
                        Xem bản đồ
                      </a>
                    </ZenEntranceReveal>
                  )}

                  {sections.bank_qr && (
                    <ZenEntranceReveal variant="fadeInRight" durationSec={1.5} delaySec={0.2}>
                      <button
                        type="button"
                        onClick={() => openGiftModalForSide(item.key)}
                        className="w-full rounded-[8px] bg-white py-[5px] text-center text-[14px] font-normal text-black shadow-sm transition hover:bg-neutral-100 active:scale-95 sm:text-[15px]"
                      >
                        Gửi mừng cưới
                      </button>
                    </ZenEntranceReveal>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {sections.timeline && customTimelineItems.length > 0 && (
        <section className="bg-white px-6 py-10 text-center text-black">
          <h2
            className="text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
            style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
          >
            {copy.title('timeline', 'Lịch Trình Ngày Cưới')}
          </h2>
          <div className="mt-5 space-y-3 text-left">
            {customTimelineItems.map((item, idx) => (
              <div key={`${item.time}-${idx}`} className="flex items-start gap-3 rounded-xl bg-[#F8F6F6] p-3.5">
                <span className="shrink-0 font-semibold text-xs text-[#787878] min-w-[54px]">{item.time}</span>
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-black">{item.title}</p>
                  {item.description && <p className="mt-0.5 text-[#555]">{item.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {sections.dresscode && (customDresscodeNote || dresscodeSwatches.length > 0) && (
        <section className="bg-[#F8F6F6] px-6 py-10 text-center text-black">
          <h2
            className="text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
            style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
          >
            {copy.title('dress_code', 'Trang Phục Dự Tiệc')}
          </h2>
          {customDresscodeNote && (
            <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-[#555]">{customDresscodeNote}</p>
          )}
          {dresscodeSwatches.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-4">
              {dresscodeSwatches.map((swatch, idx) => (
                <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1">
                  <span
                    className="h-9 w-9 rounded-full border-2 border-white shadow ring-1 ring-black/15"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="text-[11px] font-medium text-black">{swatch.name}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Khối Video kỷ niệm gói Premium (chỉ hiển thị khi cặp đôi có video) */}
      <WeddingVideoShowcase theme={theme} />

      {/* 7. HỘP MỪNG CƯỚI */}
      {sections.bank_qr && (
        <section
          id="hop-mung-cuoi"
          className="relative overflow-hidden px-6 py-12 text-center text-white"
        >
          <Image
            src={giftSectionBackdropUrl}
            alt="Nền hộp mừng cưới"
            fill
            sizes="500px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/70" />

          <div className="relative z-10">
            <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
              <h2
                className="text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-white sm:text-[31px]"
                style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
              >
                Hộp Mừng Cưới
              </h2>
            </ZenEntranceReveal>

            <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
              <p className="mt-1 text-[15px] font-normal text-white sm:text-[16.5px]">
                Vợ chồng xin cảm ơn tất cả tình cảm của mọi người ạ
              </p>
            </ZenEntranceReveal>

            <ZenEntranceReveal
              variant="bounceIn"
              durationSec={1.5}
              delaySec={0.2}
              className="mt-7 flex justify-center"
            >
              <button
                type="button"
                onClick={() => openGiftModalForSide(resolvedSide)}
                aria-label="Mở hộp mừng cưới"
                className="flex h-[108px] w-[206px] items-center justify-center rounded-[18px] border-[1.5px] border-white bg-black/35 transition hover:bg-black/50 active:scale-95"
              >
                <div style={{ animation: 'zenWobble 2s ease-in-out infinite' }}>
                  <Image
                    src={CURATED_IMAGES.giftBoxWhite}
                    alt="Hộp quà mừng cưới"
                    width={82}
                    height={82}
                    className="h-[80px] w-[80px] object-contain"
                  />
                </div>
              </button>
            </ZenEntranceReveal>
          </div>
        </section>
      )}

      {/* 8. LỜI NGỎ */}
      {sections.love_story && (
        <section id="letter" className="bg-white px-[6.5%] pb-14 pt-8 text-center text-black">
          <div className="mx-auto flex justify-center">
            <Image
              src={CURATED_IMAGES.botanicalSprig}
              alt="Họa tiết cành lá"
              width={94}
              height={51}
              className="h-auto w-[86px] object-contain"
            />
          </div>

          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <h2
              className="mt-1 text-[27px] font-normal leading-[1.65] tracking-[0.03em] text-[#787878] sm:text-[31px]"
              style={{ fontFamily: '"Lumios Marker", var(--font-dancing-script), cursive' }}
            >
              {copy.title('our_story', 'Lời Ngỏ')}
            </h2>
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <div className="mx-auto mt-3 text-[13px] font-normal leading-[1.65] text-black sm:text-[14.5px]">
              <p>
                {copy.story(
                  'Cảm ơn bạn đã luôn dành tình cảm yêu thương cho vợ chồng mình. Chúng mình hiểu rằng mỗi người đều có những bộn bề riêng, bận rộn với công việc, cuộc sống và cả những lo toan cho gia đình. Nhưng sẽ thật tuyệt vời biết bao nếu trong ngày Hạnh Phúc của chúng mình có sự hiện diện của bạn và người thương. Vợ chồng mình rất mong được đón bạn đến chung vui, cùng chứng kiến khoảnh khắc ý nghĩa và sẻ chia niềm hạnh phúc trong ngày đặc biệt này. Sự có mặt của bạn chính là một món quà vô cùng quý giá đối với chúng mình.',
                )}
              </p>
              {!copy.hasCustomStory && (
                <p className="mt-1">Một lần nữa, xin chân thành cảm ơn tất cả mọi người.</p>
              )}
            </div>
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2} className="mt-6">
            <button
              type="button"
              onClick={() => setSelectedPhotoUrl(letterBottomPhotoUrl)}
              className="relative block aspect-[828/547] w-full overflow-hidden rounded-[15px] shadow-sm transition hover:opacity-95"
            >
              <Image
                src={letterBottomPhotoUrl}
                alt="Lời cảm ơn từ cô dâu chú rể"
                fill
                sizes="(max-width: 500px) 88vw, 440px"
                className="object-cover object-top"
              />
            </button>
          </ZenEntranceReveal>
        </section>
      )}

      {/* 9. KẾT TRANG THANK YOU */}
      <section
        id="thank-you"
        className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-10 text-center text-white"
      >
        <Image
          src={thankYouBackdropUrl}
          alt="Thank You"
          fill
          sizes="500px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/70" />

        <div className="relative z-10 flex flex-col items-center">
          <ZenEntranceReveal variant="fadeInUp" durationSec={1.5} delaySec={0.2}>
            <p
              className="text-[58px] font-normal leading-[1.3] tracking-[0.02em] text-white sm:text-[66px]"
              style={{ fontFamily: 'var(--font-dancing-script), cursive' }}
            >
              {copy.title('thank_you', 'Thank You!')}
            </p>
            {copy.thankYou('') && (
              <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-white/90">
                {copy.thankYou('')}
              </p>
            )}
          </ZenEntranceReveal>

          <ZenEntranceReveal variant="zoomIn" durationSec={1.5} delaySec={0.2} className="mt-2">
            <Image
              src={CURATED_IMAGES.threeHearts}
              alt=""
              width={98}
              height={98}
              className="h-[88px] w-[88px] object-contain sm:h-[98px] sm:w-[98px]"
            />
          </ZenEntranceReveal>
        </div>
      </section>

      {/* LỚP DẢI LỜI CHÚC TỰ CHẠY LÊN & THANH THAO TÁC ĐÁY GHIM TRONG KHUNG THIỆP */}
      <div className="pointer-events-none sticky bottom-0 z-40">
        <div className="relative h-0 overflow-visible">
          <div className="absolute bottom-[62px] left-4">
            <ZenFloatingWishesStream
              wishes={floatingWishList}
              visible={sections.rsvp && isToolbarOpen && !isHeroOverlapOnDesktop}
            />
          </div>

          <ZenBottomToolbar
            isToolbarOpen={isToolbarOpen}
            onToggleToolbar={() => setIsToolbarOpen((prev) => !prev)}
            coverThumbUrl={heroPhotoUrl}
            onOpenWishModal={() => setIsWishModalOpen(true)}
            onOpenGiftModal={() => openGiftModalForSide(resolvedSide)}
            likeCount={likeCount}
            onLikeClick={triggerHeartBurst}
            burstHearts={burstHearts}
            showRsvp={sections.rsvp}
            showGift={sections.bank_qr}
          />
        </div>
      </div>

      {/* Hộp quà mừng cưới QR */}
      <GiftBoxModal
        bankInfo={wedding.bank_info}
        theme={theme}
        styleCategory={template.style_category}
        preferredSide={giftSideFocus}
        externalOpen={isGiftModalOpen}
        onExternalClose={() => setIsGiftModalOpen(false)}
        renderTrigger={() => null}
      />

      {/* Hộp thoại gửi lời chúc & xem danh sách lời chúc */}
      <ZenQuickWishModal
        isOpen={isWishModalOpen}
        onClose={() => setIsWishModalOpen(false)}
        canSubmit={sections.can_submit_rsvp}
        guestName={rsvpForm.guestName}
        onGuestNameChange={rsvpForm.setGuestName}
        message={rsvpForm.message}
        onMessageChange={rsvpForm.setMessage}
        attendanceStatus={rsvpForm.attendanceStatus}
        onAttendanceChange={rsvpForm.handleAttendanceChange}
        eventSide={rsvpForm.eventSide}
        onEventSideChange={rsvpForm.setEventSide}
        isSubmitting={rsvpForm.isSubmitting}
        feedback={rsvpForm.feedback}
        onSubmit={rsvpForm.handleSubmit}
        honeypotValue={rsvpForm.honeypotValue}
        onHoneypotChange={rsvpForm.setHoneypotValue}
        onFormFocus={rsvpForm.prepareShield}
        wishes={rsvpForm.wishes}
      />

      {/* Hộp phóng to ảnh khi chạm */}
      <ZenPhotoLightbox photoUrl={selectedPhotoUrl} onClose={() => setSelectedPhotoUrl(null)} />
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
      {mainContent}
    </DesktopSplitInvitationLayout>
  );
}
