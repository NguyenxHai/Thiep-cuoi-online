import {
  calculatePackageExpiresAt,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
  validateAlbumCountForPackage,
} from '../config/pricing-packages.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateRecord } from '../types/template.types.js';
import type {
  AlbumPhoto,
  CreateWeddingInput,
  PublicWeddingRecord,
  PublicWeddingWithTemplate,
  UpdateWeddingInput,
  WeddingCustomConfig,
  WeddingRecord,
  WeddingStatus,
} from '../types/wedding.types.js';
import { timingSafeCompareStrings } from '../security/timing-safe.js';
import {
  isValidWeddingSlug,
  validateCreateWeddingInput,
  validateUpdateWeddingInput,
} from '../validators/wedding.validator.js';
import { resolveTemplateStatusFromRow, TemplateRepository } from './template.repository.js';

const PUBLIC_WEDDING_COLUMNS =
  'id, slug, template_id, package_type, is_active, status, groom_info, bride_info, groom_event, bride_event, cover_image_url, og_image_url, album_urls, music_url, music_title, love_story, timeline, bank_info, custom_config, template_config_snapshot, published_at, expires_at, created_at, updated_at';

const CORE_PUBLIC_WEDDING_COLUMNS =
  'id, slug, template_id, package_type, is_active, status, groom_info, bride_info, groom_event, bride_event, cover_image_url, og_image_url, album_urls, music_url, music_title, love_story, timeline, bank_info, custom_config, published_at, expires_at, created_at, updated_at';

function extractMissingColumnName(message: string | undefined): string | null {
  if (!message) {
    return null;
  }
  const postgrestMatch = message.match(/Could not find the '([^']+)' column/i);
  if (postgrestMatch?.[1]) {
    return postgrestMatch[1];
  }
  const postgresMatch = message.match(
    /column (?:"([^"]+)"|[a-z0-9_]+\.([a-z0-9_]+))(?:\s+of relation "[^"]+")?\s+does not exist/i,
  );
  return postgresMatch?.[1] ?? postgresMatch?.[2] ?? null;
}

function isMissingPricingEnumError(error: { code?: string; message?: string } | null): boolean {
  if (!error) {
    return false;
  }
  const msg = error.message || '';
  return (
    error.code === '22P02' ||
    msg.includes('pricing_package') ||
    /invalid input value for enum/i.test(msg)
  );
}

interface RawPublicWeddingWithTemplate extends PublicWeddingRecord {
  template: TemplateRecord | TemplateRecord[] | null;
}

