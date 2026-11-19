import Link from 'next/link';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateCatalogSection } from '@/components/gallery/TemplateCatalogSection';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { AdminAccessTrigger } from '@/components/shared/AdminAccessTrigger';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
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
    title: 'Nhận thiệp sau 2 giờ',
    detail: 'Hoàn thiện nội dung, ảnh cưới và đường dẫn riêng nhanh chóng trong ngày.',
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
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-6 text-[#2D2426] sm:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Thanh đầu trang tích hợp nút đăng nhập riêng cho quản trị viên */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              className="text-sm font-semibold text-[#2D2426]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              {SITE_CONTACT_INFO.brandName}
            </span>
            <span className="text-[11px] text-[#2D2426]/65">
              Khách hàng tự do xem mẫu và đặt thiệp không cần đăng nhập
            </span>
          </div>

          <AdminAccessTrigger variant="header" label="Đăng nhập quản trị" />
        </div>

        {/* Banner & Giới thiệu nhấn mạnh 3 điểm chạm */}
        <header className="rounded-3xl border border-[#8C3B4A]/15 bg-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#8C3B4A]">
            Thiệp Cưới Trực Tuyến Cho Cặp Đôi Hiện Đại
          </p>
          <h1
            className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Trao Lời Mời Trọn Vẹn Trên Từng Điểm Chạm
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed opacity-80">
            Có nhạc – Có QR Code – Nhận thiệp sau 2 giờ. Chỉ cần gửi một bộ thông tin cưới của
            hai gia đình, bạn có thể xem và đổi qua mọi phong cách thiệp tức thời.
          </p>

          <div className="mx-auto mt-8 grid max-w-4xl gap-4 text-left sm:grid-cols-3">
            {TOUCHPOINTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#8C3B4A]/15 bg-[#FAF8F5] p-5"
              >
                <h2
                  className="text-base font-semibold text-[#8C3B4A]"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed opacity-75">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={`/${sampleSlug}`}
              className="inline-flex w-full items-center justify-center rounded-full bg-[#8C3B4A] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 sm:w-auto"
            >
              Xem thiệp mẫu thực tế
            </Link>
            <ZaloConsultButton className="w-full sm:w-auto" />
          </div>
        </header>

        {/* Bộ lọc 1 hàng theo Phong cách & Lưới Card Mockup khung điện thoại */}
        <TemplateCatalogSection
          templates={templates}
          coupleDisplay={coupleDisplay}
          eventDateDisplay={MOCK_WEDDING_PHUONG_HUAN.groom_event.solar_date}
        />

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />

        <section className="mt-16 rounded-2xl border border-black/10 bg-white p-8 shadow-sm">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-[#8C3B4A]">
              Bảng Giá Đồng Nhất Cho Mọi Mẫu Thiệp
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Hai Gói Dịch Vụ - Đầy Đủ Toàn Bộ Tính Năng
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed opacity-75">
              Mọi mẫu giao diện đều tích hợp sẵn toàn bộ tính năng (Nhạc nền, Mừng cưới trực tuyến,
              Sổ lưu bút, Lịch tháng, Đếm ngược) và giữ nguyên cấu trúc thiết kế ở cả hai gói.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {pricingPackages.map((pkg) => {
              const isPremium = pkg.code === 'premium';
              return (
                <div
                  key={pkg.code}
                  className={`flex flex-col justify-between rounded-2xl border p-6 ${
                    isPremium
                      ? 'border-[#8C3B4A] bg-[#FFF9FA]'
                      : 'border-black/10 bg-[#FAF8F5]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3
                        className="text-xl font-semibold"
                        style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                      >
                        {pkg.name}
                      </h3>
                      <span className="text-xl font-bold text-[#8C3B4A]">{pkg.price_display}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed opacity-75">{pkg.summary}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#2D2426] shadow-sm">
                        {pkg.photo_limit_label}
                      </span>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#8C3B4A] shadow-sm">
                        {pkg.retention_label}
                      </span>
                    </div>

                    <ul className="mt-5 list-disc space-y-2 pl-5 text-xs leading-relaxed opacity-85">
                      {pkg.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-black/5 pt-4">
                    <Link
                      href={`/${sampleSlug}`}
                      className={`inline-flex w-full items-center justify-center rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90 ${
                        isPremium
                          ? 'bg-[#8C3B4A] text-white'
                          : 'border border-[#8C3B4A] text-[#8C3B4A]'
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

      <SiteFooter />
    </div>
  );
}
