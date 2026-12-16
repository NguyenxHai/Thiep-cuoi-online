import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import {
  buildPricingPackageSpec,
  getEffectivePricingPackageList,
  getPricingPackageSpec,
  type PricingPackageSpec,
  type PricingPackageType,
  updateRuntimePricingPackage,
} from '../config/pricing-packages';
import { resolveTemplateEngagementMetrics } from '../config/template-metrics';
import { createSupabaseAdminClient, type TypedSupabaseClient } from '../config/supabase-client';
import {
  findMockWeddingBySlugForOwner,
  getMockRenderedWeddingFromStore,
  getMockTemplateBySlug,
  listMockTemplateSummaries,
  toTemplateSummary,
} from '../data/mock-admin-store';
import { MOCK_TEMPLATES } from '../data/mock-weddings';
import { listPublicMockWishes } from '../data/mock-wish-store';
import { MusicTrackRepository } from '../repositories/music-track.repository';
import { TemplateRepository } from '../repositories/template.repository';
import { WeddingRepository } from '../repositories/wedding.repository';
import { WishRepository } from '../repositories/wish.repository';
import { DEFAULT_NONE_MUSIC_CONFIG, type MusicConfig } from '../types/music.types';
import type { TemplateRecord, TemplateSummary } from '../types/template.types';
import type { AlbumPhoto, PublicWeddingRecord } from '../types/wedding.types';
import { normalizeMusicConfig } from '../validators/music.validator';
import {
  attachPublicUrlToTrack,
  isMusicTableUnavailableError,
  listFallbackMusicTracks,
  resolveMusicTrackPublicUrl,
  type AdminMusicTrackItem,
} from './wedding-music.service';
import {
  buildRenderedWeddingPayload,
  type RenderedWeddingPayload,
} from './wedding-renderer.service';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ResolveInvitationMusicParams {
  wedding: Pick<
    PublicWeddingRecord,
    'music_url' | 'music_title' | 'custom_config' | 'template_config_snapshot'
  > & {
    couple_data?: {
      musicConfig?: unknown;
      musicUrl?: string | null;
      musicTitle?: string | null;
    } | null;
  };
  template?: Partial<Pick<TemplateRecord, 'config' | 'default_config'>> | null;
  supabaseClient?: TypedSupabaseClient | null;
  preferTemplateMusic?: boolean;
}

