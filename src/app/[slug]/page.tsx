import type { Metadata } from 'next';
import {
  buildWeddingPageMetadata,
  WeddingPageShell,
  type WeddingRouteProps,
} from '@/components/wedding/WeddingPageShell';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: WeddingRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  return buildWeddingPageMetadata({
    slug,
    query,
    basePath: `/${slug}`,
  });
}

export default async function WeddingInvitationPage({ params, searchParams }: WeddingRouteProps) {
  const { slug } = await params;
  const query = await searchParams;
  return <WeddingPageShell slug={slug} query={query} basePath={`/${slug}`} />;
}
