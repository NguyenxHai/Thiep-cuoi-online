import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  createMockTemplateRecord,
  getMockTemplateBySlug,
} from '@/data/mock-admin-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateTemplateCache } from '@/services/cache-revalidation';
import {
  sanitizeAndValidateAiTemplatePayload,
  shouldRevalidatePublicTemplateCache,
  TemplateLifecycleService,
} from '@/services/template-lifecycle.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import {
  promoteTemplateAssetsOnPublish,
  validateSafeTemplateBackgroundPath,
} from '@/storage/supabase-storage.service';
import type { TemplateDynamicConfig } from '@/types/template.types';
import { toVietnameseSlug } from '@/utils/wedding-generator';
import type { ContrastWarning } from '@/validators/ai-template.validator';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const createTemplateSchema = z.object({
  name: z.string().trim().min(2, 'Tên mẫu cần ít nhất 2 ký tự').max(150),
  slug: z.string().trim().min(2, 'Đường dẫn mẫu cần ít nhất 2 ký tự').max(100),
  description: z.string().trim().max(500).nullable().optional(),
  thumbnail_url: z.string().trim().max(500).optional(),
  style_category: z.enum(['modern', 'traditional', 'chibi', 'minimalist']),
  primary_color: z.string().trim().max(30).optional(),
  secondary_color: z.string().trim().max(30).optional(),
  background_color: z.string().trim().max(30).optional(),
  text_color: z.string().trim().max(30).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  render_mode: z.enum(['static', 'ai_dynamic']).optional(),
  schema_version: z.number().int().min(1).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
  background_path: z.string().trim().max(500).nullable().optional(),
});

const patchTemplateSchema = z.object({
  id: z.string().min(1, 'Thiếu định danh mẫu thiệp'),
  action: z.enum(['update', 'clone']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  name: z.string().trim().min(2).max(150).optional(),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  thumbnail_url: z.string().trim().max(500).optional(),
  style_category: z.enum(['modern', 'traditional', 'chibi', 'minimalist']).optional(),
  primary_color: z.string().trim().max(30).optional(),
  secondary_color: z.string().trim().max(30).optional(),
  background_color: z.string().trim().max(30).optional(),
  text_color: z.string().trim().max(30).optional(),
  render_mode: z.enum(['static', 'ai_dynamic']).optional(),
  schema_version: z.number().int().min(1).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
  background_path: z.string().trim().max(500).nullable().optional(),
});

const deleteTemplateSchema = z.object({
  id: z.string().trim().min(1, 'Thiếu định danh mẫu thiệp cần xóa'),
});

function isUsableThumbnailRef(raw: string | null | undefined): boolean {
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
 * Kiểm tra tính hợp lệ và trùng lặp đường dẫn mẫu (slug) theo thời gian thực cho Xưởng thiết kế.
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const rawSlug = request.nextUrl.searchParams.get('check_slug')?.trim() ?? '';
  const excludeId = request.nextUrl.searchParams.get('exclude_id')?.trim() ?? '';
  const normalizedSlug = toVietnameseSlug(rawSlug);

  if (!normalizedSlug || normalizedSlug.length < 2) {
    return NextResponse.json(
      {
        available: false,
        normalized_slug: normalizedSlug,
        error: 'Mã đường dẫn cần có ít nhất 2 ký tự hợp lệ.',
      },
      {
        headers: {
          'Cache-Control': 'private, no-store, max-age=0',
        },
      },
    );
  }

  let matched: { id: string; name: string } | null = null;
  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const res = await repo.getTemplateBySlug(normalizedSlug);
      if (res.data) {
        matched = { id: res.data.id, name: res.data.name };
      }
    } catch {
      const local = getMockTemplateBySlug(normalizedSlug);
      if (local) {
        matched = { id: local.id, name: local.name };
      }
    }
  } else {
    const local = getMockTemplateBySlug(normalizedSlug);
    if (local) {
      matched = { id: local.id, name: local.name };
    }
  }

  const isTaken = Boolean(matched && matched.id !== excludeId);
  return NextResponse.json(
    {
      available: !isTaken,
      normalized_slug: normalizedSlug,
      ...(isTaken && matched ? { existing_template_name: matched.name } : {}),
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    },
  );
}

/**
 * Khai báo thông tin mẫu thiệp đã hoàn thiện (tuyệt đối không dùng giá lẻ theo mẫu).
 */
