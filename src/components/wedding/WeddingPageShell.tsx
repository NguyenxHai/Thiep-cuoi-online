import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import { isAdminAuthenticated } from '@/security/admin-session';
import { verifyTemplatePreviewToken } from '@/security/preview-token';
import {
  loadRenderedWedding,
  loadTemplateCatalog,
  resolveWeddingUnavailableReason,
} from '@/services/wedding-data-loader';
import { WeddingTemplateRenderer } from '@/templates/WeddingTemplateRenderer';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import {
  DEFAULT_GUEST_DISPLAY_NAME,
  resolveGuestNameFromQuery,
  resolveGuestSideFromQuery,
  sanitizeMetaAttributeText,
} from '@/utils/guest-personalization';

export interface WeddingRouteSearchParams {
  name?: string | string[];
  template?: string;
  preview?: string;
  preview_token?: string;
  side?: string | string[];
}

export interface WeddingRouteProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<WeddingRouteSearchParams>;
}

async function resolvePublicSiteOrigin(): Promise<string> {
  const configured = process.env.APP_BASE_URL?.trim().replace(/\/+$/, '');
  if (configured && !configured.includes('localhost') && !configured.includes('127.0.0.1')) {
    return configured;
  }

  try {
    const reqHeaders = await headers();
    const forwardedHost = reqHeaders.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || reqHeaders.get('host')?.trim();
    if (host) {
      const forwardedProto = reqHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim();
      const proto =
        forwardedProto ||
        (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
      return `${proto}://${host}`;
    }
  } catch {
    // Dự phòng khi không có ngữ cảnh yêu cầu HTTP
  }

  return configured || 'http://localhost:3000';
}

function toAbsoluteUrl(origin: string, urlOrPath: string): string {
  if (/^https?:\/\/.+/i.test(urlOrPath)) {
    return urlOrPath;
  }
  const normalizedPath = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${origin}${normalizedPath}`;
}

function buildCompactOgTitle(coupleLabel: string, guestName: string, isPersonalized: boolean): string {
  const MAX_OG_TITLE = 60;
  if (!isPersonalized) {
    return sanitizeMetaAttributeText(`Thiệp cưới ${coupleLabel}`, MAX_OG_TITLE);
  }

  const prefix = `Thiệp cưới ${coupleLabel} — Mời `;
  const prefixChars = Array.from(prefix);
  if (prefixChars.length <= MAX_OG_TITLE - 10) {
    const remainingBudget = MAX_OG_TITLE - prefixChars.length;
    const compactGuest = sanitizeMetaAttributeText(guestName, remainingBudget);
    return sanitizeMetaAttributeText(`${prefix}${compactGuest}`, MAX_OG_TITLE);
  }

  // Trường hợp tên cô dâu chú rể quá dài: ưu tiên giữ trọn tên cặp đôi trong ngưỡng 60 ký tự
  return sanitizeMetaAttributeText(`Thiệp cưới ${coupleLabel}`, MAX_OG_TITLE);
}

function isUsableImagePathOrUrl(raw?: string | null): boolean {
  const val = raw?.trim() || '';
  if (!val) {
    return false;
  }
  return /^https?:\/\/.+/i.test(val) || (val.startsWith('/') && !val.startsWith('//'));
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
  const isPreviewMode = query.preview === '1';
  const previewToken = typeof query.preview_token === 'string' ? query.preview_token.trim() : '';
  const hasAdminSession = await isAdminAuthenticated();
  const previewTokenResult =
    isPreviewMode && templateOverride && previewToken
      ? verifyTemplatePreviewToken(previewToken, { templateSlug: templateOverride })
      : null;

  const allowDraftTemplatePreview = Boolean(
    isPreviewMode && templateOverride && (hasAdminSession || previewTokenResult?.valid),
  );
  const result = await loadRenderedWedding(slug, templateOverride, {
    allowDraftTemplatePreview,
    expectedDraftTemplateId:
      !hasAdminSession && previewTokenResult?.valid ? previewTokenResult.templateId : undefined,
  });

  if (!result.payload) {
    return {
      title: 'Không tìm thấy thiệp cưới',
    };
  }

  const { wedding } = result.payload;
  const origin = await resolvePublicSiteOrigin();
  const guestName = resolveGuestNameFromQuery(query.name, DEFAULT_GUEST_DISPLAY_NAME);
  const safeGuestName = sanitizeMetaAttributeText(guestName, 40) || DEFAULT_GUEST_DISPLAY_NAME;
  const preferredSide = resolveGuestSideFromQuery(query.side);
  const primaryEvent =
    (preferredSide ?? wedding.custom_config?.countdown_target_side) === 'bride'
      ? wedding.bride_event
      : wedding.groom_event;

  const isPersonalized = safeGuestName !== DEFAULT_GUEST_DISPLAY_NAME;
  const coupleLabel = sanitizeMetaAttributeText(
    `${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`,
    44,
  );
  const title = buildCompactOgTitle(coupleLabel, safeGuestName, isPersonalized);

  const safeTimeRange = sanitizeMetaAttributeText(primaryEvent.time_range, 24);
  const safeSolarDate = sanitizeMetaAttributeText(
    formatVietnamSolarDateDisplay(primaryEvent.solar_date),
    20,
  );
  const safeVenue = sanitizeMetaAttributeText(primaryEvent.venue_name, 55);

  const description = sanitizeMetaAttributeText(
    isPersonalized
      ? `Mời ${safeGuestName} dự lễ cưới lúc ${safeTimeRange}, ngày ${safeSolarDate} tại ${safeVenue}.`
      : `Trân trọng kính mời tới dự lễ cưới lúc ${safeTimeRange}, ngày ${safeSolarDate} tại ${safeVenue}.`,
    115,
  );

  // Tham số phiên bản theo updated_at để Zalo / Messenger tự động làm mới ảnh bìa khi cặp đôi thay đổi ảnh
  const updatedMs = Date.parse(wedding.updated_at);
  const versionStamp = Number.isFinite(updatedMs) ? String(Math.floor(updatedMs / 1000)) : '1';

  // Ưu tiên ảnh bìa chia sẻ chuẩn 1200x630 (.jpg, < 300KB) đã lưu trên Supabase Storage;
  // nếu chưa tải ảnh riêng dùng ảnh xem trước động từ máy chủ (hoặc ảnh mặc định của hệ thống nếu thiếu).
  let resolvedOgImageUrl: string;
  let resolvedOgMimeType: 'image/jpeg' | 'image/png';

  if (isUsableImagePathOrUrl(wedding.og_image_url)) {
    const absUrl = toAbsoluteUrl(origin, wedding.og_image_url!.trim());
    resolvedOgImageUrl = absUrl.includes('?')
      ? `${absUrl}&v=${versionStamp}`
      : `${absUrl}?v=${versionStamp}`;
    resolvedOgMimeType = 'image/jpeg';
  } else if (slug) {
    const ogParams = new URLSearchParams();
    ogParams.set('slug', slug);
    if (isPersonalized) {
      ogParams.set('name', safeGuestName);
    }
    if (templateOverride) {
      ogParams.set('template', templateOverride);
    }
    ogParams.set('v', versionStamp);
    resolvedOgImageUrl = toAbsoluteUrl(origin, `/api/og?${ogParams.toString()}`);
    resolvedOgMimeType = 'image/png';
  } else {
    resolvedOgImageUrl = toAbsoluteUrl(origin, `/assets/og-default.png?v=${versionStamp}`);
    resolvedOgMimeType = 'image/png';
  }

  // Giữ nguyên tham số ?name=... trong og:url để bot không ghi đè về đường dẫn gốc làm mất tên khách mời
  const canonicalParams = new URLSearchParams();
  if (isPersonalized) {
    canonicalParams.set('name', safeGuestName);
  }
  if (preferredSide) {
    canonicalParams.set('side', preferredSide);
  }
  if (templateOverride) {
    canonicalParams.set('template', templateOverride);
  }
  const canonicalPath = canonicalParams.toString()
    ? `${basePath}?${canonicalParams.toString()}`
    : basePath;
  const canonicalUrl = toAbsoluteUrl(origin, canonicalPath);

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'vi_VN',
      url: canonicalUrl,
      title,
      description,
      images: [
        {
          url: resolvedOgImageUrl,
          width: 1200,
          height: 630,
          type: resolvedOgMimeType,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [resolvedOgImageUrl],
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
  const previewToken = typeof query.preview_token === 'string' ? query.preview_token.trim() : '';
  const hasAdminSession = await isAdminAuthenticated();
  const previewTokenResult =
    isPreviewMode && templateOverride && previewToken
      ? verifyTemplatePreviewToken(previewToken, { templateSlug: templateOverride })
      : null;

  if (previewToken && !hasAdminSession && (!previewTokenResult || !previewTokenResult.valid)) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[#FAF8F5] px-4 py-16 text-[#2D2426]">
        <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8C3B4A]">
            {SITE_CONTACT_INFO.brandName}
          </p>
          <h1
            className="mt-4 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
          >
            Liên kết xem thử đã hết hạn
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#2D2426]/75">
            {previewTokenResult?.reason ||
              'Mã xem thử bản nháp trên điện thoại chỉ có hiệu lực trong 30 phút cho đúng mẫu được chỉ định.'}{' '}
            Vui lòng tạo lại mã QR mới trong Xưởng thiết kế.
          </p>
        </div>
      </main>
    );
  }

  const allowDraftTemplatePreview = Boolean(
    isPreviewMode && templateOverride && (hasAdminSession || previewTokenResult?.valid),
  );

  const result = await loadRenderedWedding(slug, templateOverride, {
    allowDraftTemplatePreview,
    expectedDraftTemplateId:
      !hasAdminSession && previewTokenResult?.valid ? previewTokenResult.templateId : undefined,
  });

  if (!result.payload) {
    const unavailable = await resolveWeddingUnavailableReason(slug);
    if (unavailable.status === 'inactive') {
      return (
        <main className="flex min-h-[100dvh] items-center justify-center bg-[#FAF8F5] px-4 py-16 text-[#2D2426]">
          <div className="w-full max-w-lg rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#8C3B4A]">
              {SITE_CONTACT_INFO.brandName}
            </p>
            <h1
              className="mt-4 text-3xl font-semibold sm:text-4xl"
              style={{ fontFamily: 'var(--font-playfair), "Times New Roman", Times, serif' }}
            >
              {unavailable.coupleLabel
                ? `Thiệp cưới ${unavailable.coupleLabel} tạm ngừng hiển thị`
                : 'Thiệp cưới hiện đang tạm ngừng hiển thị'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#2D2426]/75">
              Trang thiệp này đã được gia đình hoặc quản trị viên tạm đóng lại. Nếu bạn là chủ
              thiệp cần mở lại hoặc hỗ trợ chỉnh sửa, vui lòng liên hệ với chúng tôi.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#8C3B4A] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 sm:w-auto"
              >
                Về trang chủ kho mẫu
              </Link>
              <ZaloConsultButton variant="outline" className="w-full sm:w-auto" />
            </div>
          </div>
        </main>
      );
    }
    notFound();
  }

  const guestName = resolveGuestNameFromQuery(query.name, DEFAULT_GUEST_DISPLAY_NAME);
  const preferredSide = resolveGuestSideFromQuery(query.side);
  const catalog = isPreviewMode && hasAdminSession ? await loadTemplateCatalog() : [];

  return (
    <>
      {isPreviewMode && catalog.length > 0 && (
        <nav
          className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white px-4 py-2.5 text-xs"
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
                  className={`rounded-full px-3 py-1 font-medium transition ${active ? 'text-white' : 'border border-black/15 hover:bg-black/5'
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
