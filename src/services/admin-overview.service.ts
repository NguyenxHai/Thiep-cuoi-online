import type { PricingPackageSpec } from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  listMockPublishedWeddingsForAdmin,
  listMockTemplates,
} from '@/data/mock-admin-store';
import { listMockOrders } from '@/data/mock-order-store';
import { normalizeOrderRecord } from '@/repositories/order.repository';
import { TemplateRepository } from '@/repositories/template.repository';
import {
  isSupabaseConfigured,
  loadEffectivePricingPackageList,
} from '@/services/wedding-data-loader';
import type { OrderRecord } from '@/types/order.types';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';

export interface AdminOverviewData {
  storageSource: 'supabase' | 'local';
  supabaseConfigured: boolean;
  supabaseSchemaReady: boolean;
  templates: TemplateRecord[];
  pricing_packages: PricingPackageSpec[];
  weddings: WeddingRecord[];
  orders: OrderRecord[];
}

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

/**
 * Tải toàn bộ dữ liệu tổng quan mới nhất cho Trang Admin (bỏ qua bộ nhớ đệm 60 giây).
 */
export async function loadAdminOverviewData(): Promise<AdminOverviewData> {
  const pricingPackages = await loadEffectivePricingPackageList({ bypassCache: true });

  let templates: TemplateRecord[] = listMockTemplates(false);
  let weddings: WeddingRecord[] = listMockPublishedWeddingsForAdmin();
  let orders: OrderRecord[] = listMockOrders();
  let storageSource: 'supabase' | 'local' = 'local';
  const supabaseConfigured = hasAdminSupabase();
  let supabaseSchemaReady = !supabaseConfigured;

  if (supabaseConfigured) {
    try {
      const client = createSupabaseAdminClient();
      const templateRepo = new TemplateRepository(client);
      const [tplRes, weddingRes, orderRes, pricingCheckRes] = await Promise.all([
        templateRepo.listTemplates({ only_published: false }),
        client.from('weddings').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('pricing_settings').select('package_type').limit(1),
      ]);

      const schemaOk = Boolean(
        !tplRes.error &&
          tplRes.data &&
          !weddingRes.error &&
          !orderRes.error &&
          !pricingCheckRes.error,
      );

      if (schemaOk && tplRes.data) {
        templates = tplRes.data;
      } else if (tplRes.data && tplRes.data.length > 0) {
        templates = tplRes.data;
      }
      if (!weddingRes.error && weddingRes.data) {
        weddings = weddingRes.data;
      }
      if (!orderRes.error && orderRes.data) {
        orders = orderRes.data.map(normalizeOrderRecord);
      }

      supabaseSchemaReady = schemaOk;
      storageSource = schemaOk ? 'supabase' : 'local';
    } catch {
      supabaseSchemaReady = false;
      storageSource = 'local';
    }
  }

  return {
    storageSource,
    supabaseConfigured,
    supabaseSchemaReady,
    templates,
    pricing_packages: pricingPackages,
    weddings,
    orders,
  };
}
