import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  buildPricingPackageSpec,
  getEffectivePricingPackageList,
  updateRuntimePricingPackage,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateCatalogAndPricingCache } from '@/services/cache-revalidation';
import {
  isSupabaseConfigured,
  loadEffectivePricingPackageList,
} from '@/services/wedding-data-loader';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const updatePricingSchema = z.object({
  package_type: z.enum(['basic', 'premium', 'vip']),
  name: z.string().trim().min(2, 'Tên gói cần ít nhất 2 ký tự').max(100),
  price_vnd: z.number().int().min(0, 'Giá gói phải là số không âm').max(50000000),
  max_album_photos: z.number().int().min(1).max(200).nullable(),
  retention_months: z.number().int().min(1).max(120).nullable(),
  summary: z.string().trim().min(4, 'Mô tả gói không được để trống').max(400),
  highlights: z.array(z.string().trim().min(2).max(240)).min(1).max(10),
});

/**
 * Lấy danh sách các gói và mức giá chuẩn hiện hành của cửa hàng dành cho Xưởng thiết kế & Quản trị.
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const packages = isSupabaseConfigured()
    ? await loadEffectivePricingPackageList({ bypassCache: true })
    : getEffectivePricingPackageList();

  return NextResponse.json(
    { pricing_packages: packages },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    },
  );
}

/**
 * Cập nhật cấu hình Bảng giá chung cho Gói Cơ bản hoặc Gói Nâng cao.
 */
export async function PUT(request: NextRequest) {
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

  const parsed = updatePricingSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin bảng giá chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const patch = {
    name: input.name,
    price_vnd: input.price_vnd,
    max_album_photos: input.max_album_photos,
    retention_months: null,
    summary: input.summary,
    highlights: input.highlights,
  };
  const nextSpec = buildPricingPackageSpec(input.package_type, patch);

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { error } = await client.from('pricing_settings').upsert({
        package_type: input.package_type,
        name: nextSpec.name,
        price_vnd: nextSpec.price_vnd,
        max_album_photos: nextSpec.max_album_photos,
        retention_months: nextSpec.retention_months,
        summary: nextSpec.summary,
        highlights: nextSpec.highlights,
      });

      if (error) {
        if (input.package_type === 'vip' && (error.code === '22P02' || error.message.includes('pricing_package'))) {
          const updatedSpec = updateRuntimePricingPackage(input.package_type, patch);
          revalidateCatalogAndPricingCache();
          const freshPackages = await loadEffectivePricingPackageList({ bypassCache: true });
          await recordAdminAuditEvent({
            request,
            action: 'pricing_update',
            targetType: 'pricing',
            targetId: input.package_type,
            summary: `Cập nhật bảng giá gói "${nextSpec.name}" (${nextSpec.price_vnd}).`,
          });

          return NextResponse.json({
            updated: updatedSpec,
            pricing_packages: freshPackages,
            warning:
              'Đã cập nhật tạm thời cho Gói Premium. Hãy chạy thêm tệp cập nhật SQL 024 để lưu vĩnh viễn gói 799k lên hệ thống lưu trữ.',
          });
        }

        return NextResponse.json(
          {
            error:
              'Chưa lưu được bảng giá lên Supabase. Hãy chạy tệp khởi tạo cấu trúc (supabase/setup_all.sql) trong Supabase SQL Editor trước rồi thử lại.',
          },
          { status: 500 },
        );
      }
    } catch {
      return NextResponse.json(
        {
          error:
            'Lỗi kết nối khi lưu bảng giá lên Supabase. Vui lòng kiểm tra kết nối và thử lại.',
        },
        { status: 500 },
      );
    }

    const updatedSpec = updateRuntimePricingPackage(input.package_type, patch);
    revalidateCatalogAndPricingCache();
    const freshPackages = await loadEffectivePricingPackageList({ bypassCache: true });
    await recordAdminAuditEvent({
      request,
      action: 'pricing_update',
      targetType: 'pricing',
      targetId: input.package_type,
      summary: `Cập nhật bảng giá gói "${nextSpec.name}" (${nextSpec.price_vnd}).`,
    });

    return NextResponse.json({
      updated: updatedSpec,
      pricing_packages: freshPackages,
    });
  }

  const updatedSpec = updateRuntimePricingPackage(input.package_type, patch);
  revalidateCatalogAndPricingCache();
  await recordAdminAuditEvent({
    request,
    action: 'pricing_update',
    targetType: 'pricing',
    targetId: input.package_type,
    summary: `Cập nhật bảng giá gói "${nextSpec.name}" (${nextSpec.price_vnd}).`,
  });

  return NextResponse.json({
    updated: updatedSpec,
    pricing_packages: getEffectivePricingPackageList(),
  });
}
