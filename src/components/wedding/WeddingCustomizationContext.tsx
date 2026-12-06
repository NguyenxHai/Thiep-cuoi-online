'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { WeddingSectionVisibility } from '@/services/wedding-renderer.service';
import type { PublicWeddingRecord } from '@/types/wedding.types';
import { resolveWeddingCopy, type WeddingCopyResolver } from '@/utils/wedding-copy';

interface WeddingCustomizationContextValue {
  copy: WeddingCopyResolver;
  sections: WeddingSectionVisibility;
}

const DEFAULT_SECTIONS: WeddingSectionVisibility = {
  countdown: true,
  album: true,
  love_story: true,
  timeline: true,
  dresscode: true,
  map: true,
  music: true,
  bank_qr: true,
  rsvp: true,
  can_submit_rsvp: true,
};

const DEFAULT_VALUE: WeddingCustomizationContextValue = {
  copy: resolveWeddingCopy(null),
  sections: DEFAULT_SECTIONS,
};

const WeddingCustomizationContext =
  createContext<WeddingCustomizationContextValue>(DEFAULT_VALUE);

export function WeddingCustomizationProvider({
  wedding,
  sections,
  children,
}: {
  wedding: PublicWeddingRecord;
  sections: WeddingSectionVisibility;
  children: ReactNode;
}) {
  const value: WeddingCustomizationContextValue = {
    copy: resolveWeddingCopy(wedding),
    sections,
  };

  return (
    <WeddingCustomizationContext.Provider value={value}>
      {children}
    </WeddingCustomizationContext.Provider>
  );
}

/**
 * Truy cập nhanh bộ giải mã câu chữ tùy chỉnh và trạng thái bật/tắt các mục từ khung bao thiệp gốc.
 */
export function useWeddingCustomization(): WeddingCustomizationContextValue {
  return useContext(WeddingCustomizationContext);
}