function selectMusicFallbackCandidate(params: ResolveInvitationMusicParams): MusicConfig {
  const { wedding, template, preferTemplateMusic } = params;

  const rawTemplateMusic =
    (template?.config as { musicConfig?: unknown } | null | undefined)?.musicConfig ??
    (template?.default_config as { musicConfig?: unknown } | null | undefined)?.musicConfig ??
    (wedding.template_config_snapshot as { musicConfig?: unknown } | null | undefined)
      ?.musicConfig ??
    null;

  // Khi đang xem thử riêng 1 mẫu trên /templates hoặc trong Studio Preview, ưu tiên nhạc mặc định gắn theo mẫu đó trước
  if (preferTemplateMusic && rawTemplateMusic && typeof rawTemplateMusic === 'object') {
    const normalizedPreviewMusic = normalizeMusicConfig(rawTemplateMusic);
    if (normalizedPreviewMusic.mode === 'none') {
      return { ...DEFAULT_NONE_MUSIC_CONFIG };
    }
    if (
      normalizedPreviewMusic.url ||
      (normalizedPreviewMusic.mode === 'library' && normalizedPreviewMusic.trackId)
    ) {
      return normalizedPreviewMusic;
    }
  }

  const rawWeddingMusicConfig =
    wedding.custom_config?.music_config ?? wedding.couple_data?.musicConfig ?? null;

  // Ưu tiên 1: Cấu hình nhạc chuẩn của đơn cưới
  if (rawWeddingMusicConfig && typeof rawWeddingMusicConfig === 'object') {
    const normalized = normalizeMusicConfig(rawWeddingMusicConfig);
    if (normalized.mode === 'none') {
      return { ...DEFAULT_NONE_MUSIC_CONFIG };
    }
    if (normalized.url || (normalized.mode === 'library' && normalized.trackId)) {
      return normalized;
    }
  }

  // Nếu đơn cưới cũ chủ động ẩn khối nhạc dù chưa chuyển sang chuẩn music_config mới
  if (wedding.custom_config?.show_music === false) {
    return { ...DEFAULT_NONE_MUSIC_CONFIG };
  }

  // Ưu tiên 2: Đường dẫn nhạc kiểu cũ của đơn cưới
  const legacyUrl = wedding.music_url ?? wedding.couple_data?.musicUrl ?? null;
  if (typeof legacyUrl === 'string' && legacyUrl.trim()) {
    const normalizedLegacy = normalizeMusicConfig({
      music_url: legacyUrl,
      music_title: wedding.music_title ?? wedding.couple_data?.musicTitle,
      show_music: wedding.custom_config?.show_music,
      autoplay_music: wedding.custom_config?.autoplay_music,
    });
    if (normalizedLegacy.mode !== 'none' && normalizedLegacy.url) {
      return normalizedLegacy;
    }
  }

  // Ưu tiên 3: Nhạc mặc định đi kèm cấu hình mẫu thiệp
  if (rawTemplateMusic && typeof rawTemplateMusic === 'object') {
    const normalizedTemplateMusic = normalizeMusicConfig(rawTemplateMusic);
    if (
      normalizedTemplateMusic.mode !== 'none' &&
      (normalizedTemplateMusic.url || normalizedTemplateMusic.trackId)
    ) {
      return normalizedTemplateMusic;
    }
  }

  // Ưu tiên 4: Không sử dụng nhạc nền
  return { ...DEFAULT_NONE_MUSIC_CONFIG };
}

/**
 * Hàm giải mã nhạc tập trung cho mọi loại thiệp cưới (mẫu cũ, mẫu AI mới, đơn cũ, đơn mới):
 * 1) Theo chuỗi ưu tiên: nhạc đơn cưới (chuẩn mới) -> nhạc đơn cưới (kiểu cũ) -> nhạc mặc định mẫu -> tắt nhạc.
 * 2) Nếu mode là 'library' có trackId, truy vấn bảng music_tracks (gồm cả bản ghi lưu trữ) để cập nhật url, title, artist mới nhất,
 *    giữ nguyên startTime, endTime, autoplayOnOpen, loop của đơn cưới; nếu không tìm thấy bản ghi, giữ nguyên url dự phòng đã lưu.
 */
export async function resolveInvitationMusic(
  params: ResolveInvitationMusicParams,
): Promise<MusicConfig> {
  const baseConfig = selectMusicFallbackCandidate(params);

  if (baseConfig.mode !== 'library' || !baseConfig.trackId) {
    return baseConfig;
  }

  if (!UUID_REGEX.test(baseConfig.trackId)) {
    return baseConfig;
  }

  const dbClient =
    params.supabaseClient !== undefined
      ? params.supabaseClient
      : isSupabaseConfigured()
        ? createSupabaseAdminClient()
        : null;

  if (!dbClient) {
    return baseConfig;
  }

  try {
    const trackRepo = new MusicTrackRepository(dbClient);
    const { data: trackRow } = await trackRepo.getTrackById(baseConfig.trackId);

    if (!trackRow) {
      return baseConfig;
    }

    const liveUrl = resolveMusicTrackPublicUrl(dbClient, trackRow.storage_path);
    return {
      ...baseConfig,
      storagePath: trackRow.storage_path || baseConfig.storagePath,
      url: liveUrl || baseConfig.url,
      title: trackRow.title || baseConfig.title,
      artist: trackRow.artist ?? '',
    };
  } catch {
    return baseConfig;
  }
}

