'use client';

import { JmiiLotusCraneBase } from '@/components/wedding/jmii/JmiiLotusCraneBase';
import {
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface BachLienTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 10 (Jmii): Thiệp Bạch Liên.
 * Giấy thạch cao mát #F7F8F5, xanh rêu sen #587148, thiệp giấy xé rách thủ công, hoa sen trắng & bướm xanh lục bảo GIF.
 */
export function BachLienTemplate({
  payload,
  guestName,
  preferredSide = null,
}: BachLienTemplateProps) {
  return (
    <JmiiLotusCraneBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'bach-lien',
        primaryColor: '#587148',
        secondaryAccent: '#4E6437',
        wishesColor: '#4E6437',
        bgColor: '#F7F8F5',
        bgTextureUrl: `${JMII_DECOR_DIR}/plaster-art.png`,
        insertCardBgUrl: `${JMII_DECOR_DIR}/torn-handmade-card.png`,
        mainFlowerSrc: `${JMII_DECOR_DIR}/bach-lien-bloom.png`,
        secondaryFlowerSrc: `${JMII_DECOR_DIR}/bach-lien-watercolor.png`,
        lineArtSrc: `${JMII_DECOR_DIR}/bach-lien-lineart.png`,
        cloudCssFilter: 'brightness(82%) hue-rotate(47deg)',
        curatedPhotos: JMII_CURATED_PHOTOS.bachLien,
      }}
    />
  );
}
