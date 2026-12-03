import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HeroMarqueeMotionControl } from '@/components/gallery/HeroMarqueeMotionControl';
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

const MIN_ROW_ITEMS = 14;
const HERO_MARQUEE_TRACK_ID = 'hero-marquee-track-container';

function expandTemplatesForTrack(
  source: TemplateSummary[],
  offsetRatio = 0,
): TemplateSummary[] {
  if (source.length === 0) {
    return [];
  }
  const shift = Math.floor(source.length * offsetRatio);
  const ordered = shift > 0 ? [...source.slice(shift), ...source.slice(0, shift)] : source;
  const expanded: TemplateSummary[] = [];
  while (expanded.length < MIN_ROW_ITEMS) {
    for (const item of ordered) {
      expanded.push(item);
      if (expanded.length >= Math.max(MIN_ROW_ITEMS, ordered.length)) {
        break;
      }
    }
  }
  return expanded;
}

function MarqueeInvitationCard({
  template,
}: {
  template: TemplateSummary;
}) {
  const bgColor = template.default_config.background_color ?? '#FFFDFD';
  const thumbSrc = resolveTemplateAssetPublicUrl(template.thumbnail_url) || template.thumbnail_url;

  return (
    <Link
      href={`/templates/${template.slug}`}
      aria-label={`Xem mẫu thiệp ${template.name}`}
      style={{ backgroundColor: bgColor }}
      className="group relative block h-[212px] w-[142px] shrink-0 overflow-hidden transition-opacity duration-300 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus sm:h-[236px] sm:w-[158px] lg:h-[276px] lg:w-[184px]"
    >
      <img
        src={thumbSrc}
        alt={template.name}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
    </Link>
  );
}

/**
 * Khung đầu trang chủ phong cách động:
 * - Thanh điều hướng trên nền tối sang trọng.
 * - Hai hàng thẻ mẫu thiệp phẳng ghép sát chạy ngang mượt mà bên dưới lớp phủ điện ảnh bo vòm đáy.
 * - Nút "Bắt đầu" nổi bật dẫn xuống khu vực Danh sách mẫu bên dưới.
 */
