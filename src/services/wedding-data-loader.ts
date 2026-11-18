import { createSupabasePublicClient } from '../config/supabase-client';
import { getMockRenderedWedding, MOCK_TEMPLATES } from '../data/mock-weddings';
import { listPublicMockWishes } from '../data/mock-wish-store';
import { TemplateRepository } from '../repositories/template.repository';
import { optimizeCloudinaryUrl } from '../storage/cloudinary.service';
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

function optimizeWeddingAlbumMedia(wedding: PublicWeddingRecord): PublicWeddingRecord {
  const optimizedAlbum: AlbumPhoto[] = (wedding.album_urls ?? []).map((photo) => {
    const baseThumb = photo.thumb_url || photo.url || photo.full_url;
    const baseFull = photo.full_url || photo.url || photo.thumb_url;

    return {
      ...photo,
      thumb_url: baseThumb ? optimizeCloudinaryUrl(baseThumb, 'thumb') : photo.thumb_url,
      full_url: baseFull ? optimizeCloudinaryUrl(baseFull, 'full') : photo.full_url,
    };
  });

  return {
    ...wedding,
    cover_image_url: wedding.cover_image_url
      ? optimizeCloudinaryUrl(wedding.cover_image_url, 'full')
      : null,
    album_urls: optimizedAlbum,
  };
}

/**
 * Kiểm tra biến môi trường Supabase đã được thiết lập giá trị thực tế hay chưa.
 */
export function isSupabaseConfigured(): boolean {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  const anonKey = (
    process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !anonKey) {
    return false;
  }

  if (url.includes('your-project-ref') || anonKey.includes('your-supabase-anon-key')) {
    return false;
  }

  return true;
}

/**
 * Tải danh sách mẫu thiệp từ Supabase khi đã cấu hình, hoặc dùng danh mục mẫu cục bộ để xem thử.
 */
export async function loadTemplateCatalog(): Promise<TemplateRecord[]> {
  if (!isSupabaseConfigured()) {
    return MOCK_TEMPLATES;
  }

  try {
    const client = createSupabasePublicClient();
    const repo = new TemplateRepository(client);
    const result = await repo.listTemplates({ only_active: true });

    if (result.data && result.data.length > 0) {
      return result.data;
    }
  } catch {
    // Rút về nguồn mẫu cục bộ khi chưa sẵn sàng kết nối
  }

  return MOCK_TEMPLATES;
}

/**
 * Tải thông tin hoàn chỉnh của thiệp cưới theo đường dẫn riêng (kèm sẵn 20 lời chúc công khai trang đầu).
 * Tự động tối ưu đường dẫn ảnh Cloudinary (f_auto,q_auto,w_800 / w_1600) và hỗ trợ ghi đè mẫu xem thử (?template=...).
 */
export async function loadRenderedWedding(
  slug: string,
  templateSlugOverride?: string | null,
): Promise<LoadedWeddingResult> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabasePublicClient();
      const renderer = new WeddingRendererService(client);
      const result = await renderer.getRenderedWeddingBySlug(slug, { wishesLimit: 20 });

      if (result.data) {
        const optimizedWedding = optimizeWeddingAlbumMedia(result.data.wedding);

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
                optimizedWedding,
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
            optimizedWedding,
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

  const mockPayload = getMockRenderedWedding(slug, templateSlugOverride);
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
      optimizeWeddingAlbumMedia(mockPayload.wedding),
      mockPayload.template,
      paginatedMockWishes.wishes,
      paginatedMockWishes.pagination,
    ),
    source: 'mock',
    error: null,
  };
}
