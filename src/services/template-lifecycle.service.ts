import type { TypedSupabaseClient } from '../config/supabase-client.js';
import {
  cloneMockTemplateAsDraft,
  countMockWeddingsByTemplateId,
  getMockTemplateById,
  listMockTemplates,
  updateMockTemplateRecord,
} from '../data/mock-admin-store.js';
import { TemplateRepository, type UpdateTemplateInput } from '../repositories/template.repository.js';
import { promoteTemplateAssetsOnPublish } from '../storage/supabase-storage.service.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateDynamicConfig, TemplateRecord } from '../types/template.types.js';
import {
  type ContrastWarning,
  validateStrictAiConfig,
} from '../validators/ai-template.validator.js';

function isNonEmptyConfigObject(config: unknown): config is TemplateDynamicConfig {
  return (
    config !== null &&
    typeof config === 'object' &&
    !Array.isArray(config) &&
    Object.keys(config).length > 0
  );
}

/**
 * Chụp cứng cấu hình tại thời điểm tạo thiệp cho mẫu cấu hình động để tránh biến dạng thiệp cũ.
 * Trả về null đối với mẫu dựng sẵn (static).
 */
export function buildTemplateConfigSnapshot(
  template: Pick<TemplateRecord, 'render_mode' | 'config'> | null | undefined,
): TemplateDynamicConfig | null {
  if (!template || template.render_mode !== 'ai_dynamic') {
    return null;
  }

  return JSON.parse(JSON.stringify(template.config ?? {})) as TemplateDynamicConfig;
}

/**
 * Kiểm tra quy tắc bảo vệ cấu hình mẫu động trước khi cho phép lưu trực tiếp:
 * - Bỏ cơ chế draft_config ghi đè.
 * - Nếu mẫu động đã có ít nhất 1 thiệp cưới tham chiếu tới thì khóa sửa trực tiếp config,
 *   buộc phải nhân bản ra bản nháp mới.
 * - Nếu mẫu động chuyển sang trạng thái mở bán công khai thì cấu hình không được rỗng.
 */
export function validateTemplateMutationGuard(
  existing: TemplateRecord,
  patch: UpdateTemplateInput,
  referencedWeddingCount: number,
): {
  allowed: boolean;
  error: string | null;
  normalizedConfig?: TemplateDynamicConfig;
  warnings: ContrastWarning[];
} {
  const isMutatingDynamicConfig =
    patch.config !== undefined ||
    patch.background_path !== undefined ||
    patch.schema_version !== undefined ||
    (patch.render_mode !== undefined && patch.render_mode !== existing.render_mode);

  if (existing.render_mode === 'ai_dynamic' && referencedWeddingCount > 0 && isMutatingDynamicConfig) {
    return {
      allowed: false,
      error: `Mẫu này đã có ${referencedWeddingCount} thiệp cưới đang sử dụng. Không thể sửa trực tiếp cấu hình để tránh làm biến dạng thiệp cũ; vui lòng bấm Nhân bản thành bản nháp mới để chỉnh sửa.`,
      warnings: [],
    };
  }

  const nextRenderMode = patch.render_mode ?? existing.render_mode;
  const nextStatus = patch.status ?? existing.status;
  const nextConfig = patch.config ?? existing.config;

  if (nextRenderMode === 'ai_dynamic') {
    const shouldStrictValidate = nextStatus === 'published' || isNonEmptyConfigObject(nextConfig);

    if (nextStatus === 'published' && !isNonEmptyConfigObject(nextConfig)) {
      return {
        allowed: false,
        error: 'Mẫu cấu hình động cần hoàn thiện cấu hình trước khi chuyển sang trạng thái mở bán.',
        warnings: [],
      };
    }

    if (shouldStrictValidate) {
      const strictResult = validateStrictAiConfig(nextConfig);
      if (!strictResult.success || !strictResult.data) {
        return {
          allowed: false,
          error: strictResult.error || 'Cấu hình mẫu động không hợp lệ.',
          warnings: [],
        };
      }
      return {
        allowed: true,
        error: null,
        normalizedConfig: strictResult.data,
        warnings: strictResult.warnings,
      };
    }
  }

  return { allowed: true, error: null, warnings: [] };
}

function generateClonedTemplateSlug(baseSlug: string, existingSlugs: string[]): string {
  const taken = new Set(existingSlugs.map((slug) => slug.trim().toLowerCase()));
  const root = `${baseSlug}-ban-sao`;
  if (!taken.has(root)) {
    return root;
  }

  let suffix = 2;
  while (taken.has(`${root}-${suffix}`)) {
    suffix += 1;
  }
  return `${root}-${suffix}`;
}

/**
 * Dịch vụ quản lý vòng đời mẫu thiệp (cập nhật an toàn, khóa sửa cấu hình khi đã có thiệp tham chiếu và nhân bản bản nháp).
 */
export class TemplateLifecycleService {
  constructor(private readonly client: TypedSupabaseClient | null = null) {}