export async function POST(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = createTemplateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin mẫu thiệp chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const normalizedSlug = toVietnameseSlug(input.slug) || `mau-thiep-${Date.now()}`;
  const nextStatus = input.status ?? 'draft';
  const effectiveThumbnailUrl =
    nextStatus === 'published'
      ? (input.thumbnail_url ?? '').trim()
      : (input.thumbnail_url ?? '').trim() || '/assets/weddings/phuong-huan/cover.svg';
  const defaultConfig = {
    primary_color: input.primary_color || '#8C3B4A',
    secondary_color: input.secondary_color || '#F8ECEE',
    background_color: input.background_color || '#FFFDFD',
    text_color: input.text_color || '#2D2426',
  };

  const nextRenderMode = input.render_mode ?? 'static';
  let nextConfig = (input.config ?? {}) as TemplateDynamicConfig;
  let nextBackgroundPath = input.background_path ?? null;
  let contrastWarnings: ContrastWarning[] = [];

  if (nextStatus === 'published' && !isUsableThumbnailRef(effectiveThumbnailUrl)) {
    return NextResponse.json(
      { error: 'Cần có đường dẫn ảnh đại diện thẻ mẫu hợp lệ trước khi đăng lên cửa hàng.' },
      { status: 400 },
    );
  }

  if (nextBackgroundPath && nextBackgroundPath.trim() !== '') {
    const bgPathCheck = validateSafeTemplateBackgroundPath(nextBackgroundPath);
    if (!bgPathCheck.ok) {
      return NextResponse.json({ error: bgPathCheck.error }, { status: 400 });
    }
    nextBackgroundPath = bgPathCheck.path;
  }

  const hasConfigPayload = Object.keys(nextConfig).length > 0;
  if (nextRenderMode === 'ai_dynamic') {
    if (nextStatus === 'published') {
      const effectiveBg =
        nextBackgroundPath ||
        (hasConfigPayload
          ? ((nextConfig as { backgroundLayers?: { coverLayerPath?: string | null } }).backgroundLayers
              ?.coverLayerPath ?? null)
          : null);
      if (!effectiveBg) {
        return NextResponse.json(
          { error: 'Mẫu cấu hình động cần có ảnh nền (background_path) hợp lệ trước khi xuất bản.' },
          { status: 400 },
        );
      }
      const bgCheck = validateSafeTemplateBackgroundPath(effectiveBg);
      if (!bgCheck.ok) {
        return NextResponse.json({ error: bgCheck.error }, { status: 400 });
      }
      if (!hasConfigPayload) {
        return NextResponse.json(
          { error: 'Mẫu cấu hình động cần có cấu hình (ai_config) hợp lệ trước khi xuất bản.' },
          { status: 400 },
        );
      }
    }

    if (nextStatus === 'published' || hasConfigPayload) {
      const sanitizedCheck = sanitizeAndValidateAiTemplatePayload(nextConfig);
      if (!sanitizedCheck.ok || !sanitizedCheck.config) {
        return NextResponse.json(
          { error: sanitizedCheck.error || 'Cấu hình mẫu động không hợp lệ.' },
          { status: 400 },
        );
      }
      nextConfig = sanitizedCheck.config;
      contrastWarnings = sanitizedCheck.warnings;

      if (nextStatus === 'published') {
        const criticalContrast = contrastWarnings.find((w) => w.requiredRatio >= 4.5);
        if (criticalContrast) {
          return NextResponse.json(
            {
              error: `Độ tương phản màu sắc chưa đạt chuẩn để đăng lên cửa hàng: ${criticalContrast.message}`,
            },
            { status: 400 },
          );
        }
      }
    }
  } else if (hasConfigPayload) {
    const sanitizedCheck = sanitizeAndValidateAiTemplatePayload(nextConfig);
    if (!sanitizedCheck.ok || !sanitizedCheck.config) {
      return NextResponse.json(
        { error: sanitizedCheck.error || 'Cấu hình thiết kế mẫu không hợp lệ.' },
        { status: 400 },
      );
    }
    nextConfig = sanitizedCheck.config;
    contrastWarnings = sanitizedCheck.warnings;
  }

  if (nextStatus === 'published') {
    try {
      const promoted = await promoteTemplateAssetsOnPublish(
        normalizedSlug,
        nextBackgroundPath,
        nextConfig,
      );
      nextBackgroundPath = promoted.background_path;
      nextConfig = promoted.config;
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : 'Không thể di chuyển tệp nền mẫu sang thư mục xuất bản.',
        },
        { status: 400 },
      );
    }
  }

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const existingBySlug = await repo.getTemplateBySlug(normalizedSlug);
      if (existingBySlug.data) {
        return NextResponse.json(
          {
            error: `Đường dẫn mẫu "${normalizedSlug}" đã tồn tại. Vui lòng chọn đường dẫn khác.`,
          },
          { status: 409 },
        );
      }

      const res = await repo.createTemplate({
        name: input.name,
        slug: normalizedSlug,
        description: input.description,
        thumbnail_url: effectiveThumbnailUrl,
        style_category: input.style_category,
        default_config: defaultConfig,
        status: nextStatus,
        render_mode: nextRenderMode,
        schema_version: input.schema_version ?? 1,
        config: nextConfig,
        background_path: nextBackgroundPath,
      });

      if (res.error || !res.data) {
        return NextResponse.json(
          { error: res.error || 'Không thể khai báo mẫu thiệp.' },
          { status: 400 },
        );
      }

      if (shouldRevalidatePublicTemplateCache(null, res.data.status)) {
        revalidateTemplateCache({ slug: res.data.slug });
      }
      await recordAdminAuditEvent({
        request,
        action: 'template_create',
        targetType: 'template',
        targetId: res.data.id,
        summary: `Tạo mẫu thiệp mới "${res.data.slug}".`,
      });
      return NextResponse.json(
        { template: res.data, warnings: contrastWarnings },
        { status: 201 },
      );
    } catch {
      return NextResponse.json(
        {
          error:
            'Chưa lưu được mẫu thiệp lên Supabase. Vui lòng kiểm tra bạn đã chạy tệp khởi tạo cấu trúc Supabase chưa.',
        },
        { status: 500 },
      );
    }
  }

  if (getMockTemplateBySlug(normalizedSlug)) {
    return NextResponse.json(
      { error: `Đường dẫn mẫu "${normalizedSlug}" đã tồn tại. Vui lòng chọn đường dẫn khác.` },
      { status: 409 },
    );
  }

  try {
    const created = createMockTemplateRecord({
      name: input.name,
      slug: normalizedSlug,
      description: input.description,
      thumbnail_url: effectiveThumbnailUrl,
      style_category: input.style_category,
      default_config: defaultConfig,
      status: nextStatus,
      render_mode: nextRenderMode,
      schema_version: input.schema_version ?? 1,
      config: nextConfig,
      background_path: nextBackgroundPath,
    });
    if (shouldRevalidatePublicTemplateCache(null, created.status)) {
      revalidateTemplateCache({ slug: created.slug });
    }
    await recordAdminAuditEvent({
      request,
      action: 'template_create',
      targetType: 'template',
      targetId: created.id,
      summary: `Tạo mẫu thiệp mới "${created.slug}".`,
    });
    return NextResponse.json(
      { template: created, warnings: contrastWarnings },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Không thể khai báo mẫu thiệp.' },
      { status: 400 },
    );
  }
}

