'use client';

import { JmiiBotanicalLinenBase } from '@/components/wedding/jmii/JmiiBotanicalLinenBase';
import {
  JMII_CURATED_PHOTOS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface VietHoangTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 16 (Jmii): Thiệp Việt Hoàng.
 * Bìa gấp xanh rừng (#0E4C05) chữ bạc hà #ADD7A7 & dấu sáp hương thảo, cặp ảnh thắt nơ lụa xanh & GIF kim tuyến rơi.
 */
export function VietHoangTemplate({
  payload,
  guestName,
  preferredSide = null,
}: VietHoangTemplateProps) {
  return (
    <JmiiBotanicalLinenBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'viet-hoang',
        primaryColor: '#0E4C05',
        secondaryAccent: '#5A6B0D',
        coverLinenSrc: `${JMII_NEXT6_DECOR_DIR}/vh-green-linen.png`,
        coverTextColor: '#ADD7A7',
        coverSubTextColor: '#D6EED3',
        waxSealSrc: `${JMII_NEXT6_DECOR_DIR}/vh-emerald-wax.png`,
        cornerTopLeftSrc: `${JMII_NEXT6_DECOR_DIR}/vh-lily-left.png`,
        cornerTopRightSrc: `${JMII_NEXT6_DECOR_DIR}/vh-lily-right.png`,
        cornerBotLeftSrc: `${JMII_NEXT6_DECOR_DIR}/vh-lily-branch.png`,
        cornerBotRightSrc: `${JMII_NEXT6_DECOR_DIR}/vh-eucalyptus-bot.png`,
        ribbonOverlaySrc: `${JMII_NEXT6_DECOR_DIR}/vh-green-ribbon.png`,
        sparkleGifSrc: `${JMII_NEXT6_DECOR_DIR}/sparkle-green-1.gif`,
        dressCodeColors: ['#FFFFFF', '#FFE5FD', '#0E4C05', '#2D3021'],
        curatedPhotos: JMII_CURATED_PHOTOS.vietHoang,
      }}
    />
  );
}