  async updateTemplateSafely(
    id: string,
    patch: UpdateTemplateInput,
  ): Promise<ServiceResult<TemplateRecord> & { warnings?: ContrastWarning[] }> {
    if (this.client) {
      const repo = new TemplateRepository(this.client);
      const existingRes = await repo.getTemplateById(id);
      if (existingRes.error || !existingRes.data) {
        return { data: null, error: existingRes.error ?? 'Không tìm thấy mẫu thiệp cần cập nhật.' };
      }

      const countRes = await repo.countReferencedWeddings(id);
      if (countRes.error || countRes.data === null) {
        return { data: null, error: countRes.error ?? 'Không thể kiểm tra danh sách thiệp liên quan.' };
      }

      const guard = validateTemplateMutationGuard(existingRes.data, patch, countRes.data);
      if (!guard.allowed) {
        return { data: null, error: guard.error, warnings: guard.warnings };
      }

      let preparedPatch: UpdateTemplateInput = {
        ...patch,
        ...(guard.normalizedConfig ? { config: guard.normalizedConfig } : {}),
      };
      const targetStatus = patch.status ?? existingRes.data.status;
      if (targetStatus === 'published') {
        try {
          const promoted = await promoteTemplateAssetsOnPublish(
            patch.slug ?? existingRes.data.slug,
            patch.background_path !== undefined
              ? patch.background_path
              : existingRes.data.background_path,
            preparedPatch.config ?? existingRes.data.config,
          );
          preparedPatch = {
            ...preparedPatch,
            background_path: promoted.background_path,
            ...(preparedPatch.config !== undefined ||
            Object.keys(promoted.config).length > 0
              ? { config: promoted.config }
              : {}),
          };
        } catch (err) {
          return {
            data: null,
            error:
              err instanceof Error
                ? err.message
                : 'Không thể di chuyển tệp nền mẫu sang thư mục xuất bản.',
          };
        }
      }

      const saved = await repo.updateTemplate(id, preparedPatch);
      return { ...saved, warnings: guard.warnings };
    }

    const localExisting = getMockTemplateById(id);
    if (!localExisting) {
      return { data: null, error: 'Không tìm thấy mẫu thiệp cần cập nhật.' };
    }

    const referencedCount = countMockWeddingsByTemplateId(id);
    const guard = validateTemplateMutationGuard(localExisting, patch, referencedCount);
    if (!guard.allowed) {
      return { data: null, error: guard.error, warnings: guard.warnings };
    }

    let preparedLocalPatch: UpdateTemplateInput = {
      ...patch,
      ...(guard.normalizedConfig ? { config: guard.normalizedConfig } : {}),
    };
    const targetLocalStatus = patch.status ?? localExisting.status;
    if (targetLocalStatus === 'published') {
      try {
        const promoted = await promoteTemplateAssetsOnPublish(
          patch.slug ?? localExisting.slug,
          patch.background_path !== undefined
            ? patch.background_path
            : localExisting.background_path,
          preparedLocalPatch.config ?? localExisting.config,
        );
        preparedLocalPatch = {
          ...preparedLocalPatch,
          background_path: promoted.background_path,
          ...(preparedLocalPatch.config !== undefined ||
          Object.keys(promoted.config).length > 0
            ? { config: promoted.config }
            : {}),
        };
      } catch (err) {
        return {
          data: null,
          error:
            err instanceof Error
              ? err.message
              : 'Không thể di chuyển tệp nền mẫu sang thư mục xuất bản.',
        };
      }
    }

    const updated = updateMockTemplateRecord(id, preparedLocalPatch);
    if (!updated) {
      return { data: null, error: 'Không tìm thấy mẫu thiệp cần cập nhật.' };
    }
    return { data: updated, error: null, warnings: guard.warnings };
  }

  async cloneTemplateAsDraft(sourceId: string): Promise<ServiceResult<TemplateRecord>> {
    if (this.client) {
      const repo = new TemplateRepository(this.client);
      const sourceRes = await repo.getTemplateById(sourceId);
      if (sourceRes.error || !sourceRes.data) {
        return { data: null, error: sourceRes.error ?? 'Không tìm thấy mẫu thiệp gốc để nhân bản.' };
      }

      const listRes = await repo.listTemplates({ only_published: false });
      const existingSlugs = (listRes.data ?? []).map((item) => item.slug);
      const nextSlug = generateClonedTemplateSlug(sourceRes.data.slug, existingSlugs);
      const nextName = `${sourceRes.data.name} (Bản sao)`;

      return repo.createTemplate({
        name: nextName,
        slug: nextSlug,
        description: sourceRes.data.description,
        thumbnail_url: sourceRes.data.thumbnail_url,
        demo_url: `/phuong-huan-wedding?template=${nextSlug}`,
        style_category: sourceRes.data.style_category,
        default_config: { ...sourceRes.data.default_config },
        status: 'draft',
        render_mode: sourceRes.data.render_mode,
        schema_version: sourceRes.data.schema_version,
        config: JSON.parse(JSON.stringify(sourceRes.data.config ?? {})),
        background_path: sourceRes.data.background_path,
        sort_order: sourceRes.data.sort_order + 1,
      });
    }

    const localSource = getMockTemplateById(sourceId);
    if (!localSource) {
      return { data: null, error: 'Không tìm thấy mẫu thiệp gốc để nhân bản.' };
    }

    const existingSlugs = listMockTemplates(false).map((item) => item.slug);
    const nextSlug = generateClonedTemplateSlug(localSource.slug, existingSlugs);
    const nextName = `${localSource.name} (Bản sao)`;

    const cloned = cloneMockTemplateAsDraft(sourceId, nextSlug, nextName);
    if (!cloned) {
      return { data: null, error: 'Không thể nhân bản mẫu thiệp.' };
    }
    return { data: cloned, error: null };
  }
}
