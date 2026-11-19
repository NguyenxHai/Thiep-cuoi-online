import { NextResponse, type NextRequest } from 'next/server';
import { requireAdminApiAccess } from '@/security/admin-session';
import { loadAdminOverviewData } from '@/services/admin-overview.service';

/**
 * Cổng tổng hợp dữ liệu mới nhất dành riêng cho Trang Admin:
 * Kho mẫu đầy đủ, Bảng giá chung, Thiệp đã xuất bản và Đơn đặt hàng mới.
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const overview = await loadAdminOverviewData();

  return NextResponse.json(
    {
      source: overview.storageSource,
      supabase_configured: overview.supabaseConfigured,
      supabase_schema_ready: overview.supabaseSchemaReady,
      templates: overview.templates,
      pricing_packages: overview.pricing_packages,
      weddings: overview.weddings,
      orders: overview.orders,
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    },
  );
}
