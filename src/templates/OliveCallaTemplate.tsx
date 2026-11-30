'use client';

import { JmiiCallaLotusBase } from '@/components/wedding/jmii/JmiiCallaLotusBase';
import { JMII_CURATED_PHOTOS, JMII_FONTS } from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface OliveCallaTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 4 (Jmii): Thiệp Olive Calla.
 * Bìa sơn dầu rêu đậm lóe sáng chuyển trang, phong bì kem viền ren, dấu sáp xanh ô-liu #44621C.
 */
export function OliveCallaTemplate({
  payload,
  guestName,
  preferredSide = null,
}: OliveCallaTemplateProps) {
  return (
    <JmiiCallaLotusBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'olive',
        primaryColor: '#44621C',
        wishesColor: '#44621C',
        ovalHeroFont: JMII_FONTS.ecatherina,
        dressCodeColors: ['#E1D5BF', '#705628', '#44621C', '#000000'],
        showDressCode: true,
        showGiftButton: false,
        curatedPhotos: JMII_CURATED_PHOTOS.oliveCalla,
      }}
    />
  );
}
