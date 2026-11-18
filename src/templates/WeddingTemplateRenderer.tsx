'use client';

import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { ChibiSweetTemplate } from './ChibiSweetTemplate';
import { MinimalistIvoryTemplate } from './MinimalistIvoryTemplate';
import { ModernElegantTemplate } from './ModernElegantTemplate';
import { TraditionalCrimsonTemplate } from './TraditionalCrimsonTemplate';

interface WeddingTemplateRendererProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Bộ điều phối chọn giao diện mẫu tương ứng với phong cách thiết kế của thiệp cưới.
 */
export function WeddingTemplateRenderer({
  payload,
  guestName,
  preferredSide = null,
}: WeddingTemplateRendererProps) {
  const styleCategory = payload.template.style_category;

  if (styleCategory === 'traditional') {
    return (
      <TraditionalCrimsonTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (styleCategory === 'minimalist') {
    return (
      <MinimalistIvoryTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (styleCategory === 'chibi') {
    return (
      <ChibiSweetTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  return (
    <ModernElegantTemplate
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
    />
  );
}
