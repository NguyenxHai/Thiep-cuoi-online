import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateFilterOptions, TemplateRecord } from '../types/template.types.js';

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
}
