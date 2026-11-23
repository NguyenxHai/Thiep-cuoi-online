'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

interface AdminPanelShellProps {
  children: ReactNode;
}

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
  const isDashboardRoute = pathname === '/admin';

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2426]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row">
        {/* Thanh bên điều hướng khu vực quản trị */}
        <aside className="border-b border-black/10 bg-white px-4 py-4 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
          <div className="flex items-center justify-between gap-3 lg:block">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
                Hệ Thống Quản Trị
              </p>
              <p
                className="mt-1 text-lg font-semibold text-[#2D2426]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Không Gian Quản Lý
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 lg:hidden"
            >
              Đăng xuất
            </button>
          </div>

          <nav
            aria-label="Điều hướng quản trị"
            className="mt-4 flex flex-wrap gap-2 lg:mt-6 lg:flex-col lg:gap-1.5"
          >
            <Link
              href="/admin"
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                isDashboardRoute
                  ? 'bg-[#8C3B4A] text-white shadow-xs'
                  : 'text-[#2D2426]/80 hover:bg-[#FAF8F5] hover:text-[#8C3B4A]'
              }`}
            >
              Bảng điều khiển chính
            </Link>
            <Link
              href="/admin/studio"
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                isStudioRoute
                  ? 'bg-[#8C3B4A] text-white shadow-xs'
                  : 'text-[#2D2426]/80 hover:bg-[#FAF8F5] hover:text-[#8C3B4A]'
              }`}
            >
              Xưởng tạo mẫu thiệp
            </Link>
            <Link
              href="/"
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-[#2D2426]/75 transition hover:bg-[#FAF8F5] hover:text-[#8C3B4A]"
            >
              Xem trang chủ khách hàng
            </Link>
          </nav>

          <div className="mt-8 hidden border-t border-black/10 pt-5 lg:block">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Đăng xuất quản trị
            </button>
          </div>
        </aside>

        {/* Vùng nội dung chính */}
        <div className="min-w-0 flex-1">
          <header className="hidden items-center justify-between border-b border-black/10 bg-white px-6 py-3.5 lg:flex">
            <p className="text-xs font-medium text-[#2D2426]/70">
              {isStudioRoute
                ? 'Xưởng thiết kế mẫu thiệp và xem trước trực tiếp'
                : 'Quản lý thiệp cưới, kho mẫu, bảng giá và yêu cầu khách hàng'}
            </p>
            <div className="flex items-center gap-3 text-xs">
              <Link
                href={isStudioRoute ? '/admin' : '/admin/studio'}
                className="rounded-full border border-[#8C3B4A]/30 bg-[#FFF9FA] px-4 py-1.5 font-semibold text-[#8C3B4A] transition hover:bg-[#8C3B4A] hover:text-white"
              >
                {isStudioRoute ? 'Về bảng điều khiển' : 'Mở xưởng tạo mẫu'}
              </Link>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
