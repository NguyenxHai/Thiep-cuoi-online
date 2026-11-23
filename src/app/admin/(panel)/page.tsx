import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { loadAdminOverviewData } from '@/services/admin-overview.service';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const overview = await loadAdminOverviewData();

  return (
    <AdminDashboardClient
      initialTemplates={overview.templates}
      initialPricingPackages={overview.pricing_packages}
      initialWeddings={overview.weddings}
      initialOrders={overview.orders}
      storageSource={overview.storageSource}
      supabaseConfigured={overview.supabaseConfigured}
      supabaseSchemaReady={overview.supabaseSchemaReady}
    />
  );
}
