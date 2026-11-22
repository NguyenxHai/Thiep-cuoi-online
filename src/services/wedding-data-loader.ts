import { unstable_cache } from 'next/cache';
import {
  buildPricingPackageSpec,
  getEffectivePricingPackageList,
  PRICING_PACKAGES,
  type PricingPackageSpec,
  type PricingPackageType,
  updateRuntimePricingPackage,
} from '../config/pricing-packages';
import { createSupabaseAdminClient } from '../config/supabase-client';
import {
  findMockWeddingBySlugForOwner,
  getMockRenderedWeddingFromStore,
  getMockTemplateBySlug,
  listMockTemplates,
} from '../data/mock-admin-store';
import { MOCK_TEMPLATES } from '../data/mock-weddings';
import { listPublicMockWishes } from '../data/mock-wish-store';
import { TemplateRepository } from '../repositories/template.repository';
import type { TemplateRecord } from '../types/template.types';
import type { AlbumPhoto, PublicWeddingRecord } from '../types/wedding.types';
import {
  buildRenderedWeddingPayload,
  type RenderedWeddingPayload,
  WeddingRendererService,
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
 * Tải danh sách mẫu thiệp từ Supabase (kèm bộ nhớ đệm 60 giây, tự làm mới khi Admin cập nhật)
 * hoặc dùng danh mục mẫu cục bộ để xem thử.
 */
async function fetchSupabaseTemplateCatalogUncached(): Promise<TemplateRecord[]> {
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

  return listMockTemplates(true);
}

const getCachedTemplateCatalog = unstable_cache(
  fetchSupabaseTemplateCatalogUncached,
  ['template-catalog-active'],
  { revalidate: 60, tags: ['templates'] },
);

export async function loadTemplateCatalog(): Promise<TemplateRecord[]> {
  if (!isSupabaseConfigured()) {
    return listMockTemplates(true);
  }
  return getCachedTemplateCatalog();
}

/**
 * Tra cứu chi tiết một mẫu thiệp theo đường dẫn mẫu từ kho lưu trữ hoặc danh mục mẫu cục bộ.
 */
export async function loadTemplateBySlug(slug: string): Promise<TemplateRecord | null> {
  if (!isSupabaseConfigured()) {
    const local = getMockTemplateBySlug(slug);
    return local && local.status === 'published' ? local : null;
  }

  const getCachedTemplate = unstable_cache(
    async () => {
      try {
        const client = createSupabaseAdminClient();
        const repo = new TemplateRepository(client);
        const result = await repo.getPublishedTemplateBySlug(slug);
        if (result.data) {
          return result.data;
        }
      } catch {
        // Rút về nguồn mẫu cục bộ khi chưa kết nối được máy chủ
      }
      const local = getMockTemplateBySlug(slug);
      return local && local.status === 'published' ? local : null;
    },
    ['template-by-slug', slug],
    { revalidate: 60, tags: ['templates'] },
  );

  return getCachedTemplate();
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

export async function loadEffectivePricingPackageList(
  options: { bypassCache?: boolean } = {},
): Promise<PricingPackageSpec[]> {
  if (isSupabaseConfigured()) {
    const data = options.bypassCache
      ? await fetchPricingSettingsFromSupabase()
      : await getCachedPricingSettings();

    if (Array.isArray(data) && data.length > 0) {
      const byCode: Record<PricingPackageType, PricingPackageSpec> = {
        basic: PRICING_PACKAGES.basic,
        premium: PRICING_PACKAGES.premium,
      };

      for (const row of data) {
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

      return [byCode.basic, byCode.premium];
    }
  }

  return getEffectivePricingPackageList();
}

async function fetchRenderedWeddingFromSupabase(
  slug: string,
  templateSlugOverride?: string | null,
): Promise<LoadedWeddingResult> {
  try {
    const client = createSupabaseAdminClient();
    const renderer = new WeddingRendererService(client);
    const result = await renderer.getRenderedWeddingBySlug(slug, { wishesLimit: 20 });

    if (result.data) {
      const normalizedWedding = normalizeWeddingAlbumMedia(result.data.wedding);

      if (templateSlugOverride && templateSlugOverride !== result.data.template.slug) {
        const templateRepo = new TemplateRepository(client);
        const overrideRes = await templateRepo.getTemplateForWeddingRenderBySlug(templateSlugOverride);
        const fallbackLocalTemplate = MOCK_TEMPLATES.find(
          (t) =>
            t.slug === templateSlugOverride &&
            (t.status === 'published' || t.status === 'archived'),
        );
        const chosenTemplate = overrideRes.data ?? fallbackLocalTemplate;

        if (chosenTemplate) {
          return {
            payload: buildRenderedWeddingPayload(
              normalizedWedding,
              chosenTemplate,
              result.data.wishes,
              result.data.wishes_pagination,
            ),
            source: 'supabase',
            error: null,
          };
        }
      }

      return {
        payload: buildRenderedWeddingPayload(
          normalizedWedding,
          result.data.template,
          result.data.wishes,
          result.data.wishes_pagination,
        ),
        source: 'supabase',
        error: null,
      };
    }
  } catch {
    // Nếu chưa kết nối thành công, thử tìm trong nguồn xem thử cục bộ
  }

  const mockPayload = getMockRenderedWeddingFromStore(slug, templateSlugOverride);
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
}

/**
 * Tải thông tin hoàn chỉnh của thiệp cưới theo đường dẫn riêng (kèm bộ nhớ đệm 60 giây trên môi trường Production
 * để tránh nghẽn kết nối khi hàng trăm khách mở thiệp đồng thời; tự xóa đệm ngay khi chủ thiệp lưu chỉnh sửa).
 */
export async function loadRenderedWedding(
  slug: string,
  templateSlugOverride?: string | null,
): Promise<LoadedWeddingResult> {
  if (isSupabaseConfigured()) {
    const getCachedWedding = unstable_cache(
      () => fetchRenderedWeddingFromSupabase(slug, templateSlugOverride),
      ['rendered-wedding', slug, templateSlugOverride || 'default'],
      {
        revalidate: 60,
        tags: [`wedding:${slug}`],
      },
    );
    return getCachedWedding();
  }

  const mockPayload = getMockRenderedWeddingFromStore(slug, templateSlugOverride);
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
}

/**
 * Phân biệt nguyên nhân thiệp không hiển thị (tạm đóng/ngừng hoạt động hay đường dẫn sai không tồn tại).
 */
export async function resolveWeddingUnavailableReason(
  slug: string,
): Promise<{ status: 'inactive' | 'not_found'; coupleLabel?: string }> {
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
}
