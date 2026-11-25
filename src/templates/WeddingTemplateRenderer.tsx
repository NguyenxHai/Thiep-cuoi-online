'use client';

import dynamic from 'next/dynamic';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

const DynamicStudioTemplate = dynamic(() =>
  import('./DynamicStudioTemplate').then((mod) => mod.DynamicStudioTemplate),
);
const MinimalismBurgundyTemplate = dynamic(() =>
  import('./MinimalismBurgundyTemplate').then((mod) => mod.MinimalismBurgundyTemplate),
);
const TraditionalCrimsonTemplate = dynamic(() =>
  import('./TraditionalCrimsonTemplate').then((mod) => mod.TraditionalCrimsonTemplate),
);
const MinimalistIvoryTemplate = dynamic(() =>
  import('./MinimalistIvoryTemplate').then((mod) => mod.MinimalistIvoryTemplate),
);
const ChibiSweetTemplate = dynamic(() =>
  import('./ChibiSweetTemplate').then((mod) => mod.ChibiSweetTemplate),
);
const ModernElegantTemplate = dynamic(() =>
  import('./ModernElegantTemplate').then((mod) => mod.ModernElegantTemplate),
);

interface WeddingTemplateRendererProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Bộ điều phối chọn giao diện mẫu sử dụng next/dynamic tách gói JavaScript cho từng mẫu riêng biệt:
 * - Nhánh ai_dynamic đi qua DynamicStudioTemplate.
 * - Giữ nguyên 4 nhánh mẫu thiết kế tay (static) hiện có.
 */
export function WeddingTemplateRenderer({
  payload,
  guestName,
  preferredSide = null,
}: WeddingTemplateRendererProps) {
  if (payload.template.render_mode === 'ai_dynamic') {
    return (
      <DynamicStudioTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  const styleCategory = payload.template.style_category;
  const layoutVariant = payload.template.default_config?.layout_variant;

  if (
    layoutVariant === 'burgundy-editorial' ||
    payload.template.slug === 'minimalism-burgundy-velvet'
  ) {
    return (
      <MinimalismBurgundyTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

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
