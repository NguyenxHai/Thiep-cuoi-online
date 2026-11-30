import type { PricingPackageSpec } from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  countMockWeddingsByTemplateId,
  getMockTemplateById,
  listMockPublishedWeddingsForAdmin,
  listMockTemplates,
} from '@/data/mock-admin-store';
import {
  MOCK_TEMPLATES,
  MOCK_WEDDING_PHUONG_HUAN,
  MOCK_WISHES_PHUONG_HUAN,
} from '@/data/mock-weddings';
import { listMockOrders } from '@/data/mock-order-store';
import { normalizeOrderRecord } from '@/repositories/order.repository';
import { TemplateRepository } from '@/repositories/template.repository';
import { toPublicWishDto } from '@/repositories/wish.repository';
import {
  isSupabaseConfigured,
  loadEffectivePricingPackageList,
  resolveInvitationMusic,
} from '@/services/wedding-data-loader';
import {
  buildRenderedWeddingPayload,
  type RenderedWeddingPayload,
} from '@/services/wedding-renderer.service';
import type { HexColor } from '@/types/ai-template.types';
import type { PublicWishDto } from '@/types/wish.types';
import { DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG } from '@/validators/ai-template.validator';
import type { OrderRecord } from '@/types/order.types';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';

function resolveSafeHexColor(value: string | undefined, fallback: HexColor): HexColor {
  const clean = value?.trim();
  if (clean && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean)) {
    return clean.toUpperCase() as HexColor;
  }
  return fallback;
}

export interface AdminOverviewData {
  storageSource: 'supabase' | 'local';
  supabaseConfigured: boolean;
  supabaseSchemaReady: boolean;
  templates: TemplateRecord[];
  pricing_packages: PricingPackageSpec[];
  weddings: WeddingRecord[];
  orders: OrderRecord[];
}

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

/**
 * Tải toàn bộ dữ liệu tổng quan mới nhất cho Trang Admin (bỏ qua bộ nhớ đệm 60 giây).
 */
export async function loadAdminOverviewData(): Promise<AdminOverviewData> {
  const pricingPackages = await loadEffectivePricingPackageList({ bypassCache: true });

  let templates: TemplateRecord[] = listMockTemplates(false);
  let weddings: WeddingRecord[] = listMockPublishedWeddingsForAdmin();
  let orders: OrderRecord[] = listMockOrders();
  let storageSource: 'supabase' | 'local' = 'local';
  const supabaseConfigured = hasAdminSupabase();
  let supabaseSchemaReady = !supabaseConfigured;

  if (supabaseConfigured) {
    try {
      const client = createSupabaseAdminClient();
      const templateRepo = new TemplateRepository(client);
      const [tplRes, weddingRes, orderRes, pricingCheckRes] = await Promise.all([
        templateRepo.listTemplates({ only_published: false }),
        client.from('weddings').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('pricing_settings').select('package_type').limit(1),
      ]);

      const schemaOk = Boolean(
        !tplRes.error &&
          tplRes.data &&
          !weddingRes.error &&
          !orderRes.error &&
          !pricingCheckRes.error,
      );

      if (tplRes.data && tplRes.data.length > 0) {
        templates = tplRes.data;
      }
      if (!weddingRes.error && weddingRes.data) {
        weddings = weddingRes.data;
      }
      if (!orderRes.error && orderRes.data) {
        orders = orderRes.data.map(normalizeOrderRecord);
      }

      supabaseSchemaReady = schemaOk;
      storageSource = schemaOk ? 'supabase' : 'local';
    } catch {
      supabaseSchemaReady = false;
      storageSource = 'local';
    }
  }

  return {
    storageSource,
    supabaseConfigured,
    supabaseSchemaReady,
    templates,
    pricing_packages: pricingPackages,
    weddings,
    orders,
  };
}

export interface StudioTemplateDetailData {
  storageSource: 'supabase' | 'local';
  template: TemplateRecord | null;
  referencedWeddingCount: number;
}

/**
 * Tải chi tiết một mẫu thiệp (kèm số lượng thiệp cưới đang tham chiếu) cho trang Xưởng /admin/studio?id=...
 */
