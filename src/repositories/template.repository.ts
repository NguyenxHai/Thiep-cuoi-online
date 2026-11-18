import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type {
  TemplateDefaultConfig,
  TemplateFeatureCode,
  TemplateFilterOptions,
  TemplateRecord,
  TemplateStyleCategory,
} from '../types/template.types.js';

export interface CreateTemplateInput {
  name: string;
  slug: string;
  description?: string | null;
  thumbnail_url: string;
  demo_url?: string;
  style_category: TemplateStyleCategory;
  default_config?: TemplateDefaultConfig;
  is_active?: boolean;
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
   * Lấy danh sách mẫu thiệp, hỗ trợ lọc theo phong cách và trạng thái hoạt động.
   */
  async listTemplates(
    filters: TemplateFilterOptions = {},
  ): Promise<ServiceResult<TemplateRecord[]>> {
    const onlyActive = filters.only_active ?? true;

    let query = this.client
      .from('templates')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (onlyActive) {
      query = query.eq('is_active', true);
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
    const { data, error } = await this.client
      .from('templates')
      .insert({
        name: input.name.trim(),
        slug: cleanSlug,
        description: input.description?.trim() || null,
        thumbnail_url: input.thumbnail_url.trim(),
        demo_url: input.demo_url?.trim() || `/phuong-huan-wedding?template=${cleanSlug}`,
        style_category: input.style_category,
        features: FULL_TEMPLATE_FEATURES,
        default_config: input.default_config ?? {},
        is_active: input.is_active ?? true,
        sort_order: input.sort_order ?? 10,
      })
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể khai báo mẫu thiệp: ${error.message}` };
    }

    return { data, error: null };
  }

  /**
   * Cập nhật thông tin khai báo hoặc màu sắc mặc định của một mẫu thiệp hiện có.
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
        ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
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
   * Bật hoặc ẩn một mẫu thiệp khỏi danh mục bán công khai mà không xóa dữ liệu,
   * đảm bảo các thiệp cũ của khách hàng đang gắn với mẫu này không bị lỗi.
   */
  async toggleTemplateActive(id: string, isActive: boolean): Promise<ServiceResult<TemplateRecord>> {
    return this.updateTemplate(id, { is_active: isActive });
  }
}
