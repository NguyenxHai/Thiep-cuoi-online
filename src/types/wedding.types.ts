import type { PricingPackageType } from '../config/pricing-packages.js';
import type { EventSide, GeoCoordinates } from './common.types.js';
import type { MusicConfig, MusicMode } from './music.types.js';
import type { TemplateDynamicConfig, TemplateRecord } from './template.types.js';

export type { MusicConfig, MusicMode };

/**
 * Định nghĩa cấu trúc dữ liệu cho Hồ sơ đám cưới (Weddings).
 */

export type WeddingStatus = 'draft' | 'published' | 'archived';

export interface PersonProfile {
  full_name: string;
  short_name: string;
  avatar_url?: string | null;
  bio?: string | null;
  birth_order?: string | null;
  father_name?: string | null;
  mother_name?: string | null;
  family_address?: string | null;
}

export interface WeddingEventDetail {
  ceremony_name: string;
  solar_date: string;
  lunar_date: string;
  time_range: string;
  venue_name: string;
  address: string;
  address_text?: string | null;
  coordinates?: GeoCoordinates | null;
  map_url?: string | null;
}

export interface AlbumPhoto {
  thumb_url?: string | null;
  full_url?: string | null;
  // Giữ tương thích ngược nếu nguồn thông tin chỉ truyền một đường dẫn chung
  url?: string | null;
  caption?: string | null;
  order: number;
  type?: 'cover' | 'gallery';
}

export interface LoveStoryMilestone {
  date: string;
  title: string;
  description: string;
  image_url?: string | null;
}

export interface TimelineItem {
  time: string;
  title: string;
  description?: string | null;
  side?: EventSide;
}

export interface BankAccountDetail {
  side: 'groom' | 'bride';
  bank_name: string;
  account_number: string;
  account_holder: string;
  branch?: string | null;
  qr_image_url?: string | null;
}

// Danh sách chứa thông tin ngân hàng và ảnh mã QR của Chú rể và Cô dâu
export type WeddingBankInfo = BankAccountDetail[];

export interface DresscodeColorItem {
  name: string;
  hex: string;
}

export interface DresscodeConfig {
  title?: string | null;
  note?: string | null;
  colors: DresscodeColorItem[];
}

export interface WeddingSectionTitlesOverride {
  save_the_date?: string | null;
  our_story?: string | null;
  timeline?: string | null;
  dress_code?: string | null;
  countdown?: string | null;
  album?: string | null;
  rsvp?: string | null;
  thank_you?: string | null;
}

export interface WeddingCopyOverrides {
  hero_invite_label?: string | null;
  love_story_text?: string | null;
  dresscode_gentleman_note?: string | null;
  dresscode_lady_note?: string | null;
  rsvp_subtitle?: string | null;
  thank_you_message?: string | null;
  vietnamese_titles_enabled?: boolean;
  section_titles?: WeddingSectionTitlesOverride | null;
}

export interface WeddingCustomConfig {
  customer_name?: string | null;
  customer_phone?: string | null;
  custom_design_idea?: string | null;
  package_tier_override?: PricingPackageType | null;
  video_url?: string | null;
  video_title?: string | null;
  video_duration_seconds?: number | null;
  invitation_quote?: string | null;
  primary_color_override?: string | null;
  secondary_color_override?: string | null;
  countdown_target_side?: 'groom' | 'bride';
  basic_invite_side?: 'groom' | 'bride' | null;
  dresscode?: DresscodeConfig | null;
  copy_overrides?: WeddingCopyOverrides | null;
  show_countdown?: boolean;
  show_album?: boolean;
  show_dresscode?: boolean;
  show_love_story?: boolean;
  show_timeline?: boolean;
  show_bank_info?: boolean;
  show_rsvp?: boolean;
  show_music?: boolean;
  autoplay_music?: boolean;
  music_config?: MusicConfig;
  show_map?: boolean;
}

export interface WeddingRecord {
  id: string;
  slug: string;
  template_id: string;
  package_type: PricingPackageType;
  passcode: string;
  is_active: boolean;
  status: WeddingStatus;
  groom_info: PersonProfile;
  bride_info: PersonProfile;
  groom_event: WeddingEventDetail;
  bride_event: WeddingEventDetail;
  cover_image_url: string | null;
  og_image_url: string | null;
  album_urls: AlbumPhoto[];
  music_url: string | null;
  music_title: string | null;
  love_story: LoveStoryMilestone[];
  timeline: TimelineItem[];
  bank_info: WeddingBankInfo;
  custom_config: WeddingCustomConfig;
  template_config_snapshot?: TemplateDynamicConfig | null;
  published_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WeddingWithTemplate extends WeddingRecord {
  template: TemplateRecord;
}

// Phiên bản công khai đã loại bỏ mã bảo mật quản lý trước khi trả về giao diện khách xem thiệp
export type PublicWeddingRecord = Omit<WeddingRecord, 'passcode'>;

export type PublicWeddingWithTemplate = Omit<WeddingWithTemplate, 'passcode'>;

export interface CreateWeddingInput {
  slug: string;
  template_id: string;
  package_type?: PricingPackageType;
  passcode: string;
  is_active?: boolean;
  status?: WeddingStatus;
  groom_info: PersonProfile;
  bride_info: PersonProfile;
  groom_event: WeddingEventDetail;
  bride_event: WeddingEventDetail;
  cover_image_url?: string | null;
  og_image_url?: string | null;
  album_urls?: AlbumPhoto[];
  music_url?: string | null;
  music_title?: string | null;
  love_story?: LoveStoryMilestone[];
  timeline?: TimelineItem[];
  bank_info?: WeddingBankInfo;
  custom_config?: WeddingCustomConfig;
  template_config_snapshot?: TemplateDynamicConfig | null;
}

export type UpdateWeddingInput = Partial<CreateWeddingInput>;
