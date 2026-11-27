'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Dialog } from '@/components/ui';
import { AdminLoginForm } from './AdminLoginForm';

interface AdminAccessTriggerProps {
  variant?: 'header' | 'header-dark' | 'footer';
  label?: string;
}

/**
 * Nút kích hoạt đăng nhập quản trị tích hợp trực tiếp trên website.
 * Nếu quản trị viên đã đăng nhập sẵn sẽ chuyển thẳng vào khu vực quản trị,
 * ngược lại mở ngay hộp thoại nhập mật khẩu hoặc mã PIN mà không làm gián đoạn khách hàng.
 */
export function AdminAccessTrigger({
  variant = 'header',
  label = 'Đăng nhập quản trị',
}: AdminAccessTriggerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(false);

  async function handleOpenAdminAccess() {
    setIsCheckingSession(true);
    try {
      const res = await fetch('/api/admin/auth', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { authenticated?: boolean };
        if (data.authenticated) {
          router.push('/admin');
          return;
        }
      }
    } catch {
      // Mở hộp thoại đăng nhập khi kiểm tra nhanh gặp gián đoạn
    } finally {
      setIsCheckingSession(false);
    }

    setIsModalOpen(true);
  }

  function handleLoginSuccess() {
    setIsModalOpen(false);
    router.push('/admin');
    router.refresh();
  }

  const triggerClassName =
    variant === 'footer'
      ? 'inline-flex min-h-[44px] items-center justify-center rounded-full border border-site-line-strong bg-site-surface px-4 py-2 text-xs font-semibold text-site-ink transition hover:bg-site-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg disabled:opacity-60'
      : variant === 'header-dark'
        ? 'inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-xs font-medium text-site-muted transition hover:bg-site-surface-soft hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg disabled:opacity-60'
        : 'inline-flex min-h-[44px] items-center justify-center rounded-full border border-site-accent/40 bg-site-surface px-4 py-2 text-xs font-semibold text-site-accent-text transition hover:border-site-accent hover:bg-site-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg disabled:opacity-60';

  return (
    <>
      <button
        type="button"
        onClick={handleOpenAdminAccess}
        disabled={isCheckingSession}
        className={triggerClassName}
      >
        {isCheckingSession ? 'Đang kiểm tra...' : label}
      </button>

      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Đăng nhập quản trị"
        description="Khách hàng xem mẫu và gửi yêu cầu làm thiệp không cần đăng nhập. Nhập đúng mật khẩu hoặc mã PIN quản trị để mở bảng điều khiển."
        maxWidthClassName="sm:max-w-md"
      >
        <AdminLoginForm
          onSuccess={handleLoginSuccess}
          inputId="integrated-admin-credential"
          autoFocus
        />
      </Dialog>
    </>
  );
}
