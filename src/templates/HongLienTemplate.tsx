'use client';

import { JmiiLotusCraneBase } from '@/components/wedding/jmii/JmiiLotusCraneBase';
import {
  JMII_CURATED_PHOTOS,
  JMII_DECOR_DIR,
} from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface HongLienTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 9 (Jmii): Thiệp Hồng Liên.
 * Giấy vải lanh ấm (#FAF7F2), nâu cổ điển #907053 & vàng đồng #A67E52, sen hồng, chim hạc, mây kem & bướm hồng GIF.
 */
export function HongLienTemplate({
  payload,
  guestName,
  preferredSide = null,
}: HongLienTemplateProps) {
  return (
    <JmiiLotusCraneBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'hong-lien',
        primaryColor: '#907053',
        secondaryAccent: '#A67E52',
        wishesColor: '#705628',
        bgColor: '#FAF7F2',
        bgTextureUrl: `${JMII_DECOR_DIR}/linen-paper-bg.png`,
        insertCardBgUrl: `${JMII_DECOR_DIR}/linen-card-ink.jpg`,
        mainFlowerSrc: `${JMII_DECOR_DIR}/hong-lien-flower.png`,
        secondaryFlowerSrc: `${JMII_DECOR_DIR}/hong-lien-bloom.png`,
        lineArtSrc: `${JMII_DECOR_DIR}/hong-lien-lineart.png`,
        butterflyCssFilter: 'contrast(90%) brightness(122%) saturate(150%) hue-rotate(571deg)',
        curatedPhotos: JMII_CURATED_PHOTOS.hongLien,
      }}
    />
  );
}
