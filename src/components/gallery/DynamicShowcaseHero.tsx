import Link from 'next/link';
import { MobileNavMenu } from '@/components/gallery/MobileNavMenu';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { buildButtonClasses } from '@/components/ui';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import type { TemplateSummary } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

interface DynamicShowcaseHeroProps {
  templates: TemplateSummary[];
  coupleDisplay: string;
  sampleSlug: string;
}

const MIN_ROW_ITEMS = 8;

function expandTemplatesForTrack(
  source: TemplateSummary[],
  reverseOrder = false,
): TemplateSummary[] {
  if (source.length === 0) {
    return [];
  }
  const ordered = reverseOrder ? [...source].reverse() : source;
  const expanded: TemplateSummary[] = [];
  while (expanded.length < MIN_ROW_ITEMS) {
    for (const item of ordered) {
      expanded.push(item);
      if (expanded.length >= MIN_ROW_ITEMS) {
        break;
      }
    }
  }
  return expanded;
}

function MarqueeInvitationCard({
  template,
  coupleDisplay,
}: {
  template: TemplateSummary;
  coupleDisplay: string;
}) {
  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';
  const bgColor = template.default_config.background_color ?? '#FFFDFD';
  const textColor = template.default_config.text_color ?? '#2D2426';
  const thumbSrc = resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;

  return (
    <Link
      href={`/templates/${template.slug}`}
      aria-label={`Xem mẫu thiệp ${template.name}`}
      style={{ backgroundColor: bgColor }}
      className="group relative block h-[230px] w-[164px] shrink-0 overflow-hidden rounded-xl border border-white/15 shadow-lg transition-transform duration-300 hover:scale-[1.03] sm:h-[268px] sm:w-[192px]"
    >
      <img
        src={thumbSrc}
        alt={template.name}
        loading="lazy"
        className="h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-3 text-center text-white">
        <span
          className="inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white"
          style={{ backgroundColor: primaryColor }}
        >
          Thiệp cưới
        </span>
        <p
          className="mt-1 truncate text-sm font-semibold leading-snug text-white drop-shadow-xs"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          {coupleDisplay}
        </p>
        <p
          className="mt-0.5 truncate text-[10px] text-white/80"
          style={{ textShadow: `0 1px 2px ${textColor}` }}
        >
          {template.name.split(' - ')[0]}
        </p>
      </div>
    </Link>
  );
}

/**
 * Khung đầu trang chủ phong cách động:
 * - Thanh điều hướng trên nền tối sang trọng.
 * - Hai hàng thẻ mẫu thiệp thật chạy ngang ngược chiều nhau mượt mà, tự động cập nhật theo danh mục mẫu đang mở bán.
 * - Nút "Bắt đầu" cuộn mượt xuống khu vực Danh sách mẫu bên dưới.
 */
