import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  createMockTemplateRecord,
  updateMockTemplateRecord,
} from '@/data/mock-admin-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateCatalogAndPricingCache } from '@/services/cache-revalidation';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { toVietnameseSlug } from '@/utils/wedding-generator';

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
  thumbnail_url: z.string().trim().min(1, 'Cần nhập đường dẫn ảnh thu nhỏ mẫu'),
  style_category: z.enum(['modern', 'traditional', 'chibi', 'minimalist']),
  primary_color: z.string().trim().max(30).optional(),
  secondary_color: z.string().trim().max(30).optional(),
  background_color: z.string().trim().max(30).optional(),
  text_color: z.string().trim().max(30).optional(),
  is_active: z.boolean().optional(),
});

const patchTemplateSchema = z.object({
  id: z.string().min(1, 'Thiếu định danh mẫu thiệp'),
  is_active: z.boolean().optional(),
  name: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  thumbnail_url: z.string().trim().min(1).optional(),
  style_category: z.enum(['modern', 'traditional', 'chibi', 'minimalist']).optional(),
  primary_color: z.string().trim().max(30).optional(),
  secondary_color: z.string().trim().max(30).optional(),
  background_color: z.string().trim().max(30).optional(),
  text_color: z.string().trim().max(30).optional(),
});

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
  const defaultConfig = {
    primary_color: input.primary_color || '#8C3B4A',
    secondary_color: input.secondary_color || '#F8ECEE',
    background_color: input.background_color || '#FFFDFD',
    text_color: input.text_color || '#2D2426',
  };

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const res = await repo.createTemplate({
        name: input.name,
        slug: normalizedSlug,
        description: input.description,
        thumbnail_url: input.thumbnail_url,
        style_category: input.style_category,
        default_config: defaultConfig,
        is_active: input.is_active ?? true,
      });

      if (res.error || !res.data) {
        return NextResponse.json(
          { error: res.error || 'Không thể khai báo mẫu thiệp.' },
          { status: 400 },
        );
      }

      revalidateCatalogAndPricingCache();
      return NextResponse.json({ template: res.data }, { status: 201 });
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

  try {
    const created = createMockTemplateRecord({
      name: input.name,
      slug: normalizedSlug,
      description: input.description,
      thumbnail_url: input.thumbnail_url,
      style_category: input.style_category,
      default_config: defaultConfig,
      is_active: input.is_active ?? true,
    });
    return NextResponse.json({ template: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Không thể khai báo mẫu thiệp.' },
      { status: 400 },
    );
  }
}

/**
 * Cập nhật khai báo hoặc gạt trạng thái Ẩn/Hiện của mẫu thiệp.
 * Không cung cấp thao tác xóa vĩnh viễn để bảo toàn các thiệp cũ của khách hàng.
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

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const res = await repo.updateTemplate(input.id, {
        is_active: input.is_active,
        name: input.name,
        description: input.description,
        thumbnail_url: input.thumbnail_url,
        style_category: input.style_category,
        ...(defaultConfigPatch ? { default_config: defaultConfigPatch } : {}),
      });
      if (res.error || !res.data) {
        return NextResponse.json(
          { error: res.error || 'Không thể cập nhật trạng thái mẫu.' },
          { status: 400 },
        );
      }
      revalidateCatalogAndPricingCache();
      return NextResponse.json({ template: res.data }, { status: 200 });
    } catch {
      return NextResponse.json(
        {
          error:
            'Chưa lưu được cập nhật mẫu lên Supabase. Vui lòng kiểm tra kết nối và cấu trúc Supabase.',
        },
        { status: 500 },
      );
    }
  }

  const updated = updateMockTemplateRecord(input.id, {
    ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.thumbnail_url !== undefined ? { thumbnail_url: input.thumbnail_url } : {}),
    ...(input.style_category !== undefined ? { style_category: input.style_category } : {}),
    ...(defaultConfigPatch ? { default_config: defaultConfigPatch } : {}),
  });

  if (!updated) {
    return NextResponse.json({ error: 'Không tìm thấy mẫu thiệp cần cập nhật.' }, { status: 404 });
  }

  return NextResponse.json({ template: updated }, { status: 200 });
}
