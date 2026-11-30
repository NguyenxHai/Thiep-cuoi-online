'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button, ButtonLink, Eyebrow } from '@/components/ui';

interface AdminPanelShellProps {
  children: ReactNode;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg';

/**
 * Khung giao diện quản trị chung (Sidebar + Header) chỉ áp dụng cho nhóm tuyến (panel):
 * - /admin: Bảng điều khiển tổng quan
 * - /admin/studio: Xưởng tạo mẫu thiệp
 * Tuyệt đối tách biệt khỏi tuyến xem trước /admin/studio/preview.
 */
export function AdminPanelShell({ children }: AdminPanelShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isStudioRoute = pathname?.startsWith('/admin/studio');
  const isMusicRoute = pathname?.startsWith('/admin/music');
  const isDashboardRoute = pathname === '/admin';

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-site-bg text-site-ink">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row">
        {/* Thanh bên điều hướng khu vực quản trị */}
        <aside className="border-b border-site-line bg-site-surface px-4 py-4 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
          <div className="flex items-center justify-between gap-3 lg:block">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/logo.webp"
                alt="Logo Chạm Studio"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-gold-400/40"
              />
              <div>
                <Eyebrow>Hệ thống quản trị</Eyebrow>
                <p className="font-serifEditorial mt-0.5 text-base font-semibold text-site-ink">
                  Chạm Studio
                </p>
              </div>
            </div>

            <Button
              variant="danger-outline"
              size="sm"
              onClick={handleLogout}
              className="lg:hidden"
            >
              Đăng xuất
            </Button>
          </div>

          <nav
            aria-label="Điều hướng quản trị"
            className="mt-4 flex flex-wrap gap-2 lg:mt-6 lg:flex-col lg:gap-1.5"
          >
            <Link
              href="/admin"
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold transition ${FOCUS_RING} ${
                isDashboardRoute
                  ? 'bg-site-accent text-site-on-accent'
                  : 'text-site-ink hover:bg-site-surface-soft hover:text-site-accent-text'
              }`}
            >
              Bảng điều khiển chính
            </Link>
            <Link
              href="/admin/studio"
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold transition ${FOCUS_RING} ${
                isStudioRoute
                  ? 'bg-site-accent text-site-on-accent'
                  : 'text-site-ink hover:bg-site-surface-soft hover:text-site-accent-text'
              }`}
            >
              Xưởng tạo mẫu thiệp
            </Link>
            <Link
              href="/admin/music"
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold transition ${FOCUS_RING} ${
                isMusicRoute
                  ? 'bg-site-accent text-site-on-accent'
                  : 'text-site-ink hover:bg-site-surface-soft hover:text-site-accent-text'
              }`}
            >
              Kho nhạc dùng chung
            </Link>
            <Link
              href="/"
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-site-muted transition hover:bg-site-surface-soft hover:text-site-accent-text ${FOCUS_RING}`}
            >
              Xem trang chủ khách hàng
            </Link>
          </nav>

          <div className="mt-8 hidden border-t border-site-line pt-5 lg:block">
            <Button
              variant="danger-outline"
              size="md"
              fullWidth
              onClick={handleLogout}
            >
              Đăng xuất quản trị
            </Button>
          </div>
        </aside>

        {/* Vùng nội dung chính */}
        <div className="min-w-0 flex-1">
          <header className="hidden items-center justify-between border-b border-site-line bg-site-surface px-6 py-3.5 lg:flex">
            <p className="text-sm font-medium text-site-muted">
              {isStudioRoute
                ? 'Xưởng thiết kế mẫu thiệp và xem trước trực tiếp'
                : isMusicRoute
                  ? 'Quản lý kho nhạc cưới dùng chung, nghe thử và chọn đoạn bắt đầu'
                  : 'Quản lý thiệp cưới, kho mẫu, bảng giá và yêu cầu khách hàng'}
            </p>
            <div className="flex items-center gap-3">
              {isMusicRoute ? (
                <ButtonLink href="/admin" variant="secondary" size="sm">
                  Về bảng điều khiển
                </ButtonLink>
              ) : (
                <ButtonLink href="/admin/music" variant="secondary" size="sm">
                  Kho nhạc dùng chung
                </ButtonLink>
              )}
              <ButtonLink
                href={isStudioRoute ? '/admin' : '/admin/studio'}
                variant="secondary"
                size="sm"
              >
                {isStudioRoute ? 'Về bảng điều khiển' : 'Mở xưởng tạo mẫu'}
              </ButtonLink>
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
