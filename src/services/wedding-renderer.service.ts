import type { TypedSupabaseClient } from '../config/supabase-client.js';
import { WeddingRepository } from '../repositories/wedding.repository.js';
import { WishRepository } from '../repositories/wish.repository.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateFeatureCode, TemplateRecord } from '../types/template.types.js';
import type { AlbumPhoto, PublicWeddingRecord, WeddingStatus } from '../types/wedding.types.js';
import type { PublicWishDto, WishPaginationMeta } from '../types/wish.types.js';

export interface ResolvedWeddingTheme {
  primary_color: string;
  secondary_color: string;
  background_color: string;
  text_color: string;
  heading_font: string;
  body_font: string;
  layout_variant: string;
}

export interface WeddingSectionVisibility {
  countdown: boolean;
  album: boolean;
  love_story: boolean;
  timeline: boolean;
  map: boolean;
  music: boolean;
  bank_qr: boolean;
  rsvp: boolean;
  can_submit_rsvp: boolean;
}

export interface RenderedWeddingPayload {
  wedding: PublicWeddingRecord;
  template: TemplateRecord;
  theme: ResolvedWeddingTheme;
  sections: WeddingSectionVisibility;
  sorted_album: AlbumPhoto[];
  wishes: PublicWishDto[];
  wishes_pagination: WishPaginationMeta;
}

export interface RenderWeddingOptions {
  allowedStatuses?: WeddingStatus[];
  wishesLimit?: number;
}

function hasFeature(features: TemplateFeatureCode[], code: TemplateFeatureCode): boolean {
  return Array.isArray(features) && features.includes(code);
}

function resolveTheme(wedding: PublicWeddingRecord, template: TemplateRecord): ResolvedWeddingTheme {
  const defaults = template.default_config ?? {};
  const custom = wedding.custom_config ?? {};

  return {
    primary_color: custom.primary_color_override || defaults.primary_color || '#B76E79',
    secondary_color: custom.secondary_color_override || defaults.secondary_color || '#F8ECEE',
    background_color: defaults.background_color || '#FFFFFF',
    text_color: defaults.text_color || '#222222',
    heading_font: defaults.heading_font || 'Playfair Display',
    body_font: defaults.body_font || 'Be Vietnam Pro',
    layout_variant: defaults.layout_variant || 'default',
  };
}

function resolveSectionVisibility(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
): WeddingSectionVisibility {
  const features = template.features ?? [];
  const custom = wedding.custom_config ?? {};

  const hasMapData = Boolean(
    wedding.groom_event?.coordinates ||
      wedding.groom_event?.map_url ||
      wedding.bride_event?.coordinates ||
      wedding.bride_event?.map_url,
  );

  const hasBankData = Array.isArray(wedding.bank_info) && wedding.bank_info.length > 0;
  const rsvpVisible = hasFeature(features, 'rsvp') && custom.show_rsvp !== false;

  return {
    countdown: hasFeature(features, 'countdown'),
    album: hasFeature(features, 'album') && wedding.album_urls.length > 0,
    love_story:
      hasFeature(features, 'love_story') &&
      custom.show_love_story !== false &&
      wedding.love_story.length > 0,
    timeline:
      hasFeature(features, 'timeline') &&
      custom.show_timeline !== false &&
      wedding.timeline.length > 0,
    map: hasFeature(features, 'map') && custom.show_map !== false && hasMapData,
    music: hasFeature(features, 'music') && custom.show_music !== false && Boolean(wedding.music_url),
    bank_qr: hasFeature(features, 'bank_qr') && custom.show_bank_info !== false && hasBankData,
    rsvp: rsvpVisible,
    can_submit_rsvp: rsvpVisible && wedding.is_active && wedding.status === 'published',
  };
}

/**
 * Hợp nhất dữ liệu thô của cặp đôi và mẫu giao diện thành bộ dữ liệu hoàn chỉnh để hiển thị.
 * Đính kèm sẵn danh sách lời chúc trang đầu để tránh Waterfall request khi tải trang.
 */
export function buildRenderedWeddingPayload(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
  wishes: PublicWishDto[],
  wishesPagination?: WishPaginationMeta,
): RenderedWeddingPayload {
  const sortedAlbum = [...(wedding.album_urls ?? [])].sort((a, b) => a.order - b.order);

  return {
    wedding,
    template,
    theme: resolveTheme(wedding, template),
    sections: resolveSectionVisibility(wedding, template),
    sorted_album: sortedAlbum,
    wishes,
    wishes_pagination: wishesPagination ?? {
      page: 1,
      limit: wishes.length || 20,
      total: wishes.length,
      total_pages: 1,
      has_more: false,
    },
  };
}

/**
 * Dịch vụ kết hợp Mẫu giao diện và Hồ sơ đám cưới để phục vụ trang hiển thị thiệp.
 */
export class WeddingRendererService {
  private readonly weddingRepository: WeddingRepository;
  private readonly wishRepository: WishRepository;

  constructor(client: TypedSupabaseClient) {
    this.weddingRepository = new WeddingRepository(client);
    this.wishRepository = new WishRepository(client);
  }

  /**
   * Tải toàn bộ thông tin công khai của thiệp cưới kèm 20 lời chúc mới nhất ngay trong 1 lần gọi.
   */
  async getRenderedWeddingBySlug(
    slug: string,
    options: RenderWeddingOptions = {},
  ): Promise<ServiceResult<RenderedWeddingPayload>> {
    const weddingResult = await this.weddingRepository.getWeddingBySlug(slug, {
      allowedStatuses: options.allowedStatuses,
    });

    if (weddingResult.error || !weddingResult.data) {
      return {
        data: null,
        error: weddingResult.error ?? 'Không thể tải dữ liệu thiệp cưới.',
      };
    }

    const { template, ...weddingRecord } = weddingResult.data;

    // Đính kèm sẵn 20 lời chúc công khai mới nhất để không phải gọi API thứ hai khi vừa mở trang
    const wishesResult = await this.wishRepository.listPublicGuestbookWishes(weddingRecord.id, {
      page: 1,
      limit: options.wishesLimit ?? 20,
    });

    if (wishesResult.error || !wishesResult.data) {
      return {
        data: null,
        error: wishesResult.error ?? 'Không thể tải danh sách lời chúc.',
      };
    }

    return {
      data: buildRenderedWeddingPayload(
        weddingRecord,
        template,
        wishesResult.data.wishes,
        wishesResult.data.pagination,
      ),
      error: null,
    };
  }
}
