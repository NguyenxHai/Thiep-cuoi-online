import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { AdminLoginScreen } from '@/components/admin/AdminLoginScreen';
import { getAdminAccessConfig } from '@/config/env';
import { isAdminAuthenticated } from '@/security/admin-session';
import { loadAdminOverviewData } from '@/services/admin-overview.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quản trị hệ thống thiệp cưới',
  robots: { index: false, follow: false },
};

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
