'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_GUEST_DISPLAY_NAME,
  parseGuestNameFromSearchString,
  sanitizeGuestName,
} from '@/utils/guest-personalization';

/**
 * Hook đọc và làm sạch tên khách mời từ URL (?name=...), đồng bộ cả SSR lẫn phía trình duyệt.
 */
export function useGuestPersonalization(
  initialGuestName?: string | null,
  fallbackName: string = DEFAULT_GUEST_DISPLAY_NAME,
): string {
  const safeInitial = initialGuestName
    ? sanitizeGuestName(initialGuestName) || fallbackName
    : fallbackName;

  const [guestName, setGuestName] = useState<string>(safeInitial);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (window.location.search) {
      const fromUrl = parseGuestNameFromSearchString(window.location.search, fallbackName);
      setGuestName(fromUrl);
    }
  }, [fallbackName]);

  return guestName;
}
