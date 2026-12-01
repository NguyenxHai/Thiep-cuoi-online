import type { TypedSupabaseClient } from '../config/supabase-client.js';
import {
  applyMetricAction,
  applyRuntimeTemplateMetricDelta,
  cachePersistedTemplateMetrics,
  getInitialTemplateMetrics,
  resolveTemplateEngagementMetrics,
  type TemplateEngagementMetrics,
} from '../config/template-metrics.js';
import type { ServiceResult } from '../types/common.types.js';
import type {
  TemplateDefaultConfig,
  TemplateDynamicConfig,
  TemplateFeatureCode,
  TemplateFilterOptions,
  TemplateRecord,
  TemplateRenderMode,
  TemplateStatus,
  TemplateStyleCategory,
  TemplateSummary,
} from '../types/template.types.js';
import { runWithKeyLock } from '../utils/async-key-lock.js';

/**
 * Danh sách cột tóm tắt của bảng templates: loại bỏ config (JSON cấu hình động & SVG) và background_path
 * nhằm giảm dung lượng tải trang chủ / trang kho mẫu và tiết kiệm băng thông Egress Supabase.
 */
export const TEMPLATE_SUMMARY_COLUMNS =
  'id, name, slug, description, thumbnail_url, demo_url, style_category, features, default_config, status, render_mode, schema_version, sort_order, created_at, updated_at' as const;

export const TEMPLATE_SUMMARY_COLUMNS_WITH_METRICS =
  `${TEMPLATE_SUMMARY_COLUMNS}, view_count, like_count, share_count` as const;

function attachSummaryMetrics(row: TemplateSummary): TemplateSummary {
  const metrics = resolveTemplateEngagementMetrics(row);
  return {
    ...row,
    ...metrics,
  };
}

function isMissingMetricColumnError(errorMessage: string | undefined): boolean {
  if (!errorMessage) {
    return false;
  }
  const lower = errorMessage.toLowerCase();
  return (
    lower.includes('view_count') ||
    lower.includes('like_count') ||
    lower.includes('share_count') ||
    lower.includes('42703')
  );
}

export interface CreateTemplateInput {
  name: string;
  slug: string;
  description?: string | null;
  thumbnail_url: string;
  demo_url?: string;
  style_category: TemplateStyleCategory;
  default_config?: TemplateDefaultConfig;
  status?: TemplateStatus;
  render_mode?: TemplateRenderMode;
  schema_version?: number;
  config?: TemplateDynamicConfig;
  background_path?: string | null;
  sort_order?: number;
}

export type UpdateTemplateInput = Partial<CreateTemplateInput>;

const FULL_TEMPLATE_FEATURES: TemplateFeatureCode[] = [
  'countdown',
  'album',
  'love_story',
  'timeline',
  'map',
  'music',
  'bank_qr',
  'rsvp',
];

/**
 * Lớp truy xuất Kho mẫu thiệp (Templates).
 */
export class TemplateRepository {
  constructor(private readonly client: TypedSupabaseClient) {}

  /**
   * Lấy danh sách mẫu thiệp tóm tắt cho trang chủ và trang kho mẫu công khai (chống Over-fetching).
   * Bỏ qua cột config/SVG nặng và luôn gắn điều kiện lọc cứng status = 'published' (ẩn cả draft lẫn archived).
   */
  async listCatalogTemplates(
    filters: Pick<TemplateFilterOptions, 'style_category'> = {},
  ): Promise<ServiceResult<TemplateSummary[]>> {
    const runSelect = async (columns: string) => {
      let query = this.client
        .from('templates')
        .select(columns)
        .eq('status', 'published')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (filters.style_category) {
        query = query.eq('style_category', filters.style_category);
      }

      return query;
    };

    let { data, error } = await runSelect(TEMPLATE_SUMMARY_COLUMNS_WITH_METRICS);
    if (error && isMissingMetricColumnError(error.message)) {
      const retry = await runSelect(TEMPLATE_SUMMARY_COLUMNS);
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { data: null, error: `Không thể tải danh sách mẫu thiệp: ${error.message}` };
    }

    const hydrated = ((data ?? []) as unknown as TemplateSummary[]).map(attachSummaryMetrics);
    return { data: hydrated, error: null };
  }

  /**
   * Lấy danh sách mẫu thiệp cho quản trị hoặc bộ lọc tổng quát.
   */
  async listTemplates(
    filters: TemplateFilterOptions = {},
  ): Promise<ServiceResult<TemplateRecord[]>> {
    const onlyPublished = filters.only_published ?? true;

    let query = this.client
      .from('templates')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    } else if (onlyPublished) {
      query = query.eq('status', 'published');
    }

