'use client';

import type { FormEvent } from 'react';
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
  return (
    <div className="flex min-h-screen items-center justify-center bg-site-bg px-4 py-12 text-site-ink">
      <Card variant="surface" className="w-full max-w-md rounded-3xl p-6 sm:p-8">
        <SectionHeading
          as="h1"
          eyebrow="Cổng quản lý cặp đôi"
          title={coupleHint}
          description={`${packageSummaryLabel}. Nhập mã PIN 6 chữ số được cấp để mở khóa trang tự sửa nội dung thiệp và xem danh sách khách xác nhận tham dự.`}
        />

        {isExpired ? (
          <Notice variant="danger" className="mt-6">
            Liên kết thiệp cưới này đã hết thời hạn lưu trữ theo gói dịch vụ. Vui lòng liên hệ để được hỗ trợ gia hạn.
          </Notice>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Field id="portal-passcode-input" required>
              <Label>Mã PIN (6 chữ số)</Label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                value={passcodeInput}
                onChange={(e) => onPasscodeChange(e.target.value)}
                placeholder="Nhập mã PIN 6 chữ số"
                className={
                  passcodeInput.length > 0
                    ? 'h-12 text-center text-lg font-semibold tracking-[0.28em]'
                    : 'h-12 text-center'
                }
              />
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
