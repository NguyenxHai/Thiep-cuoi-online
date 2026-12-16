import { randomUUID } from 'node:crypto';
import {
  calculatePackageExpiresAt,
  isWeddingLinkExpired,
  type PricingPackageType,
  validateAlbumCountForPackage,
} from '../config/pricing-packages';
import {
  applyRuntimeTemplateMetricDelta,
  getInitialTemplateMetrics,
  resolveTemplateEngagementMetrics,
  type TemplateEngagementMetrics,
} from '../config/template-metrics';
import {
  buildRenderedWeddingPayload,
  type RenderedWeddingPayload,
} from '../services/wedding-renderer.service';
import type { TemplateFeatureCode, TemplateRecord, TemplateSummary } from '../types/template.types';
import type {
  CreateWeddingInput,
  PublicWeddingRecord,
  WeddingRecord,
} from '../types/wedding.types';
import { MOCK_TEMPLATES, MOCK_WEDDING_PHUONG_HUAN } from './mock-weddings';
import { listPublicMockWishes } from './mock-wish-store';

const ALL_FEATURES: TemplateFeatureCode[] = [
  'countdown',
  'album',
  'love_story',
  'timeline',
  'map',
  'music',
  'bank_qr',
  'rsvp',
];

interface GlobalAdminRuntimeState {
  templates: TemplateRecord[];
  weddings: WeddingRecord[];
  deletedTemplateSlugs: Set<string>;
}

const globalForAdminStore = globalThis as unknown as {
  __weddingAdminRuntimeState?: GlobalAdminRuntimeState;
};

function getAdminRuntimeState(): GlobalAdminRuntimeState {
  if (!globalForAdminStore.__weddingAdminRuntimeState) {
    const initialWedding: WeddingRecord = {
      ...MOCK_WEDDING_PHUONG_HUAN,
      passcode: '123456',
    };

    globalForAdminStore.__weddingAdminRuntimeState = {
      templates: MOCK_TEMPLATES.map((tpl) => ({
        ...tpl,
        features: [...tpl.features],
        default_config: { ...tpl.default_config },
      })),
      weddings: [initialWedding],
      deletedTemplateSlugs: new Set<string>(),
    };
  } else {
    if (!globalForAdminStore.__weddingAdminRuntimeState.deletedTemplateSlugs) {
      globalForAdminStore.__weddingAdminRuntimeState.deletedTemplateSlugs = new Set<string>();
    }
    const deletedSlugs = globalForAdminStore.__weddingAdminRuntimeState.deletedTemplateSlugs;
    const existingSlugs = new Set(
      globalForAdminStore.__weddingAdminRuntimeState.templates.map((tpl) => tpl.slug),
    );
    for (const tpl of MOCK_TEMPLATES) {
      if (!existingSlugs.has(tpl.slug) && !deletedSlugs.has(tpl.slug)) {
        globalForAdminStore.__weddingAdminRuntimeState.templates.push({
          ...tpl,
          features: [...tpl.features],
          default_config: { ...tpl.default_config },
        });
      }
    }
  }
  return globalForAdminStore.__weddingAdminRuntimeState;
}

export function toTemplateSummary(record: TemplateRecord): TemplateSummary {
  const { config: _config, background_path: _bgPath, ...summary } = record;
  return {
    ...summary,
    ...resolveTemplateEngagementMetrics(summary),
  };
}

export function incrementMockTemplateMetric(
  slug: string,
  action: 'view' | 'like' | 'unlike' | 'share',
): TemplateEngagementMetrics | null {
  const cleanSlug = slug.trim().toLowerCase();
  const target = getAdminRuntimeState().templates.find(
    (tpl) => tpl.slug === cleanSlug && tpl.status === 'published',
  );
  if (!target) {
    return null;
  }
  const updated = applyRuntimeTemplateMetricDelta(cleanSlug, action);
  target.view_count = updated.view_count;
  target.like_count = updated.like_count;
  target.share_count = updated.share_count;
  return updated;
}

export function listMockTemplates(onlyPublished = false): TemplateRecord[] {
  const all = getAdminRuntimeState().templates;
  const filtered = onlyPublished ? all.filter((tpl) => tpl.status === 'published') : all;
  return [...filtered].sort((a, b) => a.sort_order - b.sort_order);
}

export function listMockTemplateSummaries(onlyPublished = true): TemplateSummary[] {
  return listMockTemplates(onlyPublished).map(toTemplateSummary);
}

export function getMockTemplateBySlug(slug: string): TemplateRecord | null {
  return getAdminRuntimeState().templates.find((tpl) => tpl.slug === slug) ?? null;
}