async function buildWithResolvedMusic(
  wedding: PublicWeddingRecord,
  template: TemplateRecord,
  wishes: Parameters<typeof buildRenderedWeddingPayload>[2],
  wishesPagination: Parameters<typeof buildRenderedWeddingPayload>[3],
  options: { supabaseClient?: TypedSupabaseClient | null; preferTemplateMusic?: boolean } = {},
): Promise<RenderedWeddingPayload> {
  const resolvedMusic = await resolveInvitationMusic({
    wedding,
    template,
    supabaseClient: options.supabaseClient,
    preferTemplateMusic: options.preferTemplateMusic,
  });

  const isMusicActive = resolvedMusic.mode !== 'none' && Boolean(resolvedMusic.url);
  const syncedWedding: PublicWeddingRecord = {
    ...wedding,
    music_url: resolvedMusic.url,
    music_title: resolvedMusic.title || null,
    custom_config: {
      ...wedding.custom_config,
      music_config: resolvedMusic,
      show_music: isMusicActive,
      autoplay_music: resolvedMusic.autoplayOnOpen,
    },
  };

  return buildRenderedWeddingPayload(
    syncedWedding,
    template,
    wishes,
    wishesPagination,
    resolvedMusic,
  );
}

const getCachedActiveMusicCatalogFromSupabase = unstable_cache(
  async (): Promise<{ source: 'supabase' | 'fallback'; tracks: AdminMusicTrackItem[] }> => {
    try {
      const client = createSupabaseAdminClient();
      const repo = new MusicTrackRepository(client);
      const listRes = await repo.listTracks({ status: 'active' });

      if (!listRes.error && listRes.data) {
        return {
          source: 'supabase',
          tracks: listRes.data.map((track) => attachPublicUrlToTrack(client, track)),
        };
      }

      if (!isMusicTableUnavailableError(listRes.error)) {
        throw new Error(listRes.error || 'Không thể tải danh mục kho nhạc.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!isMusicTableUnavailableError(msg)) {
        throw err;
      }
    }

    return {
      source: 'fallback',
      tracks: listFallbackMusicTracks(),
    };
  },
  ['music-tracks-active-catalog'],
  { revalidate: 60, tags: ['music-tracks'] },
);

/**
 * Truy vấn danh mục bài hát đang mở trong Kho nhạc dùng chung (bọc unstable_cache gắn tag 'music-tracks').
 */
export async function loadActiveMusicCatalogCached(): Promise<{
  source: 'supabase' | 'fallback';
  tracks: AdminMusicTrackItem[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      source: 'fallback',
      tracks: listFallbackMusicTracks(),
    };
  }

  return getCachedActiveMusicCatalogFromSupabase();
}

export interface LoadedWeddingResult {
  payload: RenderedWeddingPayload | null;
  source: 'supabase' | 'mock';
  error: string | null;
}

function normalizeWeddingAlbumMedia(wedding: PublicWeddingRecord): PublicWeddingRecord {
  const normalizedAlbum: AlbumPhoto[] = (wedding.album_urls ?? []).map((photo) => {
    const baseThumb = photo.thumb_url || photo.url || photo.full_url;
    const baseFull = photo.full_url || photo.url || photo.thumb_url;

    return {
      ...photo,
      thumb_url: baseThumb ?? photo.thumb_url,
      full_url: baseFull ?? photo.full_url,
    };
  });

  return {
    ...wedding,
    cover_image_url: wedding.cover_image_url ?? null,
    album_urls: normalizedAlbum,
  };
}

/**
 * Kiểm tra biến môi trường Supabase đã được thiết lập giá trị thực tế hay chưa.
 */
export function isSupabaseConfigured(): boolean {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    return false;
  }

  if (url.includes('your-project-ref') || serviceRoleKey.includes('your-supabase')) {
    return false;
  }

  return true;
}