    if (filters.style_category) {
      query = query.eq('style_category', filters.style_category);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: `Không thể tải danh sách mẫu thiệp: ${error.message}` };
    }

    return { data: data ?? [], error: null };
  }

  /**
   * Lấy thông tin tóm tắt mẫu thiệp đang mở bán cho trang chi tiết kho mẫu (/templates/[slug]).
   * Bỏ qua cột config/SVG nặng và lọc cứng status = 'published'.
   */
  async getPublishedTemplateSummaryBySlug(slug: string): Promise<ServiceResult<TemplateSummary>> {
    const runLookup = (columns: string) =>
      this.client
        .from('templates')
        .select(columns)
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

    let { data, error } = await runLookup(TEMPLATE_SUMMARY_COLUMNS_WITH_METRICS);
    if (error && isMissingMetricColumnError(error.message)) {
      const retry = await runLookup(TEMPLATE_SUMMARY_COLUMNS);
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: `Không tìm thấy mẫu thiệp đang mở bán với đường dẫn "${slug}".` };
    }

    return { data: attachSummaryMetrics(data as unknown as TemplateSummary), error: null };
  }

  /**
   * Lấy chi tiết đầy đủ mẫu thiệp đang mở bán (bao gồm config) theo đường dẫn, lọc cứng status = 'published'.
   */
  async getPublishedTemplateBySlug(slug: string): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: `Không tìm thấy mẫu thiệp đang mở bán với đường dẫn "${slug}".` };
    }

    return { data, error: null };
  }

  /**
   * Lấy mẫu thiệp để render link thiệp của khách:
   * giữ nguyên quyền đọc cả 'published' và 'archived', chặn tuyệt đối 'draft'.
   */
  async getTemplateForWeddingRenderBySlug(slug: string): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('slug', slug)
      .in('status', ['published', 'archived'])
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: `Không tìm thấy mẫu thiệp hợp lệ với đường dẫn "${slug}".` };
    }

    return { data, error: null };
  }

  /**
   * Lấy mẫu thiệp theo mã định danh để render link thiệp của khách (cho phép 'published' và 'archived').
   */
  async getTemplateForWeddingRenderById(id: string): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('id', id)
      .in('status', ['published', 'archived'])
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: 'Không tìm thấy mẫu thiệp hợp lệ tương ứng.' };
    }

    return { data, error: null };
  }

  /**
   * Lấy thông tin chi tiết một mẫu thiệp theo đường dẫn mẫu.
   */
  async getTemplateBySlug(slug: string): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: `Không tìm thấy mẫu thiệp với đường dẫn "${slug}".` };
    }

    return { data, error: null };
  }

  /**
   * Lấy thông tin chi tiết một mẫu thiệp theo mã định danh.
   */
  async getTemplateById(id: string): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tra cứu mẫu thiệp: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: 'Không tìm thấy mẫu thiệp tương ứng.' };
    }

    return { data, error: null };
  }

  /**
   * Khai báo thông tin một mẫu thiệp đã hoàn thiện mã nguồn vào Kho mẫu.
   * Tất cả mẫu đều mở khóa toàn bộ tính năng và áp dụng bảng giá chung.
   */
  async createTemplate(input: CreateTemplateInput): Promise<ServiceResult<TemplateRecord>> {
    const cleanSlug = input.slug.trim().toLowerCase();
    const initialMetrics = getInitialTemplateMetrics(cleanSlug);

    const basePayload = {
      name: input.name.trim(),
      slug: cleanSlug,
      description: input.description?.trim() || null,
      thumbnail_url: input.thumbnail_url.trim(),
      demo_url: input.demo_url?.trim() || `/phuong-huan-wedding?template=${cleanSlug}`,
      style_category: input.style_category,
      features: FULL_TEMPLATE_FEATURES,
      default_config: input.default_config ?? {},
      status: input.status ?? 'draft',
      render_mode: input.render_mode ?? 'static',
      schema_version: input.schema_version ?? 1,
      config: input.config ?? {},
      background_path: input.background_path ?? null,
      sort_order: input.sort_order ?? 10,
    };

    let { data, error } = await this.client
      .from('templates')
      .insert({
        ...basePayload,
        view_count: initialMetrics.view_count,
        like_count: initialMetrics.like_count,
        share_count: initialMetrics.share_count,
      })
      .select('*')
      .single();

    if (error && isMissingMetricColumnError(error.message)) {
      const retry = await this.client
        .from('templates')
        .insert(basePayload)
        .select('*')
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { data: null, error: `Không thể khai báo mẫu thiệp: ${error.message}` };
    }

    return { data, error: null };
  }

  private getLegacyTemplatesClient() {
    return this.client as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: unknown) => {
            eq: (col2: string, val2: unknown) => {
              maybeSingle: () => Promise<{
                data: { id: string; slug: string; default_config?: Record<string, unknown> | null } | null;
                error: { message?: string } | null;
              }>;
            };
          };
        };
        update: (values: Record<string, unknown>) => {
          eq: (col: string, val: unknown) => Promise<{ error: { message?: string } | null }>;
        };
      };
    };
  }

  /**
   * Đọc số liệu tương tác lưu dự phòng trong default_config trên các bảng chưa có cột view_count/status riêng.
   */
  async getLegacyMetricsOverlayBySlug(slug: string): Promise<TemplateEngagementMetrics | null> {
    const cleanSlug = slug.trim().toLowerCase();
    try {
      const res = await this.getLegacyTemplatesClient()
        .from('templates')
        .select('id, slug, default_config')
        .eq('slug', cleanSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (!res.error && res.data?.default_config?.engagement_metrics) {
        return resolveTemplateEngagementMetrics({
          slug: cleanSlug,
          default_config: res.data.default_config,
        });
      }
    } catch {
      // Bỏ qua khi bảng không khớp cấu trúc cũ
    }
    return null;
  }

  /**
   * Ghi nhận tăng giảm lượt xem, lượt thích hoặc lượt chia sẻ thật cho một mẫu đang mở bán.
   */
  async incrementPublishedTemplateMetric(
    slug: string,
    action: 'view' | 'like' | 'unlike' | 'share',
  ): Promise<ServiceResult<TemplateEngagementMetrics>> {
    const cleanSlug = slug.trim().toLowerCase();
    return runWithKeyLock(`tpl-config:${cleanSlug}`, async () =>
      this.performIncrementPublishedTemplateMetric(cleanSlug, action),
    );
  }

  private async performIncrementPublishedTemplateMetric(
    cleanSlug: string,
    action: 'view' | 'like' | 'unlike' | 'share',
  ): Promise<ServiceResult<TemplateEngagementMetrics>> {
    const existingRes = await this.getPublishedTemplateSummaryBySlug(cleanSlug);

    if (existingRes.data) {
      const templateRow = existingRes.data;
      const rpcMetric = action === 'unlike' ? 'like' : action;
      const delta = action === 'unlike' ? -1 : 1;

      try {
        const untypedClient = this.client as unknown as {
          rpc: (
            fn: string,
            args: { p_template_id: string; p_metric: string; p_delta: number },
          ) => Promise<{
            data: TemplateEngagementMetrics | TemplateEngagementMetrics[] | null;
            error: { message: string } | null;
          }>;
        };
        const rpcRes = await untypedClient.rpc('increment_template_metric', {
          p_template_id: templateRow.id,
          p_metric: rpcMetric,
          p_delta: delta,
        });

        if (!rpcRes.error && rpcRes.data) {
          const firstRow = Array.isArray(rpcRes.data) ? rpcRes.data[0] : rpcRes.data;
          if (firstRow && typeof firstRow.view_count === 'number') {
            const normalized: TemplateEngagementMetrics = {
              view_count: Math.max(0, Number(firstRow.view_count)),
              like_count: Math.max(0, Number(firstRow.like_count)),
              share_count: Math.max(0, Number(firstRow.share_count)),
            };
            cachePersistedTemplateMetrics(cleanSlug, normalized);
            return { data: normalized, error: null };
          }
        }
      } catch {
        // Bỏ qua nếu hàm RPC chưa được tạo trên Supabase, chuyển sang cập nhật trực tiếp hoặc default_config
      }

      const currentMetrics = resolveTemplateEngagementMetrics(templateRow);
      const nextMetrics = applyMetricAction(currentMetrics, action);

      const { error: updateError } = await this.client
        .from('templates')
        .update(nextMetrics)
        .eq('id', templateRow.id);

      if (!updateError) {
        cachePersistedTemplateMetrics(cleanSlug, nextMetrics);
        return { data: nextMetrics, error: null };
      }

      if (isMissingMetricColumnError(updateError.message)) {
        const mergedConfig = {
          ...(templateRow.default_config ?? {}),
          engagement_metrics: nextMetrics,
        };
        const { error: configErr } = await this.client
          .from('templates')
          .update({ default_config: mergedConfig })
          .eq('id', templateRow.id);
        if (!configErr) {
          cachePersistedTemplateMetrics(cleanSlug, nextMetrics);
          return { data: nextMetrics, error: null };
        }
      }

      const fallbackMetrics = applyRuntimeTemplateMetricDelta(cleanSlug, action);
      return { data: fallbackMetrics, error: null };
    }

    // Hỗ trợ bảng Supabase cũ dùng cột is_active và lưu số liệu vào default_config.engagement_metrics
    try {
      const legacyClient = this.getLegacyTemplatesClient();
      const legacyRes = await legacyClient
        .from('templates')
        .select('id, slug, default_config')
        .eq('slug', cleanSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (!legacyRes.error && legacyRes.data) {
        const currentMetrics = resolveTemplateEngagementMetrics({
          slug: cleanSlug,
          default_config: legacyRes.data.default_config ?? undefined,
        });
        const nextMetrics = applyMetricAction(currentMetrics, action);
        const mergedDefaultConfig = {
          ...(legacyRes.data.default_config ?? {}),
          engagement_metrics: nextMetrics,
        };
        const saveRes = await legacyClient
          .from('templates')
          .update({ default_config: mergedDefaultConfig })
          .eq('id', legacyRes.data.id);

        if (!saveRes.error) {
          cachePersistedTemplateMetrics(cleanSlug, nextMetrics);
          return { data: nextMetrics, error: null };
        }
      }
    } catch {
      // Chuyển về bộ lưu tạm cục bộ khi kết nối gián đoạn
    }

    if (existingRes.error && !existingRes.error.toLowerCase().includes('status')) {
      return { data: null, error: existingRes.error };
    }

    return { data: null, error: 'Không tìm thấy mẫu thiệp hợp lệ.' };
  }

  /**
   * Cập nhật thông tin khai báo hoặc cấu hình của một mẫu thiệp hiện có.
   */
  async updateTemplate(
    id: string,
    input: UpdateTemplateInput,
  ): Promise<ServiceResult<TemplateRecord>> {
    const { data, error } = await this.client
      .from('templates')
      .update({
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.slug !== undefined ? { slug: input.slug.trim().toLowerCase() } : {}),
        ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}),
        ...(input.thumbnail_url !== undefined ? { thumbnail_url: input.thumbnail_url.trim() } : {}),
        ...(input.demo_url !== undefined ? { demo_url: input.demo_url?.trim() } : {}),
        ...(input.style_category !== undefined ? { style_category: input.style_category } : {}),
        ...(input.default_config !== undefined ? { default_config: input.default_config } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.render_mode !== undefined ? { render_mode: input.render_mode } : {}),
        ...(input.schema_version !== undefined ? { schema_version: input.schema_version } : {}),
        ...(input.config !== undefined ? { config: input.config } : {}),
        ...(input.background_path !== undefined ? { background_path: input.background_path } : {}),
        ...(input.sort_order !== undefined ? { sort_order: input.sort_order } : {}),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể cập nhật thông tin mẫu thiệp: ${error.message}` };
    }

    return { data, error: null };
  }

  /**
   * Đếm số mẫu thiệp (có thể loại trừ 1 mẫu đang cập nhật) còn đang tham chiếu tới một background_path
   * trên cả cột background_path lẫn backgroundLayers.coverLayerPath trong config.
   */
  async countTemplatesByBackgroundPath(
    backgroundPath: string,
    excludeTemplateId?: string,
  ): Promise<ServiceResult<number>> {
    const cleanPath = backgroundPath.trim().replace(/^\/+/, '');
    if (!cleanPath) {
      return { data: 0, error: null };
    }

    let bgColQuery = this.client
      .from('templates')
      .select('id', { count: 'exact', head: true })
      .eq('background_path', cleanPath);

    let layerQuery = this.client
      .from('templates')
      .select('id', { count: 'exact', head: true })
      .eq('config->backgroundLayers->>coverLayerPath', cleanPath);

    if (excludeTemplateId) {
      bgColQuery = bgColQuery.neq('id', excludeTemplateId);
      layerQuery = layerQuery.neq('id', excludeTemplateId);
    }

    const [bgColRes, layerRes] = await Promise.all([bgColQuery, layerQuery]);

    if (bgColRes.error || layerRes.error) {
      const msg = bgColRes.error?.message || layerRes.error?.message || 'Lỗi truy vấn tham chiếu ảnh';
      return {
        data: null,
        error: `Không thể kiểm tra danh sách mẫu còn tham chiếu ảnh nền: ${msg}`,
      };
    }

    return {
      data: (bgColRes.count ?? 0) + (layerRes.count ?? 0),
      error: null,
    };
  }

  /**
   * Đếm số lượng thiệp cưới hiện đang gắn với một mẫu thiệp.
   */
  async countReferencedWeddings(templateId: string): Promise<ServiceResult<number>> {
    const { count, error } = await this.client
      .from('weddings')
      .select('id', { count: 'exact', head: true })
      .eq('template_id', templateId);

    if (error) {
      return { data: null, error: `Không thể kiểm tra danh sách thiệp đang sử dụng mẫu: ${error.message}` };
    }

    return { data: count ?? 0, error: null };
  }

  /**
   * Chuyển trạng thái mẫu thiệp (draft / published / archived) mà không xóa dữ liệu,
   * đảm bảo các thiệp cũ của khách hàng đang gắn với mẫu này không bị ảnh hưởng.
   */
  async updateTemplateStatus(
    id: string,
    status: TemplateStatus,
  ): Promise<ServiceResult<TemplateRecord>> {
    return this.updateTemplate(id, { status });
  }
}
