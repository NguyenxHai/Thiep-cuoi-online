'use client';

import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  formatEngagementCount,
  getTemplateDisplayCode,
  resolveTemplateEngagementMetrics,
  type TemplateEngagementMetrics,
} from '@/config/template-metrics';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Hiện đại - Tối giản',
};

const QUICK_HIGHLIGHTS = [
  'Chỉnh sửa thông tin trực quan, không cần kinh nghiệm thiết kế',
  'Gửi đường dẫn riêng cho khách qua Zalo, Messenger hoặc mạng xã hội',
  'Hiển thị sắc nét trên cả điện thoại lẫn máy tính',
];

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
 * - Hiển thị số liệu lượt thích (khởi đầu từ 0), lượt xem, lượt chia sẻ và tăng giảm thật khi người dùng tương tác.
 * - Hiển thị mã QR quét trực tiếp trên điện thoại cùng khung giả lập 375x812 trên máy tính.
 */
export function TemplateLivePreview({
  template,
  sampleWeddingSlug,
  onOrderClick,
}: TemplateLivePreviewProps) {
  const [guestName, setGuestName] = useState('Anh Tuấn');
  const [debouncedGuestName, setDebouncedGuestName] = useState('Anh Tuấn');
  const [metrics, setMetrics] = useState<TemplateEngagementMetrics>(() =>
    resolveTemplateEngagementMetrics(template),
  );
  const [hasLiked, setHasLiked] = useState(false);
  const [isUpdatingLike, setIsUpdatingLike] = useState(false);
  const [isUpdatingShare, setIsUpdatingShare] = useState(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [mobileQrDataUrl, setMobileQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedGuestName(guestName);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [guestName]);

  const trimmedName = debouncedGuestName.trim();
  const queryParams = new URLSearchParams();
  queryParams.set('template', template.slug);
  queryParams.set('preview', '1');
  if (trimmedName) {
    queryParams.set('name', trimmedName);
  }

  const liveDemoUrl = `/${sampleWeddingSlug}?${queryParams.toString()}`;
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';
  const templateCode = getTemplateDisplayCode(template.slug, template.sort_order);

  // Đồng bộ trạng thái tim đã bấm từ bộ nhớ trình duyệt & tăng lượt xem thật 1 lần mỗi phiên truy cập
  useEffect(() => {
    const likeStorageKey = `wedding_tpl_liked:${template.slug}`;
    try {
      setHasLiked(window.localStorage.getItem(likeStorageKey) === '1');
    } catch {
      // Bỏ qua nếu trình duyệt chặn bộ nhớ cục bộ
    }

    let cancelled = false;

    async function syncAndRecordView() {
      const sessionViewKey = `wedding_tpl_viewed:${template.slug}`;
      let alreadyViewed = false;
      try {
        alreadyViewed = window.sessionStorage.getItem(sessionViewKey) === '1';
      } catch {
        alreadyViewed = false;
      }

      if (!alreadyViewed) {
        try {
          window.sessionStorage.setItem(sessionViewKey, '1');
        } catch {
          // Bỏ qua lỗi lưu phiên
        }
        try {
          const res = await fetch(
            `/api/templates/${encodeURIComponent(template.slug)}/engagement`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'view' }),
            },
          );
          if (res.ok && !cancelled) {
            const updated = (await res.json()) as TemplateEngagementMetrics;
            setMetrics(updated);
            return;
          }
        } catch {
          // Giữ số liệu hiện tại nếu không kết nối được
        }
      }

      try {
        const res = await fetch(
          `/api/templates/${encodeURIComponent(template.slug)}/engagement`,
          { cache: 'no-store' },
        );
        if (res.ok && !cancelled) {
          const current = (await res.json()) as TemplateEngagementMetrics;
          setMetrics(current);
        }
      } catch {
        // Bỏ qua lỗi nạp phụ
      }
    }

    void syncAndRecordView();
    return () => {
      cancelled = true;
    };
  }, [template.slug]);

  // Sinh mã QR ngay tại trình duyệt cho liên kết xem trên điện thoại thật
  useEffect(() => {
    let active = true;
    const absoluteTarget =
      typeof window !== 'undefined' ? `${window.location.origin}${liveDemoUrl}` : liveDemoUrl;

    QRCode.toDataURL(absoluteTarget, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: 'M',
    })
      .then((dataUrl) => {
        if (active) {
          setMobileQrDataUrl(dataUrl);
        }
      })
      .catch(() => {
        if (active) {
          setMobileQrDataUrl(null);
        }
      });

    return () => {
      active = false;
    };
  }, [liveDemoUrl]);

  async function handleToggleLike() {
    if (isUpdatingLike) {
      return;
    }

    const nextAction = hasLiked ? 'unlike' : 'like';
    const nextLiked = !hasLiked;
    setIsUpdatingLike(true);

    // Cập nhật tức thì trên màn hình rồi đồng bộ lại từ máy chủ
    setHasLiked(nextLiked);
    setMetrics((prev) => ({
      ...prev,
      like_count: Math.max(0, prev.like_count + (nextLiked ? 1 : -1)),
    }));

    try {
      window.localStorage.setItem(`wedding_tpl_liked:${template.slug}`, nextLiked ? '1' : '0');
    } catch {
      // Bỏ qua nếu trình duyệt chặn bộ nhớ cục bộ
    }

    try {
      const res = await fetch(
        `/api/templates/${encodeURIComponent(template.slug)}/engagement`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: nextAction }),
        },
      );
      if (res.ok) {
        const updated = (await res.json()) as TemplateEngagementMetrics;
        setMetrics(updated);
      }
    } catch {
      // Giữ trạng thái tạm thời khi mất kết nối tạm thời
    } finally {
      setIsUpdatingLike(false);
    }
  }

  async function handleShareTemplate() {
    if (isUpdatingShare) {
      return;
    }
    setIsUpdatingShare(true);
    setShareNotice(null);

    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : `/templates/${template.slug}`;

    let sharedOrCopied = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: template.name,
          text: `Xem thử mẫu thiệp cưới ${template.name}`,
          url: shareUrl,
        });
        sharedOrCopied = true;
      } catch {
        // Chuyển sang sao chép đường dẫn nếu người dùng đóng hộp thoại chia sẻ
      }
    }

    if (!sharedOrCopied && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        sharedOrCopied = true;
      } catch {
        sharedOrCopied = false;
      }
    }

    if (sharedOrCopied) {
      setShareNotice('Đã sao chép đường dẫn chia sẻ mẫu thiệp.');
    }

    setMetrics((prev) => ({
      ...prev,
      share_count: prev.share_count + 1,
    }));

    try {
      const res = await fetch(
        `/api/templates/${encodeURIComponent(template.slug)}/engagement`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'share' }),
        },
      );
      if (res.ok) {
        const updated = (await res.json()) as TemplateEngagementMetrics;
        setMetrics(updated);
      }
    } catch {
      // Giữ lượt cộng tạm thời nếu kết nối gián đoạn
    } finally {
      setIsUpdatingShare(false);
    }
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12">
      {/* Cột trái: Thông tin mẫu, chỉ số tương tác thật, QR xem trên điện thoại & nút đặt làm mẫu */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-xs font-semibold uppercase tracking-[0.22em]"
              style={{ color: primaryColor }}
            >
              {STYLE_LABELS[template.style_category]}
            </span>
            <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#2D2426]/75">
              Mã mẫu {templateCode}
            </span>
          </div>

          <h2
            className="mt-2 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {template.name}
          </h2>

          {/* Hàng chỉ số tương tác: Thích (khởi tạo 0), Lượt xem & Chia sẻ tăng dần thật */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={handleToggleLike}
              aria-pressed={hasLiked}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold transition ${
                hasLiked
                  ? 'border-[#E35B77] bg-[#FFF2F5] text-[#C93B5B]'
                  : 'border-black/15 bg-[#FAF8F5] text-[#2D2426] hover:border-[#E35B77]/60'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill={hasLiked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={1.8}
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M12 21s-7-4.35-9.33-8.54C.74 8.99 2.66 4.5 7 4.5c2.2 0 4.02 1.15 5 2.75C12.98 5.65 14.8 4.5 17 4.5c4.34 0 6.26 4.49 4.33 7.96C19 16.65 12 21 12 21z" />
              </svg>
              <span>{formatEngagementCount(metrics.like_count)} lượt thích</span>
            </button>

            <span className="rounded-full border border-black/10 bg-[#FAF8F5] px-3 py-1.5 font-medium text-[#2D2426]/80">
              {formatEngagementCount(metrics.view_count)} lượt xem
            </span>

            <button
              type="button"
              onClick={handleShareTemplate}
              disabled={isUpdatingShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAF8F5] px-3 py-1.5 font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] hover:text-[#8C3B4A] disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              <span>{formatEngagementCount(metrics.share_count)} lượt chia sẻ</span>
            </button>
          </div>

          {shareNotice && (
            <p className="mt-2.5 text-xs font-medium text-emerald-700">{shareNotice}</p>
          )}

          {template.description && (
            <p className="mt-4 text-sm leading-relaxed text-[#2D2426]/80">
              {template.description}
            </p>
          )}

          {/* Khối Dùng mẫu này để */}
          <div className="mt-5 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
            <p className="text-xs font-semibold text-[#2D2426]">Dùng mẫu này để</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#2D2426]/80">
              {QUICK_HIGHLIGHTS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Ô thử cá nhân hóa tên khách mời ngay trong khung xem thử */}
          <div className="mt-4 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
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

          {/* Khối quét QR xem trực tiếp trên điện thoại */}
          {mobileQrDataUrl && (
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-3.5">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-white p-1">
                <img
                  data-qr-image="true"
                  src={mobileQrDataUrl}
                  alt={`Mã QR xem mẫu ${template.name} trên điện thoại`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 text-xs">
                <p className="font-semibold text-[#2D2426]">Xem trên điện thoại</p>
                <p className="mt-1 leading-relaxed text-[#2D2426]/70">
                  Mở camera hoặc Zalo quét mã QR để trải nghiệm ngay thiệp mẫu trên điện thoại của bạn.
                </p>
              </div>
            </div>
          )}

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