/**
 * Tải danh sách mẫu thiệp tóm tắt từ Supabase (bỏ qua cột config/SVG nặng, chỉ lọc status = 'published',
 * kèm bộ nhớ đệm 60 giây, tự làm mới khi Admin cập nhật) hoặc dùng danh mục mẫu cục bộ để xem thử.
 */
async function fetchSupabaseTemplateCatalogUncached(): Promise<TemplateSummary[]> {
  try {
    const client = createSupabaseAdminClient();
    const repo = new TemplateRepository(client);
    const result = await repo.listCatalogTemplates();

    if (!result.error && Array.isArray(result.data)) {
      if (result.data.length > 0) {
        return result.data;
      }

      // Nếu tất cả mẫu đều đã ẩn (archived/draft), giữ trang khách trống thay vì tự nạp lại mẫu cục bộ
      const { count, error: countErr } = await client
        .from('templates')
        .select('id', { count: 'exact', head: true });
      if (!countErr && (count ?? 0) > 0) {
        return [];
      }
    }
  } catch {
    // Rút về nguồn mẫu cục bộ khi chưa sẵn sàng kết nối
  }

  return listMockTemplateSummaries(true);
}

const getCachedTemplateCatalog = unstable_cache(
  fetchSupabaseTemplateCatalogUncached,
  ['template-catalog-published-summary'],
  { revalidate: 60, tags: ['templates'] },
);

const loadTemplateCatalogPerRequest = cache(async (): Promise<TemplateSummary[]> => {
  if (!isSupabaseConfigured()) {
    return listMockTemplateSummaries(true);
  }
  return getCachedTemplateCatalog();
});

export async function loadTemplateCatalog(): Promise<TemplateSummary[]> {
  const list = await loadTemplateCatalogPerRequest();
  return list.map((item) => ({
    ...item,
    ...resolveTemplateEngagementMetrics(item),
  }));
}

/**
 * Tra cứu thông tin tóm tắt một mẫu thiệp đang mở bán (status = 'published', bỏ qua config/SVG nặng)
 * cho trang kho mẫu (/templates/[slug]). Bọc React.cache() để generateMetadata và Page chỉ truy vấn 1 lần.
 */
const loadTemplateSummaryBySlugPerRequest = cache(
  async (normalizedSlug: string): Promise<TemplateSummary | null> => {
    if (!normalizedSlug) {
      return null;
    }

    if (!isSupabaseConfigured()) {
      const local = getMockTemplateBySlug(normalizedSlug);
      return local && local.status === 'published' ? toTemplateSummary(local) : null;
    }

    const getCachedSummary = unstable_cache(
      async () => {
        try {
          const client = createSupabaseAdminClient();
          const repo = new TemplateRepository(client);
          const result = await repo.getPublishedTemplateSummaryBySlug(normalizedSlug);
          if (result.data) {
            return result.data;
          }

          // Nếu Supabase kết nối ổn định và bảng templates đã có dữ liệu nhưng mẫu này đang ẩn/đã xóa -> trả về null
          const { count, error: countErr } = await client
            .from('templates')
            .select('id', { count: 'exact', head: true });
          if (!countErr && (count ?? 0) > 0) {
            return null;
          }

          const legacyOverlay = await repo.getLegacyMetricsOverlayBySlug(normalizedSlug);
          const local = getMockTemplateBySlug(normalizedSlug);
          if (local && local.status === 'published') {
            return toTemplateSummary(
              legacyOverlay
                ? {
                    ...local,
                    default_config: {
                      ...local.default_config,
                      engagement_metrics: legacyOverlay,
                    },
                  }
                : local,
            );
          }
        } catch {
          // Rút về nguồn mẫu cục bộ khi chưa kết nối được máy chủ
        }
        const local = getMockTemplateBySlug(normalizedSlug);
        return local && local.status === 'published' ? toTemplateSummary(local) : null;
      },
      ['template-summary-by-slug', normalizedSlug],
      { revalidate: 60, tags: ['templates', `template:${normalizedSlug}`] },
    );

    return getCachedSummary();
  },
);

