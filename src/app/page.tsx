import { CustomerTestimonialsSection } from '@/components/gallery/CustomerTestimonialsSection';
import { DynamicShowcaseHero } from '@/components/gallery/DynamicShowcaseHero';
import { SelectablePricingGrid } from '@/components/gallery/SelectablePricingGrid';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateCatalogSection } from '@/components/gallery/TemplateCatalogSection';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { Card, SectionHeading } from '@/components/ui';
import { getZaloConsultUrl } from '@/config/env';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import {
  loadEffectivePricingPackageList,
  loadTemplateCatalog,
} from '@/services/wedding-data-loader';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';

export const dynamic = 'force-dynamic';

const TOUCHPOINTS = [
  {
    title: 'Có nhạc',
    detail: 'Nhạc nền lãng mạn phát ngay khi chạm mở phong bì kèm nút bật tắt tiện lợi.',
  },
  {
    title: 'Có QR Code',
    detail: 'Hộp mừng cưới hai họ kèm nút sao chép số tài khoản và tải ảnh chuyển khoản.',
  },
  {
    title: 'Nhận thiệp sau 2-3 ngày',
    detail: 'Hoàn thiện chỉn chu nội dung, ảnh cưới và đường dẫn riêng sau 2-3 ngày.',
  },
];

export default async function HomePage() {
  const [templates, pricingPackages] = await Promise.all([
    loadTemplateCatalog(),
    loadEffectivePricingPackageList(),
  ]);
  const sampleSlug = MOCK_WEDDING_PHUONG_HUAN.slug;
  const coupleDisplay = `${MOCK_WEDDING_PHUONG_HUAN.groom_info.short_name} & ${MOCK_WEDDING_PHUONG_HUAN.bride_info.short_name}`;
  const eventDateDisplay = formatVietnamSolarDateDisplay(
    MOCK_WEDDING_PHUONG_HUAN.groom_event.solar_date,
  );
  const vipPackage = pricingPackages.find((pkg) => pkg.code === 'vip');

  return (
    <div data-tone="dark" className="min-h-screen bg-site-bg text-site-ink">
      {/* Khung đầu trang động: dải thiệp chạy ngang hai hàng & nút cuộn xuống danh sách mẫu */}
      <DynamicShowcaseHero
        templates={templates}
        coupleDisplay={coupleDisplay}
        sampleSlug={sampleSlug}
      />

      <div className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {/* Tóm tắt 3 điểm nổi bật */}
        <section aria-label="Ưu điểm nổi bật" className="grid gap-4 sm:grid-cols-3 md:gap-6">
          {TOUCHPOINTS.map((item, idx) => (
            <Card key={item.title} variant="surface">
              <span
                aria-hidden="true"
                className="font-siteSans block text-3xl font-semibold leading-none text-site-accent-text/85 tabular-nums"
              >
                0{idx + 1}
              </span>
              <h2 className="font-siteSans mt-3 text-lg font-semibold text-site-ink md:text-xl">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-site-muted">{item.detail}</p>
            </Card>
          ))}
        </section>

        {/* Khu vực Danh sách mẫu thiệp cưới */}
        <div id="danh-sach-mau" className="mt-16 scroll-mt-6">
          <SectionHeading
            eyebrow="Bộ sưu tập thiết kế"
            title="Danh sách mẫu thiệp cưới"
            accentText="tuyển chọn"
            description="Chọn mẫu thiệp ưng ý bên dưới để xem thử giao diện thực tế trên điện thoại và gửi yêu cầu thiết kế."
            align="center"
          />
        </div>

        {/* Lưới Card mẫu thiệp */}
        <TemplateCatalogSection
          templates={templates}
          coupleDisplay={coupleDisplay}
          eventDateDisplay={eventDateDisplay}
        />

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />

        {/* Cảm nhận thực tế từ các cặp cô dâu chú rể */}
        <CustomerTestimonialsSection />

        <section
          id="bang-gia"
          className="mt-16 scroll-mt-6 rounded-2xl border border-site-line bg-site-surface-soft p-5 sm:p-8"
        >
          <SectionHeading
            eyebrow="Bảng giá đồng nhất cho mọi mẫu thiệp"
            title="Ba gói dịch vụ —"
            accentText="Đầy đủ toàn bộ tính năng"
            description={
              vipPackage
                ? `Mọi mẫu giao diện đều tích hợp sẵn toàn bộ tính năng (Nhạc nền, Mừng cưới trực tuyến, Sổ lưu bút, Lịch tháng, Đếm ngược). Riêng ${vipPackage.name} hỗ trợ tùy biến theo ý tưởng riêng, tùy chọn số lượng ảnh và gắn thêm 1 video kỷ niệm dưới 30 giây.`
                : 'Mọi mẫu giao diện đều tích hợp sẵn toàn bộ tính năng (Nhạc nền, Mừng cưới trực tuyến, Sổ lưu bút, Lịch tháng, Đếm ngược).'
            }
            align="center"
          />

          <SelectablePricingGrid
            pricingPackages={pricingPackages}
            zaloUrl={getZaloConsultUrl()}
            mode="home"
            sampleSlug={sampleSlug}
          />
        </section>
      </div>

      <SiteFooter tone="dark" />
    </div>
  );
}
