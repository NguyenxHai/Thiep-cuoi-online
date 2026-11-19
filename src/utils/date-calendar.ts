/**
 * Các hàm tính toán thời gian đếm ngược và dựng tờ lịch tháng cưới theo chuẩn múi giờ Việt Nam (+07:00).
 */

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'today_or_ongoing' | 'completed';
}

export interface CalendarDayCell {
  day: number | null;
  isWeddingDay: boolean;
  isCurrentMonth: boolean;
}

export interface WeddingMonthCalendar {
  year: number;
  month: number; // 1..12
  monthLabel: string;
  weddingDay: number;
  weekdayHeaders: string[];
  cells: CalendarDayCell[];
}

export interface VietnamDateParts {
  year: number;
  month: number;
  day: number;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const VIETNAM_OFFSET_HOURS = 7;
const VIETNAM_OFFSET_MS = VIETNAM_OFFSET_HOURS * 60 * 60 * 1000;

/**
 * Chuẩn hóa chuỗi ngày (YYYY-MM-DD hoặc ISO datetime) sang ngày dương lịch tại múi giờ Việt Nam (+07:00),
 * tránh lệch ngày khi thiết bị của khách mời ở múi giờ nước ngoài.
 */
export function parseVietnamDateParts(solarDate: string): VietnamDateParts {
  const trimmed = solarDate.trim();

  // Nếu chuỗi có giờ kèm múi giờ (ví dụ ...Z hoặc ...+07:00), quy đổi về múi giờ +07:00
  if (/[Tt ]\d{2}:\d{2}.*(?:[Zz]|[+-]\d{2}:?\d{2})$/.test(trimmed)) {
    const parsedMs = Date.parse(trimmed);
    if (!Number.isNaN(parsedMs)) {
      const vnDate = new Date(parsedMs + VIETNAM_OFFSET_MS);
      return {
        year: vnDate.getUTCFullYear(),
        month: vnDate.getUTCMonth() + 1,
        day: vnDate.getUTCDate(),
      };
    }
  }

  // Trường hợp ngày thuần YYYY-MM-DD hoặc datetime-local YYYY-MM-DDTHH:mm: tách trực tiếp không thông qua múi giờ thiết bị
  const match = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return { year, month, day };
    }
  }

  return { year: 2026, month: 12, day: 20 };
}

/**
 * Trích xuất giờ bắt đầu (HH:mm) từ chuỗi khung giờ (ví dụ: "10:30 - 13:30" -> "10:30").
 */
export function extractStartTime(timeRange?: string | null): { hour: number; minute: number } {
  if (!timeRange) {
    return { hour: 10, minute: 0 };
  }
  const match = timeRange.match(/(\d{1,2}):(\d{2})/);
  if (!match) {
    return { hour: 10, minute: 0 };
  }
  const hour = Math.min(23, Math.max(0, Number(match[1] ?? 10)));
  const minute = Math.min(59, Math.max(0, Number(match[2] ?? 0)));
  return { hour, minute };
}

/**
 * Chuyển đổi ngày dương lịch và khung giờ thành giá trị chuẩn cho ô nhập <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
 */
export function toDateTimeLocalValue(solarDate: string, timeRange?: string | null): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const inlineTimeMatch = solarDate.match(/[Tt](\d{1,2}):(\d{2})/);
  const { hour, minute } = inlineTimeMatch
    ? {
        hour: Math.min(23, Math.max(0, Number(inlineTimeMatch[1]))),
        minute: Math.min(59, Math.max(0, Number(inlineTimeMatch[2]))),
      }
    : extractStartTime(timeRange);

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Trích xuất giờ kết thúc (HH:mm) nếu khung giờ có dạng "HH:mm - HH:mm".
 */