export async function loadAdminTemplateForStudio(
  templateId: string,
): Promise<StudioTemplateDetailData> {
  const cleanId = templateId.trim();
  if (!cleanId) {
    return {
      storageSource: hasAdminSupabase() ? 'supabase' : 'local',
      template: null,
      referencedWeddingCount: 0,
    };
  }

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const [tplRes, countRes] = await Promise.all([
        repo.getTemplateById(cleanId),
        repo.countReferencedWeddings(cleanId),
      ]);

      if (tplRes.data) {
        return {
          storageSource: 'supabase',
          template: tplRes.data,
          referencedWeddingCount: countRes.data ?? 0,
        };
      }
    } catch {
      // Rút về kho cục bộ khi chưa kết nối được máy chủ
    }
  }

  const localTpl = getMockTemplateById(cleanId);
  return {
    storageSource: 'local',
    template: localTpl,
    referencedWeddingCount: localTpl ? countMockWeddingsByTemplateId(localTpl.id) : 0,
  };
}

/**
 * Dựng dữ liệu thiệp mẫu đầy đủ ngay tức thời từ src/data (không gọi dư Supabase cho hồ sơ đám cưới)
 * để phục vụ khung xem trước độc lập /admin/studio/preview qua DynamicStudioTemplate.
 */
export async function loadAdminStudioPreviewPayload(options: {
  templateId?: string | null;
  templateSlug?: string | null;
}): Promise<RenderedWeddingPayload> {
  const cleanId = options.templateId?.trim();
  const cleanSlug = options.templateSlug?.trim();

  let targetTemplate: TemplateRecord | null = null;
  if (cleanId) {
    const studioTpl = await loadAdminTemplateForStudio(cleanId);
    targetTemplate = studioTpl.template;
  } else if (cleanSlug) {
    targetTemplate = MOCK_TEMPLATES.find((t) => t.slug === cleanSlug) ?? null;
  }

  const baseTemplate = targetTemplate ?? MOCK_TEMPLATES[0]!;
  const baseTemplateMusic =
    (baseTemplate.config as { musicConfig?: unknown } | null | undefined)?.musicConfig ??
    baseTemplate.default_config?.musicConfig ??
    null;
  const dynamicPreviewTemplate: TemplateRecord = {
    ...baseTemplate,
    render_mode: 'ai_dynamic',
    config:
      baseTemplate.render_mode === 'ai_dynamic' &&
      baseTemplate.config &&
      Object.keys(baseTemplate.config).length > 0
        ? baseTemplate.config
        : {
            ...DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG,
            ...(baseTemplateMusic
              ? { musicConfig: baseTemplateMusic as typeof DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG.musicConfig }
              : {}),
            tokens: {
              ...DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG.tokens,
              bgPrimary: resolveSafeHexColor(baseTemplate.default_config.background_color, '#FAF6F2'),
              accent: resolveSafeHexColor(baseTemplate.default_config.primary_color, '#8C3B4A'),
              textPrimary: resolveSafeHexColor(baseTemplate.default_config.text_color, '#2D2426'),
            },
          },
  };

  const visibleWishes = MOCK_WISHES_PHUONG_HUAN.map((wish) => toPublicWishDto(wish)).filter(
    (wish): wish is PublicWishDto => wish !== null,
  );

  const previewBaseWedding = {
    ...MOCK_WEDDING_PHUONG_HUAN,
    template_id: dynamicPreviewTemplate.id,
    template_config_snapshot: null,
  };
  const resolvedMusic = await resolveInvitationMusic({
    wedding: previewBaseWedding,
    template: dynamicPreviewTemplate,
    preferTemplateMusic: true,
  });

  return buildRenderedWeddingPayload(
    {
      ...previewBaseWedding,
      music_url: resolvedMusic.url,
      music_title: resolvedMusic.title || null,
      custom_config: {
        ...previewBaseWedding.custom_config,
        music_config: resolvedMusic,
        show_music: resolvedMusic.mode !== 'none' && Boolean(resolvedMusic.url),
        autoplay_music: resolvedMusic.autoplayOnOpen,
      },
    },
    dynamicPreviewTemplate,
    visibleWishes.slice(0, 20),
    {
      page: 1,
      limit: 20,
      total: visibleWishes.length,
      total_pages: Math.max(1, Math.ceil(visibleWishes.length / 20)),
      has_more: visibleWishes.length > 20,
    },
    resolvedMusic,
  );
}
