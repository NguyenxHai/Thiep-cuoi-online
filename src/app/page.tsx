import { DynamicShowcaseHero } from '@/components/gallery/DynamicShowcaseHero';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateCatalogSection } from '@/components/gallery/TemplateCatalogSection';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import {
  Badge,
  ButtonLink,
  Card,
  PriceTag,
  SectionHeading,
  buildButtonClasses,
} from '@/components/ui';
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
                className="font-serifClassic block text-3xl font-light italic leading-none text-site-accent-text/85"
              >
                0{idx + 1}
              </span>
              <h2 className="font-serifClassic mt-3 text-lg font-normal text-site-ink md:text-xl">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-site-muted">{item.detail}</p>
            </Card>
          ))}
        </section>

        {/* Khu vực Danh sách mẫu & Bộ lọc phong cách */}
        <div id="danh-sach-mau" className="mt-16 scroll-mt-6">
          <SectionHeading
            eyebrow="Bộ sưu tập thiết kế"
            title="Danh sách mẫu thiệp cưới"
            accentText="tuyển chọn"
            description="Chọn phong cách phù hợp bên dưới để xem thử giao diện thực tế trên điện thoại và gửi yêu cầu thiết kế."
            align="center"
          />
        </div>

        {/* Bộ lọc 1 hàng theo Phong cách & Lưới Card Mockup khung điện thoại */}
        <TemplateCatalogSection
          templates={templates}
          coupleDisplay={coupleDisplay}
          eventDateDisplay={eventDateDisplay}
        />

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />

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

          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
            {pricingPackages.map((pkg) => {
              const isVip = pkg.code === 'vip' || pkg.name.toLowerCase().includes('premium');
              const isPremium = pkg.code === 'premium';
              return (
                <Card
                  key={pkg.code}
                  variant={isVip ? 'highlight' : 'surface'}
                  className={`flex flex-col justify-between ${
                    isVip ? 'bg-gradient-to-b from-site-accent-soft/45 to-site-surface md:-translate-y-1' : ''
                  }`.trim()}
                >
                  <div>
                    {isVip && (
                      <Badge variant="accent" className="mb-3">
                        Theo ý tưởng riêng + Video
                      </Badge>
                    )}
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serifEditorial text-lg font-semibold text-site-ink md:text-xl">
                        {pkg.name}
                      </h3>
                      <PriceTag
                        priceText={pkg.price_display}
                        size="md"
                        className="text-site-accent-text"
                      />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-site-muted">{pkg.summary}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge variant="neutral">{pkg.photo_limit_label}</Badge>
                      <Badge variant="accent">{pkg.retention_label}</Badge>
                      {pkg.allow_video && <Badge variant="accent">Kèm 1 video dưới 30s</Badge>}
                    </div>

                    <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-site-muted">
                      {pkg.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-site-line pt-4">
                    {isVip ? (
                      <ButtonLink
                        href={getZaloConsultUrl()}
                        variant="primary"
                        size="md"
                        fullWidth
                      >
                        Liên hệ
                      </ButtonLink>
                    ) : (
                      <>
                        <SmoothScrollLink
                          href="#danh-sach-mau"
                          className={buildButtonClasses({
                            variant: isPremium ? 'primary' : 'secondary',
                            size: 'md',
                            fullWidth: true,
                          })}
                        >
                          Chọn mẫu thiệp
                        </SmoothScrollLink>
                        <ButtonLink href={`/${sampleSlug}`} variant="ghost" size="md" fullWidth>
                          Xem thiệp mẫu
                        </ButtonLink>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>

      <SiteFooter tone="dark" />
    </div>
  );
}
