'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { reportClientErrorToServer } from '@/components/shared/ClientErrorTracker';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { SITE_CONTACT_INFO } from '@/config/site-contact';

/**
 * Trang xử lý sự cố hiển thị thân thiện nếu hệ thống gặp gián đoạn tạm thời.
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
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#FAF8F5] px-4 py-16 text-[#2D2426]">
      <div className="w-full max-w-lg rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#8C3B4A]">
          {SITE_CONTACT_INFO.brandName}
        </p>

        <h1
          className="mt-4 text-3xl font-semibold sm:text-4xl"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          Hệ thống đang tạm thời gián đoạn
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#2D2426]/75">
          Kết nối tới máy chủ đang mất nhiều thời gian hơn dự kiến. Quý khách vui lòng tải lại trang
          sau giây lát hoặc liên hệ bộ phận hỗ trợ nếu cần giúp đỡ.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex w-full items-center justify-center rounded-full bg-[#8C3B4A] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 sm:w-auto"
          >
            Thử tải lại trang
          </button>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center rounded-full border border-black/15 px-6 py-3 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] sm:w-auto"
          >
            Về trang chủ
          </Link>
          <ZaloConsultButton variant="outline" className="w-full sm:w-auto" />
        </div>
      </div>
    </main>
  );
}