export function getMockTemplateById(id: string): TemplateRecord | null {
  return getAdminRuntimeState().templates.find((tpl) => tpl.id === id) ?? null;
}

export function countMockWeddingsByTemplateId(templateId: string): number {
  return getAdminRuntimeState().weddings.filter((w) => w.template_id === templateId).length;
}

export function createMockTemplateRecord(input: {
  name: string;
  slug: string;
  description?: string | null;
  thumbnail_url: string;
  style_category: TemplateRecord['style_category'];
  default_config?: TemplateRecord['default_config'];
  status?: TemplateRecord['status'];
  render_mode?: TemplateRecord['render_mode'];
  schema_version?: number;
  config?: TemplateRecord['config'];
  background_path?: string | null;
}): TemplateRecord {
  const state = getAdminRuntimeState();
  const cleanSlug = input.slug.trim().toLowerCase();
  if (state.templates.some((tpl) => tpl.slug === cleanSlug)) {
    throw new Error(`Đường dẫn mẫu "${cleanSlug}" đã tồn tại.`);
  }

  const now = new Date().toISOString();
  const initialMetrics = getInitialTemplateMetrics(cleanSlug);
  const record: TemplateRecord = {
    id: randomUUID(),
    name: input.name.trim(),
    slug: cleanSlug,
    description: input.description?.trim() || null,
    thumbnail_url: input.thumbnail_url.trim(),
    demo_url: `/phuong-huan-wedding?template=${cleanSlug}`,
    style_category: input.style_category,
    features: [...ALL_FEATURES],
    default_config: input.default_config ?? {
      primary_color: '#8C3B4A',
      secondary_color: '#F8ECEE',
      background_color: '#FFFDFD',
      text_color: '#2D2426',
    },
    status: input.status ?? 'draft',
    render_mode: input.render_mode ?? 'static',
    schema_version: input.schema_version ?? 1,
    config: input.config ?? {},
    background_path: input.background_path ?? null,
    sort_order: state.templates.length + 1,
    view_count: initialMetrics.view_count,
    like_count: initialMetrics.like_count,
    share_count: initialMetrics.share_count,
    created_at: now,
    updated_at: now,
  };

  state.templates.push(record);
  return record;
}

export function updateMockTemplateRecord(
  id: string,
  patch: Partial<
    Pick<
      TemplateRecord,
      | 'name'
      | 'slug'
      | 'description'
      | 'thumbnail_url'
      | 'style_category'
      | 'default_config'
      | 'status'
      | 'render_mode'
      | 'schema_version'
      | 'config'
      | 'background_path'
    >
  >,
): TemplateRecord | null {
  const state = getAdminRuntimeState();
  const target = state.templates.find((tpl) => tpl.id === id);
  if (!target) {
    return null;
  }

  Object.assign(target, {
    ...patch,
    updated_at: new Date().toISOString(),
  });
  return target;
}

export function deleteMockTemplateRecord(id: string): TemplateRecord | null {
  const state = getAdminRuntimeState();
  const idx = state.templates.findIndex((tpl) => tpl.id === id);
  if (idx < 0) {
    return null;
  }

  const [removed] = state.templates.splice(idx, 1);
  if (!removed) {
    return null;
  }
  state.deletedTemplateSlugs.add(removed.slug);
  return removed;
}

export function cloneMockTemplateAsDraft(
  sourceId: string,
  nextSlug: string,
  nextName: string,
): TemplateRecord | null {
  const state = getAdminRuntimeState();
  const source = state.templates.find((tpl) => tpl.id === sourceId);
  if (!source) {
    return null;
  }

  const now = new Date().toISOString();
  const cloned: TemplateRecord = {
    ...source,
    id: randomUUID(),
    name: nextName,
    slug: nextSlug,
    demo_url: `/phuong-huan-wedding?template=${nextSlug}`,
    features: [...source.features],
    default_config: { ...source.default_config },
    config: JSON.parse(JSON.stringify(source.config ?? {})),
    status: 'draft',
    sort_order: state.templates.length + 1,
    created_at: now,
    updated_at: now,
  };

  state.templates.push(cloned);
  return cloned;
}

export function listMockPublishedWeddingsForAdmin(): WeddingRecord[] {
  return [...getAdminRuntimeState().weddings].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
}

export function listMockWeddingSlugs(): string[] {
  return getAdminRuntimeState().weddings.map((w) => w.slug);
}

