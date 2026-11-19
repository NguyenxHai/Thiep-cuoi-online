import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getEffectivePricingPackageList,
  updateRuntimePricingPackage,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { isAdminAuthenticated } from '@/security/admin-session';
import { revalidateCatalogAndPricingCache } from '@/services/cache-revalidation';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const updatePricingSchema = z.object({
  package_type: z.enum(['basic', 'premium']),
  name: z.string().trim().min(2, 'Tên gói cần ít nhất 2 ký tự').max(100),
  price_vnd: z.number().int().min(0, 'Giá gói phải là số không âm').max(50000000),
  max_album_photos: z.number().int().min(1).max(200).nullable(),
  retention_months: z.number().int().min(1).max(120).nullable(),
  summary: z.string().trim().min(4, 'Mô tả gói không được để trống').max(400),
  highlights: z.array(z.string().trim().min(2).max(240)).min(1).max(10),
});

/**
 * Cập nhật cấu hình Bảng giá chung cho Gói Cơ bản hoặc Gói Nâng cao.
 */
export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập Quản trị viên.' }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = updatePricingSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin bảng giá chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const updatedSpec = updateRuntimePricingPackage(input.package_type, {
    name: input.name,
    price_vnd: input.price_vnd,
    max_album_photos: input.max_album_photos,
    retention_months: null,
    summary: input.summary,
    highlights: input.highlights,
  });

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      await client.from('pricing_settings').upsert({
        package_type: input.package_type,
        name: updatedSpec.name,
        price_vnd: updatedSpec.price_vnd,
        max_album_photos: updatedSpec.max_album_photos,
        retention_months: updatedSpec.retention_months,
        summary: updatedSpec.summary,
        highlights: updatedSpec.highlights,
      });
    } catch {
      // Đã cập nhật cấu hình cục bộ
    }
  }

  revalidateCatalogAndPricingCache();

  return NextResponse.json({
    updated: updatedSpec,
    pricing_packages: getEffectivePricingPackageList(),
  });
}
