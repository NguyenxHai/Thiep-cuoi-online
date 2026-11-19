import Link from 'next/link';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { SITE_CONTACT_INFO } from '@/config/site-contact';

/**
 * Trang thông báo lịch sự khi khách mời truy cập sai đường dẫn hoặc liên kết không tồn tại.
 */
export default function NotFoundPage() {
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
          Không tìm thấy trang yêu cầu
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#2D2426]/75">
          Đường dẫn bạn truy cập có thể bị thiếu ký tự, đã thay đổi hoặc hiện không còn hoạt động.
          Vui lòng kiểm tra lại liên kết do cô dâu chú rể gửi tặng hoặc quay về trang chủ.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center rounded-full bg-[#8C3B4A] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 sm:w-auto"
          >
            Về trang chủ kho mẫu
          </Link>
          <ZaloConsultButton variant="outline" className="w-full sm:w-auto" />
        </div>
      </div>
    </main>
  );
}
