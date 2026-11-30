'use client';

import { JmiiCallaLotusBase } from '@/components/wedding/jmii/JmiiCallaLotusBase';
import { JMII_CURATED_PHOTOS, JMII_FONTS } from '@/components/wedding/jmii/jmii-presets';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

interface RubyCallaTemplateProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Mẫu 3 (Jmii): Thiệp Ruby Calla.
 * Phong bì đỏ Ruby viền ren, dấu sáp hoa Calla Lily và tông đỏ rượu vang #7B1212.
 */
export function RubyCallaTemplate({
  payload,
  guestName,
  preferredSide = null,
}: RubyCallaTemplateProps) {
  return (
    <JmiiCallaLotusBase
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
      config={{
        variant: 'ruby',
        primaryColor: '#7B1212',
        wishesColor: '#881D1D',
        ovalHeroFont: JMII_FONTS.hoaTay,
        dressCodeColors: ['#AEC0D2', '#DCB4BE', '#E5D79E', '#EAE6D7'],
        showDressCode: true,
        showGiftButton: true,
        curatedPhotos: JMII_CURATED_PHOTOS.rubyCalla,
      }}
    />
  );
}
