import Link from 'next/link';
import { TemplateShowcaseActions } from '@/components/gallery/TemplateShowcaseActions';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import { loadTemplateCatalog } from '@/services/wedding-data-loader';
import type { TemplateStyleCategory } from '@/types/template.types';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

const FEATURE_LABELS: Record<string, string> = {
  countdown: 'Đếm ngược ngày cưới',
  album: 'Thư viện ảnh phóng to',
  love_story: 'Câu chuyện tình yêu',
  timeline: 'Lịch trình & Trang phục',
  map: 'Bản đồ hai họ',
  music: 'Nhạc nền phong bì',
  bank_qr: 'Hộp mừng cưới mã QR',
  rsvp: 'Xác nhận tham dự & Lưu bút',
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const templates = await loadTemplateCatalog();
  const sampleSlug = MOCK_WEDDING_PHUONG_HUAN.slug;

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-12 text-[#2D2426]">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-[#8C3B4A]">
            Kho Mẫu Thiệp Cưới Trực Tuyến
          </p>
          <h1
            className="mt-3 text-3xl font-semibold sm:text-5xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Một Hồ Sơ Đám Cưới - Nhiều Phong Cách Giao Diện
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed opacity-75">
            Toàn bộ các mẫu dưới đây cùng nạp chung một bộ thông tin động của cặp đôi{' '}
            {MOCK_WEDDING_PHUONG_HUAN.groom_info.short_name} &amp;{' '}
            {MOCK_WEDDING_PHUONG_HUAN.bride_info.short_name}, minh họa khả năng chuyển đổi mẫu
            tức thời mà không thay đổi nội dung.
          </p>
        </header>

        <TemplateShowcaseActions templates={templates} sampleWeddingSlug={sampleSlug} />

        <section className="mt-10 grid gap-7 md:grid-cols-3">
          {templates.map((template) => {
            const demoUrl = `/${sampleSlug}?template=${template.slug}&preview=1&name=Anh%20Tu%E1%BA%A5n`;

            return (
              <article
                key={template.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="aspect-[16/11] w-full overflow-hidden bg-[#F5F0EB]">
                    <img
                      src={template.thumbnail_url}
                      alt={template.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-3 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: template.default_config.secondary_color ?? '#F8ECEE',
                          color: template.default_config.primary_color ?? '#8C3B4A',
                        }}
                      >
                        {STYLE_LABELS[template.style_category]}
                      </span>
                      <span className="text-sm font-semibold text-[#8C3B4A]">
                        {template.price.toLocaleString('vi-VN')} đ
                      </span>
                    </div>

                    <h2
                      className="mt-3 text-xl font-semibold"
                      style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                    >
                      {template.name}
                    </h2>

                    {template.description && (
                      <p className="mt-2 text-xs leading-relaxed opacity-75">
                        {template.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {template.features.map((feat) => (
                        <span
                          key={feat}
                          className="rounded-md bg-[#F7F4F0] px-2 py-1 text-[11px] opacity-80"
                        >
                          {FEATURE_LABELS[feat] ?? feat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/5 px-6 py-4">
                  <Link
                    href={demoUrl}
                    className="inline-flex w-full items-center justify-center rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                    style={{
                      backgroundColor: template.default_config.primary_color ?? '#8C3B4A',
                    }}
                  >
                    Xem thử mẫu thiệp này
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
