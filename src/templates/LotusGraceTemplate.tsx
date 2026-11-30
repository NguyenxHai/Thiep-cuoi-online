'use client';

import { JmiiCallaLotusBase } from '@/components/wedding/jmii/JmiiCallaLotusBase';
import { JMII_CURATED_PHOTOS, JMII_FONTS } from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface LotusGraceTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 8 (Jmii): Thiệp Lotus Grace.
 * Bìa hồ sen Monet, phong bì ren trắng, dấu sáp hoa sen xanh, chim hạc bay, chữ Song Hỷ chìm & tông xanh cổ vịt #017083.
 */
export function LotusGraceTemplate({
  payload,
  guestName,
  preferredSide = null,
}: LotusGraceTemplateProps) {
  return (
    <JmiiCallaLotusBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'lotus',
        primaryColor: '#017083',
        wishesColor: '#017083',
        ovalHeroFont: JMII_FONTS.ecatherina,
        dressCodeColors: ['#E1D5BF', '#705628', '#017083', '#000000'],
        showDressCode: false,
        showGiftButton: true,
        showWatermarkHy: true,
        showFlyingCrane: true,
        curatedPhotos: JMII_CURATED_PHOTOS.lotusGrace,
      }}
    />
  );
}
