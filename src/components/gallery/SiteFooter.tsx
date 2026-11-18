import Link from 'next/link';
import { SITE_CONTACT_INFO } from '@/config/site-contact';

/**
 * Chân trang thông tin liên hệ dùng chung cho Trang chủ và Trang Chi tiết Mẫu thiệp.
 */
export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
              Thông Tin Liên Hệ
            </p>
            <h2
              className="mt-2 text-xl font-semibold text-[#2D2426]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              {SITE_CONTACT_INFO.brandName}
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-[#2D2426]/75">
              {SITE_CONTACT_INFO.tagline}
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#2D2426]/85 md:col-span-4">
            <p className="font-semibold uppercase tracking-wider text-[#2D2426]">
              Kênh hỗ trợ cặp đôi
            </p>
            <p>
              Hotline:{' '}
              <a
                href={SITE_CONTACT_INFO.phoneHref}
                className="font-semibold text-[#8C3B4A] hover:underline"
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
                className="font-semibold text-[#8C3B4A] hover:underline"
              >
                {SITE_CONTACT_INFO.zaloDisplay}
              </a>
            </p>
            <p>
              Hộp thư:{' '}
              <a
                href={`mailto:${SITE_CONTACT_INFO.email}`}
                className="font-medium hover:text-[#8C3B4A] hover:underline"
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
                className="font-medium hover:text-[#8C3B4A] hover:underline"
              >
                {SITE_CONTACT_INFO.facebookLabel}
              </a>
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#2D2426]/85 md:col-span-3">
            <p className="font-semibold uppercase tracking-wider text-[#2D2426]">
              Văn phòng &amp; Thời gian làm việc
            </p>
            <p className="leading-relaxed">{SITE_CONTACT_INFO.address}</p>
            <p className="leading-relaxed text-[#2D2426]/70">
              {SITE_CONTACT_INFO.workingHours}
            </p>
            <div className="pt-2">
              <Link
                href="/phuong-huan-wedding"
                className="inline-flex rounded-full border border-[#8C3B4A] px-4 py-1.5 text-[11px] font-semibold text-[#8C3B4A] transition hover:bg-[#FFF9FA]"
              >
                Xem thiệp mẫu thực tế
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-black/10 pt-5 text-center text-[11px] text-[#2D2426]/60">
          <p>{SITE_CONTACT_INFO.brandName} — Đồng hành cùng ngày trọng đại của hai bạn.</p>
        </div>
      </div>
    </footer>
  );
}
