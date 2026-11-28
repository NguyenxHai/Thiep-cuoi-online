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
import { createSupabaseAdminClient } from '../config/supabase-client';
import {
  findMockWeddingBySlugForOwner,
  getMockRenderedWeddingFromStore,
  getMockTemplateBySlug,
  listMockTemplateSummaries,
  toTemplateSummary,
} from '../data/mock-admin-store';
import { MOCK_TEMPLATES } from '../data/mock-weddings';
import { listPublicMockWishes } from '../data/mock-wish-store';
import { TemplateRepository } from '../repositories/template.repository';
import { WeddingRepository } from '../repositories/wedding.repository';
import { WishRepository } from '../repositories/wish.repository';
import type { TemplateRecord, TemplateSummary } from '../types/template.types';
import type { AlbumPhoto, PublicWeddingRecord } from '../types/wedding.types';
import {
  buildRenderedWeddingPayload,
  type RenderedWeddingPayload,
} from './wedding-renderer.service';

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

    if (result.data && result.data.length > 0) {
      return result.data;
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
  const summary = await loadTemplateSummaryBySlugPerRequest(slug.trim().toLowerCase());
  if (!summary) {
    return null;
  }
  return {
    ...summary,
    ...resolveTemplateEngagementMetrics(summary),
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
            payload: buildRenderedWeddingPayload(
              { ...normalizedWedding, template_config_snapshot: null },
              chosenTemplate,
              wishes,
              wishesPagination,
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
        payload: buildRenderedWeddingPayload(
          normalizedWedding,
          baseTemplate,
          wishes,
          wishesPagination,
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

  return {
    payload: buildRenderedWeddingPayload(
      normalizeWeddingAlbumMedia({
        ...mockPayload.wedding,
        ...(supabaseOverrideTemplate
          ? { template_id: supabaseOverrideTemplate.id, template_config_snapshot: null }
          : {}),
      }),
      effectiveTemplate,
      paginatedMockWishes.wishes,
      paginatedMockWishes.pagination,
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

      const tags = ['templates', `wedding:${normalizedSlug}`];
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
      payload: buildRenderedWeddingPayload(
        normalizeWeddingAlbumMedia(mockPayload.wedding),
        mockPayload.template,
        paginatedMockWishes.wishes,
        paginatedMockWishes.pagination,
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
