import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/gallery/SiteFooter';
import { TemplateDetailSectionClient } from '@/components/gallery/TemplateDetailSectionClient';
import { getZaloConsultUrl } from '@/config/env';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import {
  loadEffectivePricingPackageList,
  loadTemplateSummaryBySlug,
} from '@/services/wedding-data-loader';

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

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
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8 text-[#2D2426] sm:py-12">
      <div className="mx-auto max-w-6xl space-y-16">
        {/* Thanh điều hướng quay lại */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] hover:text-[#8C3B4A]"
          >
            Quay lại danh mục mẫu thiệp
          </Link>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8C3B4A]">
              Chi Tiết Mẫu Thiệp Cưới
            </p>
            <h1
              className="mt-2 text-3xl font-semibold sm:text-4xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Xem Thử Thực Tế &amp; Lựa Chọn Gói Dịch Vụ
            </h1>
          </div>
        </div>

        <TemplateDetailSectionClient
          template={template}
          sampleWeddingSlug={sampleSlug}
          pricingPackages={pricingPackages}
          zaloUrl={zaloUrl}
        />
      </div>

      <SiteFooter />
    </div>
  );
}
