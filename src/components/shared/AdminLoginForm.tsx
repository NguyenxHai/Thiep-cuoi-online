'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button, Field, FieldHint, Input, Label, Notice } from '@/components/ui';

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
      <Field id={inputId} required>
        <Label>Mật khẩu hoặc mã PIN quản trị</Label>
        <div className="relative">
          <Input
            type={showCredential ? 'text' : 'password'}
            autoFocus={autoFocus}
            autoComplete="current-password"
            value={credential}
            onChange={(event) => setCredential(event.target.value)}
            placeholder="Nhập mật khẩu hoặc mã PIN"
            className="h-12 pr-20"
          />
          <button
            type="button"
            onClick={() => setShowCredential((prev) => !prev)}
            className="absolute right-2 top-1/2 min-h-[36px] -translate-y-1/2 rounded-full border border-site-line-strong bg-site-surface-soft px-3 text-xs font-semibold text-site-ink transition hover:bg-site-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus"
          >
            {showCredential ? 'Ẩn' : 'Hiện'}
          </button>
        </div>
        <FieldHint>
          Chỉ quản trị viên mới cần đăng nhập. Hệ thống tự động tạm khóa 15 phút nếu nhập sai quá 5 lần liên tiếp.
        </FieldHint>
      </Field>

      {errorMessage && <Notice variant="danger">{errorMessage}</Notice>}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={isSubmitting}
        loadingLabel="Đang xác thực..."
      >
        Đăng nhập quản trị
      </Button>
    </form>
  );
}
