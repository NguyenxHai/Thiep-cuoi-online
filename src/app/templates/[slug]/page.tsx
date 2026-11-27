import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateDetailSectionClient } from '@/components/gallery/TemplateDetailSectionClient';
import { ButtonLink, SectionHeading } from '@/components/ui';
import { getZaloConsultUrl } from '@/config/env';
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

  return (
    <div className="min-h-screen bg-site-bg pt-6 text-site-ink sm:pt-10">
      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 sm:px-6 md:space-y-16 lg:px-8">
        {/* Thanh điều hướng quay lại */}
        <div>
          <ButtonLink href="/#danh-sach-mau" variant="ghost" size="md" className="-ml-4">
            Quay lại danh mục mẫu thiệp
          </ButtonLink>

          <div className="mt-4">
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
