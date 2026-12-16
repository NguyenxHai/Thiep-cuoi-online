import type { TypedSupabaseClient } from '../config/supabase-client.js';
import {
  cloneMockTemplateAsDraft,
  countMockWeddingsByTemplateId,
  deleteMockTemplateRecord,
  getMockTemplateById,
  listMockTemplates,
  updateMockTemplateRecord,
} from '../data/mock-admin-store.js';
import { TemplateRepository, type UpdateTemplateInput } from '../repositories/template.repository.js';
import { sanitizeTemplateSvgStrict } from '../security/svg-sanitizer.js';
import {
  deleteTemplateBackgroundAssetSafely,
  promoteTemplateAssetsOnPublish,
  TEMPLATE_DRAFT_PREFIX,
  TEMPLATE_PUBLISHED_PREFIX,
  validateDeletableTemplateBackgroundPath,
  validateSafeTemplateBackgroundPath,
} from '../storage/supabase-storage.service.js';
import type { AiDynamicTemplateConfig } from '../types/ai-template.types.js';
import type { ServiceResult } from '../types/common.types.js';
import type { TemplateDynamicConfig, TemplateRecord, TemplateStatus } from '../types/template.types.js';
import {
  type ContrastWarning,
  validateStrictAiConfig,
} from '../validators/ai-template.validator.js';

function isNonEmptyConfigObject(config: unknown): config is AiDynamicTemplateConfig {
  return (
    config !== null &&
    typeof config === 'object' &&
    !Array.isArray(config) &&
    Object.keys(config).length > 0
  );
}

function isUsableThumbnailUrl(raw: string | null | undefined): boolean {
  const val = raw?.trim() || '';
  if (!val) {
    return false;
  }
  return (
    /^https?:\/\/.+/i.test(val) ||
    (val.startsWith('/') && !val.startsWith('//')) ||
    val.startsWith('templates/')
  );
}

/**
 * Làm sạch chuỗi SVG trang trí qua DOMPurify và kiểm duyệt chặt toàn bộ ai_config (Schema + SVG + Tương phản)
 * trước khi cho phép ghi xuống kho dữ liệu.
 */
export function sanitizeAndValidateAiTemplatePayload(rawConfig: unknown): {
  ok: boolean;
  config: TemplateDynamicConfig | null;
  error: string | null;
  warnings: ContrastWarning[];
} {
  if (rawConfig === null || typeof rawConfig !== 'object' || Array.isArray(rawConfig)) {
    return {
      ok: false,
      config: null,
      error: 'Cấu hình thiết kế mẫu (ai_config) phải là một đối tượng hợp lệ.',
      warnings: [],
    };
  }

  const candidate = { ...(rawConfig as Record<string, unknown>) };
  if (typeof candidate.decorativeSvg === 'string' && candidate.decorativeSvg.trim() !== '') {
    const svgCheck = sanitizeTemplateSvgStrict(candidate.decorativeSvg);
    if (!svgCheck.ok) {
      return {
        ok: false,
        config: null,
        error: `Họa tiết SVG trang trí không đạt chuẩn bảo mật: ${svgCheck.error}`,
        warnings: [],
      };
    }
    candidate.decorativeSvg = svgCheck.svg;
  }

  const strictResult = validateStrictAiConfig(candidate);
  if (!strictResult.success || !strictResult.data) {
    return {
      ok: false,
      config: null,
      error: strictResult.error || 'Cấu hình mẫu động không hợp lệ.',
      warnings: [],
    };
  }

  return {
    ok: true,
    config: strictResult.data,
    error: null,
    warnings: strictResult.warnings,
  };
}

/**
 * Xác định có cần làm mới bộ nhớ đệm công khai hay không:
 * - Bỏ qua hoàn toàn khi chỉ tạo/cập nhật bản nháp (draft -> draft).
 * - Chỉ làm mới khi liên quan tới trạng thái published (draft -> published, published -> archived, hoặc cập nhật mẫu đang published).
 */
