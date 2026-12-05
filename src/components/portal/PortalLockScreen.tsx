'use client';

import { useState, type FormEvent } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Label,
  Notice,
  SectionHeading,
} from '@/components/ui';

interface PortalLockScreenProps {
  slug: string;
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
  passcodeInput: string;
  isAuthenticating: boolean;
  authError: string | null;
  onPasscodeChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Màn hình xác thực mã PIN 6 chữ số để mở khóa Cổng quản lý của cô dâu & chú rể.
 */
export function PortalLockScreen({
  slug,
  coupleHint,
  packageSummaryLabel,
  isExpired,
  passcodeInput,
  isAuthenticating,
  authError,
  onPasscodeChange,
  onSubmit,
}: PortalLockScreenProps) {
  const [showPasscode, setShowPasscode] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-site-bg px-4 py-12 text-site-ink">
      <Card variant="surface" className="w-full max-w-md rounded-3xl p-6 sm:p-8">
        <SectionHeading
          as="h1"
          eyebrow="Cổng quản lý cặp đôi"
          title={coupleHint}
          description={`${packageSummaryLabel}. Nhập mã PIN 6 chữ số được cấp để mở khóa công cụ tạo liên kết mời gửi khách và theo dõi xác nhận tham dự.`}
        />

        {isExpired ? (
          <Notice variant="danger" className="mt-6">
            Liên kết thiệp cưới này đã hết thời hạn lưu trữ theo gói dịch vụ. Vui lòng liên hệ để được hỗ trợ gia hạn.
          </Notice>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Field id="portal-passcode-input" required>
              <Label>Mã PIN (6 chữ số)</Label>
              <div className="relative">
                <Input
                  type={showPasscode ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={passcodeInput}
                  onChange={(e) => onPasscodeChange(e.target.value)}
                  placeholder="Nhập mã PIN 6 chữ số"
                  className={
                    passcodeInput.length > 0
                      ? 'h-12 px-11 text-center text-lg font-semibold tracking-[0.28em]'
                      : 'h-12 px-11 text-center'
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? 'Ẩn mã bảo mật' : 'Xem mã bảo mật'}
                  aria-pressed={showPasscode}
                  title={showPasscode ? 'Ẩn mã' : 'Xem mã'}
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-site-muted transition hover:bg-site-surface-soft hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus"
                >
                  {showPasscode ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-3.17 4.49" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4.5 w-4.5"
                      aria-hidden="true"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </Field>

            {authError && <Notice variant="danger">{authError}</Notice>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isAuthenticating}
              loadingLabel="Đang kiểm tra..."
            >
              Mở khóa quản lý thiệp
            </Button>
          </form>
        )}

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-site-line pt-4 sm:flex-row">
          <ButtonLink href={`/${slug}`} variant="ghost" size="sm">
            Quay lại xem trang thiệp cưới
          </ButtonLink>
          <ZaloConsultButton variant="outline" />
        </div>
      </Card>
    </div>
  );
}
