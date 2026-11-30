import type { BadgeVariant } from '@/components/ui';
import type { MusicTrackMoodTag, MusicTrackStatus } from '@/types/database.types';

export interface MoodOption {
  value: MusicTrackMoodTag;
  label: string;
  badgeVariant: BadgeVariant;
}

export const MOOD_TAG_OPTIONS: MoodOption[] = [
  { value: 'romantic', label: 'Lãng mạn', badgeVariant: 'accent' },
  { value: 'traditional', label: 'Truyền thống', badgeVariant: 'warning' },
  { value: 'modern', label: 'Hiện đại', badgeVariant: 'neutral' },
  { value: 'cheerful', label: 'Vui tươi', badgeVariant: 'success' },
  { value: 'instrumental', label: 'Hòa tấu', badgeVariant: 'neutral' },
];

export const MOOD_TAG_MAP: Record<MusicTrackMoodTag, MoodOption> = {
  romantic: MOOD_TAG_OPTIONS[0]!,
  traditional: MOOD_TAG_OPTIONS[1]!,
  modern: MOOD_TAG_OPTIONS[2]!,
  cheerful: MOOD_TAG_OPTIONS[3]!,
  instrumental: MOOD_TAG_OPTIONS[4]!,
};

export const TRACK_STATUS_OPTIONS: { value: MusicTrackStatus; label: string }[] = [
  { value: 'active', label: 'Đang dùng' },
  { value: 'archived', label: 'Lưu trữ' },
];

/**
 * Định dạng tổng số giây thành chuỗi phút:giây (mm:ss).
 */
export function formatSecondsToMmSs(totalSeconds?: number | null): string {
  if (totalSeconds === null || totalSeconds === undefined || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return '--:--';
  }
  const safe = Math.floor(totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Định dạng dung lượng tệp sang MB gọn gàng.
 */
export function formatAudioSizeLabel(bytes?: number | null): string {
  if (!bytes || bytes <= 0) {
    return '--';
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Gợi ý tên bài hát gọn từ tên tệp .mp3.
 */
export function extractTitleFromMp3Filename(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
