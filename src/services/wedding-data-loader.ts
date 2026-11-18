import {
  getEffectivePricingPackageList,
  type PricingPackageSpec,
  updateRuntimePricingPackage,
} from '../config/pricing-packages';
import { createSupabaseAdminClient } from '../config/supabase-client';
import {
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
 * Tải danh sách mẫu thiệp từ Supabase khi đã cấu hình, hoặc dùng danh mục mẫu cục bộ để xem thử.
 */
export async function loadTemplateCatalog(): Promise<TemplateRecord[]> {
  if (!isSupabaseConfigured()) {
    return listMockTemplates(true);
  }

  try {
    const client = createSupabaseAdminClient();
    const repo = new TemplateRepository(client);
    const result = await repo.listTemplates({ only_active: true });

    if (result.data && result.data.length > 0) {
      return result.data;
    }
  } catch {
    // Rút về nguồn mẫu cục bộ khi chưa sẵn sàng kết nối
  }

  return listMockTemplates(true);
}

/**
 * Tra cứu chi tiết một mẫu thiệp theo đường dẫn mẫu từ kho lưu trữ hoặc danh mục mẫu cục bộ.
 */
export async function loadTemplateBySlug(slug: string): Promise<TemplateRecord | null> {
  if (!isSupabaseConfigured()) {
    const local = getMockTemplateBySlug(slug);
    return local && local.is_active ? local : null;
  }

  try {
    const client = createSupabaseAdminClient();
    const repo = new TemplateRepository(client);
    const result = await repo.getTemplateBySlug(slug);
    if (result.data && result.data.is_active) {
      return result.data;
    }
  } catch {
    // Rút về nguồn mẫu cục bộ khi chưa kết nối được máy chủ
  }

  const local = getMockTemplateBySlug(slug);
  return local && local.is_active ? local : null;
}

/**
 * Tải cấu hình bảng giá chung hai gói dịch vụ từ máy chủ (hoặc cấu hình cục bộ).
 */
export async function loadEffectivePricingPackageList(): Promise<PricingPackageSpec[]> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client.from('pricing_settings').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        for (const row of data) {
          updateRuntimePricingPackage(row.package_type, {
            name: row.name,
            price_vnd: row.price_vnd,
            max_album_photos: row.max_album_photos,
            retention_months: row.retention_months,
            summary: row.summary,
            highlights: Array.isArray(row.highlights) ? row.highlights : undefined,
          });
        }
      }
    } catch {
      // Giữ cấu hình mặc định nếu chưa khởi tạo bảng cấu hình giá
    }
  }

  return getEffectivePricingPackageList();
}

/**
 * Tải thông tin hoàn chỉnh của thiệp cưới theo đường dẫn riêng (kèm sẵn 20 lời chúc công khai trang đầu).
 * Hỗ trợ ghi đè mẫu xem thử (?template=...).
 */
export async function loadRenderedWedding(
  slug: string,
  templateSlugOverride?: string | null,
): Promise<LoadedWeddingResult> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const renderer = new WeddingRendererService(client);
      const result = await renderer.getRenderedWeddingBySlug(slug, { wishesLimit: 20 });

      if (result.data) {
        const normalizedWedding = normalizeWeddingAlbumMedia(result.data.wedding);

        if (templateSlugOverride && templateSlugOverride !== result.data.template.slug) {
          const templateRepo = new TemplateRepository(client);
          const overrideRes = await templateRepo.getTemplateBySlug(templateSlugOverride);
          const fallbackLocalTemplate = MOCK_TEMPLATES.find(
            (t) => t.slug === templateSlugOverride,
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
