import { CustomerTestimonialsSection } from '@/components/gallery/CustomerTestimonialsSection';
import { DynamicShowcaseHero } from '@/components/gallery/DynamicShowcaseHero';
import { SectionOrnament } from '@/components/gallery/SectionOrnament';
import { SelectablePricingGrid } from '@/components/gallery/SelectablePricingGrid';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { SiteStatsCards } from '@/components/gallery/SiteStatsCards';
import { TemplateCatalogSection } from '@/components/gallery/TemplateCatalogSection';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { SectionHeading } from '@/components/ui';
import { getZaloConsultUrl } from '@/config/env';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import { loadSitePublicStats } from '@/services/site-stats.service';
import {
  loadEffectivePricingPackageList,
  loadTemplateCatalog,
} from '@/services/wedding-data-loader';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [templates, pricingPackages, siteStats] = await Promise.all([
    loadTemplateCatalog(),
    loadEffectivePricingPackageList(),
    loadSitePublicStats(),
  ]);
  const sampleSlug = MOCK_WEDDING_PHUONG_HUAN.slug;
  const coupleDisplay = `${MOCK_WEDDING_PHUONG_HUAN.groom_info.short_name} & ${MOCK_WEDDING_PHUONG_HUAN.bride_info.short_name}`;
  const eventDateDisplay = formatVietnamSolarDateDisplay(
    MOCK_WEDDING_PHUONG_HUAN.groom_event.solar_date,
  );
  const vipPackage = pricingPackages.find((pkg) => pkg.code === 'vip');

  return (
    <div className="min-h-screen bg-site-bg text-site-ink">
      {/* Khung đầu trang động: dải thiệp chạy ngang hai hàng & nút cuộn xuống danh sách mẫu */}
      <DynamicShowcaseHero
        templates={templates}
        coupleDisplay={coupleDisplay}
        sampleSlug={sampleSlug}
      />

      <div className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8">
        {/* Thống kê lượt truy cập, khách đã đặt hàng & số lượng mẫu trong kho */}
        <SiteStatsCards initialStats={siteStats} />

        {/* Khu vực Danh sách mẫu thiệp cưới */}
        <div id="danh-sach-mau" className="mt-14 scroll-mt-6 sm:mt-16">
          <RevealOnScroll>
            <SectionOrnament />
            <SectionHeading
              eyebrow="Bộ sưu tập thiết kế"
              title="Danh sách mẫu thiệp cưới"
              accentText="tuyển chọn"
              description="Chọn mẫu thiệp ưng ý bên dưới để xem thử giao diện thực tế trên điện thoại và gửi yêu cầu thiết kế."
              align="center"
            />
          </RevealOnScroll>
        </div>

        {/* Lưới Card mẫu thiệp */}
        <TemplateCatalogSection
          templates={templates}
          coupleDisplay={coupleDisplay}
          eventDateDisplay={eventDateDisplay}
        />

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />
      </div>

      {/* Cảm nhận thực tế từ các cặp cô dâu chú rể trên dải nền hồng phấn */}
      <div className="border-y border-site-line bg-site-surface-soft py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <CustomerTestimonialsSection />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        <section id="bang-gia" className="scroll-mt-6">
          <RevealOnScroll>
            <SectionOrnament />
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
          </RevealOnScroll>

          <SelectablePricingGrid
            pricingPackages={pricingPackages}
            zaloUrl={getZaloConsultUrl()}
            mode="home"
            sampleSlug={sampleSlug}
            templateSlugs={templates.map((t) => t.slug)}
          />
        </section>
      </div>

      <SiteFooter
        tone="dark"
        sampleSlug={sampleSlug}
        templateSlugs={templates.map((t) => t.slug)}
      />
    </div>
  );
}