export function shouldRevalidatePublicTemplateCache(
  previousStatus: TemplateStatus | null | undefined,
  nextStatus: TemplateStatus,
): boolean {
  return previousStatus === 'published' || nextStatus === 'published';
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
 * - Nếu mẫu đã có ít nhất 1 thiệp cưới tham chiếu tới thì khóa sửa trực tiếp cấu hình đang chạy,
 *   buộc phải nhân bản ra bản nháp mới.
 * - Làm sạch SVG qua DOMPurify và chạy Strict Validator với mọi ai_config gửi lên.
 * - Khi chuyển sang trạng thái published: kiểm tra đủ slug, thumbnail_url, background_path (với mẫu AI) và ai_config hợp lệ.
 */
export function validateTemplateMutationGuard(
  existing: TemplateRecord,
  patch: UpdateTemplateInput,
  referencedWeddingCount: number,
  options: { slugAlreadyExists?: boolean } = {},
): {
  allowed: boolean;
  requiresClone?: boolean;
  error: string | null;
  normalizedConfig?: TemplateDynamicConfig;
  warnings: ContrastWarning[];
} {
  const isMutatingDynamicConfig =
    patch.config !== undefined ||
    patch.background_path !== undefined ||
    patch.schema_version !== undefined ||
    (patch.render_mode !== undefined && patch.render_mode !== existing.render_mode) ||
    (patch.slug !== undefined && patch.slug.trim().toLowerCase() !== existing.slug);

  if (
    referencedWeddingCount > 0 &&
    isMutatingDynamicConfig &&
    (existing.render_mode === 'ai_dynamic' || patch.config !== undefined)
  ) {
    return {
      allowed: false,
      requiresClone: true,
      error: `Mẫu này đã có ${referencedWeddingCount} thiệp cưới đang sử dụng. Không thể sửa trực tiếp cấu hình đang chạy để tránh làm biến dạng thiệp cũ; vui lòng dùng luồng Nhân bản (Clone) thành bản nháp mới để chỉnh sửa.`,
      warnings: [],
    };
  }

  const nextSlug = (patch.slug ?? existing.slug).trim().toLowerCase();
  const nextThumbnailUrl =
    patch.thumbnail_url !== undefined ? patch.thumbnail_url : existing.thumbnail_url;
  const nextBackgroundPath =
    patch.background_path !== undefined ? patch.background_path : existing.background_path;
  const nextRenderMode = patch.render_mode ?? existing.render_mode;
  const nextStatus = patch.status ?? existing.status;
  const nextConfig = patch.config ?? existing.config;

  if (options.slugAlreadyExists) {
    return {
      allowed: false,
      error: `Đường dẫn mẫu "${nextSlug}" đã tồn tại. Vui lòng chọn đường dẫn khác.`,
      warnings: [],
    };
  }

  if (nextStatus === 'published') {
    if (!nextSlug || nextSlug.length < 2) {
      return {
        allowed: false,
        error: 'Mẫu thiệp cần có đường dẫn (slug) hợp lệ trước khi xuất bản.',
        warnings: [],
      };
    }

    if (!isUsableThumbnailUrl(nextThumbnailUrl)) {
      return {
        allowed: false,
        error: 'Mẫu thiệp cần có ảnh thu nhỏ (thumbnail_url) hợp lệ trước khi xuất bản.',
        warnings: [],
      };
    }
  }

  if (nextRenderMode === 'ai_dynamic') {
    const effectiveBackgroundPath =
      nextBackgroundPath?.trim() ||
      (isNonEmptyConfigObject(nextConfig) ? nextConfig.backgroundLayers?.coverLayerPath ?? null : null);

    if (nextStatus === 'published') {
      if (!effectiveBackgroundPath) {
        return {
          allowed: false,
          error: 'Mẫu cấu hình động cần có ảnh nền (background_path) hợp lệ trước khi xuất bản.',
          warnings: [],
        };
      }

      const bgCheck = validateSafeTemplateBackgroundPath(effectiveBackgroundPath);
      if (!bgCheck.ok) {
        return {
          allowed: false,
          error: bgCheck.error,
          warnings: [],
        };
      }
    } else if (patch.background_path && patch.background_path.trim() !== '') {
      const bgCheck = validateSafeTemplateBackgroundPath(patch.background_path);
      if (!bgCheck.ok) {
        return {
          allowed: false,
          error: bgCheck.error,
          warnings: [],
        };
      }
    }

    const shouldStrictValidate =
      nextStatus === 'published' ||
      patch.config !== undefined ||
      isNonEmptyConfigObject(nextConfig);

    if (nextStatus === 'published' && !isNonEmptyConfigObject(nextConfig)) {
      return {
        allowed: false,
        error: 'Mẫu cấu hình động cần hoàn thiện cấu hình (ai_config) hợp lệ trước khi xuất bản.',
        warnings: [],
      };
    }

    if (shouldStrictValidate) {
      if (patch.config !== undefined && !isNonEmptyConfigObject(nextConfig) && nextStatus !== 'draft') {
        return {
          allowed: false,
          error: 'Cấu hình mẫu động (ai_config) không được để trống.',
          warnings: [],
        };
      }

      if (isNonEmptyConfigObject(nextConfig) || nextStatus === 'published') {
        const sanitizedRes = sanitizeAndValidateAiTemplatePayload(nextConfig);
        if (!sanitizedRes.ok || !sanitizedRes.config) {
          return {
            allowed: false,
            error: sanitizedRes.error || 'Cấu hình mẫu động không hợp lệ.',
            warnings: [],
          };
        }

        if (nextStatus === 'published') {
          const criticalContrast = sanitizedRes.warnings.find((w) => w.requiredRatio >= 4.5);
          if (criticalContrast) {
            return {
              allowed: false,
              error: `Độ tương phản màu sắc chưa đạt chuẩn để đăng lên cửa hàng: ${criticalContrast.message}`,
              warnings: sanitizedRes.warnings,
            };
          }
        }

        return {
          allowed: true,
          error: null,
          normalizedConfig: sanitizedRes.config,
          warnings: sanitizedRes.warnings,
        };
      }
    }
  } else if (patch.config !== undefined && isNonEmptyConfigObject(patch.config)) {
    // Nếu gửi kèm ai_config dù ở chế độ nào vẫn bắt buộc làm sạch SVG và kiểm duyệt chặt
    const sanitizedRes = sanitizeAndValidateAiTemplatePayload(patch.config);
    if (!sanitizedRes.ok || !sanitizedRes.config) {
      return {
        allowed: false,
        error: sanitizedRes.error || 'Cấu hình thiết kế mẫu không hợp lệ.',
        warnings: [],
      };
    }
    return {
      allowed: true,
      error: null,
      normalizedConfig: sanitizedRes.config,
      warnings: sanitizedRes.warnings,
    };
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

function syncBackgroundPathIntoDynamicConfig(
  existingConfig: TemplateRecord['config'],
  normalizedConfig: TemplateDynamicConfig | undefined,
  wasExplicitConfigPatch: boolean,
  nextBackgroundPath: string | null | undefined,
): TemplateDynamicConfig | undefined {
  const baseConfig = normalizedConfig ?? existingConfig;
  if (wasExplicitConfigPatch || nextBackgroundPath === undefined) {
    return normalizedConfig;
  }
  if (!isNonEmptyConfigObject(baseConfig)) {
    return normalizedConfig;
  }

  return {
    ...baseConfig,
    backgroundLayers: {
      ...(baseConfig.backgroundLayers ?? {}),
      coverLayerPath:
        nextBackgroundPath && nextBackgroundPath.startsWith('templates/')
          ? (nextBackgroundPath as NonNullable<AiDynamicTemplateConfig['backgroundLayers']>['coverLayerPath'])
          : null,
    },
  };
}

function isSameAssetMovedOnPublish(oldPath: string, newPath: string): boolean {
  if (
    !oldPath.startsWith(TEMPLATE_DRAFT_PREFIX) ||
    !newPath.startsWith(TEMPLATE_PUBLISHED_PREFIX)
  ) {
    return false;
  }
  const oldFile = oldPath.split('/').pop();
  const newFile = newPath.split('/').pop();
  return Boolean(oldFile && newFile && oldFile === newFile);
}

/**
 * Dọn sạch ảnh phông nền cũ sau khi mẫu đã lưu background_path mới thành công:
 * - Chặn xóa nếu bất kỳ dòng mẫu nào trong bảng templates vẫn đang tham chiếu tới đường dẫn cũ.
 * - Chỉ xóa các tệp thuộc tiền tố thư mục ảnh nền mẫu hợp lệ.
 * - Nếu quá trình xóa gặp lỗi chỉ ghi log cảnh báo, tuyệt đối không làm thất bại hoặc hoàn tác thao tác lưu mẫu.
 */
export async function cleanupUnusedOldTemplateBackground(
  options: {
    oldBackgroundPath: string | null | undefined;
    newBackgroundPath: string | null | undefined;
    countReferences: (pathToCheck: string) => Promise<number | null>;
  },
  deleteAsset: (pathToDelete: string) => Promise<boolean> = (p) =>
    deleteTemplateBackgroundAssetSafely(p, { allowPublished: true }),
): Promise<{ attempted: boolean; deleted: boolean; warning: string | null }> {
  const cleanOld = options.oldBackgroundPath?.trim().replace(/^\/+/, '') ?? '';
  const cleanNew = options.newBackgroundPath?.trim().replace(/^\/+/, '') ?? '';

  if (!cleanOld || cleanOld === cleanNew || isSameAssetMovedOnPublish(cleanOld, cleanNew)) {
    return { attempted: false, deleted: false, warning: null };
  }

  const deletableCheck = validateDeletableTemplateBackgroundPath(cleanOld, {
    allowPublished: true,
  });
  if (!deletableCheck.ok) {
    return { attempted: false, deleted: false, warning: deletableCheck.error };
  }

  let referenceCount: number | null = null;
  try {
    referenceCount = await options.countReferences(deletableCheck.path);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Lỗi kiểm tra tham chiếu tệp ảnh nền cũ.';
    console.warn(`[template-bg-cleanup] Bỏ qua xóa "${deletableCheck.path}": ${message}`);
    return { attempted: true, deleted: false, warning: message };
  }

  if (referenceCount === null || referenceCount > 0) {
    return { attempted: true, deleted: false, warning: null };
  }

  try {
    const deleted = await deleteAsset(deletableCheck.path);
    return { attempted: true, deleted, warning: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể xóa tệp nền cũ trên lưu trữ.';
    console.warn(`[template-bg-cleanup] Lỗi dọn ảnh nền rác "${deletableCheck.path}": ${message}`);
    return { attempted: true, deleted: false, warning: message };
  }
}

/**
 * Dịch vụ quản lý vòng đời mẫu thiệp (cập nhật an toàn, khóa sửa cấu hình khi đã có thiệp tham chiếu và nhân bản bản nháp).
 */
export class TemplateLifecycleService {
  constructor(private readonly client: TypedSupabaseClient | null = null) { }

  async updateTemplateSafely(
    id: string,
    patch: UpdateTemplateInput,
  ): Promise<
    ServiceResult<TemplateRecord> & {
      warnings?: ContrastWarning[];
      previousStatus?: TemplateStatus;
      previousSlug?: string;
      requiresClone?: boolean;
      statusCode?: number;
    }
  > {
    if (this.client) {
      const repo = new TemplateRepository(this.client);
      const existingRes = await repo.getTemplateById(id);
      if (existingRes.error || !existingRes.data) {
        return {
          data: null,
          statusCode: 404,
          error: existingRes.error ?? 'Không tìm thấy mẫu thiệp cần cập nhật.',
        };
      }

      const countRes = await repo.countReferencedWeddings(id);
      if (countRes.error || countRes.data === null) {
        return {
          data: null,
          statusCode: 500,
          error: countRes.error ?? 'Không thể kiểm tra danh sách thiệp liên quan.',
        };
      }

      let slugAlreadyExists = false;
      const requestedSlug = patch.slug?.trim().toLowerCase();
      if (requestedSlug && requestedSlug !== existingRes.data.slug) {
        const collisionRes = await repo.getTemplateBySlug(requestedSlug);
        if (collisionRes.data && collisionRes.data.id !== id) {
          slugAlreadyExists = true;
        }
      }

      const guard = validateTemplateMutationGuard(existingRes.data, patch, countRes.data, {
        slugAlreadyExists,
      });
      if (!guard.allowed) {
        return {
          data: null,
          error: guard.error,
          warnings: guard.warnings,
          requiresClone: guard.requiresClone,
          statusCode: guard.requiresClone || slugAlreadyExists ? 409 : 400,
        };
      }

      const syncedConfig = syncBackgroundPathIntoDynamicConfig(
        existingRes.data.config,
        guard.normalizedConfig,
        patch.config !== undefined,
        patch.background_path,
      );

      const mergedDefaultConfig =
        patch.default_config !== undefined
          ? { ...(existingRes.data.default_config ?? {}), ...patch.default_config }
          : undefined;
      let preparedPatch: UpdateTemplateInput = {
        ...patch,
        ...(mergedDefaultConfig !== undefined ? { default_config: mergedDefaultConfig } : {}),
        ...(syncedConfig !== undefined ? { config: syncedConfig } : {}),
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
            statusCode: 400,
            error:
              err instanceof Error
                ? err.message
                : 'Không thể di chuyển tệp nền mẫu sang thư mục xuất bản.',
          };
        }
      }

      const previousBackgroundPath = existingRes.data.background_path;
      const saved = await repo.updateTemplate(id, preparedPatch);

      if (saved.data) {
        await cleanupUnusedOldTemplateBackground({
          oldBackgroundPath: previousBackgroundPath,
          newBackgroundPath: saved.data.background_path,
          countReferences: async (pathToCheck) => {
            const refRes = await repo.countTemplatesByBackgroundPath(pathToCheck);
            return refRes.error ? null : refRes.data;
          },
        });
      }

      return {
        ...saved,
        warnings: guard.warnings,
        previousStatus: existingRes.data.status,
        previousSlug: existingRes.data.slug,
      };
    }

    const localExisting = getMockTemplateById(id);
    if (!localExisting) {
      return {
        data: null,
        statusCode: 404,
        error: 'Không tìm thấy mẫu thiệp cần cập nhật.',
      };
    }

    let localSlugCollision = false;
    const requestedLocalSlug = patch.slug?.trim().toLowerCase();
    if (requestedLocalSlug && requestedLocalSlug !== localExisting.slug) {
      const collision = listMockTemplates(false).find(
        (tpl) => tpl.slug === requestedLocalSlug && tpl.id !== id,
      );
      localSlugCollision = Boolean(collision);
    }

    const referencedCount = countMockWeddingsByTemplateId(id);
    const guard = validateTemplateMutationGuard(localExisting, patch, referencedCount, {
      slugAlreadyExists: localSlugCollision,
    });
    if (!guard.allowed) {
      return {
        data: null,
        error: guard.error,
        warnings: guard.warnings,
        requiresClone: guard.requiresClone,
        statusCode: guard.requiresClone || localSlugCollision ? 409 : 400,
      };
    }

    const syncedLocalConfig = syncBackgroundPathIntoDynamicConfig(
      localExisting.config,
      guard.normalizedConfig,
      patch.config !== undefined,
      patch.background_path,
    );

    const mergedLocalDefaultConfig =
      patch.default_config !== undefined
        ? { ...(localExisting.default_config ?? {}), ...patch.default_config }
        : undefined;
    let preparedLocalPatch: UpdateTemplateInput = {
      ...patch,
      ...(mergedLocalDefaultConfig !== undefined ? { default_config: mergedLocalDefaultConfig } : {}),
      ...(syncedLocalConfig !== undefined ? { config: syncedLocalConfig } : {}),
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
          statusCode: 400,
          error:
            err instanceof Error
              ? err.message
              : 'Không thể di chuyển tệp nền mẫu sang thư mục xuất bản.',
        };
      }
    }

    const previousLocalBackgroundPath = localExisting.background_path;
    const updated = updateMockTemplateRecord(id, preparedLocalPatch);
    if (!updated) {
      return {
        data: null,
        statusCode: 404,
        error: 'Không tìm thấy mẫu thiệp cần cập nhật.',
      };
    }

    await cleanupUnusedOldTemplateBackground({
      oldBackgroundPath: previousLocalBackgroundPath,
      newBackgroundPath: updated.background_path,
      countReferences: async (pathToCheck) =>
        listMockTemplates(false).filter((tpl) => {
          const colMatch = tpl.background_path?.trim().replace(/^\/+/, '') === pathToCheck;
          const layerMatch =
            isNonEmptyConfigObject(tpl.config) &&
            tpl.config.backgroundLayers?.coverLayerPath?.trim().replace(/^\/+/, '') === pathToCheck;
          return colMatch || layerMatch;
        }).length,
    });

    return {
      data: updated,
      error: null,
      warnings: guard.warnings,
      previousStatus: localExisting.status,
      previousSlug: localExisting.slug,
    };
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

  async deleteTemplateSafely(
    id: string,
  ): Promise<ServiceResult<TemplateRecord> & { statusCode?: number }> {
    if (this.client) {
      const repo = new TemplateRepository(this.client);
      const existingRes = await repo.getTemplateById(id);
      if (existingRes.error || !existingRes.data) {
        return {
          data: null,
          statusCode: 404,
          error: existingRes.error ?? 'Không tìm thấy mẫu thiệp cần xóa.',
        };
      }

      const refCountRes = await repo.countReferencedWeddings(id);
      if (refCountRes.error) {
        return { data: null, statusCode: 400, error: refCountRes.error };
      }

      const refCount = refCountRes.data ?? 0;
      if (refCount > 0) {
        return {
          data: null,
          statusCode: 409,
          error: `Không thể xóa hẳn mẫu "${existingRes.data.name}" vì đang có ${refCount} thiệp cưới của khách hàng sử dụng. Vui lòng chọn "Ẩn khỏi trang khách" để ngừng mở bán mà vẫn giữ nguyên thiệp cũ.`,
        };
      }

      const deletedRes = await repo.deleteTemplate(id);
      if (deletedRes.error || !deletedRes.data) {
        return {
          data: null,
          statusCode: deletedRes.error?.includes('sử dụng') ? 409 : 400,
          error: deletedRes.error ?? 'Không thể xóa mẫu thiệp.',
        };
      }

      const bgPathsToClean = new Set<string>();
      if (existingRes.data.background_path?.trim()) {
        bgPathsToClean.add(existingRes.data.background_path.trim());
      }
      const coverLayerPath = isNonEmptyConfigObject(existingRes.data.config)
        ? existingRes.data.config.backgroundLayers?.coverLayerPath?.trim()
        : '';
      if (coverLayerPath) {
        bgPathsToClean.add(coverLayerPath);
      }

      for (const pathItem of bgPathsToClean) {
        await cleanupUnusedOldTemplateBackground({
          oldBackgroundPath: pathItem,
          newBackgroundPath: null,
          countReferences: async (pathToCheck) => {
            const countRes = await repo.countTemplatesByBackgroundPath(pathToCheck);
            return countRes.error ? null : countRes.data ?? 0;
          },
        });
      }

      return { data: deletedRes.data, error: null };
    }

    const localExisting = getMockTemplateById(id);
    if (!localExisting) {
      return {
        data: null,
        statusCode: 404,
        error: 'Không tìm thấy mẫu thiệp cần xóa.',
      };
    }

    const mockRefCount = countMockWeddingsByTemplateId(id);
    if (mockRefCount > 0) {
      return {
        data: null,
        statusCode: 409,
        error: `Không thể xóa hẳn mẫu "${localExisting.name}" vì đang có ${mockRefCount} thiệp cưới của khách hàng sử dụng. Vui lòng chọn "Ẩn khỏi trang khách" để ngừng mở bán mà vẫn giữ nguyên thiệp cũ.`,
      };
    }

    const deletedLocal = deleteMockTemplateRecord(id);
    if (!deletedLocal) {
      return {
        data: null,
        statusCode: 404,
        error: 'Không tìm thấy mẫu thiệp cần xóa.',
      };
    }

    const localPaths = new Set<string>();
    if (localExisting.background_path?.trim()) {
      localPaths.add(localExisting.background_path.trim());
    }
    const localCoverLayerPath = isNonEmptyConfigObject(localExisting.config)
      ? localExisting.config.backgroundLayers?.coverLayerPath?.trim()
      : '';
    if (localCoverLayerPath) {
      localPaths.add(localCoverLayerPath);
    }

    for (const pathItem of localPaths) {
      await cleanupUnusedOldTemplateBackground({
        oldBackgroundPath: pathItem,
        newBackgroundPath: null,
        countReferences: async (pathToCheck) =>
          listMockTemplates(false).filter((tpl) => {
            const colMatch = tpl.background_path?.trim().replace(/^\/+/, '') === pathToCheck;
            const layerMatch =
              isNonEmptyConfigObject(tpl.config) &&
              tpl.config.backgroundLayers?.coverLayerPath?.trim().replace(/^\/+/, '') === pathToCheck;
            return colMatch || layerMatch;
          }).length,
      });
    }

    return { data: deletedLocal, error: null };
  }
}