export async function loadTemplateSummaryBySlug(slug: string): Promise<TemplateSummary | null> {
  const cleanSlug = slug.trim().toLowerCase();
  const summary = await loadTemplateSummaryBySlugPerRequest(cleanSlug);
  if (!summary) {
    return null;
  }

  // Luôn đọc số liệu tương tác mới nhất từ Supabase nếu đang kết nối trực tuyến để phản ánh tức thì khi tải lại trang
  let freshMetrics: ReturnType<typeof resolveTemplateEngagementMetrics> | null = null;
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const publishedRes = await repo.getPublishedTemplateSummaryBySlug(cleanSlug);
      if (publishedRes.data) {
        freshMetrics = resolveTemplateEngagementMetrics(publishedRes.data);
      } else {
        freshMetrics = await repo.getLegacyMetricsOverlayBySlug(cleanSlug);
      }
    } catch {
      freshMetrics = null;
    }
  }

  return {
    ...summary,
    ...(freshMetrics ?? resolveTemplateEngagementMetrics(summary)),
  };
}

/**
 * Tra cứu chi tiết đầy đủ một mẫu thiệp đang mở bán theo đường dẫn mẫu từ kho lưu trữ hoặc danh mục mẫu cục bộ.
 */
const loadTemplateBySlugPerRequest = cache(
  async (normalizedSlug: string): Promise<TemplateRecord | null> => {
    if (!normalizedSlug) {
      return null;
    }

    if (!isSupabaseConfigured()) {
      const local = getMockTemplateBySlug(normalizedSlug);
      return local && local.status === 'published' ? local : null;
    }

    const getCachedTemplate = unstable_cache(
      async () => {
        try {
          const client = createSupabaseAdminClient();
          const repo = new TemplateRepository(client);
          const result = await repo.getPublishedTemplateBySlug(normalizedSlug);
          if (result.data) {
            return result.data;
          }

          const { count, error: countErr } = await client
            .from('templates')
            .select('id', { count: 'exact', head: true });
          if (!countErr && (count ?? 0) > 0) {
            return null;
          }
        } catch {
          // Rút về nguồn mẫu cục bộ khi chưa kết nối được máy chủ
        }
        const local = getMockTemplateBySlug(normalizedSlug);
        return local && local.status === 'published' ? local : null;
      },
      ['template-by-slug', normalizedSlug],
      { revalidate: 60, tags: ['templates', `template:${normalizedSlug}`] },
    );

    return getCachedTemplate();
  },
);

export async function loadTemplateBySlug(slug: string): Promise<TemplateRecord | null> {
  return loadTemplateBySlugPerRequest(slug.trim().toLowerCase());
}

