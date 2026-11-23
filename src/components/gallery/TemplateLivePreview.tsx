'use client';

import { useState } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Hiện đại - Tối giản',
};

const FEATURE_ITEMS = [
  'Phong bì mở thiệp kèm nhạc nền',
  'Cá nhân hóa tên từng khách mời qua đường dẫn',
  'Đồng hồ đếm ngược & Lịch tháng đánh dấu ngày cưới',
  'Thông tin hai họ & Bản đồ chỉ đường riêng',
  'Thư viện ảnh cưới sắc nét hỗ trợ phóng to',
  'Hộp mừng cưới QR Code cho Nhà Trai và Nhà Gái',
  'Sổ lưu bút & Xác nhận tham dự theo thời gian thực',
  'Lịch trình buổi lễ & Gợi ý trang phục',
];

interface TemplateLivePreviewProps {
  template: TemplateSummary;
  sampleWeddingSlug: string;
  onOrderClick?: () => void;
}

/**
 * Khối xem thử tương tác cho Trang Chi tiết Mẫu thiệp:
 * - Trên máy tính: Nhúng bản xem thử trong khung điện thoại cố định 375x812 để giữ đúng tỷ lệ di động.
 * - Trên điện thoại: Ẩn hoàn toàn khung nhúng tránh kẹt cuộn trang, hiển thị nút lớn mở sang tab mới.
 */
export function TemplateLivePreview({
  template,
  sampleWeddingSlug,
  onOrderClick,
}: TemplateLivePreviewProps) {
  const [guestName, setGuestName] = useState('Anh Tuấn');
  const trimmedName = guestName.trim();

  const queryParams = new URLSearchParams();
  queryParams.set('template', template.slug);
  queryParams.set('preview', '1');
  if (trimmedName) {
    queryParams.set('name', trimmedName);
  }

  const liveDemoUrl = `/${sampleWeddingSlug}?${queryParams.toString()}`;
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12">
      {/* Cột trái: Thông tin mẫu, tùy chỉnh tên xem thử & nút mở trên di động */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7">
          <p
            className="text-xs font-semibold uppercase tracking-[0.22em]"
            style={{ color: primaryColor }}
          >
            {STYLE_LABELS[template.style_category]}
          </p>
          <h2
            className="mt-2 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {template.name}
          </h2>
          {template.description && (
            <p className="mt-3 text-sm leading-relaxed text-[#2D2426]/80">
              {template.description}
            </p>
          )}

          {/* Ô thử cá nhân hóa tên khách mời ngay trong khung xem thử */}
          <div className="mt-6 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
            <label
              htmlFor="detail-guest-name"
              className="block text-xs font-semibold text-[#2D2426]"
            >
              Thử đổi tên khách mời hiển thị trên thiệp
            </label>
            <input
              id="detail-guest-name"
              type="text"
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              placeholder="Để trống để hiển thị mặc định Quý khách"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
            />
            <p className="mt-2 text-xs leading-relaxed text-[#2D2426]/65">
              Bản xem thử sẽ cập nhật tức thời lời kính mời theo tên bạn vừa nhập.
            </p>
          </div>

          {/* Giao diện Điện thoại (Mobile): Ẩn hoàn toàn iframe, hiển thị ảnh tĩnh và nút mở toàn màn hình */}
          <div className="mt-6 space-y-4 md:hidden">
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#F5F0EB]">
              <img
                src={template.thumbnail_url}
                alt={template.name}
                className="aspect-[4/4.3] w-full object-cover"
              />
            </div>

            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-full px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white shadow-md transition hover:opacity-90"
              style={{ backgroundColor: primaryColor }}
            >
              Bấm để xem thử toàn màn hình
            </a>
            <p className="text-center text-xs text-[#2D2426]/65">
              Bản xem thử mở sang cửa sổ mới để trải nghiệm thao tác cuộn và nhạc nền mượt mà nhất.
            </p>
          </div>

          {/* Nút phụ trên máy tính để mở toàn màn hình khi cần */}
          <div className="mt-6 hidden md:block">
            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center rounded-full border px-5 py-3 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
              style={{ borderColor: primaryColor, color: primaryColor }}
            >
              Mở bản xem thử sang cửa sổ mới
            </a>
          </div>

          {/* Nút Đặt làm mẫu này: mở cửa sổ nổi nhập thông tin, không gắn link chuyển thẳng sang Zalo */}
          {onOrderClick && (
            <div className="mt-3">
              <button
                type="button"
                onClick={onOrderClick}
                className="inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: primaryColor }}
              >
                Đặt làm mẫu này
              </button>
            </div>
          )}

          <div className="mt-3">
            <ZaloConsultButton className="w-full py-3.5" />
          </div>
        </div>

        {/* Danh sách tính năng tích hợp đầy đủ trên mẫu */}
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7">
          <h3
            className="text-lg font-semibold text-[#2D2426]"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Trọn bộ tính năng có sẵn trong mẫu
          </h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-xs leading-relaxed text-[#2D2426]/80 sm:text-sm">
            {FEATURE_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cột phải (Giao diện Máy tính): Khung giả lập điện thoại cố định 375px x 812px bọc iframe */}
      <div className="hidden md:flex md:flex-col md:items-center lg:col-span-7">
        <div className="rounded-[3rem] border-[10px] border-[#251E20] bg-[#251E20] p-2.5 shadow-2xl">
          {/* Thanh tai thỏ giả lập mặt trước điện thoại */}
          <div className="mx-auto mb-2.5 flex w-24 items-center justify-center gap-2 rounded-full bg-[#151112] py-1">
            <span className="h-1.5 w-10 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>

          <div
            className="overflow-hidden rounded-[2.2rem] bg-white"
            style={{ width: '375px', height: '812px' }}
          >
            <iframe
              src={liveDemoUrl}
              title={`Xem thử mẫu thiệp ${template.name}`}
              className="h-full w-full border-0 bg-white"
            />
          </div>

          {/* Thanh điều hướng đáy giả lập */}
          <div className="mx-auto mt-2.5 h-1 w-28 rounded-full bg-white/30" />
        </div>

        <p className="mt-4 text-xs text-[#2D2426]/70">
          Khung mô phỏng chuẩn màn hình điện thoại (375 x 812) — Bấm trực tiếp vào phong bì bên trong để mở thiệp.
        </p>
      </div>
    </div>
  );
}