export function extractEndTimeValue(timeRange?: string | null): string {
  if (!timeRange) {
    return '';
  }
  const matches = Array.from(timeRange.matchAll(/(\d{1,2}):(\d{2})/g));
  const second = matches[1];
  if (!second) {
    return '';
  }
  const hour = Math.min(23, Math.max(0, Number(second[1])));
  const minute = Math.min(59, Math.max(0, Number(second[2])));
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Tách giá trị <input type="datetime-local"> (YYYY-MM-DDTHH:mm) thành ngày (YYYY-MM-DD) và giờ bắt đầu (HH:mm).
 */
export function splitDateTimeLocalValue(dateTimeLocal: string): {
  solarDate: string;
  startTime: string;
} {
  const match = dateTimeLocal.trim().match(/^(\d{4}-\d{2}-\d{2})[Tt](\d{2}:\d{2})/);
  if (match && match[1] && match[2]) {
    return {
      solarDate: match[1],
      startTime: match[2],
    };
  }
  const parts = parseVietnamDateParts(dateTimeLocal);
  return {
    solarDate: `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`,
    startTime: '10:30',
  };
}

/**
 * Tạo chuỗi hiển thị khung giờ thống nhất từ giờ bắt đầu và giờ kết thúc (ví dụ: "10:30 - 13:30").
 */
export function formatCeremonyTimeRange(startTime: string, endTime?: string): string {
  const cleanStart = startTime.trim() || '10:30';
  const cleanEnd = (endTime ?? '').trim();
  return cleanEnd ? `${cleanStart} - ${cleanEnd}` : cleanStart;
}

/**
 * Chuẩn hóa hiển thị ngày cưới dương lịch (DD/MM/YYYY) luôn cố định theo múi giờ Việt Nam (Asia/Ho_Chi_Minh),
 * tránh lệch 7 tiếng khi máy chủ SSR chạy múi giờ UTC.
 */
export function formatVietnamSolarDateDisplay(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${String(year).padStart(4, '0')}`;
}

/**
 * Tạo mốc thời gian chuẩn UTC tương ứng với giờ Việt Nam (+07:00) để đồng hồ đếm ngược
 * chạy đồng nhất dù khách mở thiệp ở bất kỳ quốc gia nào.
 */
export function buildCeremonyTimestamp(solarDate: string, timeRange?: string | null): number {
  const trimmed = solarDate.trim();
  if (/[Tt ]\d{2}:\d{2}.*(?:[Zz]|[+-]\d{2}:?\d{2})$/.test(trimmed)) {
    const exactMs = Date.parse(trimmed);
    if (!Number.isNaN(exactMs)) {
      return exactMs;
    }
  }

  const { year, month, day } = parseVietnamDateParts(trimmed);
  const inlineTimeMatch = trimmed.match(/[Tt](\d{1,2}):(\d{2})/);
  const { hour, minute } = inlineTimeMatch
    ? {
        hour: Math.min(23, Math.max(0, Number(inlineTimeMatch[1]))),
        minute: Math.min(59, Math.max(0, Number(inlineTimeMatch[2]))),
      }
    : extractStartTime(timeRange);

  return Date.UTC(year, month - 1, day, hour - VIETNAM_OFFSET_HOURS, minute, 0);
}

/**
 * Tính toán ngày, giờ, phút, giây còn lại tới thời điểm tổ chức hôn lễ.
 * Khi đã chạm hoặc qua mốc giờ làm lễ, luôn dừng ở 00:00:00:00 (tuyệt đối không hiển thị số âm).
 */
export function computeCountdown(targetTimestampMs: number, nowMs: number): CountdownParts {
  const diffMs = targetTimestampMs - nowMs;

  if (diffMs <= 0) {
    const fourHoursMs = 4 * 60 * 60 * 1000;
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      status: Math.abs(diffMs) <= fourHoursMs ? 'today_or_ongoing' : 'completed',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    status: 'upcoming',
  };
}

/**
 * Dựng ma trận ô ngày trong tháng của ngày cưới theo tuần bắt đầu từ Thứ 2 đến Chủ Nhật,
 * cố định theo múi giờ Việt Nam (+07:00) dùng tính toán UTC thuần túy.
 */
export function buildWeddingMonthCalendar(solarDate: string): WeddingMonthCalendar {
  const { year, month, day: weddingDay } = parseVietnamDateParts(solarDate);

  const firstDayOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  // Chuyển đổi getUTCDay() (0=CN..6=T7) sang chỉ số bắt đầu từ Thứ 2 (0=T2..6=CN)
  const rawDayOfWeek = firstDayOfMonth.getUTCDay();
  const leadingEmptyDays = rawDayOfWeek === 0 ? 6 : rawDayOfWeek - 1;

  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < leadingEmptyDays; i += 1) {
    cells.push({
      day: null,
      isWeddingDay: false,
      isCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      isWeddingDay: day === weddingDay,
      isCurrentMonth: true,
    });
  }

  // Bổ sung ô trống cuối tuần cho đủ hàng lưới 7 cột
  const trailingCount = (7 - (cells.length % 7)) % 7;
  for (let i = 0; i < trailingCount; i += 1) {
    cells.push({
      day: null,
      isWeddingDay: false,
      isCurrentMonth: false,
    });
  }

  return {
    year,
    month,
    monthLabel: `Tháng ${String(month).padStart(2, '0')} / ${year}`,
    weddingDay,
    weekdayHeaders: WEEKDAY_HEADERS,
    cells,
  };
}
