import {
  calculatePackageExpiresAt,
  isWeddingLinkExpired,
  validateAlbumCountForPackage,
} from '../config/pricing-packages.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateRecord } from '../types/template.types.js';
import type {
  CreateWeddingInput,
  PublicWeddingRecord,
  PublicWeddingWithTemplate,
  UpdateWeddingInput,
  WeddingRecord,
  WeddingStatus,
} from '../types/wedding.types.js';
import {
  isValidWeddingSlug,
  validateCreateWeddingInput,
  validateUpdateWeddingInput,
} from '../validators/wedding.validator.js';

const PUBLIC_WEDDING_COLUMNS =
  'id, slug, template_id, package_type, is_active, status, groom_info, bride_info, groom_event, bride_event, cover_image_url, og_image_url, album_urls, music_url, music_title, love_story, timeline, bank_info, custom_config, template_config_snapshot, published_at, expires_at, created_at, updated_at';

interface RawPublicWeddingWithTemplate extends PublicWeddingRecord {
  template: TemplateRecord | TemplateRecord[] | null;
}

function normalizeWeddingWithTemplate(
  raw: RawPublicWeddingWithTemplate,
): PublicWeddingWithTemplate | null {
  const template = Array.isArray(raw.template) ? raw.template[0] : raw.template;
  if (!template) {
    return null;
  }

  // Cho phép render thiệp với cả mẫu đang mở bán (published) và mẫu đã ngừng bán (archived), chặn mẫu nháp (draft)
  if (template.status !== 'published' && template.status !== 'archived') {
    return null;
  }

  return {
    ...raw,
    template,
  };
}

function stripPasscode(record: WeddingRecord): PublicWeddingRecord {
  const { passcode: _passcode, ...publicRecord } = record;
  return publicRecord;
}

/**
 * Lớp truy xuất Hồ sơ đám cưới (Weddings).
 */
export class WeddingRepository {
  constructor(private readonly client: TypedSupabaseClient) {}

  /**
   * Tra cứu hồ sơ đám cưới theo đường dẫn riêng kèm thông tin mẫu giao diện đang gắn.
   */
  async getWeddingBySlug(
    slug: string,
    options: { allowedStatuses?: WeddingStatus[]; onlyActive?: boolean } = {},
  ): Promise<ServiceResult<PublicWeddingWithTemplate>> {
    if (!isValidWeddingSlug(slug)) {
      return { data: null, error: 'Đường dẫn thiệp cưới không đúng định dạng.' };
    }

    const allowedStatuses = options.allowedStatuses ?? ['published', 'archived'];
    const onlyActive = options.onlyActive ?? true;

    let query = this.client
      .from('weddings')
      .select(`${PUBLIC_WEDDING_COLUMNS}, template:templates(*)`)
      .eq('slug', slug);

    if (onlyActive) {
      query = query.eq('is_active', true);
    }

    if (allowedStatuses.length > 0) {
      query = query.in('status', allowedStatuses);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tải hồ sơ đám cưới: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: 'Không tìm thấy thiệp cưới hoặc thiệp đã ngừng hoạt động.' };
    }

    const normalized = normalizeWeddingWithTemplate(
      data as unknown as RawPublicWeddingWithTemplate,
    );
    if (!normalized) {
      return { data: null, error: 'Hồ sơ đám cưới chưa liên kết với mẫu thiệp hợp lệ.' };
    }

    if (onlyActive && isWeddingLinkExpired(normalized.expires_at)) {
      return { data: null, error: 'Thiệp cưới đã hết thời hạn hiển thị theo gói dịch vụ.' };
    }

