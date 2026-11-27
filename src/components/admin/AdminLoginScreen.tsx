'use client';

import { AdminLoginForm } from '@/components/shared/AdminLoginForm';
import { ButtonLink, Card, Notice, SectionHeading } from '@/components/ui';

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
    <div className="flex min-h-screen items-center justify-center bg-site-bg px-4 py-12 text-site-ink">
      <Card variant="surface" className="w-full max-w-md rounded-3xl p-6 sm:p-8">
        <SectionHeading
          as="h1"
          eyebrow="Bảo mật khu vực quản trị"
          title="Đăng nhập trang quản trị"
          description="Khách hàng sử dụng thiệp không cần đăng nhập. Chỉ quản trị viên cần nhập đúng mật khẩu hoặc mã PIN để truy cập bảng điều khiển."
        />

        {!isAdminLoginReady && (
          <Notice variant="danger" className="mt-4">
            Hệ thống chưa thiết lập mật khẩu hoặc mã PIN quản trị riêng trên máy chủ. Vui lòng cấu hình khóa bảo mật trước khi đăng nhập.
          </Notice>
        )}

        {isAdminLoginReady && isUsingDefaultDevPassword && (
          <Notice variant="warning" className="mt-4">
            Đang ở chế độ chạy thử cục bộ với cấu hình mặc định. Vui lòng thiết lập mật khẩu và mã PIN quản trị riêng trước khi đưa website lên mạng.
          </Notice>
        )}

        <div className="mt-6">
          <AdminLoginForm />
        </div>

        <div className="mt-6 border-t border-site-line pt-4 text-center">
          <ButtonLink href="/" variant="ghost" size="sm">
            Quay về trang chủ website
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
