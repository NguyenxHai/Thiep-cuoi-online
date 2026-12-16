import type { PricingPackageType } from '../config/pricing-packages.js';
import type { EventSide } from './common.types.js';
import type { OrderStatus } from './order.types.js';
import type {
  TemplateDefaultConfig,
  TemplateDynamicConfig,
  TemplateFeatureCode,
  TemplateRenderMode,
  TemplateStatus,
  TemplateStyleCategory,
} from './template.types.js';
import type {
  AlbumPhoto,
  LoveStoryMilestone,
  PersonProfile,
  TimelineItem,
  WeddingBankInfo,
  WeddingCustomConfig,
  WeddingEventDetail,
  WeddingStatus,
} from './wedding.types.js';
import type { AttendanceStatus } from './wish.types.js';

export type MusicTrackMoodTag = 'romantic' | 'traditional' | 'modern' | 'cheerful' | 'instrumental';
export type MusicTrackStatus = 'active' | 'archived';

export interface MusicTrackRecord {
  id: string;
  title: string;
  artist: string | null;
  mood_tag: MusicTrackMoodTag | null;
  storage_path: string;
  duration_seconds: number | null;
  default_start_time: number;
  file_size_bytes: number | null;
  status: MusicTrackStatus;
  sort_order: number;
  created_at: string;
}

/**
 * Định nghĩa ánh xạ kiểu dữ liệu tổng hợp giữa Supabase và TypeScript.
 */
