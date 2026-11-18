import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadRenderedWedding, loadTemplateCatalog } from '@/services/wedding-data-loader';
import { WeddingTemplateRenderer } from '@/templates/WeddingTemplateRenderer';
import {
  DEFAULT_GUEST_DISPLAY_NAME,
  resolveGuestNameFromQuery,
} from '@/utils/guest-personalization';

interface WeddingPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ name?: string | string[]; template?: string; preview?: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: WeddingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const templateOverride = typeof query.template === 'string' ? query.template : undefined;
  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    return {
      title: 'Không tìm thấy thiệp cưới',
    };
  }

  const { wedding } = result.payload;
  const guestName = resolveGuestNameFromQuery(query.name, DEFAULT_GUEST_DISPLAY_NAME);
  const primaryEvent =
    wedding.custom_config?.countdown_target_side === 'bride'
      ? wedding.bride_event
      : wedding.groom_event;

  const isPersonalized = guestName !== DEFAULT_GUEST_DISPLAY_NAME;
  const coupleLabel = `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`;
  const title = isPersonalized
    ? `Thiệp mời ${coupleLabel} - Kính mời ${guestName}`
    : `Thiệp mời ${coupleLabel} - Trân trọng kính mời`;

  const description = `Trân trọng kính mời ${guestName} tới dự hôn lễ ngày ${primaryEvent.solar_date} (${primaryEvent.lunar_date}) tại ${primaryEvent.venue_name}.`;

  // Tạo đường dẫn ảnh OpenGraph PNG động phía máy chủ để Zalo và Messenger hiển thị đúng tên khách mời
  const ogParams = new URLSearchParams();
  ogParams.set('slug', slug);
  if (isPersonalized) {
    ogParams.set('name', guestName);
  }
  if (templateOverride) {
    ogParams.set('template', templateOverride);
  }
  const ogImageUrl = `/api/og?${ogParams.toString()}`;

  const canonicalParams = new URLSearchParams();
  if (isPersonalized) {
    canonicalParams.set('name', guestName);
  }
  if (templateOverride) {
    canonicalParams.set('template', templateOverride);
  }
  const canonicalUrl = canonicalParams.toString() ? `/${slug}?${canonicalParams.toString()}` : `/${slug}`;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      locale: 'vi_VN',
      url: canonicalUrl,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function WeddingInvitationPage({
  params,
  searchParams,
}: WeddingPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const templateOverride = typeof query.template === 'string' ? query.template : undefined;
  const isPreviewMode = query.preview === '1';

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    notFound();
  }

  const guestName = resolveGuestNameFromQuery(query.name, DEFAULT_GUEST_DISPLAY_NAME);
  const catalog = isPreviewMode ? await loadTemplateCatalog() : [];

  return (
    <>
      {isPreviewMode && catalog.length > 0 && (
        <nav
          className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white/95 px-4 py-2.5 text-xs backdrop-blur"
          aria-label="Thanh chuyển nhanh mẫu thiệp xem thử"
        >
          <Link href="/" className="font-semibold text-[#8C3B4A] hover:underline">
            Quay lại kho mẫu
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="opacity-70">Đổi mẫu tức thời:</span>
            {catalog.map((tpl) => {
              const active = tpl.slug === result.payload?.template.slug;
              const nextQuery = new URLSearchParams();
              nextQuery.set('template', tpl.slug);
              nextQuery.set('preview', '1');
              if (guestName !== DEFAULT_GUEST_DISPLAY_NAME) {
                nextQuery.set('name', guestName);
              }

              return (
                <Link
                  key={tpl.id}
                  href={`/${slug}?${nextQuery.toString()}`}
                  className={`rounded-full px-3 py-1 font-medium transition ${
                    active ? 'text-white' : 'border border-black/15 hover:bg-black/5'
                  }`}
                  style={
                    active
                      ? { backgroundColor: tpl.default_config.primary_color ?? '#8C3B4A' }
                      : undefined
                  }
                >
                  {tpl.name.split(' - ')[0]}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <WeddingTemplateRenderer payload={result.payload} guestName={guestName} />
    </>
  );
}
