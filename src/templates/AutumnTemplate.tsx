'use client';

import { JmiiBotanicalLinenBase } from '@/components/wedding/jmii/JmiiBotanicalLinenBase';
import {
  JMII_CURATED_PHOTOS,
  JMII_NEXT6_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface AutumnTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 15 (Jmii): Thiệp Autumn.
 * Bìa gấp dọc vải lanh kem cùng cúc dại thu khô & dấu sáp lá đồng (#865C24), Album cắt chữ L-O-V-E lồng ảnh cưới.
 */
export function AutumnTemplate({
  payload,
  guestName,
  preferredSide = null,
}: AutumnTemplateProps) {
  return (
    <JmiiBotanicalLinenBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'autumn',
        primaryColor: '#865C24',
        secondaryAccent: '#8D5F25',
        coverLinenSrc: `${JMII_NEXT6_DECOR_DIR}/au-cream-linen.png`,
        coverTextColor: '#865C24',
        coverSubTextColor: '#865C24',
        waxSealSrc: `${JMII_NEXT6_DECOR_DIR}/au-bronze-wax.png`,
        coverDaisySrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-cover.png`,
        cornerTopLeftSrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-left.png`,
        cornerTopRightSrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-right.png`,
        cornerBotLeftSrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-sprig.png`,
        cornerBotRightSrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-bottom.png`,
        bulletIconSrc: `${JMII_NEXT6_DECOR_DIR}/au-daisy-single.png`,
        dressCodeColors: ['#FFFFFF', '#FFE5FD', '#8D5F25', '#2D3021'],
        curatedPhotos: JMII_CURATED_PHOTOS.autumn,
      }}
    />
  );
}
