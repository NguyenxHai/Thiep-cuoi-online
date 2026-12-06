import type {
  PublicWeddingRecord,
  TimelineItem,
  WeddingCopyOverrides,
  WeddingSectionTitlesOverride,
} from '../types/wedding.types.js';

export type WeddingSectionTitleKey = keyof WeddingSectionTitlesOverride;

export const VIETNAMESE_SECTION_TITLE_PRESETS: Record<WeddingSectionTitleKey, string> = {
  save_the_date: 'Lưu ngày chung đôi',
  our_story: 'Chuyện chúng mình',
  timeline: 'Lịch trình buổi lễ',
  dress_code: 'Quy định trang phục',
  countdown: 'Đếm ngược ngày vui',
  album: 'Khoảnh khắc kỷ niệm',
  rsvp: 'Xác nhận tham dự',
  thank_you: 'Trân trọng cảm ơn',
};

export interface WeddingCopyResolver {
  quote: (defaultText: string) => string;
  heroInvite: (defaultText: string) => string;
  story: (defaultText: string) => string;
  timelineItems: <T extends TimelineItem>(defaultItems: T[]) => (T | TimelineItem)[];
  dresscodeNote: (defaultText: string) => string;
  dresscodeGentlemanNote: (defaultText: string) => string;
  dresscodeLadyNote: (defaultText: string) => string;
  dresscodeColors: (defaultHexes: string[]) => string[];
  dresscodeSwatches: (
    defaultSwatches: Array<{ name: string; hex: string }>,
  ) => Array<{ name: string; hex: string }>;
  dresscodeColorLabels: (
    defaultSwatches: Array<{ color: string; label: string }>,
  ) => Array<{ color: string; label: string }>;
  rsvpSubtitle: (defaultText: string) => string;
  thankYou: (defaultText: string) => string;
  title: (key: WeddingSectionTitleKey, defaultTitle: string) => string;
  hasCustomQuote: boolean;
  hasCustomStory: boolean;
  overrides: WeddingCopyOverrides;
}

const DEFAULT_SYSTEM_QUOTE =
  'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.';

/**
 * Hợp nhất toàn bộ cấu hình ghi đè câu chữ & tiêu đề mục của từng cặp đôi với nội dung mặc định của mẫu.
 * Ô nào khách/Admin để trống sẽ giữ nguyên 100% câu chữ và phong cách thiết kế gốc của mẫu thiệp.
 */
export function resolveWeddingCopy(
  wedding?: Pick<PublicWeddingRecord, 'custom_config' | 'love_story' | 'timeline'> | null,
): WeddingCopyResolver {
  const custom = wedding?.custom_config ?? {};
  const overrides = custom.copy_overrides ?? {};
  const sectionTitles = overrides.section_titles ?? {};
  const customQuote = custom.invitation_quote?.trim() || '';
  const isDefaultSeededQuote = customQuote === DEFAULT_SYSTEM_QUOTE;
  const customStoryFromField = overrides.love_story_text?.trim() || '';
  const customStoryFromArray = wedding?.love_story?.[0]?.description?.trim() || '';
  const customTimeline = Array.isArray(wedding?.timeline) ? wedding.timeline : [];

  return {
    overrides,
    hasCustomQuote: Boolean(customQuote && !isDefaultSeededQuote),
    hasCustomStory: Boolean(customStoryFromField),
    quote(defaultText: string) {
      if (customQuote && (!isDefaultSeededQuote || !defaultText.trim())) {
        return customQuote;
      }
      return defaultText;
    },
    heroInvite(defaultText: string) {
      return overrides.hero_invite_label?.trim() || defaultText;
    },
    story(defaultText: string) {
      return customStoryFromField || customStoryFromArray || defaultText;
    },
    timelineItems<T extends TimelineItem>(defaultItems: T[]) {
      return customTimeline.length > 0 ? customTimeline : defaultItems;
    },
    dresscodeNote(defaultText: string) {
      return custom.dresscode?.note?.trim() || defaultText;
    },
    dresscodeGentlemanNote(defaultText: string) {
      return overrides.dresscode_gentleman_note?.trim() || defaultText;
    },
    dresscodeLadyNote(defaultText: string) {
      return overrides.dresscode_lady_note?.trim() || defaultText;
    },
    dresscodeColors(defaultHexes: string[]) {
      const configured = custom.dresscode?.colors;
      if (Array.isArray(configured) && configured.length > 0) {
        return configured.map((item) => item.hex);
      }
      return defaultHexes;
    },
    dresscodeSwatches(defaultSwatches: Array<{ name: string; hex: string }>) {
      const configured = custom.dresscode?.colors;
      if (Array.isArray(configured) && configured.length > 0) {
        return configured;
      }
      return defaultSwatches;
    },
    dresscodeColorLabels(defaultSwatches: Array<{ color: string; label: string }>) {
      const configured = custom.dresscode?.colors;
      if (Array.isArray(configured) && configured.length > 0) {
        return configured.map((item) => ({ color: item.hex, label: item.name }));
      }
      return defaultSwatches;
    },
    rsvpSubtitle(defaultText: string) {
      return overrides.rsvp_subtitle?.trim() || defaultText;
    },
    thankYou(defaultText: string) {
      return overrides.thank_you_message?.trim() || defaultText;
    },
    title(key: WeddingSectionTitleKey, defaultTitle: string) {
      const explicit = sectionTitles[key]?.trim();
      if (explicit) {
        return explicit;
      }
      if (overrides.vietnamese_titles_enabled) {
        return VIETNAMESE_SECTION_TITLE_PRESETS[key];
      }
      return defaultTitle;
    },
  };
}
