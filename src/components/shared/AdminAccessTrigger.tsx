'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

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

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="integrated-admin-login-title"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-6 text-left shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
                  Khu Vực Quản Trị Viên
                </p>
                <h2
                  id="integrated-admin-login-title"
                  className="mt-1 text-xl font-semibold text-[#2D2426] sm:text-2xl"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Đăng Nhập Quản Trị
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full border border-black/15 px-3.5 py-1.5 text-xs font-semibold text-[#2D2426] transition hover:bg-black/5"
              >
                Đóng
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#2D2426]/75">
              Khách hàng xem mẫu và gửi yêu cầu làm thiệp không cần đăng nhập. Nhập đúng mật khẩu
              hoặc mã PIN quản trị để mở bảng điều khiển.
            </p>

            <div className="mt-5">
              <AdminLoginForm
                onSuccess={handleLoginSuccess}
                inputId="integrated-admin-credential"
                autoFocus
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