    return { data: normalized, error: null };
  }

  /**
   * Tra cứu hồ sơ đám cưới theo mã định danh.
   */
  async getWeddingById(id: string): Promise<ServiceResult<PublicWeddingWithTemplate>> {
    const { data, error } = await this.client
      .from('weddings')
      .select(`${PUBLIC_WEDDING_COLUMNS}, template:templates(*)`)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể tải hồ sơ đám cưới: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: 'Không tìm thấy hồ sơ đám cưới tương ứng.' };
    }

    const normalized = normalizeWeddingWithTemplate(
      data as unknown as RawPublicWeddingWithTemplate,
    );
    if (!normalized) {
      return { data: null, error: 'Hồ sơ đám cưới chưa liên kết với mẫu thiệp hợp lệ.' };
    }

    if (isWeddingLinkExpired(normalized.expires_at)) {
      return { data: null, error: 'Thiệp cưới đã hết thời hạn hiển thị theo gói dịch vụ.' };
    }

    return { data: normalized, error: null };
  }

  /**
   * Xác thực mã bảo mật quản lý gắn trực tiếp trên hồ sơ đám cưới.
   */
  async verifyPasscode(weddingId: string, passcode: string): Promise<ServiceResult<boolean>> {
    const normalizedPasscode = passcode.trim();
    if (!normalizedPasscode) {
      return { data: false, error: 'Vui lòng nhập mã bảo mật quản lý thiệp.' };
    }

    const { data, error } = await this.client
      .from('weddings')
      .select('id, passcode')
      .eq('id', weddingId)
      .maybeSingle();

    if (error) {
      return { data: null, error: `Không thể xác thực mã bảo mật: ${error.message}` };
    }

    if (!data) {
      return { data: null, error: 'Không tìm thấy hồ sơ đám cưới tương ứng.' };
    }

    return { data: data.passcode === normalizedPasscode, error: null };
  }

  /**
   * Tạo mới hồ sơ đám cưới cho cặp đôi sau khi đã kiểm tra tính hợp lệ đầu vào.
   */
  async createWedding(input: CreateWeddingInput): Promise<ServiceResult<PublicWeddingRecord>> {
    let validated: CreateWeddingInput;
    try {
      validated = validateCreateWeddingInput(input);
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Dữ liệu tạo hồ sơ đám cưới không hợp lệ.',
      };
    }

    const packageType = validated.package_type ?? 'basic';
    const albumCheck = validateAlbumCountForPackage(
      packageType,
      validated.album_urls?.length ?? 0,
    );
    if (!albumCheck.valid) {
      return { data: null, error: albumCheck.error };
    }

    const now = new Date();
    const publishedAt = validated.status === 'published' ? now.toISOString() : null;
    const expiresAt = calculatePackageExpiresAt(packageType, now);

    const { data, error } = await this.client
      .from('weddings')
      .insert({
        ...validated,
        package_type: packageType,
        published_at: publishedAt,
        expires_at: expiresAt,
      })
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể tạo hồ sơ đám cưới: ${error.message}` };
    }

    return { data: stripPasscode(data), error: null };
  }

  /**
   * Cập nhật thông tin chi tiết của một hồ sơ đám cưới.
   */
  async updateWedding(
    id: string,
    input: UpdateWeddingInput,
  ): Promise<ServiceResult<PublicWeddingRecord>> {
    let validated: UpdateWeddingInput;
    try {
      validated = validateUpdateWeddingInput(input);
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Dữ liệu cập nhật hồ sơ đám cưới không hợp lệ.',
      };
    }

    const updatePayload: UpdateWeddingInput & { published_at?: string; expires_at?: string | null } = {
      ...validated,
    };

    if (validated.package_type !== undefined || validated.album_urls !== undefined) {
      const { data: current, error: currentError } = await this.client
        .from('weddings')
        .select('package_type, album_urls')
        .eq('id', id)
        .maybeSingle();

      if (currentError) {
        return { data: null, error: `Không thể kiểm tra gói dịch vụ hiện tại: ${currentError.message}` };
      }

      if (!current) {
        return { data: null, error: 'Không tìm thấy hồ sơ đám cưới tương ứng.' };
      }

      const nextPackageType = validated.package_type ?? current.package_type;
      const nextAlbumUrls = validated.album_urls ?? current.album_urls ?? [];
      const albumCheck = validateAlbumCountForPackage(nextPackageType, nextAlbumUrls.length);
      if (!albumCheck.valid) {
        return { data: null, error: albumCheck.error };
      }

      if (validated.package_type !== undefined && validated.package_type !== current.package_type) {
        updatePayload.expires_at = calculatePackageExpiresAt(nextPackageType);
      }
    }

    if (validated.status === 'published') {
      updatePayload.published_at = new Date().toISOString();
    }

    const { data, error } = await this.client
      .from('weddings')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể cập nhật hồ sơ đám cưới: ${error.message}` };
    }

    return { data: stripPasscode(data), error: null };
  }

  /**
   * Cho phép chủ thiệp dùng mã bảo mật để tự cập nhật thông tin đám cưới.
   */
  async updateWeddingWithPasscode(
    weddingId: string,
    passcode: string,
    input: UpdateWeddingInput,
  ): Promise<ServiceResult<PublicWeddingRecord>> {
    const authResult = await this.verifyPasscode(weddingId, passcode);
    if (authResult.error) {
      return { data: null, error: authResult.error };
    }
    if (!authResult.data) {
      return { data: null, error: 'Mã bảo mật quản lý thiệp không chính xác.' };
    }

    return this.updateWedding(weddingId, input);
  }

  /**
   * Bật hoặc tắt trạng thái hiển thị công khai của thiệp cưới bằng mã bảo mật.
   */
  async toggleActiveStatus(
    weddingId: string,
    passcode: string,
    isActive: boolean,
  ): Promise<ServiceResult<PublicWeddingRecord>> {
    return this.updateWeddingWithPasscode(weddingId, passcode, { is_active: isActive });
  }

  /**
   * Chuyển đổi mẫu thiệp cho đám cưới hiện có mà không làm mất nội dung cặp đôi đã nhập.
   */
  async switchTemplate(
    weddingId: string,
    newTemplateId: string,
  ): Promise<ServiceResult<PublicWeddingRecord>> {
    const { data: template, error: templateError } = await this.client
      .from('templates')
      .select('id, status, render_mode, config')
      .eq('id', newTemplateId)
      .maybeSingle();

    if (templateError) {
      return { data: null, error: `Không thể kiểm tra mẫu thiệp mới: ${templateError.message}` };
    }

    if (!template || template.status !== 'published') {
      return { data: null, error: 'Mẫu thiệp được chọn không tồn tại hoặc đã ngừng cung cấp.' };
    }

    const nextSnapshot =
      template.render_mode === 'ai_dynamic'
        ? JSON.parse(JSON.stringify(template.config ?? {}))
        : null;

    const { data, error } = await this.client
      .from('weddings')
      .update({
        template_id: newTemplateId,
        template_config_snapshot: nextSnapshot,
      })
      .eq('id', weddingId)
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể đổi mẫu thiệp: ${error.message}` };
    }

    return { data: stripPasscode(data), error: null };
  }

  /**
   * Cập nhật vòng đời trạng thái của thiệp (Bản nháp / Phát hành / Lưu trữ).
   */
  async updateStatus(
    weddingId: string,
    status: WeddingStatus,
  ): Promise<ServiceResult<PublicWeddingRecord>> {
    return this.updateWedding(weddingId, { status });
  }
}
