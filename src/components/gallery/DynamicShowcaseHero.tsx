import Image from 'next/image';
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
      className="group relative block h-[230px] w-[164px] shrink-0 overflow-hidden rounded-xl border border-white/15 shadow-lg transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg sm:h-[268px] sm:w-[192px]"
    >
      <img
        src={thumbSrc}
        alt={template.name}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 p-3 text-center text-white">
        <span
          className="inline-block rounded-full px-2 py-0.5 text-xs font-semibold text-white"
          style={{ backgroundColor: primaryColor }}
        >
          Thiệp cưới
        </span>
        <p className="font-scriptAccent mt-1 truncate text-lg font-bold leading-snug text-white drop-shadow-xs sm:text-xl">
          {coupleDisplay}
        </p>
        <p
          className="mt-0.5 truncate text-xs text-white/85"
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
          className="group flex min-w-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
        >
          <Image
            src="/brand/logo.webp"
            alt={SITE_CONTACT_INFO.brandName}
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-gold-400/40 transition-transform duration-300 group-hover:scale-105"
            priority
          />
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
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-1 sm:px-6 sm:pb-14">
        <div className="marquee-showcase marquee-hero-stage overflow-hidden bg-night">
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
            className="pointer-events-none absolute inset-0 bg-brand-300/10 mix-blend-soft-light"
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
            <div className="flex items-center justify-center gap-3">
              <span aria-hidden="true" className="hidden h-px w-8 bg-brand-300/50 sm:block" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                {SITE_CONTACT_INFO.brandName}
              </p>
              <span aria-hidden="true" className="hidden h-px w-8 bg-brand-300/50 sm:block" />
            </div>
            <h1 className="font-serifClassic text-balance mt-3 max-w-4xl text-4xl font-light leading-[1.15] tracking-tight text-site-ink drop-shadow-sm sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
              Trao lời mời{' '}
              <span className="font-highSpirited inline-block px-1.5 font-normal italic leading-none text-brand-300 text-[1.42em] tracking-normal">
                trọn vẹn
              </span>{' '}
              <span className="md:mt-1 md:block">trên từng điểm chạm</span>
            </h1>
            <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-site-ink/85 sm:text-base">
              Có nhạc nền lãng mạn – Có mã QR mừng cưới – Nhận thiệp sau 2-3 ngày. Gửi một bộ
              thông tin cưới để đổi qua mọi mẫu thiệp yêu thích tức thì.
            </p>

            <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3">
              <SmoothScrollLink
                href="#danh-sach-mau"
                className={buildButtonClasses({
                  variant: 'primary',
                  size: 'lg',
                  className: 'px-7 shadow-lg',
                })}
              >
                Bắt đầu
              </SmoothScrollLink>
              <ZaloConsultButton
                variant="outline-dark"
                label="Nhắn Zalo tư vấn"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Khối con số nổi bật minh họa độ tin dùng (phần nền tối nối tiếp khung trình diễn) — Đã bỏ theo QĐ-01 (phương án A), sẽ khôi phục theo phương án B khi có số liệu xác thực */}
    </div>
  );
}
