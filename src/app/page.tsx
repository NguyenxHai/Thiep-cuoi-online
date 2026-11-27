import Link from 'next/link';
import { DynamicShowcaseHero } from '@/components/gallery/DynamicShowcaseHero';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateCatalogSection } from '@/components/gallery/TemplateCatalogSection';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import {
  loadEffectivePricingPackageList,
  loadTemplateCatalog,
} from '@/services/wedding-data-loader';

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

  return (
    <div data-tone="dark" className="min-h-screen bg-site-bg text-site-ink">
      {/* Khung đầu trang động: dải thiệp chạy ngang hai hàng & nút cuộn xuống danh sách mẫu */}
      <DynamicShowcaseHero
        templates={templates}
        coupleDisplay={coupleDisplay}
        sampleSlug={sampleSlug}
      />

      <div className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:pt-10">
        {/* Tóm tắt 3 điểm nổi bật */}
        <section aria-label="Ưu điểm nổi bật" className="grid gap-4 sm:grid-cols-3">
          {TOUCHPOINTS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-[#241A1D] p-5 shadow-lg"
            >
              <h2
                className="text-base font-semibold text-[#F06C88]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">{item.detail}</p>
            </div>
          ))}
        </section>

        {/* Khu vực Danh sách mẫu & Bộ lọc phong cách */}
        <div id="danh-sach-mau" className="mt-14 scroll-mt-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#F06C88]">
            Bộ Sưu Tập Thiết Kế
          </p>
          <h2
            className="mt-2 text-2xl font-semibold text-white sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Danh Sách Mẫu Thiệp Cưới Tuyển Chọn
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
            Chọn phong cách phù hợp bên dưới để xem thử giao diện thực tế trên điện thoại và gửi yêu
            cầu thiết kế.
          </p>
        </div>

        {/* Bộ lọc 1 hàng theo Phong cách & Lưới Card Mockup khung điện thoại */}
        <TemplateCatalogSection
          templates={templates}
          coupleDisplay={coupleDisplay}
          eventDateDisplay={MOCK_WEDDING_PHUONG_HUAN.groom_event.solar_date}
        />

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />

        <section
          id="bang-gia"
          className="mt-16 scroll-mt-6 rounded-2xl border border-white/10 bg-[#1E1518] p-6 shadow-xl sm:p-8"
        >
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-[#F06C88]">
              Bảng Giá Đồng Nhất Cho Mọi Mẫu Thiệp
            </p>
            <h2
              className="mt-2 text-2xl font-semibold text-white sm:text-3xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Ba Gói Dịch Vụ - Đầy Đủ Toàn Bộ Tính Năng
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/75">
              Mọi mẫu giao diện đều tích hợp sẵn toàn bộ tính năng (Nhạc nền, Mừng cưới trực tuyến,
              Sổ lưu bút, Lịch tháng, Đếm ngược). Riêng Gói Premium hỗ trợ tùy biến theo ý tưởng
              riêng, tùy chọn số lượng ảnh và gắn thêm 1 video kỷ niệm dưới 30 giây.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {pricingPackages.map((pkg) => {
              const isVip = pkg.code === 'vip';
              const isPremium = pkg.code === 'premium';
              return (
                <div
                  key={pkg.code}
                  className={`flex flex-col justify-between rounded-2xl border p-6 ${
                    isVip
                      ? 'border-[#F06C88] bg-[#331D25] shadow-lg'
                      : isPremium
                        ? 'border-[#E35B77]/65 bg-[#2B1B21]'
                        : 'border-white/10 bg-[#241A1D]'
                  }`}
                >
                  <div>
                    {isVip && (
                      <span className="mb-2 inline-block rounded-full bg-[#E35B77] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Theo ý tưởng riêng + Video
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-3">
                      <h3
                        className="text-xl font-semibold text-white"
                        style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                      >
                        {pkg.name}
                      </h3>
                      <span className="text-xl font-bold text-[#F06C88]">{pkg.price_display}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">{pkg.summary}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                        {pkg.photo_limit_label}
                      </span>
                      <span className="rounded-full border border-[#F06C88]/30 bg-[#F06C88]/15 px-3 py-1 text-xs font-medium text-[#FF9FB3]">
                        {pkg.retention_label}
                      </span>
                      {pkg.allow_video && (
                        <span className="rounded-full border border-[#F06C88]/40 bg-[#F06C88]/20 px-3 py-1 text-xs font-medium text-white">
                          Kèm 1 video dưới 30s
                        </span>
                      )}
                    </div>

                    <ul className="mt-5 list-disc space-y-2 pl-5 text-xs leading-relaxed text-white/80">
                      {pkg.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
                    <Link
                      href={`/${sampleSlug}`}
                      className={`inline-flex w-full items-center justify-center rounded-full px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider leading-snug transition hover:opacity-90 ${
                        isVip || isPremium
                          ? 'bg-[#E35B77] text-white'
                          : 'border border-[#F06C88]/50 text-[#F06C88] hover:bg-white/5'
                      }`}
                    >
                      Trải nghiệm thiệp mẫu với {pkg.name}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <SiteFooter tone="dark" />
    </div>
  );
}
