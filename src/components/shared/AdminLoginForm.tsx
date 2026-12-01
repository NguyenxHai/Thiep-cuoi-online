'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Button, Field, FieldHint, Input, Label, Notice } from '@/components/ui';

interface AdminLoginFormProps {
  onSuccess?: () => void;
  inputId?: string;
  autoFocus?: boolean;
}

function formatCountdownClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

/**
 * Biểu mẫu đăng nhập quản trị dùng chung cho Trang /admin và Cửa sổ đăng nhập tích hợp trên website.
 * Cho phép đăng nhập bằng mật khẩu chính hoặc mã PIN dùng 1 lần (hiệu lực 5 phút cho đúng thiết bị)
 * sau khi hệ thống gửi cảnh báo bảo mật về Gmail khi nhập sai 5 lần liên tiếp.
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
  const [otpSecondsLeft, setOtpSecondsLeft] = useState<number>(0);

  // Khi mở trang hoặc chuyển từ ứng dụng Gmail quay lại, tự đồng bộ thời hạn mã PIN 1 lần nếu thiết bị đang chờ xác thực
  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { otpChallenge?: { active?: boolean; expiresInSeconds?: number } | null } | null) => {
        if (!active || !data?.otpChallenge?.active) {
          return;
        }
        const secs = data.otpChallenge.expiresInSeconds ?? 0;
        if (secs > 0) {
          setOtpSecondsLeft(secs);
        }
      })
      .catch(() => {
        // Bỏ qua nếu tạm mất kết nối
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (otpSecondsLeft <= 0) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setOtpSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpSecondsLeft]);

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

      const body = (await res.json()) as {
        authenticated?: boolean;
        challengeActive?: boolean;
        emailSent?: boolean;
        otpExpiresInSeconds?: number;
        error?: string;
      };

      if (!res.ok || !body.authenticated) {
        if (body.challengeActive && (body.otpExpiresInSeconds ?? 0) > 0) {
          setOtpSecondsLeft(body.otpExpiresInSeconds ?? 300);
          if (body.emailSent) {
            setCredential('');
            setErrorMessage(null);
            return;
          }
        } else if (body.challengeActive === false) {
          setOtpSecondsLeft(0);
        }
        setErrorMessage(body.error || 'Mật khẩu hoặc mã PIN quản trị chưa đúng.');
        return;
      }

      setOtpSecondsLeft(0);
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

  const isOtpPending = otpSecondsLeft > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isOtpPending && (
        <Notice variant="warning">
          Hệ thống đang chờ xác thực bằng mã PIN 6 số dùng 1 lần đã gửi về Gmail quản trị (còn hiệu lực{' '}
          <span className="font-semibold tabular-nums">{formatCountdownClock(otpSecondsLeft)}</span> trên thiết bị này).
        </Notice>
      )}

      <Field id={inputId} required>
        <Label>
          {isOtpPending
            ? 'Nhập mã PIN 1 lần từ Gmail hoặc mật khẩu quản trị'
            : 'Mật khẩu hoặc mã PIN quản trị'}
        </Label>
        <div className="relative">
          <Input
            type={showCredential ? 'text' : 'password'}
            autoFocus={autoFocus}
            autoComplete={isOtpPending ? 'one-time-code' : 'current-password'}
            value={credential}
            onChange={(event) => setCredential(event.target.value)}
            placeholder={
              isOtpPending
                ? 'Nhập mã PIN 6 số từ Gmail (hoặc mật khẩu)'
                : 'Nhập mật khẩu hoặc mã PIN'
            }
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
          Chỉ quản trị viên mới cần đăng nhập. Nếu nhập sai liên tiếp 5 lần, hệ thống sẽ gửi thông báo kèm mã PIN dùng 1 lần (hiệu lực 5 phút) về Gmail để đăng nhập trên chính thiết bị đó.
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
