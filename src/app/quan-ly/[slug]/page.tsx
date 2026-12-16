import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ClientPortalView } from '@/components/portal/ClientPortalView';
import {
  getPricingPackageSpec,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWeddingBySlugForOwner } from '@/data/mock-admin-store';
import { isWeddingOpenForPortal } from '@/security/portal-passcode-guard';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

interface ClientPortalPageProps {
  params: Promise<{ slug: string }>;
}

interface PortalSummaryData {
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
}

export const dynamic = 'force-dynamic';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const loadPortalSummary = cache(async (slug: string): Promise<PortalSummaryData | null> => {
  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client
        .from('weddings')
        .select('groom_info, bride_info, package_type, custom_config, expires_at, is_active, status')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && data) {
        if (!isWeddingOpenForPortal(data)) {
          return null;
        }
        const effectiveType = resolveEffectiveWeddingPackageType(
          data.package_type,
          data.custom_config,
        );
        const spec = getPricingPackageSpec(effectiveType);
        return {
          coupleHint: `${data.groom_info.short_name} & ${data.bride_info.short_name}`,
          packageSummaryLabel: `${spec.name} (${spec.photo_limit_label})`,
          isExpired: isWeddingLinkExpired(data.expires_at),
        };
      }
    } catch {
      // Rút về nguồn cục bộ
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(slug);
  if (localWedding && isWeddingOpenForPortal(localWedding)) {
    const effectiveType = resolveEffectiveWeddingPackageType(
      localWedding.package_type,
      localWedding.custom_config,
    );
    const spec = getPricingPackageSpec(effectiveType);
    return {
      coupleHint: `${localWedding.groom_info.short_name} & ${localWedding.bride_info.short_name}`,
      packageSummaryLabel: `${spec.name} (${spec.photo_limit_label})`,
      isExpired: isWeddingLinkExpired(localWedding.expires_at),
    };
  }

  return null;
});

export async function generateMetadata({ params }: ClientPortalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const summary = await loadPortalSummary(slug);

  if (!summary) {
    return {
      title: 'Không tìm thấy trang',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: summary.coupleHint
      ? `Quản lý thiệp cưới - ${summary.coupleHint}`
      : 'Quản lý thiệp cưới',
    robots: { index: false, follow: false },
  };
}

export default async function ClientPortalPage({ params }: ClientPortalPageProps) {
  const { slug } = await params;
  const summary = await loadPortalSummary(slug);

  if (!summary) {
    notFound();
  }

  return (
    <ClientPortalView
      slug={slug}
      coupleHint={summary.coupleHint}
      packageSummaryLabel={summary.packageSummaryLabel}
      isExpired={summary.isExpired}
    />
  );
}