export interface Database {
  public: {
    Tables: {
      templates: {
        Row: {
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
          view_count: number;
          like_count: number;
          share_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          thumbnail_url: string;
          demo_url: string;
          style_category: TemplateStyleCategory;
          features?: TemplateFeatureCode[];
          default_config?: TemplateDefaultConfig;
          status?: TemplateStatus;
          render_mode?: TemplateRenderMode;
          schema_version?: number;
          config?: TemplateDynamicConfig;
          background_path?: string | null;
          sort_order?: number;
          view_count?: number;
          like_count?: number;
          share_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          thumbnail_url?: string;
          demo_url?: string;
          style_category?: TemplateStyleCategory;
          features?: TemplateFeatureCode[];
          default_config?: TemplateDefaultConfig;
          status?: TemplateStatus;
          render_mode?: TemplateRenderMode;
          schema_version?: number;
          config?: TemplateDynamicConfig;
          background_path?: string | null;
          sort_order?: number;
          view_count?: number;
          like_count?: number;
          share_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      weddings: {
        Row: {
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
          template_config_snapshot: TemplateDynamicConfig | null;
          published_at: string | null;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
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
          published_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          template_id?: string;
          package_type?: PricingPackageType;
          passcode?: string;
          is_active?: boolean;
          status?: WeddingStatus;
          groom_info?: PersonProfile;
          bride_info?: PersonProfile;
          groom_event?: WeddingEventDetail;
          bride_event?: WeddingEventDetail;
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
          published_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'weddings_template_id_fkey';
            columns: ['template_id'];
            isOneToOne: false;
            referencedRelation: 'templates';
            referencedColumns: ['id'];
          },
        ];
      };
      wishes: {
        Row: {
          id: string;
          wedding_id: string;
          guest_name: string;
          guest_phone: string | null;
          event_side: EventSide;
          message: string | null;
          attendance_status: AttendanceStatus;
          number_of_guests: number;
          is_approved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          wedding_id: string;
          guest_name: string;
          guest_phone?: string | null;
          event_side?: EventSide;
          message?: string | null;
          attendance_status?: AttendanceStatus;
          number_of_guests?: number;
          is_approved?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          wedding_id?: string;
          guest_name?: string;
          guest_phone?: string | null;
          event_side?: EventSide;
          message?: string | null;
          attendance_status?: AttendanceStatus;
          number_of_guests?: number;
          is_approved?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'wishes_wedding_id_fkey';
            columns: ['wedding_id'];
            isOneToOne: false;
            referencedRelation: 'weddings';
            referencedColumns: ['id'];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          template_id: string | null;
          template_slug: string;
          template_name: string;
          package_type: PricingPackageType;
          package_price_vnd: number;
          customer_name: string;
          customer_zalo_phone: string;
          custom_idea?: string | null;
          clipboard_message: string;
          status: OrderStatus;
          telegram_notified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          template_id?: string | null;
          template_slug: string;
          template_name: string;
          package_type?: PricingPackageType;
          package_price_vnd: number;
          customer_name: string;
          customer_zalo_phone: string;
          custom_idea?: string | null;
          clipboard_message: string;
          status?: OrderStatus;
          telegram_notified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          template_id?: string | null;
          template_slug?: string;
          template_name?: string;
          package_type?: PricingPackageType;
          package_price_vnd?: number;
          customer_name?: string;
          customer_zalo_phone?: string;
          custom_idea?: string | null;
          clipboard_message?: string;
          status?: OrderStatus;
          telegram_notified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'orders_template_id_fkey';
            columns: ['template_id'];
            isOneToOne: false;
            referencedRelation: 'templates';
            referencedColumns: ['id'];
          },
        ];
      };
      pricing_settings: {
        Row: {
          package_type: PricingPackageType;
          name: string;
          price_vnd: number;
          max_album_photos: number | null;
          retention_months: number | null;
          summary: string;
          highlights: string[];
          updated_at: string;
        };
        Insert: {
          package_type: PricingPackageType;
          name: string;
          price_vnd: number;
          max_album_photos?: number | null;
          retention_months?: number | null;
          summary: string;
          highlights?: string[];
          updated_at?: string;
        };
        Update: {
          package_type?: PricingPackageType;
          name?: string;
          price_vnd?: number;
          max_album_photos?: number | null;
          retention_months?: number | null;
          summary?: string;
          highlights?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      music_tracks: {
        Row: {
          id: string;
          title: string;
          artist: string | null;
          mood_tag: MusicTrackMoodTag | null;
          storage_path: string;
          duration_seconds: number | null;
          default_start_time: number;
          file_size_bytes: number | null;
          status: MusicTrackStatus;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          artist?: string | null;
          mood_tag?: MusicTrackMoodTag | null;
          storage_path: string;
          duration_seconds?: number | null;
          default_start_time?: number;
          file_size_bytes?: number | null;
          status?: MusicTrackStatus;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          artist?: string | null;
          mood_tag?: MusicTrackMoodTag | null;
          storage_path?: string;
          duration_seconds?: number | null;
          default_start_time?: number;
          file_size_bytes?: number | null;
          status?: MusicTrackStatus;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      admin_login_challenges: {
        Row: {
          id: string;
          pin_hash: string;
          ua_binding: string;
          client_ip: string;
          failed_attempts: number;
          max_attempts: number;
          expires_at: string;
          consumed_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          pin_hash: string;
          ua_binding: string;
          client_ip?: string;
          failed_attempts?: number;
          max_attempts?: number;
          expires_at: string;
          consumed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          pin_hash?: string;
          ua_binding?: string;
          client_ip?: string;
          failed_attempts?: number;
          max_attempts?: number;
          expires_at?: string;
          consumed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      site_stats: {
        Row: {
          id: string;
          visit_count: number;
          updated_at: string;
        };
        Insert: {
          id: string;
          visit_count?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          visit_count?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      security_rate_limits: {
        Row: {
          bucket_key: string;
          attempts_json: number[];
          cooldown_until: string | null;
          updated_at: string;
        };
        Insert: {
          bucket_key: string;
          attempts_json?: number[];
          cooldown_until?: string | null;
          updated_at?: string;
        };
        Update: {
          bucket_key?: string;
          attempts_json?: number[];
          cooldown_until?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_audit_logs: {
        Row: {
          id: string;
          action: string;
          target_type: string | null;
          target_id: string | null;
          summary: string;
          client_ip: string;
          ua_binding: string;
          user_agent: string;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: {
          id?: string;
          action: string;
          target_type?: string | null;
          target_id?: string | null;
          summary: string;
          client_ip?: string;
          ua_binding?: string;
          user_agent?: string;
          metadata?: Record<string, unknown>;
          created_at?: string;
        };
        Update: {
          id?: string;
          action?: string;
          target_type?: string | null;
          target_id?: string | null;
          summary?: string;
          client_ip?: string;
          ua_binding?: string;
          user_agent?: string;
          metadata?: Record<string, unknown>;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      template_style: TemplateStyleCategory;
      pricing_package: PricingPackageType;
      wedding_status: WeddingStatus;
      attendance_status: AttendanceStatus;
      event_side: EventSide;
      order_status: OrderStatus;
      music_mood_tag: MusicTrackMoodTag;
      music_track_status: MusicTrackStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