export function createMockWeddingRecord(
  input: CreateWeddingInput & { package_type: PricingPackageType },
): WeddingRecord {
  const state = getAdminRuntimeState();
  if (state.weddings.some((w) => w.slug === input.slug)) {
    throw new Error(`Đường dẫn "${input.slug}" đã tồn tại.`);
  }

  const now = new Date();
  const nowIso = now.toISOString();

  const record: WeddingRecord = {
    id: randomUUID(),
    slug: input.slug,
    template_id: input.template_id,
    package_type: input.package_type,
    passcode: input.passcode,
    is_active: input.is_active ?? true,
    status: input.status ?? 'published',
    groom_info: input.groom_info,
    bride_info: input.bride_info,
    groom_event: input.groom_event,
    bride_event: input.bride_event,
    cover_image_url: input.cover_image_url ?? input.album_urls?.[0]?.full_url ?? null,
    og_image_url: input.og_image_url ?? null,
    album_urls: input.album_urls ?? [],
    music_url: input.music_url ?? '/assets/audio/wedding-melody.wav',
    music_title: input.music_title ?? 'Bản tình ca ngày cưới',
    love_story: input.love_story ?? [],
    timeline: input.timeline ?? [],
    bank_info: input.bank_info ?? [],
    custom_config: input.custom_config ?? {
      countdown_target_side: 'groom',
      show_love_story: true,
      show_timeline: true,
      show_bank_info: true,
      show_rsvp: true,
      show_music: true,
      show_map: true,
    },
    template_config_snapshot: input.template_config_snapshot ?? null,
    published_at: nowIso,
    expires_at: calculatePackageExpiresAt(input.package_type, now),
    created_at: nowIso,
    updated_at: nowIso,
  };

  state.weddings.unshift(record);
  return record;
}

export function toggleMockWeddingActive(id: string, isActive: boolean): WeddingRecord | null {
  const target = getAdminRuntimeState().weddings.find((w) => w.id === id);
  if (!target) {
    return null;
  }
  target.is_active = isActive;
  target.updated_at = new Date().toISOString();
  return target;
}

export function deleteMockWedding(id: string): WeddingRecord | null {
  const state = getAdminRuntimeState();
  const idx = state.weddings.findIndex((w) => w.id === id);
  if (idx === -1) {
    return null;
  }
  const [removed] = state.weddings.splice(idx, 1);
  return removed ?? null;
}

export function updateMockWeddingForAdmin(
  id: string,
  patch: Partial<
    Pick<
      WeddingRecord,
      | 'template_id'
      | 'template_config_snapshot'
      | 'is_active'
      | 'package_type'
      | 'expires_at'
      | 'groom_info'
      | 'bride_info'
      | 'groom_event'
      | 'bride_event'
      | 'cover_image_url'
      | 'og_image_url'
      | 'album_urls'
      | 'music_url'
      | 'music_title'
      | 'love_story'
      | 'timeline'
      | 'bank_info'
      | 'custom_config'
    >
  >,
): WeddingRecord | null {
  const target = getAdminRuntimeState().weddings.find((w) => w.id === id);
  if (!target) {
    return null;
  }
  if (patch.template_id !== undefined) {
    target.template_id = patch.template_id;
  }
  if (patch.template_config_snapshot !== undefined) {
    target.template_config_snapshot = patch.template_config_snapshot;
  }
  if (patch.is_active !== undefined) {
    target.is_active = patch.is_active;
  }
  if (patch.package_type !== undefined) {
    const packageChanged = patch.package_type !== target.package_type;
    target.package_type = patch.package_type;
    if (packageChanged) {
      target.expires_at = calculatePackageExpiresAt(patch.package_type);
    }
  }
  if (patch.expires_at !== undefined) {
    target.expires_at = patch.expires_at;
  }
  if (patch.groom_info !== undefined) {
    target.groom_info = patch.groom_info;
  }
  if (patch.bride_info !== undefined) {
    target.bride_info = patch.bride_info;
  }
  if (patch.groom_event !== undefined) {
    target.groom_event = patch.groom_event;
  }
  if (patch.bride_event !== undefined) {
    target.bride_event = patch.bride_event;
  }
  if (patch.cover_image_url !== undefined) {
    target.cover_image_url = patch.cover_image_url;
  }
  if (patch.og_image_url !== undefined) {
    target.og_image_url = patch.og_image_url;
  }
  if (patch.album_urls !== undefined) {
    target.album_urls = patch.album_urls;
  }
  if (patch.music_url !== undefined) {
    target.music_url = patch.music_url;
  }
  if (patch.music_title !== undefined) {
    target.music_title = patch.music_title;
  }
  if (patch.love_story !== undefined) {
    target.love_story = patch.love_story;
  }
  if (patch.timeline !== undefined) {
    target.timeline = patch.timeline;
  }
  if (patch.bank_info !== undefined) {
    target.bank_info = patch.bank_info;
  }
  if (patch.custom_config !== undefined) {
    target.custom_config = patch.custom_config;
  }
  target.updated_at = new Date().toISOString();
  return target;
}