/**
 * Cập nhật mẫu thiệp (hoặc nhân bản sang bản nháp mới).
 * Khóa sửa trực tiếp cấu hình nếu mẫu động đã có thiệp cưới khách hàng tham chiếu.
 */
export async function PATCH(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = patchTemplateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin cập nhật mẫu chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const supabaseClient = hasAdminSupabase() ? createSupabaseAdminClient() : null;
  const lifecycle = new TemplateLifecycleService(supabaseClient);

  if (input.action === 'clone') {
    const clonedRes = await lifecycle.cloneTemplateAsDraft(input.id);
    if (clonedRes.error || !clonedRes.data) {
      return NextResponse.json(
        { error: clonedRes.error || 'Không thể nhân bản mẫu thiệp.' },
        { status: 400 },
      );
    }
    await recordAdminAuditEvent({
      request,
      action: 'template_clone',
      targetType: 'template',
      targetId: clonedRes.data.id,
      summary: `Nhân bản mẫu thiệp "${clonedRes.data.slug}" từ mẫu "${input.id}".`,
    });
    // Bản sao luôn khởi tạo ở trạng thái bản nháp (draft), không làm mới bộ nhớ đệm công khai
    return NextResponse.json({ template: clonedRes.data }, { status: 201 });
  }

  const hasColors =
    input.primary_color ||
    input.secondary_color ||
    input.background_color ||
    input.text_color;

  const defaultConfigPatch = hasColors
    ? {
        primary_color: input.primary_color,
        secondary_color: input.secondary_color,
        background_color: input.background_color,
        text_color: input.text_color,
      }
    : undefined;

  const normalizedPatchedSlug = input.slug ? toVietnameseSlug(input.slug) : undefined;
  if (input.slug && (!normalizedPatchedSlug || normalizedPatchedSlug.length < 2)) {
    return NextResponse.json(
      { error: 'Đường dẫn mẫu (slug) không đúng định dạng.' },
      { status: 400 },
    );
  }

  const updateRes = await lifecycle.updateTemplateSafely(input.id, {
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(normalizedPatchedSlug !== undefined ? { slug: normalizedPatchedSlug } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.thumbnail_url !== undefined ? { thumbnail_url: input.thumbnail_url } : {}),
    ...(input.style_category !== undefined ? { style_category: input.style_category } : {}),
    ...(defaultConfigPatch ? { default_config: defaultConfigPatch } : {}),
    ...(input.render_mode !== undefined ? { render_mode: input.render_mode } : {}),
    ...(input.schema_version !== undefined ? { schema_version: input.schema_version } : {}),
    ...(input.config !== undefined ? { config: input.config as TemplateDynamicConfig } : {}),
    ...(input.background_path !== undefined ? { background_path: input.background_path } : {}),
  });

  if (updateRes.error || !updateRes.data) {
    return NextResponse.json(
      {
        error: updateRes.error || 'Không thể cập nhật trạng thái mẫu.',
        requires_clone: Boolean(updateRes.requiresClone),
      },
      { status: updateRes.statusCode ?? 400 },
    );
  }

  // Làm mới bộ nhớ đệm có chọn lọc: chỉ xóa cache khi liên quan tới trạng thái published
  if (shouldRevalidatePublicTemplateCache(updateRes.previousStatus, updateRes.data.status)) {
    let referencedWeddingSlugs: string[] = [];
    if (supabaseClient) {
      try {
        const { data: weddingSlugRows } = await supabaseClient
          .from('weddings')
          .select('slug')
          .eq('template_id', updateRes.data.id)
          .limit(200);
        if (Array.isArray(weddingSlugRows)) {
          referencedWeddingSlugs = weddingSlugRows.map((row) => row.slug);
        }
      } catch {
        // Giữ danh sách rỗng nếu truy vấn phụ chưa khả dụng; tag 'templates' vẫn sẽ được xóa đồng bộ
      }
    }

    revalidateTemplateCache({
      slug: updateRes.data.slug,
      previousSlug: updateRes.previousSlug,
      weddingSlugs: referencedWeddingSlugs,
    });
  }

  await recordAdminAuditEvent({
    request,
    action: 'template_update',
    targetType: 'template',
    targetId: updateRes.data.id,
    summary: `Cập nhật mẫu thiệp "${updateRes.data.slug}" (${updateRes.data.status}).`,
  });

  return NextResponse.json(
    { template: updateRes.data, warnings: updateRes.warnings ?? [] },
    { status: 200 },
  );
}

/**
 * Xóa hẳn một mẫu thiệp khỏi kho khi chưa có thiệp cưới khách hàng nào sử dụng.
 */
export async function DELETE(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = deleteTemplateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thiếu định danh mẫu thiệp cần xóa.' },
      { status: 400 },
    );
  }

  const supabaseClient = hasAdminSupabase() ? createSupabaseAdminClient() : null;
  const lifecycle = new TemplateLifecycleService(supabaseClient);
  const delRes = await lifecycle.deleteTemplateSafely(parsed.data.id);

  if (delRes.error || !delRes.data) {
    return NextResponse.json(
      { error: delRes.error || 'Không thể xóa mẫu thiệp.' },
      { status: delRes.statusCode ?? 400 },
    );
  }

  revalidateTemplateCache({ slug: delRes.data.slug });
  await recordAdminAuditEvent({
    request,
    action: 'template_delete',
    targetType: 'template',
    targetId: delRes.data.id,
    summary: `Xóa hẳn mẫu thiệp "${delRes.data.slug}".`,
  });

  return NextResponse.json(
    { deleted: true, template: delRes.data },
    { status: 200 },
  );
}
