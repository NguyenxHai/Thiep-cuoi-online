import Image from 'next/image';
import { AdminAccessTrigger } from '@/components/shared/AdminAccessTrigger';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { Eyebrow } from '@/components/ui';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import { RandomSampleWeddingLink } from './RandomSampleWeddingLink';

interface SiteFooterProps {
  tone?: 'light' | 'dark';
  sampleSlug?: string;
  templateSlugs?: string[];
  hideFloatingZalo?: boolean;
}

const LINK_FOCUS =
  'rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg';

/**
 * Chân trang thông tin liên hệ dùng chung cho Trang chủ và Trang Chi tiết Mẫu thiệp.
 */
export function SiteFooter({
  tone = 'light',
  sampleSlug = MOCK_WEDDING_PHUONG_HUAN.slug,
  templateSlugs = [],
  hideFloatingZalo = false,
}: SiteFooterProps) {
  const isDark = tone === 'dark';

  return (
    <>
      <footer
        id="lien-he"
        data-tone={isDark ? 'dark' : undefined}
        className="mt-16 scroll-mt-6 border-t border-site-line bg-site-surface pb-28 text-site-ink sm:pb-14"
      >
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <Eyebrow>Thông tin liên hệ</Eyebrow>
              <div className="mt-2.5 flex items-center gap-3">
                <Image
                  src="/brand/logo.webp"
                  alt={SITE_CONTACT_INFO.brandName}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-gold-400/40"
                />
                <div>
                  <h2 className="font-siteSans text-xl font-semibold text-site-ink">
                    {SITE_CONTACT_INFO.brandName}
                  </h2>
                  <p className="text-xs text-site-muted">Thiệp cưới trực tuyến</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-site-muted">
                {SITE_CONTACT_INFO.tagline}
              </p>
            </div>

            <div className="space-y-2 text-sm text-site-muted md:col-span-4">
              <p className="font-semibold text-site-ink">Kênh hỗ trợ cặp đôi</p>
              <p>
                Hotline:{' '}
                <a
                  href={SITE_CONTACT_INFO.phoneHref}
                  className={`font-semibold text-site-accent-text hover:underline ${LINK_FOCUS}`}
                >
                  {SITE_CONTACT_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                Zalo tư vấn:{' '}
                <a
                  href={SITE_CONTACT_INFO.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold text-site-accent-text hover:underline ${LINK_FOCUS}`}
                >
                  {SITE_CONTACT_INFO.zaloDisplay}
                </a>
              </p>
              <p>
                Hộp thư:{' '}
                <a
                  href={`mailto:${SITE_CONTACT_INFO.email}`}
                  className={`font-medium text-site-ink hover:text-site-accent-text hover:underline ${LINK_FOCUS}`}
                >
                  {SITE_CONTACT_INFO.email}
                </a>
              </p>
              <p>
                Fanpage:{' '}
                <a
                  href={SITE_CONTACT_INFO.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-medium text-site-ink hover:text-site-accent-text hover:underline ${LINK_FOCUS}`}
                >
                  {SITE_CONTACT_INFO.facebookLabel}
                </a>
              </p>
            </div>

            <div className="space-y-2 text-sm text-site-muted md:col-span-3">
              <p className="font-semibold text-site-ink">Thời gian làm việc</p>
              {SITE_CONTACT_INFO.address ? (
                <p className="leading-relaxed">{SITE_CONTACT_INFO.address}</p>
              ) : null}
              <p className="leading-relaxed text-site-muted">{SITE_CONTACT_INFO.workingHours}</p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <RandomSampleWeddingLink
                  sampleSlug={sampleSlug}
                  templateSlugs={templateSlugs}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-site-line pt-5 text-xs text-site-muted sm:flex-row">
            <p>{SITE_CONTACT_INFO.brandName} — Đồng hành cùng ngày trọng đại của hai bạn.</p>
            <AdminAccessTrigger
              variant={isDark ? 'header-dark' : 'footer'}
              label="Đăng nhập quản trị"
            />
          </div>
        </div>
      </footer>

      {/* Nút nhắn Zalo nổi giúp khách hàng liên hệ tư vấn nhanh từ mọi vị trí trên trang giới thiệu */}
      {!hideFloatingZalo && (
        <div
          data-tone={isDark ? 'dark' : undefined}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-6"
        >
          <ZaloConsultButton
            variant="floating"
            ariaLabel="Nhắn Zalo tư vấn ngay"
          />
        </div>
      )}
    </>
  );
}
