import type { MusicTrackMoodTag } from './database.types';
import type { MusicConfig } from './music.types';

/**
 * Khóa chặt tập giá trị cho phép (Allowlist) & kiểu dữ liệu cấu hình cho mẫu thiệp AI Dynamic.
 * Không dùng kiểu string tự do cho thông số giao diện; tách biệt hoàn toàn văn bản phong cách
 * (style copy) khỏi dữ liệu đám cưới thực tế của từng cặp đôi.
 */

export const AI_TEMPLATE_SCHEMA_VERSION = 1 as const;

export const MAX_SEMANTIC_OVERLAY_OPACITY = 0.85 as const;

/**
 * Danh sách đóng 6 cặp Google Fonts tiếng Việt đã kiểm thử và nạp sẵn qua next/font/google.
 */
export const FONT_PAIR_IDS = [
  'playfair-be-vietnam',
  'cormorant-be-vietnam',
  'lora-be-vietnam',
  'quicksand-be-vietnam',
  'plus-jakarta-be-vietnam',
  'dancing-lora',
] as const;

export type FontPairId = (typeof FONT_PAIR_IDS)[number];

export type CssFontVariable =
  | '--font-playfair'
  | '--font-cormorant'
  | '--font-lora'
  | '--font-be-vietnam'
  | '--font-quicksand'
  | '--font-plus-jakarta'
  | '--font-dancing-script';

export interface FontPairSpec {
  id: FontPairId;
  label: string;
  headingFontVar: CssFontVariable;
  bodyFontVar: CssFontVariable;
  headingFallback: string;
  bodyFallback: string;
}

export const FONT_PAIR_SPECS: Record<FontPairId, FontPairSpec> = {
  'playfair-be-vietnam': {
    id: 'playfair-be-vietnam',
    label: 'Hiện đại thanh lịch (Playfair Display & Be Vietnam Pro)',
    headingFontVar: '--font-playfair',
    bodyFontVar: '--font-be-vietnam',
    headingFallback: "'Times New Roman', Times, serif",
    bodyFallback: 'system-ui, sans-serif',
  },
  'cormorant-be-vietnam': {
    id: 'cormorant-be-vietnam',
    label: 'Cổ điển trang trọng (Cormorant Garamond & Be Vietnam Pro)',
    headingFontVar: '--font-cormorant',
    bodyFontVar: '--font-be-vietnam',
    headingFallback: "'Times New Roman', Times, serif",
    bodyFallback: 'system-ui, sans-serif',
  },
  'lora-be-vietnam': {
    id: 'lora-be-vietnam',
    label: 'Tối giản tinh tế (Lora & Be Vietnam Pro)',
    headingFontVar: '--font-lora',
    bodyFontVar: '--font-be-vietnam',
    headingFallback: "'Times New Roman', Times, serif",
    bodyFallback: 'system-ui, sans-serif',
  },
  'quicksand-be-vietnam': {
    id: 'quicksand-be-vietnam',
    label: 'Chibi trẻ trung (Quicksand & Be Vietnam Pro)',
    headingFontVar: '--font-quicksand',
    bodyFontVar: '--font-be-vietnam',
    headingFallback: 'system-ui, sans-serif',
    bodyFallback: 'system-ui, sans-serif',
  },
  'plus-jakarta-be-vietnam': {
    id: 'plus-jakarta-be-vietnam',
    label: 'Biên tập sắc nét (Plus Jakarta Sans & Be Vietnam Pro)',
    headingFontVar: '--font-plus-jakarta',
    bodyFontVar: '--font-be-vietnam',
    headingFallback: 'system-ui, sans-serif',
    bodyFallback: 'system-ui, sans-serif',
  },
  'dancing-lora': {
    id: 'dancing-lora',
    label: 'Thơ mộng viết tay (Dancing Script & Lora)',
    headingFontVar: '--font-dancing-script',
    bodyFontVar: '--font-lora',
    headingFallback: "'Times New Roman', Times, serif",
    bodyFallback: "'Times New Roman', Times, serif",
  },
};

/**
 * Danh sách đóng hồ sơ chuyển động khi cuộn trang.
 */
export const ANIMATION_PROFILES = [
  'gentle-fade',
  'editorial-slide',
  'romantic-scale',
  'festive-stagger',
  'minimal-still',
] as const;

export type AnimationProfile = (typeof ANIMATION_PROFILES)[number];

/**
 * Danh sách đóng hiệu ứng không khí trang trí nhẹ trên nền thiệp.
 */
export const AMBIENT_EFFECTS = [
  'none',
  'floating-petals',
  'soft-sparkles',
  'floating-hearts',
  'warm-dust',
] as const;

export type AmbientEffect = (typeof AMBIENT_EFFECTS)[number];

/**
 * Các khối nội dung bắt buộc phải hiện diện trên mọi mẫu thiệp AI Dynamic.
 */
