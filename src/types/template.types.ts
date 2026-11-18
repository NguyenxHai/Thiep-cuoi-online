/**
 * Định nghĩa cấu trúc dữ liệu cho Kho mẫu thiệp (Templates).
 */

export type TemplateStyleCategory = 'modern' | 'traditional' | 'chibi' | 'minimalist';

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
}

export interface TemplateRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url: string;
  demo_url: string;
  price: number;
  style_category: TemplateStyleCategory;
  features: TemplateFeatureCode[];
  default_config: TemplateDefaultConfig;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TemplateFilterOptions {
  style_category?: TemplateStyleCategory;
  only_active?: boolean;
}