function normalizeWeddingWithTemplate(
  raw: RawPublicWeddingWithTemplate,
): PublicWeddingWithTemplate | null {
  const rawTemplate = Array.isArray(raw.template) ? raw.template[0] : raw.template;
  if (!rawTemplate) {
    return null;
  }

  const resolvedStatus = resolveTemplateStatusFromRow(
    rawTemplate as unknown as {
      status?: unknown;
      is_active?: unknown;
      default_config?: Record<string, unknown> | null;
    },
  );

  // Cho phép render thiệp với cả mẫu đang mở bán (published) và mẫu đã ngừng bán (archived), chặn mẫu nháp (draft)
  if (resolvedStatus !== 'published' && resolvedStatus !== 'archived') {
    return null;
  }

  return {
    ...raw,
    template: {
      ...rawTemplate,
      status: resolvedStatus,
    },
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

    const buildQuery = (columns: string) => {
      let query = this.client
        .from('weddings')
        .select(`${columns}, template:templates(*)`)
        .eq('slug', slug);

      if (onlyActive) {
        query = query.eq('is_active', true);
      }

      if (allowedStatuses.length > 0) {
        query = query.in('status', allowedStatuses);
      }

      return query.maybeSingle();
    };

    let { data, error } = await buildQuery(PUBLIC_WEDDING_COLUMNS);
    if (error && extractMissingColumnName(error.message)) {
      ({ data, error } = await buildQuery(CORE_PUBLIC_WEDDING_COLUMNS));
    }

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
    let { data, error } = await this.client
      .from('weddings')
      .select(`${PUBLIC_WEDDING_COLUMNS}, template:templates(*)`)
      .eq('id', id)
      .maybeSingle();

    if (error && extractMissingColumnName(error.message)) {
      ({ data, error } = await this.client
        .from('weddings')
        .select(`${CORE_PUBLIC_WEDDING_COLUMNS}, template:templates(*)`)
        .eq('id', id)
        .maybeSingle());
    }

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

    return {
      data: timingSafeCompareStrings(data.passcode.trim(), normalizedPasscode),
      error: null,
    };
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

    const requestedPackageType = validated.package_type ?? 'basic';
    const effectivePackageType = resolveEffectiveWeddingPackageType(
      requestedPackageType,
      validated.custom_config,
    );
    const nextCustomConfig: WeddingCustomConfig = {
      ...(validated.custom_config ?? {}),
      ...(effectivePackageType === 'vip' ? { package_tier_override: 'vip' as const } : {}),
    };

    const albumUrls = validated.album_urls ?? [];
    const albumCheck = validateAlbumCountForPackage(
      effectivePackageType,
      albumUrls.length,
      nextCustomConfig,
    );
    if (!albumCheck.valid) {
      return { data: null, error: albumCheck.error };
    }

    const now = new Date();
    const publishedAt = validated.status === 'published' ? now.toISOString() : null;
    const expiresAt = calculatePackageExpiresAt(effectivePackageType, now);

    const insertPayload: Record<string, unknown> = {
      ...validated,
      custom_config: nextCustomConfig,
      package_type: effectivePackageType,
      published_at: publishedAt,
      expires_at: expiresAt,
    };

    let lastError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const res = await this.client
        .from('weddings')
        .insert(insertPayload as never)
        .select('*')
        .single();

      if (!res.error && res.data) {
        return { data: stripPasscode(res.data), error: null };
      }

      lastError = res.error;
      const missingCol = extractMissingColumnName(res.error?.message);
      if (missingCol && missingCol in insertPayload) {
        delete insertPayload[missingCol];
        continue;
      }

      if (effectivePackageType === 'vip' && isMissingPricingEnumError(res.error)) {
        if (albumUrls.length > 30) {
          return {
            data: null,
            error:
              'Gói Premium cho phép trên 30 ảnh nhưng hệ thống lưu trữ cần chạy thêm tệp cập nhật 024_add_vip_799k_and_video.sql trước.',
          };
        }
        insertPayload.package_type = 'premium';
        continue;
      }

      break;
    }

    return {
      data: null,
      error: `Không thể tạo hồ sơ đám cưới: ${lastError?.message ?? 'Lỗi không xác định'}`,
    };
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

    const updatePayload: Record<string, unknown> = {
      ...validated,
    };

    let nextEffectivePackageType = validated.package_type;
    let nextAlbumCount = validated.album_urls?.length ?? 0;

    if (
      validated.package_type !== undefined ||
      validated.album_urls !== undefined ||
      validated.custom_config !== undefined
    ) {
      const { data: current, error: currentError } = await this.client
        .from('weddings')
        .select('package_type, album_urls, custom_config')
        .eq('id', id)
        .maybeSingle();

      if (currentError) {
        return {
          data: null,
          error: `Không thể kiểm tra gói dịch vụ hiện tại: ${currentError.message}`,
        };
      }

      if (!current) {
        return { data: null, error: 'Không tìm thấy hồ sơ đám cưới tương ứng.' };
      }

      const mergedCustomConfig: WeddingCustomConfig = {
        ...(current.custom_config ?? {}),
        ...(validated.custom_config ?? {}),
      };

      const rawNextPackage = validated.package_type ?? current.package_type;
      nextEffectivePackageType =
        validated.package_type && validated.package_type !== 'vip'
          ? validated.package_type
          : resolveEffectiveWeddingPackageType(rawNextPackage, mergedCustomConfig);

      if (nextEffectivePackageType === 'vip') {
        mergedCustomConfig.package_tier_override = 'vip';
      } else if (validated.package_type !== undefined) {
        delete mergedCustomConfig.package_tier_override;
      }

      const nextAlbumUrls = validated.album_urls ?? current.album_urls ?? [];
      nextAlbumCount = nextAlbumUrls.length;
      const albumCheck = validateAlbumCountForPackage(
        nextEffectivePackageType,
        nextAlbumCount,
        mergedCustomConfig,
      );
      if (!albumCheck.valid) {
        return { data: null, error: albumCheck.error };
      }

      updatePayload.custom_config = mergedCustomConfig;
      if (validated.package_type !== undefined) {
        updatePayload.package_type = nextEffectivePackageType;
        updatePayload.expires_at = calculatePackageExpiresAt(nextEffectivePackageType);
      }
    }

    if (validated.status === 'published') {
      updatePayload.published_at = new Date().toISOString();
    }

    let lastError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const res = await this.client
        .from('weddings')
        .update(updatePayload as never)
        .eq('id', id)
        .select('*')
        .single();

      if (!res.error && res.data) {
        return { data: stripPasscode(res.data), error: null };
      }

      lastError = res.error;
      const missingCol = extractMissingColumnName(res.error?.message);
      if (missingCol && missingCol in updatePayload) {
        delete updatePayload[missingCol];
        continue;
      }

      if (nextEffectivePackageType === 'vip' && isMissingPricingEnumError(res.error)) {
        if (nextAlbumCount > 30) {
          return {
            data: null,
            error:
              'Gói Premium cho phép trên 30 ảnh; vui lòng chạy tệp cập nhật 024_add_vip_799k_and_video.sql trong Supabase SQL Editor trước khi lưu hơn 30 ảnh.',
          };
        }
        updatePayload.package_type = 'premium';
        continue;
      }

      if (
        nextEffectivePackageType === 'vip' &&
        res.error?.message?.includes('chk_weddings_premium_max_30_photos')
      ) {
        return {
          data: null,
          error:
            'Gói Premium hỗ trợ ảnh tùy chọn không giới hạn; vui lòng chạy tệp 024_add_vip_799k_and_video.sql trong Supabase SQL Editor để mở hạn mức trên 30 ảnh.',
        };
      }

      break;
    }

    return {
      data: null,
      error: `Không thể cập nhật hồ sơ đám cưới: ${lastError?.message ?? 'Lỗi không xác định'}`,
    };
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
    const templateRepo = new TemplateRepository(this.client);
    const { data: template, error: templateError } = await templateRepo.getTemplateById(newTemplateId);

    if (templateError && !template) {
      return { data: null, error: 'Mẫu thiệp được chọn không tồn tại hoặc đã ngừng cung cấp.' };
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

  /**
   * Xóa vĩnh viễn hồ sơ đám cưới khỏi cơ sở dữ liệu và trả về danh sách tệp đính kèm để dọn lưu trữ.
   */
  async deleteWedding(id: string): Promise<
    ServiceResult<{
      id: string;
      slug: string;
      cover_image_url: string | null;
      album_urls: AlbumPhoto[];
      og_image_url: string | null;
      custom_config?: WeddingCustomConfig;
    }>
  > {
    const { data: existing, error: fetchError } = await this.client
      .from('weddings')
      .select('id, slug, cover_image_url, album_urls, og_image_url, custom_config')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      return { data: null, error: `Không thể tra cứu thiệp cần xóa: ${fetchError.message}` };
    }

    if (!existing) {
      return { data: null, error: 'Không tìm thấy hồ sơ thiệp cưới cần xóa.' };
    }

    const { error: deleteError } = await this.client.from('weddings').delete().eq('id', id);
    if (deleteError) {
      return { data: null, error: `Không thể xóa thiệp cưới: ${deleteError.message}` };
    }

    return {
      data: {
        id: existing.id,
        slug: existing.slug,
        cover_image_url: existing.cover_image_url ?? null,
        album_urls: Array.isArray(existing.album_urls) ? (existing.album_urls as AlbumPhoto[]) : [],
        og_image_url: existing.og_image_url ?? null,
        custom_config: (existing.custom_config as WeddingCustomConfig | undefined) ?? undefined,
      },
      error: null,
    };
  }
}
