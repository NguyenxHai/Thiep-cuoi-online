import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadRenderedWedding, loadTemplateCatalog } from '@/services/wedding-data-loader';
import { WeddingTemplateRenderer } from '@/templates/WeddingTemplateRenderer';
import {
  DEFAULT_GUEST_DISPLAY_NAME,
  resolveGuestNameFromQuery,
  resolveGuestSideFromQuery,
} from '@/utils/guest-personalization';

export interface WeddingRouteSearchParams {
  name?: string | string[];
  template?: string;
  preview?: string;
  side?: string | string[];
}

export interface WeddingRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<WeddingRouteSearchParams>;
}

/**
 * Sinh thẻ siêu dữ liệu OpenGraph động phía máy chủ cho cả Zalo, Messenger và Facebook
 * khi chia sẻ đường dẫn /thiep/:slug hoặc /:slug.
 */
export async function buildWeddingPageMetadata(options: {
  slug: string;
  query: WeddingRouteSearchParams;
  basePath: string;
}): Promise<Metadata> {
  const { slug, query, basePath } = options;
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
    ? `Thiệp cưới ${coupleLabel} - Kính mời ${guestName}`
    : `Thiệp cưới ${coupleLabel} - Trân trọng kính mời`;

  const description = `Trân trọng kính mời ${guestName} tới dự hôn lễ ngày ${primaryEvent.solar_date} (${primaryEvent.lunar_date}) tại ${primaryEvent.venue_name}.`;

  // Tạo đường dẫn ảnh OpenGraph PNG động (1200x630, < 300KB) để Zalo và Messenger hiển thị khung xem trước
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
  const canonicalUrl = canonicalParams.toString()
    ? `${basePath}?${canonicalParams.toString()}`
    : basePath;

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

/**
 * Khung hiển thị trang thiệp cưới dùng chung cho đường dẫn chuẩn /thiep/[slug] và đường dẫn rút gọn /[slug].
 */
export async function WeddingPageShell(options: {
  slug: string;
  query: WeddingRouteSearchParams;
  basePath: string;
}) {
  const { slug, query, basePath } = options;
  const templateOverride = typeof query.template === 'string' ? query.template : undefined;
  const isPreviewMode = query.preview === '1';

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    notFound();
  }

  const guestName = resolveGuestNameFromQuery(query.name, DEFAULT_GUEST_DISPLAY_NAME);
  const preferredSide = resolveGuestSideFromQuery(query.side);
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
                  href={`${basePath}?${nextQuery.toString()}`}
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

      <WeddingTemplateRenderer
        payload={result.payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    </>
  );
}
