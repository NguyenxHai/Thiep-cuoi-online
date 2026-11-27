'use client';

import Link from 'next/link';
import { AdminLoginForm } from '@/components/shared/AdminLoginForm';

interface AdminLoginScreenProps {
  isUsingDefaultDevPassword: boolean;
  isAdminLoginReady?: boolean;
}

/**
 * Màn hình đăng nhập bảo vệ Trang Admin bằng mật khẩu hoặc mã PIN quản trị cấu hình trong môi trường máy chủ.
 */
export function AdminLoginScreen({
  isUsingDefaultDevPassword,
  isAdminLoginReady = true,
}: AdminLoginScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-12 text-[#2D2426]">
      <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
          Bảo Mật Khu Vực Quản Trị
        </p>
        <h1
          className="mt-2 text-2xl font-semibold sm:text-3xl"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          Đăng nhập trang quản trị
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#2D2426]/75">
          Khách hàng sử dụng thiệp không cần đăng nhập. Chỉ quản trị viên cần nhập đúng mật khẩu hoặc mã PIN để truy cập bảng điều khiển.
        </p>

        {!isAdminLoginReady && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[11px] leading-relaxed text-red-900">
            Hệ thống chưa thiết lập mật khẩu hoặc mã PIN quản trị riêng trên máy chủ. Vui lòng cấu hình khóa bảo mật trước khi đăng nhập.
          </div>
        )}

        {isAdminLoginReady && isUsingDefaultDevPassword && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[11px] leading-relaxed text-amber-900">
            Đang ở chế độ chạy thử cục bộ với cấu hình mặc định. Vui lòng thiết lập mật khẩu và mã PIN quản trị riêng trước khi đưa website lên mạng.
          </div>
        )}

        <div className="mt-6">
          <AdminLoginForm />
        </div>

        <div className="mt-6 border-t border-black/10 pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#8C3B4A] underline hover:opacity-80"
          >
            Quay về trang chủ website
          </Link>
        </div>
      </div>
    </div>
  );
}
