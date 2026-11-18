'use client';

import { useMemo } from 'react';
import {
  buildWeddingMonthCalendar,
  type WeddingMonthCalendar,
} from '@/utils/date-calendar';

/**
 * Hook dựng ma trận tờ lịch tháng cưới cố định theo múi giờ Việt Nam (+07:00).
 */
export function useWeddingCalendar(solarDate: string): WeddingMonthCalendar {
  return useMemo(() => buildWeddingMonthCalendar(solarDate), [solarDate]);
}