export const REQUIRED_SECTION_BLOCKS = [
  'hero',
  'events',
  'rsvp',
  'giftbox',
] as const;

export type RequiredSectionBlock = (typeof REQUIRED_SECTION_BLOCKS)[number];

/**
 * Các khối nội dung tùy chọn có thể bật/tắt theo phong cách mẫu.
 */
export const OPTIONAL_SECTION_BLOCKS = [
  'envelope',
  'countdown',
  'calendar',
  'family',
  'love_story',
  'timeline',
  'dresscode',
  'album',
  'music',
  'map',
  'thankyou',
] as const;

export type OptionalSectionBlock = (typeof OPTIONAL_SECTION_BLOCKS)[number];

export const ALL_SECTION_BLOCKS = [
  ...REQUIRED_SECTION_BLOCKS,
  ...OPTIONAL_SECTION_BLOCKS,
] as const;

export type SectionBlockId = (typeof ALL_SECTION_BLOCKS)[number];

/**
 * Tập biến thể bố cục hợp lệ cho từng khối chuyên biệt.
 */
export const HERO_VARIANTS = [
  'centered-crest',
  'editorial-split',
  'full-bleed-frame',
  'classic-arch',
] as const;

export type HeroVariant = (typeof HERO_VARIANTS)[number];

export const ALBUM_VARIANTS = [
  'masonry-grid',
  'polaroid-cards',
  'editorial-carousel',
  'clean-two-col',
] as const;

export type AlbumVariant = (typeof ALBUM_VARIANTS)[number];

export const FAMILY_VARIANTS = [
  'side-by-side',
  'stacked-cards',
  'classic-columns',
] as const;

export type FamilyVariant = (typeof FAMILY_VARIANTS)[number];

export const EVENT_VARIANTS = [
  'timeline-cards',
  'dual-invitations',
  'minimal-rows',
] as const;

export type EventVariant = (typeof EVENT_VARIANTS)[number];

export interface TemplateLayoutVariants {
  heroVariant: HeroVariant;
  albumVariant: AlbumVariant;
  familyVariant: FamilyVariant;
  eventVariant: EventVariant;
}

/**
 * Mã màu HEX hợp lệ (#RGB hoặc #RRGGBB).
 */
export type HexColor = `#${string}`;

/**
 * Bảng màu theo ngữ nghĩa cố định, khóa dải độ mờ lớp phủ (0..0.85).
 */
export interface SemanticColorTokens {
  bgPrimary: HexColor;
  bgSurface: HexColor;
  textPrimary: HexColor;
  textMuted: HexColor;
  accent: HexColor;
  accentText: HexColor;
  overlayOpacity: number;
}

/**
 * Đường dẫn tương đối tới tệp tài nguyên trong bucket Supabase Storage (thuộc thư mục templates/...).
 */
export type TemplateRelativeAssetPath = `templates/${string}`;

/**
 * Nhóm lớp nền tương đối (ảnh bìa, vân giấy lặp, khung viền) lưu trong config thay vì full URL.
 */
export interface TemplateBackgroundLayers {
  coverLayerPath?: TemplateRelativeAssetPath | null;
  patternLayerPath?: TemplateRelativeAssetPath | null;
  frameLayerPath?: TemplateRelativeAssetPath | null;
  patternRepeat?: 'repeat' | 'no-repeat' | 'cover';
}

/**
 * Văn bản trang trí mang tính phong cách (Style Copy):
 * Chỉ chứa tiêu đề mục và lời dẫn chung; tuyệt đối không chứa tên cặp đôi, ngày cưới,
 * địa điểm, số điện thoại hay thông tin ngân hàng thực tế.
 */
export interface TemplateStyleCopy {
  openingEyebrow: string;
  openingSubtitle: string;
  invitationHeadline: string;
  eventsSectionTitle: string;
  familySectionTitle: string;
  albumSectionTitle: string;
  rsvpSectionTitle: string;
  giftSectionTitle: string;
  thankYouNote: string;
}

/**
 * Cấu hình chuẩn phiên bản 1 cho mẫu thiệp AI Dynamic.
 */
export interface AiDynamicTemplateConfig {
  schemaVersion: typeof AI_TEMPLATE_SCHEMA_VERSION;
  fontPair: FontPairId;
  animationProfile: AnimationProfile;
  ambientEffect: AmbientEffect;
  tokens: SemanticColorTokens;
  layoutVariants: TemplateLayoutVariants;
  requiredSections: readonly RequiredSectionBlock[];
  optionalSections: readonly OptionalSectionBlock[];
  sectionOrder: readonly SectionBlockId[];
  backgroundLayers?: TemplateBackgroundLayers;
  decorativeSvg?: string | null;
  suggestedMoodTag?: MusicTrackMoodTag | null;
  musicConfig?: MusicConfig | null;
  styleCopy: TemplateStyleCopy;
}
