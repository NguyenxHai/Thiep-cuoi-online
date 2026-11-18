'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  buildCeremonyTimestamp,
  computeCountdown,
  type CountdownParts,
} from '@/utils/date-calendar';

const ZERO_COUNTDOWN: CountdownParts = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  status: 'upcoming',
};

/**
 * Hook đếm ngược từng giây theo chuẩn giờ Việt Nam (+07:00), dừng ở 00:00:00:00 khi qua lễ cưới.
 */
export function useCountdownTimer(solarDate: string, timeRange?: string | null) {
  const targetTimestamp = useMemo(
    () => buildCeremonyTimestamp(solarDate, timeRange),
    [solarDate, timeRange],
  );

  const [countdown, setCountdown] = useState<CountdownParts>(ZERO_COUNTDOWN);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    setCountdown(computeCountdown(targetTimestamp, Date.now()));

    const timerId = window.setInterval(() => {
      const next = computeCountdown(targetTimestamp, Date.now());
      setCountdown(next);
      if (next.status === 'completed') {
        window.clearInterval(timerId);
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [targetTimestamp]);

  return { countdown, hasMounted };
}