async function fetchPricingSettingsFromSupabase() {
  try {
    const client = createSupabaseAdminClient();
    const { data, error } = await client.from('pricing_settings').select('*');
    if (!error && Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch {
    // Giữ cấu hình mặc định nếu chưa khởi tạo bảng cấu hình giá
  }
  return null;
}

/**
 * Tải cấu hình bảng giá chung hai gói dịch vụ từ máy chủ (kèm bộ nhớ đệm 60 giây).
 */
const getCachedPricingSettings = unstable_cache(
  async () => fetchPricingSettingsFromSupabase(),
  ['pricing-settings'],
  { revalidate: 60, tags: ['pricing'] },
);

const loadEffectivePricingPackageListPerRequest = cache(
  async (bypassCache: boolean): Promise<PricingPackageSpec[]> => {
    if (isSupabaseConfigured()) {
      const data = bypassCache
        ? await fetchPricingSettingsFromSupabase()
        : await getCachedPricingSettings();

      if (Array.isArray(data) && data.length > 0) {
        const byCode: Record<PricingPackageType, PricingPackageSpec> = {
          basic: getPricingPackageSpec('basic'),
          premium: getPricingPackageSpec('premium'),
          vip: getPricingPackageSpec('vip'),
        };

        for (const row of data) {
          if (row.package_type !== 'basic' && row.package_type !== 'premium' && row.package_type !== 'vip') {
            continue;
          }
          const patch = {
            name: row.name,
            price_vnd: row.price_vnd,
            max_album_photos: row.max_album_photos,
            retention_months: null,
            summary: row.summary,
            highlights: Array.isArray(row.highlights) ? row.highlights : undefined,
          };
          const updated = updateRuntimePricingPackage(row.package_type, patch);
          byCode[row.package_type] = buildPricingPackageSpec(row.package_type, patch, updated);
        }

        return [byCode.basic, byCode.premium, byCode.vip];
      }
    }

    return getEffectivePricingPackageList();
  },
);

export async function loadEffectivePricingPackageList(
  options: { bypassCache?: boolean } = {},
): Promise<PricingPackageSpec[]> {
  return loadEffectivePricingPackageListPerRequest(Boolean(options.bypassCache));
}

async function fetchRenderedWeddingFromSupabase(
  slug: string,
  templateSlugOverride?: string | null,
  allowDraftTemplatePreview = false,
  expectedDraftTemplateId?: string | null,
): Promise<LoadedWeddingResult> {
  const isDraftTokenMatch = (tpl: TemplateRecord | null | undefined): tpl is TemplateRecord => {
    if (!tpl) {
      return false;
    }
    if (tpl.status === 'published' || tpl.status === 'archived') {
      return true;
    }
    if (!allowDraftTemplatePreview || tpl.status !== 'draft') {
      return false;
    }
    if (expectedDraftTemplateId && tpl.id !== expectedDraftTemplateId) {
      return false;
    }
    return true;
  };

  let supabaseOverrideTemplate: TemplateRecord | null = null;

  try {
    const client = createSupabaseAdminClient();
    const weddingRepo = new WeddingRepository(client);
    const weddingResult = await weddingRepo.getWeddingBySlug(slug);

    if (weddingResult.data) {
      const { template: baseTemplate, ...rawWedding } = weddingResult.data;
      const normalizedWedding = normalizeWeddingAlbumMedia(rawWedding);
      const wishRepo = new WishRepository(client);

      const needsTemplateOverride =
        Boolean(templateSlugOverride) && templateSlugOverride !== baseTemplate.slug;

      const templateRepo = needsTemplateOverride ? new TemplateRepository(client) : null;
      const [wishesResult, overrideRes] = await Promise.all([
        wishRepo.listPublicGuestbookWishes(rawWedding.id, { page: 1, limit: 20 }),
        needsTemplateOverride && templateRepo && templateSlugOverride
          ? allowDraftTemplatePreview
            ? templateRepo.getTemplateBySlug(templateSlugOverride)
            : templateRepo.getTemplateForWeddingRenderBySlug(templateSlugOverride)
          : Promise.resolve(null),
      ]);

      const wishes = wishesResult.data?.wishes ?? [];
      const wishesPagination = wishesResult.data?.pagination;

      if (needsTemplateOverride && templateSlugOverride) {
        const candidateOverride = isDraftTokenMatch(overrideRes?.data) ? overrideRes!.data : null;
        const fallbackLocalTemplate = MOCK_TEMPLATES.find(
          (t) => t.slug === templateSlugOverride && isDraftTokenMatch(t),
        );
        const chosenTemplate = candidateOverride ?? fallbackLocalTemplate;

        if (chosenTemplate) {
          return {
            payload: await buildWithResolvedMusic(
              { ...normalizedWedding, template_config_snapshot: null },
              chosenTemplate,
              wishes,
              wishesPagination,
              { supabaseClient: client, preferTemplateMusic: true },
            ),
            source: 'supabase',
            error: null,
          };
        }

        if (expectedDraftTemplateId) {
          return {
            payload: null,
            source: 'supabase',
            error: 'Liên kết xem thử không khớp với mẫu bản nháp được cấp quyền.',
          };
        }
      }

      return {
        payload: await buildWithResolvedMusic(
          normalizedWedding,
          baseTemplate,
          wishes,
          wishesPagination,
          { supabaseClient: client, preferTemplateMusic: Boolean(templateSlugOverride) },
        ),
        source: 'supabase',
        error: null,
      };
    }

    // Trường hợp thiệp mẫu là hồ sơ mẫu cục bộ (ví dụ phuong-huan) nhưng bản nháp vừa tạo lưu trên Supabase
    if (templateSlugOverride) {
      const templateRepo = new TemplateRepository(client);
      const overrideRes = allowDraftTemplatePreview
        ? await templateRepo.getTemplateBySlug(templateSlugOverride)
        : await templateRepo.getTemplateForWeddingRenderBySlug(templateSlugOverride);
      if (isDraftTokenMatch(overrideRes.data)) {
        supabaseOverrideTemplate = overrideRes.data;
      }
    }
  } catch {
    // Nếu chưa kết nối thành công, thử tìm trong nguồn xem thử cục bộ
  }

  const mockPayload = getMockRenderedWeddingFromStore(
    slug,
    supabaseOverrideTemplate ? undefined : templateSlugOverride,
    allowDraftTemplatePreview,
    expectedDraftTemplateId,
  );
  if (!mockPayload) {
    return {
      payload: null,
      source: 'mock',
      error: 'Không tìm thấy thiệp cưới theo đường dẫn này hoặc thiệp đã ngừng hoạt động.',
    };
  }

  const paginatedMockWishes = listPublicMockWishes(mockPayload.wedding.id, {
    page: 1,
    limit: 20,
  });

  const effectiveTemplate = supabaseOverrideTemplate ?? mockPayload.template;
  const normalizedMockWedding = normalizeWeddingAlbumMedia({
    ...mockPayload.wedding,
    ...(supabaseOverrideTemplate
      ? { template_id: supabaseOverrideTemplate.id, template_config_snapshot: null }
      : {}),
  });

  return {
    payload: await buildWithResolvedMusic(
      normalizedMockWedding,
      effectiveTemplate,
      paginatedMockWishes.wishes,
      paginatedMockWishes.pagination,
      {
        supabaseClient: isSupabaseConfigured() ? createSupabaseAdminClient() : null,
        preferTemplateMusic: Boolean(templateSlugOverride),
      },
    ),
    source: supabaseOverrideTemplate ? 'supabase' : 'mock',
    error: null,
  };
}

/**
 * Tải thông tin hoàn chỉnh của thiệp cưới theo đường dẫn riêng (kèm React.cache() chống gọi lặp giữa
 * generateMetadata & Page và bộ nhớ đệm 60 giây trên môi trường Production).
 * Nếu ở chế độ Admin xem trước bản nháp (allowDraftTemplatePreview = true), luôn bỏ qua cache công khai
 * để hiển thị tức thì cấu hình bản nháp và không làm lộ bản nháp qua cache.
 */
const loadRenderedWeddingPerRequest = cache(
  async (
    normalizedSlug: string,
    normalizedTemplateOverride: string,
    allowDraftPreview: boolean,
    expectedDraftTemplateId: string,
  ): Promise<LoadedWeddingResult> => {
    const overrideSlug = normalizedTemplateOverride || null;
    const expectedTemplateId = expectedDraftTemplateId || null;

    if (isSupabaseConfigured()) {
      if (allowDraftPreview) {
        return fetchRenderedWeddingFromSupabase(
          normalizedSlug,
          overrideSlug,
          true,
          expectedTemplateId,
        );
      }

      const tags = ['templates', 'music-tracks', `wedding:${normalizedSlug}`];
      if (overrideSlug) {
        tags.push(`template:${overrideSlug}`);
      }

      const getCachedWedding = unstable_cache(
        () => fetchRenderedWeddingFromSupabase(normalizedSlug, overrideSlug, false, null),
        ['rendered-wedding', normalizedSlug, overrideSlug || 'default'],
        {
          revalidate: 60,
          tags,
        },
      );
      return getCachedWedding();
    }

    const mockPayload = getMockRenderedWeddingFromStore(
      normalizedSlug,
      overrideSlug,
      allowDraftPreview,
      expectedTemplateId,
    );
    if (!mockPayload) {
      return {
        payload: null,
        source: 'mock',
        error: 'Không tìm thấy thiệp cưới theo đường dẫn này hoặc thiệp đã ngừng hoạt động.',
      };
    }

    const paginatedMockWishes = listPublicMockWishes(mockPayload.wedding.id, {
      page: 1,
      limit: 20,
    });

    return {
      payload: await buildWithResolvedMusic(
        normalizeWeddingAlbumMedia(mockPayload.wedding),
        mockPayload.template,
        paginatedMockWishes.wishes,
        paginatedMockWishes.pagination,
        { supabaseClient: null, preferTemplateMusic: Boolean(overrideSlug) },
      ),
      source: 'mock',
      error: null,
    };
  },
);

export function resolveTemplateSlugAlias(slug: string): string {
  switch (slug) {
    case 'minimalism-nau-dam':
      return 'minimalism-nau';
    case 'minimalism-do-dam':
      return 'minimalism-burgundy-velvet';
    case 'baroque-do-dam':
      return 'baroque-crimson-gold';
    case 'thiep-cuoi-56':
      return 'trang-xam-no-do';
    case 'thiep-cuoi-148':
      return 'phong-bi-xanh-reu';
    case 'thiep-cuoi-18':
      return 'phong-do-i-love-you';
    case 'thiep-cuoi-158':
      return 'chibi-chu-hy-cam';
    case 'thiep-cuoi-7':
      return 'giay-do-xe-anh';
    default:
      return slug;
  }
}

export async function loadRenderedWedding(
  slug: string,
  templateSlugOverride?: string | null,
  options: { allowDraftTemplatePreview?: boolean; expectedDraftTemplateId?: string | null } = {},
): Promise<LoadedWeddingResult> {
  const normalizedSlug = slug.trim();
  const rawOverride = templateSlugOverride?.trim() || '';
  const normalizedOverride = rawOverride ? resolveTemplateSlugAlias(rawOverride) : '';
  const allowDraftPreview = Boolean(options.allowDraftTemplatePreview);
  const expectedTemplateId = options.expectedDraftTemplateId?.trim() || '';
  return loadRenderedWeddingPerRequest(
    normalizedSlug,
    normalizedOverride,
    allowDraftPreview,
    expectedTemplateId,
  );
}

/**
 * Phân biệt nguyên nhân thiệp không hiển thị (tạm đóng/ngừng hoạt động hay đường dẫn sai không tồn tại).
 */
export const resolveWeddingUnavailableReason = cache(
  async (slug: string): Promise<{ status: 'inactive' | 'not_found'; coupleLabel?: string }> => {
    if (isSupabaseConfigured()) {
      try {
        const client = createSupabaseAdminClient();
        const { data } = await client
          .from('weddings')
          .select('is_active, groom_info, bride_info')
          .eq('slug', slug)
          .maybeSingle();

        if (data && !data.is_active) {
          const groomName = (data.groom_info as { short_name?: string } | null)?.short_name;
          const brideName = (data.bride_info as { short_name?: string } | null)?.short_name;
          return {
            status: 'inactive',
            coupleLabel: groomName && brideName ? `${groomName} & ${brideName}` : undefined,
          };
        }
      } catch {
        // Rút về nguồn mẫu cục bộ
      }
    }

    const localWedding = findMockWeddingBySlugForOwner(slug);
    if (localWedding && !localWedding.is_active) {
      return {
        status: 'inactive',
        coupleLabel: `${localWedding.groom_info.short_name} & ${localWedding.bride_info.short_name}`,
      };
    }

    return { status: 'not_found' };
  },
);