/**
 * Tra cứu hồ sơ đám cưới cục bộ cho Cổng chủ thiệp theo slug (bao gồm cả trường hợp đang tạm tắt is_active).
 */
export function findMockWeddingBySlugForOwner(slug: string): WeddingRecord | null {
  return getAdminRuntimeState().weddings.find((w) => w.slug === slug) ?? null;
}

/**
 * Cho phép chủ thiệp tự cập nhật thông tin cơ bản và album ảnh sau khi xác thực đúng mã PIN 6 số.
 * Luôn khóa cứng giới hạn ảnh theo gói dịch vụ đã đăng ký.
 */
export function updateMockWeddingForOwner(
  slug: string,
  passcode: string,
  patch: Partial<
    Pick<
      WeddingRecord,
      | 'is_active'
      | 'groom_info'
      | 'bride_info'
      | 'groom_event'
      | 'bride_event'
      | 'cover_image_url'
      | 'og_image_url'
      | 'album_urls'
      | 'music_url'
      | 'music_title'
      | 'love_story'
      | 'timeline'
      | 'bank_info'
      | 'custom_config'
    >
  >,
): { data: PublicWeddingRecord | null; error: string | null } {
  const target = getAdminRuntimeState().weddings.find((w) => w.slug === slug);
  if (!target) {
    return { data: null, error: 'Không tìm thấy hồ sơ đám cưới tương ứng.' };
  }

  if (target.passcode !== passcode.trim()) {
    return { data: null, error: 'Mã PIN quản lý thiệp không chính xác.' };
  }

  if (isWeddingLinkExpired(target.expires_at)) {
    return { data: null, error: 'Liên kết thiệp cưới đã hết thời hạn lưu trữ của gói.' };
  }

  const nextAlbumUrls = patch.album_urls ?? target.album_urls;
  const albumCheck = validateAlbumCountForPackage(
    target.package_type,
    nextAlbumUrls.length,
    target.custom_config,
  );
  if (!albumCheck.valid) {
    return { data: null, error: albumCheck.error };
  }

  // Giữ nguyên các cấu hình video và phân hạng gói chỉ do quản trị viên thiết lập
  const mergedCustomConfig = patch.custom_config
    ? {
        ...patch.custom_config,
        video_url: target.custom_config?.video_url,
        video_title: target.custom_config?.video_title,
        video_duration_seconds: target.custom_config?.video_duration_seconds,
        package_tier_override: target.custom_config?.package_tier_override,
      }
    : target.custom_config;

  Object.assign(target, {
    ...patch,
    custom_config: mergedCustomConfig,
    updated_at: new Date().toISOString(),
  });

  const { passcode: _passcode, ...publicRecord } = target;
  return { data: publicRecord, error: null };
}

export function getMockRenderedWeddingFromStore(
  slug: string,
  templateSlugOverride?: string | null,
  allowDraftTemplatePreview = false,
  expectedDraftTemplateId?: string | null,
): RenderedWeddingPayload | null {
  const state = getAdminRuntimeState();
  const weddingRecord = state.weddings.find((w) => w.slug === slug);
  if (
    !weddingRecord ||
    !weddingRecord.is_active ||
    isWeddingLinkExpired(weddingRecord.expires_at)
  ) {
    return null;
  }

  const isAllowedTemplateStatus = (tpl: TemplateRecord) => {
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

  // Chỉ cho phép xem mẫu draft khi được cấp phép xem trước phiên Admin hoặc đúng preview_token; bình thường đọc published/archived
  const overrideTemplate = templateSlugOverride
    ? state.templates.find(
      (t) => t.slug === templateSlugOverride && isAllowedTemplateStatus(t),
    )
    : undefined;

  if (expectedDraftTemplateId && templateSlugOverride && !overrideTemplate) {
    return null;
  }

  const matchedTemplate =
    overrideTemplate ??
    state.templates.find(
      (t) => t.id === weddingRecord.template_id && isAllowedTemplateStatus(t),
    ) ??
    state.templates.find((t) => t.status === 'published' || t.status === 'archived');

  if (!matchedTemplate) {
    return null;
  }

  const { passcode: _passcode, ...publicWedding }: { passcode: string } & PublicWeddingRecord =
    weddingRecord;

  const paginatedWishes = listPublicMockWishes(weddingRecord.id, { page: 1, limit: 20 });

  return buildRenderedWeddingPayload(
    {
      ...publicWedding,
      template_id: matchedTemplate.id,
      ...(overrideTemplate ? { template_config_snapshot: null } : {}),
    },
    matchedTemplate,
    paginatedWishes.wishes,
    paginatedWishes.pagination,
  );
}
