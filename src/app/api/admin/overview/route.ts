import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  listMockPublishedWeddingsForAdmin,
  listMockTemplates,
} from '@/data/mock-admin-store';
import { listMockOrders } from '@/data/mock-order-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { requireAdminApiAccess } from '@/security/admin-session';
import {
  isSupabaseConfigured,
  loadEffectivePricingPackageList,
} from '@/services/wedding-data-loader';
import type { OrderRecord } from '@/types/order.types';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

/**
 * Cổng tổng hợp dữ liệu dành riêng cho Trang Admin (chỉ hoạt động cục bộ trên localhost):
 * Kho mẫu đầy đủ (cả ẩn và hiện), Bảng giá chung, Thiệp đã xuất bản và Đơn đặt hàng mới.
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const pricingPackages = await loadEffectivePricingPackageList();

  let templates: TemplateRecord[] = listMockTemplates(false);
  let weddings: WeddingRecord[] = listMockPublishedWeddingsForAdmin();
  let orders: OrderRecord[] = listMockOrders();
  let source: 'supabase' | 'local' = 'local';

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const templateRepo = new TemplateRepository(client);
      const [tplRes, weddingRes, orderRes] = await Promise.all([
        templateRepo.listTemplates({ only_active: false }),
        client.from('weddings').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
      ]);

      if (tplRes.data) {
        templates = tplRes.data;
      }
      if (!weddingRes.error && weddingRes.data) {
        weddings = weddingRes.data;
      }
      if (!orderRes.error && orderRes.data) {
        orders = orderRes.data;
      }
      source = 'supabase';
    } catch {
      // Giữ nguyên dữ liệu cục bộ nếu máy chủ Supabase chưa sẵn sàng
    }
  }

  return NextResponse.json({
    source,
    templates,
    pricing_packages: pricingPackages,
    weddings,
    orders,
  });
}
