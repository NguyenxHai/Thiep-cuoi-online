import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateDetailSectionClient } from '@/components/gallery/TemplateDetailSectionClient';
import { ButtonLink, SectionHeading } from '@/components/ui';
import { getZaloConsultUrl } from '@/config/env';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import {
  loadEffectivePricingPackageList,
  loadTemplateSummaryBySlug,
} from '@/services/wedding-data-loader';
import type { TemplateStyleCategory } from '@/types/template.types';

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Mẫu thiệp Hiện đại',
  traditional: 'Mẫu thiệp Truyền thống',
  chibi: 'Mẫu thiệp Chibi',
  minimalist: 'Mẫu thiệp Tối giản',
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TemplateDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = await loadTemplateSummaryBySlug(slug);

  if (!template) {
    return {
      title: 'Không tìm thấy mẫu thiệp',
    };
  }

  return {
    title: `${template.name} - Chi tiết & Bảng giá thiệp cưới trực tuyến`,
    description:
      template.description ??
      'Xem thử trực tiếp mẫu thiệp cưới có nhạc nền, hộp mừng cưới QR Code và nhận thiệp sau 2-3 ngày.',
  };
}

export default async function TemplateDetailPage({ params }: TemplateDetailPageProps) {
  const { slug } = await params;
  const [template, pricingPackages] = await Promise.all([
    loadTemplateSummaryBySlug(slug),
    loadEffectivePricingPackageList(),
  ]);

  if (!template) {
    notFound();
  }

  const sampleSlug = MOCK_WEDDING_PHUONG_HUAN.slug;
  const zaloUrl = getZaloConsultUrl();
  const shortBrandName =
    SITE_CONTACT_INFO.brandName.split(' - ')[0]?.trim() || SITE_CONTACT_INFO.brandName;

  return (
    <div className="min-h-screen bg-site-bg pt-6 text-site-ink sm:pt-10">
      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 sm:px-6 md:space-y-16 lg:px-8">
        {/* Thanh đầu trang mảnh đồng bộ thương hiệu cùng nút quay lại danh mục */}
        <div>
          <header className="flex items-center justify-between gap-3">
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
                {shortBrandName}
              </span>
            </Link>

            <ButtonLink
              href="/#danh-sach-mau"
              variant="ghost"
              size="md"
              className="-mr-2.5 shrink-0 px-2.5 text-xs sm:-mr-4 sm:px-5 sm:text-sm"
            >
              Quay lại danh mục mẫu thiệp
            </ButtonLink>
          </header>

          <div className="mt-6 sm:mt-8">
            <SectionHeading
              as="h1"
              eyebrow={STYLE_LABELS[template.style_category] ?? 'Mẫu thiệp cưới'}
              title={template.name}
              description={template.description ?? undefined}
            />
          </div>
        </div>

        <TemplateDetailSectionClient
          template={template}
          sampleWeddingSlug={sampleSlug}
          pricingPackages={pricingPackages}
          zaloUrl={zaloUrl}
        />
      </div>

      <SiteFooter sampleSlug={sampleSlug} />
    </div>
  );
}
