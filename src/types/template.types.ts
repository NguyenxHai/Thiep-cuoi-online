/**
 * Định nghĩa cấu trúc dữ liệu cho Kho mẫu thiệp (Templates).
 */

import type { AiDynamicTemplateConfig } from './ai-template.types.js';
import type { MusicConfig } from './music.types.js';

export type TemplateStyleCategory = 'modern' | 'traditional' | 'chibi' | 'minimalist';

export type TemplateStatus = 'draft' | 'published' | 'archived';

export type TemplateRenderMode = 'static' | 'ai_dynamic';

export type TemplateDynamicConfig = AiDynamicTemplateConfig | Record<string, never>;

export type TemplateFeatureCode =
  | 'countdown'
  | 'album'
  | 'love_story'
  | 'timeline'
  | 'map'
  | 'music'
  | 'bank_qr'
  | 'rsvp'
  | (string & {});

export interface TemplateDefaultConfig {
  primary_color?: string;
  secondary_color?: string;
  background_color?: string;
  text_color?: string;
  heading_font?: string;
  body_font?: string;
  layout_variant?: string;
  musicConfig?: MusicConfig | null;
  engagement_metrics?: {
    view_count: number;
    like_count: number;
    share_count: number;
  } | null;
}

export interface TemplateRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url: string;
  demo_url: string;
  style_category: TemplateStyleCategory;
  features: TemplateFeatureCode[];
  default_config: TemplateDefaultConfig;
  status: TemplateStatus;
  render_mode: TemplateRenderMode;
  schema_version: number;
  config: TemplateDynamicConfig;
  background_path: string | null;
  sort_order: number;
  view_count?: number;
  like_count?: number;
  share_count?: number;
  created_at: string;
  updated_at: string;
}

/**
 * Dữ liệu tóm tắt của mẫu thiệp cho trang chủ và trang kho mẫu (lược bỏ cột config/background_path nặng).
 */
export type TemplateSummary = Omit<TemplateRecord, 'config' | 'background_path'>;

export interface TemplateFilterOptions {
  style_category?: TemplateStyleCategory;
  status?: TemplateStatus;
  only_published?: boolean;
}
