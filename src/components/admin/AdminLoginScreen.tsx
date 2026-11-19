'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

interface AdminLoginScreenProps {
  isUsingDefaultDevPassword: boolean;
}

/**
 * Màn hình đăng nhập bảo vệ Trang Admin nội bộ bằng mật khẩu quản trị cấu hình trong tệp môi trường.
 */
export function AdminLoginScreen({ isUsingDefaultDevPassword }: AdminLoginScreenProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const body = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !body.authenticated) {
        setErrorMessage(body.error || 'Mật khẩu quản trị chưa đúng.');
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage('Không thể kết nối máy chủ xác thực lúc này.');
    } finally {
      setIsSubmitting(false);
    }
  }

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
          Đăng Nhập Trang Admin
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#2D2426]/75">
          Vui lòng nhập mật khẩu quản trị viên để truy cập danh sách yêu cầu đặt thiệp, kho mẫu, bảng giá chung và trình xuất bản thiệp mới.
        </p>

        {isUsingDefaultDevPassword && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[11px] leading-relaxed text-amber-900">
            Lưu ý: Hiện đang dùng mật khẩu chạy thử cục bộ (<span className="font-semibold">admin123456</span>). Khi sử dụng chính thức, bạn hãy đặt giá trị riêng cho <span className="font-semibold">ADMIN_ACCESS_PASSWORD</span> trong tệp cấu hình môi trường.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-access-password"
              className="block text-xs font-semibold text-[#2D2426]"
            >
              Mật khẩu quản trị
            </label>
            <input
              id="admin-access-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Nhập mật khẩu quản trị"
              className="mt-1.5 w-full rounded-2xl border border-black/15 px-4 py-3 text-sm outline-none focus:border-[#8C3B4A]"
            />
          </div>

          {errorMessage && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#8C3B4A] py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? 'Đang xác thực...' : 'Đăng nhập quản trị'}
          </button>
        </form>
      </div>
    </div>
  );
}
