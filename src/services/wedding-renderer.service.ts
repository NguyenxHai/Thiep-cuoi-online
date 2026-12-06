import { isWeddingLinkExpired } from '../config/pricing-packages.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import { WeddingRepository } from '../repositories/wedding.repository.js';
import { WishRepository } from '../repositories/wish.repository.js';
import { sanitizeTemplateSvgSafe } from '../security/svg-sanitizer.js';
import {
  FONT_PAIR_SPECS,
  type AiDynamicTemplateConfig,
} from '../types/ai-template.types.js';
import type { ServiceResult } from '../types/common.types.js';
import { DEFAULT_NONE_MUSIC_CONFIG, type MusicConfig } from '../types/music.types.js';
import type { TemplateRecord } from '../types/template.types.js';
import type { AlbumPhoto, PublicWeddingRecord, WeddingStatus } from '../types/wedding.types.js';
import type { PublicWishDto, WishPaginationMeta } from '../types/wish.types.js';
import { resolveTemplateAssetPublicUrl } from '../utils/storage-url.js';
import { parseSafeTemplateConfig } from '../validators/ai-template.validator.js';
import { normalizeMusicConfig } from '../validators/music.validator.js';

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
  dresscode: boolean;
  map: boolean;
  music: boolean;
  bank_qr: boolean;
  rsvp: boolean;
  can_submit_rsvp: boolean;
}

export interface ResolvedTemplateBackgroundAssets {
  mainBackgroundUrl: string | null;
  coverLayerUrl: string | null;
  patternLayerUrl: string | null;
  frameLayerUrl: string | null;
  patternRepeat: 'repeat' | 'no-repeat' | 'cover';
}

export interface RenderedWeddingPayload {
  wedding: PublicWeddingRecord;
  template: TemplateRecord;
  theme: ResolvedWeddingTheme;
  sections: WeddingSectionVisibility;
  music_config: MusicConfig;
  sorted_album: AlbumPhoto[];
  wishes: PublicWishDto[];
  wishes_pagination: WishPaginationMeta;
  ai_config: AiDynamicTemplateConfig | null;
  ai_sanitized_svg: string | null;
  resolved_background_assets: ResolvedTemplateBackgroundAssets | null;
}

export interface RenderWeddingOptions {
  allowedStatuses?: WeddingStatus[];
  wishesLimit?: number;
}

function resolveTheme(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
  aiConfig: AiDynamicTemplateConfig | null,
): ResolvedWeddingTheme {
  if (aiConfig) {
    const fontSpec =
      FONT_PAIR_SPECS[aiConfig.fontPair] ?? FONT_PAIR_SPECS['playfair-be-vietnam'];
    return {
      primary_color: aiConfig.tokens.accent,
      secondary_color: `${aiConfig.tokens.accent}18`,
      background_color: aiConfig.tokens.bgPrimary,
      text_color: aiConfig.tokens.textPrimary,
      heading_font: fontSpec.label.split(' & ')[0] || 'Playfair Display',
      body_font: 'Be Vietnam Pro',
      layout_variant: aiConfig.layoutVariants.heroVariant,
    };
  }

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
  musicConfig?: MusicConfig,
): WeddingSectionVisibility {
  const custom = wedding.custom_config ?? {};

  const hasMapData = Boolean(
    wedding.groom_event?.coordinates ||
      wedding.groom_event?.map_url ||
      wedding.bride_event?.coordinates ||
      wedding.bride_event?.map_url,
  );

  const hasBankData = Array.isArray(wedding.bank_info) && wedding.bank_info.length > 0;
  const rsvpVisible = custom.show_rsvp !== false;
  const isActiveAndUnexpired =
    wedding.is_active &&
    wedding.status === 'published' &&
    !isWeddingLinkExpired(wedding.expires_at);

  const hasMusicActive = musicConfig
    ? musicConfig.mode !== 'none' && Boolean(musicConfig.url)
    : custom.show_music !== false && Boolean(wedding.music_url);

  const hasStoryCopy = Boolean(custom.copy_overrides?.love_story_text?.trim());
  return {
    countdown: custom.show_countdown !== false,
    album: custom.show_album !== false && (wedding.album_urls.length > 0 || custom.show_album === true),
    love_story:
      custom.show_love_story !== false &&
      (wedding.love_story.length > 0 || hasStoryCopy || custom.show_love_story === true),
    timeline:
      custom.show_timeline !== false &&
      (wedding.timeline.length > 0 || custom.show_timeline === true),
    dresscode: custom.show_dresscode !== false,
    map: custom.show_map !== false && hasMapData,
    music: hasMusicActive,
    bank_qr: custom.show_bank_info !== false && hasBankData,
    rsvp: rsvpVisible,
    can_submit_rsvp: rsvpVisible && isActiveAndUnexpired,
  };
}

