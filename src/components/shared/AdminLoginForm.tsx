'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

interface AdminLoginFormProps {
  onSuccess?: () => void;
  inputId?: string;
  autoFocus?: boolean;
}

/**
 * Biểu mẫu đăng nhập quản trị dùng chung cho Trang /admin và Cửa sổ đăng nhập tích hợp trên website.
 * Cho phép đăng nhập bằng mật khẩu hoặc mã PIN quản trị, có nút ẩn/hiện và cơ chế khóa chống dò tự động.
 */
export function AdminLoginForm({
  onSuccess,
  inputId = 'admin-access-credential',
  autoFocus = false,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [credential, setCredential] = useState('');
  const [showCredential, setShowCredential] = useState(false);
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
        body: JSON.stringify({ credential }),
      });

      const body = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !body.authenticated) {
        setErrorMessage(body.error || 'Mật khẩu hoặc mã PIN quản trị chưa đúng.');
        return;
      }

      if (onSuccess) {
        onSuccess();
      } else {
        router.refresh();
      }
    } catch {
      setErrorMessage('Không thể kết nối máy chủ xác thực lúc này.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#2D2426]">
          Mật khẩu hoặc mã PIN quản trị
        </label>
        <div className="relative mt-1.5">
          <input
            id={inputId}
            type={showCredential ? 'text' : 'password'}
            required
            autoFocus={autoFocus}
            autoComplete="current-password"
            value={credential}
            onChange={(event) => setCredential(event.target.value)}
            placeholder="Nhập mật khẩu hoặc mã PIN quản trị"
            className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 pr-16 text-base outline-none focus:border-[#8C3B4A] sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowCredential((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold text-[#2D2426] transition hover:border-[#8C3B4A]"
          >
            {showCredential ? 'Ẩn' : 'Hiện'}
          </button>
        </div>
      </div>

      {errorMessage && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {errorMessage}
        </p>
      )}

      <p className="text-[11px] leading-relaxed text-[#2D2426]/65">
        Chỉ quản trị viên mới cần đăng nhập. Hệ thống tự động tạm khóa 15 phút nếu nhập sai quá 5 lần liên tiếp.
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-[#8C3B4A] py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {isSubmitting ? 'Đang xác thực...' : 'Đăng nhập quản trị'}
      </button>
    </form>
  );
}
