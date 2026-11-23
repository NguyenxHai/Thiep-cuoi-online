import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AdminLoginScreen } from '@/components/admin/AdminLoginScreen';
import { getAdminAccessConfig } from '@/config/env';
import { isAdminAuthenticated } from '@/security/admin-session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quản trị hệ thống thiệp cưới',
  robots: { index: false, follow: false },
};

/**
 * Lớp bảo vệ xác thực Admin dùng chung cho toàn bộ các tuyến con dưới /admin/**
 * (bao gồm cả nhóm panel có thanh điều hướng và nhóm bare xem trước trắng trơn).
 */
export default async function AdminRootAuthLayout({ children }: { children: ReactNode }) {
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

  return <>{children}</>;
}