export function DynamicShowcaseHero({
  templates,
  sampleSlug,
}: DynamicShowcaseHeroProps) {
  const firstRowBase = expandTemplatesForTrack(templates, 0);
  const secondRowBase = expandTemplatesForTrack(templates, 0.5);
  const shortBrandName =
    SITE_CONTACT_INFO.brandName.split(' - ')[0]?.trim() || SITE_CONTACT_INFO.brandName;

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-site-surface-soft via-site-bg to-site-bg text-site-ink">
      {/* Ánh sáng hồng ấm dịu lan tỏa phía sau sân khấu đầu trang */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(90%_90%_at_50%_0%,rgba(227,91,119,0.12)_15%,rgba(227,91,119,0)_100%)]"
      />

      {/* Thanh điều hướng trên cùng */}
      <div className="relative z-30 mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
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
          <span className="font-siteSans truncate whitespace-nowrap text-sm font-semibold tracking-wide text-site-ink sm:text-base">
            <span className="lg:hidden">{shortBrandName}</span>
            <span className="hidden lg:inline">{SITE_CONTACT_INFO.brandName}</span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-7 text-sm font-medium text-site-muted lg:flex"
        >
          <SmoothScrollLink
            href="#danh-sach-mau"
            className="whitespace-nowrap rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Mẫu thiệp
          </SmoothScrollLink>
          <Link
            href={`/${sampleSlug}`}
            className="whitespace-nowrap rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Xem thiệp thực tế
          </Link>
          <SmoothScrollLink
            href="#bang-gia"
            className="whitespace-nowrap rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
          >
            Bảng giá
          </SmoothScrollLink>
          <SmoothScrollLink
            href="#lien-he"
            className="whitespace-nowrap rounded-full px-1 py-1 transition hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg"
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

      {/* Khung trình diễn dải thiệp trượt ngang vòm cong điện ảnh */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-10 pt-2 sm:px-8 sm:pb-14 lg:px-12">
        <div className="marquee-hero-arch-shadow">
          <div className="marquee-hero-stage relative h-[436px] overflow-hidden sm:h-[480px] lg:h-[566px]">
            <div
              id={HERO_MARQUEE_TRACK_ID}
              className="marquee-hero-bottom-fade absolute inset-0 overflow-hidden bg-site-accent-soft"
            >
              {/* Hai hàng ảnh mẫu sạch phẳng chạy đồng tốc từ phải sang trái */}
              <div className="marquee-track-cinema flex h-full flex-col justify-center gap-1 p-1">
                <div className="flex shrink-0 gap-1">
                  {[0, 1].map((dupIndex) => (
                    <div
                      key={`row1-strip-${dupIndex}`}
                      aria-hidden={dupIndex === 1}
                      className="flex shrink-0 gap-1"
                    >
                      {firstRowBase.map((tpl, idx) => (
                        <MarqueeInvitationCard
                          key={`row1-${dupIndex}-${tpl.id}-${idx}`}
                          template={tpl}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="flex shrink-0 gap-1">
                  {[0, 1].map((dupIndex) => (
                    <div
                      key={`row2-strip-${dupIndex}`}
                      aria-hidden={dupIndex === 1}
                      className="flex shrink-0 gap-1"
                    >
                      {secondRowBase.map((tpl, idx) => (
                        <MarqueeInvitationCard
                          key={`row2-${dupIndex}-${tpl.id}-${idx}`}
                          template={tpl}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Vệt sáng lụa lướt ngang trên dải ảnh và nằm dưới lớp phủ rượu vang */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="home-hero-silk-sweep absolute inset-y-[-20%] left-0 w-[35%]" />
            </div>

            {/* Lớp phủ rượu vang đậm chuyển sắc từ dưới lên giúp phần chữ và nút ở nửa dưới nổi bật mà vẫn giữ khoảng một phần ba trên khung ảnh sáng rõ */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(52,20,30,0.92)_0%,rgba(52,20,30,0.86)_45%,rgba(52,20,30,0.68)_66%,rgba(52,20,30,0.22)_84%,rgba(52,20,30,0.06)_100%)] sm:bg-[linear-gradient(to_top,rgba(52,20,30,0.92)_0%,rgba(52,20,30,0.84)_38%,rgba(52,20,30,0.65)_58%,rgba(52,20,30,0.18)_74%,rgba(52,20,30,0.05)_100%)] lg:bg-[linear-gradient(to_top,rgba(52,20,30,0.92)_0%,rgba(52,20,30,0.82)_35%,rgba(52,20,30,0.62)_54%,rgba(52,20,30,0.15)_70%,rgba(52,20,30,0.04)_100%)]"
            />

            <HeroMarqueeMotionControl targetId={HERO_MARQUEE_TRACK_ID} />

            {/* Cụm tiêu đề và nút hành động neo ở phần nửa dưới giống màn hình rạp */}
            <div
              data-tone="dark"
              className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-end px-5 pb-10 text-center sm:px-10 sm:pb-14 lg:pb-20"
            >
              <div className="relative flex w-full max-w-4xl flex-col items-center">
                {/* Lớp phủ phụ hình elip mềm tập trung ngay sau cụm chữ để giữ tương phản mà không làm tối phần ảnh phía trên */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-10 -inset-y-8 z-0 bg-[radial-gradient(ellipse_at_center,rgba(52,20,30,0.5)_0%,rgba(52,20,30,0.28)_45%,transparent_72%)] sm:-inset-x-16 sm:-inset-y-10"
                />

                <div className="relative z-10 flex w-full flex-col items-center">
                  <p
                    style={{ '--hero-enter-delay': '0ms' } as CSSProperties}
                    className="home-hero-enter inline-flex items-center rounded-full bg-[rgba(52,20,30,0.45)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-white ring-1 ring-white/15 backdrop-blur-sm sm:text-[13px]"
                  >
                    Thiệp cưới online
                  </p>
                  <h1
                    style={{ '--hero-enter-delay': '100ms' } as CSSProperties}
                    className="home-hero-enter font-siteSans text-balance mt-2.5 max-w-4xl text-3xl font-extrabold leading-[1.2] tracking-tight text-white [text-shadow:0_2px_14px_rgba(40,12,22,0.55)] sm:text-5xl lg:text-[3.35rem]"
                  >
                    Trao lời mời{' '}
                    <span className="home-hero-script-reveal font-highSpirited inline-block px-1.5 text-[1.9em] font-normal not-italic leading-[1.06] tracking-normal text-brand-200">
                      trọn vẹn
                    </span>{' '}
                    <span className="md:mt-0.5 md:block">trên từng điểm chạm</span>
                  </h1>
                  <p
                    style={{ '--hero-enter-delay': '220ms' } as CSSProperties}
                    className="home-hero-enter mt-4 max-w-[56ch] text-sm leading-relaxed text-white/95 sm:text-base lg:text-[1.08rem]"
                  >
                    Có nhạc nền lãng mạn – Có mã QR mừng cưới – Nhận thiệp sau 2-3 ngày. Gửi một bộ
                    thông tin cưới để đổi qua mọi mẫu thiệp yêu thích tức thì.
                  </p>

                  <div
                    style={{ '--hero-enter-delay': '320ms' } as CSSProperties}
                    className="home-hero-enter pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3"
                  >
                    <SmoothScrollLink
                      href="#danh-sach-mau"
                      className={buildButtonClasses({
                        variant: 'primary',
                        size: 'lg',
                        className: 'group relative overflow-hidden',
                      })}
                    >
                      <span
                        aria-hidden="true"
                        className="home-hero-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/3"
                      />
                      <span className="relative z-10">Bắt đầu</span>
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12m0 0l-4.5-4.5M16 10l-4.5 4.5" />
                      </svg>
                    </SmoothScrollLink>
                    <ZaloConsultButton
                      variant="outline-dark"
                      label="Nhắn Zalo tư vấn"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Khối con số nổi bật minh họa độ tin dùng (phần nền tối nối tiếp khung trình diễn) — Đã bỏ theo QĐ-01 (phương án A), sẽ khôi phục theo phương án B khi có số liệu xác thực */}
    </div>
  );
}
