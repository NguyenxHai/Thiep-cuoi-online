import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { ButtonLink, Card, SectionHeading } from '@/components/ui';
import { SITE_CONTACT_INFO } from '@/config/site-contact';

/**
 * Trang thông báo lịch sự khi khách mời truy cập sai đường dẫn hoặc liên kết không tồn tại.
 */
export default function NotFoundPage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-site-bg px-4 py-16 text-site-ink">
      <Card as="section" className="w-full max-w-lg rounded-3xl p-8 text-center sm:p-10">
        <SectionHeading
          as="h1"
          align="center"
          eyebrow={SITE_CONTACT_INFO.brandName}
          title="Không tìm thấy trang yêu cầu"
          description="Đường dẫn bạn truy cập có thể bị thiếu ký tự, đã thay đổi hoặc hiện không còn hoạt động. Bạn vui lòng kiểm tra lại liên kết do cô dâu chú rể gửi tặng hoặc quay về trang chủ."
        />

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="md" className="w-full sm:w-auto">
            Về trang chủ kho mẫu
          </ButtonLink>
          <ZaloConsultButton variant="outline" className="w-full sm:w-auto" />
        </div>
      </Card>
    </main>
  );
}
