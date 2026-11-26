import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClientPortalView } from '@/components/portal/ClientPortalView';
import {
  getPricingPackageSpec,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWeddingBySlugForOwner } from '@/data/mock-admin-store';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

interface ClientPortalPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

export async function generateMetadata({ params }: ClientPortalPageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Quản lý & Tự chỉnh sửa thiệp (${slug})`,
    robots: { index: false, follow: false },
  };
}

export default async function ClientPortalPage({ params }: ClientPortalPageProps) {
  const { slug } = await params;

  let coupleHint = '';
  let packageSummaryLabel = '';
  let isExpired = false;
  let found = false;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client
        .from('weddings')
        .select('groom_info, bride_info, package_type, custom_config, expires_at')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && data) {
        const effectiveType = resolveEffectiveWeddingPackageType(
          data.package_type,
          data.custom_config,
        );
        const spec = getPricingPackageSpec(effectiveType);
        coupleHint = `${data.groom_info.short_name} & ${data.bride_info.short_name}`;
        packageSummaryLabel = `${spec.name} (${spec.photo_limit_label})`;
        isExpired = isWeddingLinkExpired(data.expires_at);
        found = true;
      }
    } catch {
      // Rút về nguồn cục bộ
    }
  }

  if (!found) {
    const localWedding = findMockWeddingBySlugForOwner(slug);
    if (localWedding) {
      const effectiveType = resolveEffectiveWeddingPackageType(
        localWedding.package_type,
        localWedding.custom_config,
      );
      const spec = getPricingPackageSpec(effectiveType);
      coupleHint = `${localWedding.groom_info.short_name} & ${localWedding.bride_info.short_name}`;
      packageSummaryLabel = `${spec.name} (${spec.photo_limit_label})`;
      isExpired = isWeddingLinkExpired(localWedding.expires_at);
      found = true;
    }
  }

  if (!found) {
    notFound();
  }

  return (
    <ClientPortalView
      slug={slug}
      coupleHint={coupleHint}
      packageSummaryLabel={packageSummaryLabel}
      isExpired={isExpired}
    />
  );
}
