import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { AdminLoginScreen } from '@/components/admin/AdminLoginScreen';
import { getAdminAccessConfig } from '@/config/env';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  listMockPublishedWeddingsForAdmin,
  listMockTemplates,
} from '@/data/mock-admin-store';
import { listMockOrders } from '@/data/mock-order-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { isAdminAuthenticated } from '@/security/admin-session';
import {
  isSupabaseConfigured,
  loadEffectivePricingPackageList,
} from '@/services/wedding-data-loader';
import type { OrderRecord } from '@/types/order.types';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quản trị hệ thống thiệp cưới',
  robots: { index: false, follow: false },
};

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    const { isUsingDefaultDevPassword, isAdminLoginReady } = getAdminAccessConfig();
    return (
      <AdminLoginScreen
        isUsingDefaultDevPassword={isUsingDefaultDevPassword}
        isAdminLoginReady={isAdminLoginReady}
      />
    );
  }

  const pricingPackages = await loadEffectivePricingPackageList();

  let templates: TemplateRecord[] = listMockTemplates(false);
  let weddings: WeddingRecord[] = listMockPublishedWeddingsForAdmin();
  let orders: OrderRecord[] = listMockOrders();
  let storageSource: 'supabase' | 'local' = 'local';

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
      storageSource = 'supabase';
    } catch {
      // Giữ nguồn cục bộ khi chưa cấu hình kết nối máy chủ
    }
  }

  return (
    <AdminDashboardClient
      initialTemplates={templates}
      initialPricingPackages={pricingPackages}
      initialWeddings={weddings}
      initialOrders={orders}
      storageSource={storageSource}
    />
  );
}
