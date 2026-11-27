'use client';

import { useEffect } from 'react';
import { reportClientErrorToServer } from '@/components/shared/ClientErrorTracker';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { Button, ButtonLink, Card, SectionHeading } from '@/components/ui';
import { SITE_CONTACT_INFO } from '@/config/site-contact';

/**
 * Trang xử lý sự cố hiển thị thân thiện nếu trang gặp gián đoạn tạm thời.
 */
export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientErrorToServer({
      message: error?.message || 'Lỗi hiển thị trang trên trình duyệt khách.',
      source: 'error-boundary',
    });
  }, [error]);

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-site-bg px-4 py-16 text-site-ink">
      <Card as="section" className="w-full max-w-lg rounded-3xl p-8 text-center sm:p-10">
        <SectionHeading
          as="h1"
          align="center"
          eyebrow={SITE_CONTACT_INFO.brandName}
          title="Trang đang tạm thời gián đoạn"
          description="Việc tải trang đang mất nhiều thời gian hơn dự kiến. Bạn vui lòng thử tải lại trang sau giây lát hoặc nhắn trực tiếp để được hỗ trợ ngay."
        />

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => reset()}
            className="w-full sm:w-auto"
          >
            Thử tải lại trang
          </Button>
          <ButtonLink href="/" variant="secondary" size="md" className="w-full sm:w-auto">
            Về trang chủ
          </ButtonLink>
          <ZaloConsultButton variant="outline" className="w-full sm:w-auto" />
        </div>
      </Card>
    </main>
  );
}