function resolveFallbackPayloadMusicConfig(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
  aiConfig: AiDynamicTemplateConfig | null,
): MusicConfig {
  if (wedding.custom_config?.music_config) {
    return normalizeMusicConfig(wedding.custom_config.music_config);
  }
  if (wedding.custom_config?.show_music === false) {
    return { ...DEFAULT_NONE_MUSIC_CONFIG };
  }
  if (wedding.music_url) {
    return normalizeMusicConfig({
      music_url: wedding.music_url,
      music_title: wedding.music_title,
      show_music: wedding.custom_config?.show_music,
      autoplay_music: wedding.custom_config?.autoplay_music,
    });
  }
  const tplMusic =
    aiConfig?.musicConfig ??
    (template.config as { musicConfig?: unknown } | null | undefined)?.musicConfig ??
    (template.default_config as { musicConfig?: unknown } | null | undefined)?.musicConfig;
  if (tplMusic) {
    const normalizedTpl = normalizeMusicConfig(tplMusic);
    if (normalizedTpl.mode !== 'none' && normalizedTpl.url) {
      return normalizedTpl;
    }
  }
  return { ...DEFAULT_NONE_MUSIC_CONFIG };
}

function resolveDynamicBackgroundAssets(
  template: TemplateRecord,
  aiConfig: AiDynamicTemplateConfig,
): ResolvedTemplateBackgroundAssets {
  const layers = aiConfig.backgroundLayers;
  return {
    mainBackgroundUrl: resolveTemplateAssetPublicUrl(template.background_path),
    coverLayerUrl: resolveTemplateAssetPublicUrl(layers?.coverLayerPath),
    patternLayerUrl: resolveTemplateAssetPublicUrl(layers?.patternLayerPath),
    frameLayerUrl: resolveTemplateAssetPublicUrl(layers?.frameLayerPath),
    patternRepeat: layers?.patternRepeat ?? 'no-repeat',
  };
}

/**
 * Hợp nhất dữ liệu thô của cặp đôi và mẫu giao diện thành bộ dữ liệu hoàn chỉnh để hiển thị.
 * Với mẫu ai_dynamic: tự động chọn snapshot (nếu có), chạy parseSafeTemplateConfig kèm fallback,
 * làm sạch & gắn tiền tố id xác định cho SVG ngay tại tầng Server trước khi truyền xuống Client.
 */
export function buildRenderedWeddingPayload(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
  wishes: PublicWishDto[],
  wishesPagination?: WishPaginationMeta,
  resolvedMusicConfig?: MusicConfig,
): RenderedWeddingPayload {
  const sortedAlbum = [...(wedding.album_urls ?? [])].sort((a, b) => a.order - b.order);

  let aiConfig: AiDynamicTemplateConfig | null = null;
  let aiSanitizedSvg: string | null = null;
  let resolvedBackgroundAssets: ResolvedTemplateBackgroundAssets | null = null;

  if (template.render_mode === 'ai_dynamic') {
    try {
      const rawConfigSource = wedding.template_config_snapshot ?? template.config;
      const safeResult = parseSafeTemplateConfig(rawConfigSource);
      aiConfig = safeResult.config;

      const svgIdPrefix = `tpl-${template.slug.replace(/[^a-z0-9]/gi, '').slice(0, 12) || 'ai'}-${
        wedding.id.replace(/[^a-z0-9]/gi, '').slice(0, 6) || 'w'
      }-`;

      // Làm sạch và gắn tiền tố id xác định cho SVG ngay tại tầng Server
      aiSanitizedSvg = sanitizeTemplateSvgSafe(aiConfig.decorativeSvg, { idPrefix: svgIdPrefix });
      aiConfig = {
        ...aiConfig,
        decorativeSvg: aiSanitizedSvg,
      };

      resolvedBackgroundAssets = resolveDynamicBackgroundAssets(template, aiConfig);
    } catch {
      // Bảo vệ tuyệt đối: nếu dữ liệu JSON cấu hình gặp sự cố bất ngờ lúc chạy thật thì rơi về cấu hình an toàn
      const fallbackResult = parseSafeTemplateConfig(null);
      aiConfig = { ...fallbackResult.config, decorativeSvg: null };
      aiSanitizedSvg = null;
      resolvedBackgroundAssets = null;
    }
  }

  const finalMusicConfig =
    resolvedMusicConfig ?? resolveFallbackPayloadMusicConfig(wedding, template, aiConfig);

  return {
    wedding,
    template,
    theme: resolveTheme(wedding, template, aiConfig),
    sections: resolveSectionVisibility(wedding, finalMusicConfig),
    music_config: finalMusicConfig,
    sorted_album: sortedAlbum,
    wishes,
    wishes_pagination: wishesPagination ?? {
      page: 1,
      limit: wishes.length || 20,
      total: wishes.length,
      total_pages: 1,
      has_more: false,
    },
    ai_config: aiConfig,
    ai_sanitized_svg: aiSanitizedSvg,
    resolved_background_assets: resolvedBackgroundAssets,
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