export function DynamicShowcaseHero({
  templates,
  coupleDisplay,
  sampleSlug,
}: DynamicShowcaseHeroProps) {
  const firstRowBase = expandTemplatesForTrack(templates, false);
  const secondRowBase = expandTemplatesForTrack(templates, true);

  return (
    <div className="bg-gradient-to-b from-night-surface via-night-raised to-site-bg text-site-ink">
      {/* Thanh điều hướng trên cùng */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg sm:gap-2.5"
        >
          <span
            aria-hidden="true"
            className="font-serifEditorial inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white shadow-sm"
          >
            TC
          </span>
          <span className="font-serifEditorial truncate whitespace-nowrap text-sm font-semibold tracking-wide text-site-ink sm:text-base">
            {SITE_CONTACT_INFO.brandName}
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-7 text-sm font-medium text-site-muted md:flex"
        >
          <SmoothScrollLink
            href="#danh-sach-mau"
            className="rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Mẫu thiệp
          </SmoothScrollLink>
          <Link
            href={`/${sampleSlug}`}
            className="rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Xem thiệp thực tế
          </Link>
          <SmoothScrollLink
            href="#bang-gia"
            className="rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Bảng giá
          </SmoothScrollLink>
          <SmoothScrollLink
            href="#lien-he"
            className="rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Liên hệ
          </SmoothScrollLink>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* Lối vào quản trị được bỏ khỏi thanh đầu trang theo QĐ-04, chỉ giữ ở chân trang */}
          <SmoothScrollLink
            href="#danh-sach-mau"
            className={buildButtonClasses({
              variant: 'primary',
              size: 'md',
              className: 'px-3.5 sm:px-5',
            })}
          >
            Bắt đầu
          </SmoothScrollLink>
          <MobileNavMenu sampleSlug={sampleSlug} />
        </div>
      </div>

      {/* Khung trình diễn dải thiệp trượt ngang bo góc theo phong cách điện ảnh */}
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-1 sm:px-6 sm:pb-12">
        <div className="marquee-showcase marquee-hero-stage overflow-hidden bg-[#181013]">
          {/* Nền 2 hàng thẻ thiệp xếp thẳng hàng lướt ngang liên tục không khựng nhịp */}
          <div className="flex flex-col gap-3 py-3 sm:gap-3.5 sm:py-3.5">
            <div className="marquee-track-left">
              {[0, 1].map((dupIndex) => (
                <div
                  key={`row1-strip-${dupIndex}`}
                  aria-hidden={dupIndex === 1}
                  className="flex shrink-0 gap-3 pr-3 sm:gap-3.5 sm:pr-3.5"
                >
                  {firstRowBase.map((tpl, idx) => (
                    <MarqueeInvitationCard
                      key={`row1-${dupIndex}-${tpl.id}-${idx}`}
                      template={tpl}
                      coupleDisplay={coupleDisplay}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="marquee-track-left-slow">
              {[0, 1].map((dupIndex) => (
                <div
                  key={`row2-strip-${dupIndex}`}
                  aria-hidden={dupIndex === 1}
                  className="flex shrink-0 gap-3 pr-3 sm:gap-3.5 sm:pr-3.5"
                >
                  {secondRowBase.map((tpl, idx) => (
                    <MarqueeInvitationCard
                      key={`row2-${dupIndex}-${tpl.id}-${idx}`}
                      template={tpl}
                      coupleDisplay={coupleDisplay}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Lớp phủ ánh hồng nhẹ và chuyển sắc tối dần giúp chữ trung tâm sắc nét mà vẫn giữ màu thiệp sống động */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#F99297]/10 mix-blend-soft-light"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,8,11,0.28)_0%,rgba(16,8,11,0.46)_55%,rgba(16,8,11,0.78)_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(18,10,13,0.74)_0%,rgba(18,10,13,0.34)_52%,transparent_85%)]"
          />

          {/* Cụm tiêu đề và nút kêu gọi hành động đặt nổi chính giữa */}
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center sm:px-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/80">
              {SITE_CONTACT_INFO.brandName}
            </p>
            <h1
              className="mt-3 max-w-3xl text-3xl font-bold leading-[1.18] text-white drop-shadow-sm sm:text-5xl lg:text-[3.35rem]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Trao Lời Mời Trọn Vẹn
              <span className="mt-1 block">Trên Từng Điểm Chạm</span>
            </h1>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Có nhạc nền lãng mạn – Có mã QR mừng cưới – Nhận thiệp sau 2-3 ngày. Gửi một bộ
              thông tin cưới để đổi qua mọi mẫu thiệp yêu thích tức thì.
            </p>

            <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3">
              <SmoothScrollLink
                href="#danh-sach-mau"
                className="inline-flex items-center justify-center rounded-full bg-[#E35B77] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#EC6D87] sm:text-sm"
              >
                Bắt đầu
              </SmoothScrollLink>
              <ZaloConsultButton
                variant="outline"
                label="Nhắn Zalo tư vấn"
                className="border-white/30 bg-white/10 text-white hover:border-white/60 hover:bg-white/20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Khối con số nổi bật minh họa độ tin dùng (phần nền tối nối tiếp khung trình diễn) */}
      <section
        aria-label="Thống kê mức độ tin chọn"
        className="mx-auto max-w-6xl px-4 pb-14 pt-6 text-center sm:px-6 sm:pb-16"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E35B77]">
          Những Con Số Công Khai
        </p>
        <h2
          className="mt-2.5 text-2xl font-bold text-white sm:text-3xl lg:text-4xl"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          Được các cặp đôi tin chọn
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
          Kho thiết kế luôn được làm mới theo xu hướng cưới hiện đại, cùng sự hài lòng của đông
          đảo cặp đôi đã sử dụng {SITE_CONTACT_INFO.brandName}.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#241A1D] px-6 py-7 shadow-lg">
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">188+</p>
            <p className="mt-2 text-xs text-white/75">
              mẫu thiết kế và biến thể phong cách sẵn sàng
            </p>
            <SmoothScrollLink
              href="#danh-sach-mau"
              className="mt-3 text-xs font-semibold text-[#F06C88] transition hover:underline"
            >
              Xem kho mẫu
            </SmoothScrollLink>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#241A1D] px-6 py-7 shadow-lg">
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">280+</p>
            <p className="mt-2 text-xs text-white/75">
              lượt phản hồi tích cực từ các gia đình &amp; cặp đôi
            </p>
            <a
              href={SITE_CONTACT_INFO.zaloHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 text-xs font-semibold text-[#F06C88] transition hover:underline"
            >
              Xem đánh giá &amp; tư vấn
            </a>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#241A1D] px-6 py-7 shadow-lg">
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">50.000+</p>
            <p className="mt-2 text-xs text-white/75">
              lời chúc và tấm thiệp đã gửi tới khách mời
            </p>
            <Link
              href={`/${sampleSlug}`}
              className="mt-3 text-xs font-semibold text-[#F06C88] transition hover:underline"
            >
              Xem thiệp tiêu biểu
            </Link>
          </div>
        </div>

        <p className="mt-5 text-[11px] text-white/45">
          Số liệu minh họa cập nhật 11/2026.
        </p>
      </section>
    </div>
  );
}
