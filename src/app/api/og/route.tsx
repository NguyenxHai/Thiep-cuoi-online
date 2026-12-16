import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { resolveAllowedBasicSide } from '@/config/pricing-packages';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import { isTrustedOgImageUrl } from '@/security/og-url-guard';
import {
  loadRenderedWedding,
  loadTemplateSummaryBySlug,
} from '@/services/wedding-data-loader';
import type { TemplateStyleCategory, TemplateSummary } from '@/types/template.types';
import type { PublicWeddingRecord } from '@/types/wedding.types';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import { formatVietnamSolarDateDisplay } from '@/utils/date-calendar';
import {
  resolveGuestSideFromQuery,
  sanitizeMetaAttributeText,
} from '@/utils/guest-personalization';
import {
  isCustomCouplePhotoUrl,
  resolveTemplateAssetPublicUrl,
} from '@/utils/storage-url';

export const runtime = 'nodejs';

const MAX_OG_IMAGE_BYTES = 295 * 1024;
const MAX_SOURCE_IMAGE_BYTES = 6 * 1024 * 1024;
const OG_RESPONSE_CACHE_TTL_MS = 2 * 60 * 1000;
const OG_RESPONSE_CACHE_MAX_ENTRIES = 60;
const OG_CACHE_CONTROL_HEADER = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400';

interface CachedOgImageEntry {
  bytes: Uint8Array;
  contentType: 'image/jpeg' | 'image/png';
  expiresAtMs: number;
}

const ogResponseCache = new Map<string, CachedOgImageEntry>();

function readCachedOgImage(cacheKey: string): CachedOgImageEntry | null {
  const entry = ogResponseCache.get(cacheKey);
  if (!entry) {
    return null;
  }
  if (entry.expiresAtMs <= Date.now()) {
    ogResponseCache.delete(cacheKey);
    return null;
  }
  // Đẩy mục vừa truy cập xuống cuối để giữ lại các mẫu được chia sẻ nhiều
  ogResponseCache.delete(cacheKey);
  ogResponseCache.set(cacheKey, entry);
  return entry;
}

function writeCachedOgImage(
  cacheKey: string,
  bytes: Uint8Array,
  contentType: 'image/jpeg' | 'image/png',
): void {
  if (ogResponseCache.size >= OG_RESPONSE_CACHE_MAX_ENTRIES) {
    const oldestKey = ogResponseCache.keys().next().value;
    if (oldestKey) {
      ogResponseCache.delete(oldestKey);
    }
  }
  ogResponseCache.set(cacheKey, {
    bytes,
    contentType,
    expiresAtMs: Date.now() + OG_RESPONSE_CACHE_TTL_MS,
  });
}

function buildOgCacheResponse(entry: CachedOgImageEntry): Response {
  return new Response(new Uint8Array(entry.bytes), {
    status: 200,
    headers: {
      'Content-Type': entry.contentType,
      'Content-Length': String(entry.bytes.byteLength),
      'Cache-Control': OG_CACHE_CONTROL_HEADER,
    },
  });
}
const ALLOWED_MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.heic': 'image/heic',
};

const STYLE_CATEGORY_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại sang trọng',
  traditional: 'Truyền thống Việt Nam',
  minimalist: 'Tối giản tinh tế',
  chibi: 'Trẻ trung ngọt ngào',
};

function getHexLuminance(hexColor: string): number | null {
  const clean = hexColor.trim().replace(/^#/, '');
  const fullHex =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => `${c}${c}`)
          .join('')
      : clean;
  if (!/^[0-9a-f]{6}$/i.test(fullHex)) {
    return null;
  }
  const r = Number.parseInt(fullHex.slice(0, 2), 16) / 255;
  const g = Number.parseInt(fullHex.slice(2, 4), 16) / 255;
  const b = Number.parseInt(fullHex.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

type OgFontOption = {
  name: string;
  data: Buffer;
  weight: 400 | 600;
  style: 'normal';
};

type SharpConstructor = typeof import('sharp').default;

let cachedOgFonts: OgFontOption[] | null = null;
let cachedSharp: SharpConstructor | null | undefined;

async function getSharp(): Promise<SharpConstructor | null> {
  if (cachedSharp !== undefined) {
    return cachedSharp;
  }
  try {
    const mod = await import('sharp');
    cachedSharp = (mod.default ?? mod) as unknown as SharpConstructor;
  } catch {
    cachedSharp = null;
  }
  return cachedSharp;
}

function loadOgFonts(): OgFontOption[] {
  if (cachedOgFonts) {
    return cachedOgFonts;
  }

  const root = process.cwd();
  const beVietnamFiles = path.join(root, 'node_modules/@fontsource/be-vietnam-pro/files');
  const playfairFiles = path.join(root, 'node_modules/@fontsource/playfair-display/files');

  const specs: Array<{ name: string; file: string; weight: 400 | 600 }> = [
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-latin-400-normal.woff'),
      weight: 400,
    },
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-latin-ext-400-normal.woff'),
      weight: 400,
    },
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-vietnamese-400-normal.woff'),
      weight: 400,
    },
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-latin-600-normal.woff'),
      weight: 600,
    },
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-latin-ext-600-normal.woff'),
      weight: 600,
    },
    {
      name: 'Be Vietnam Pro',
      file: path.join(beVietnamFiles, 'be-vietnam-pro-vietnamese-600-normal.woff'),
      weight: 600,
    },
    {
      name: 'Playfair Display',
      file: path.join(playfairFiles, 'playfair-display-latin-600-normal.woff'),
      weight: 600,
    },
    {
      name: 'Playfair Display',
      file: path.join(playfairFiles, 'playfair-display-latin-ext-600-normal.woff'),
      weight: 600,
    },
    {
      name: 'Playfair Display',
      file: path.join(playfairFiles, 'playfair-display-vietnamese-600-normal.woff'),
      weight: 600,
    },
  ];

  cachedOgFonts = specs.map((spec) => ({
    name: spec.name,
    data: fs.readFileSync(spec.file),
    weight: spec.weight,
    style: 'normal',
  }));

  return cachedOgFonts;
}

function getRasterMimeFromPath(urlOrExt: string): string | null {
  const clean = (urlOrExt.toLowerCase().split('?')[0] ?? '').split('#')[0] ?? '';
  const ext = path.extname(clean);
  if (!ext || ext === '.svg') {
    return null;
  }
  return ALLOWED_MIME_MAP[ext] ?? null;
}

function resolveLocalPublicDiskPath(relativeUrl: string): string | null {
  const publicRoot = path.resolve(process.cwd(), 'public');
  if (relativeUrl.startsWith('/api/media/local/')) {
    const subPath = relativeUrl.replace('/api/media/local/', '').split('?')[0] ?? '';
    const segments = subPath.split('/').filter((s) => s && s !== '.' && s !== '..');
    const uploadsRoot = path.resolve(publicRoot, 'uploads');
    const resolved = path.resolve(uploadsRoot, ...segments);
    return resolved.startsWith(`${uploadsRoot}${path.sep}`) ? resolved : null;
  }

  if (relativeUrl.startsWith('/') && !relativeUrl.startsWith('//')) {
    const cleanPath = decodeURIComponent(relativeUrl.slice(1).split('?')[0] ?? '');
    const resolved = path.resolve(publicRoot, cleanPath);
    return resolved.startsWith(`${publicRoot}${path.sep}`) ? resolved : null;
  }

  return null;
}

async function readRawImageBuffer(candidateUrl: string): Promise<{ buffer: Buffer; mime: string | null } | null> {
  if (candidateUrl.startsWith('/')) {
    const diskPath = resolveLocalPublicDiskPath(candidateUrl);
    if (!diskPath) {
      return null;
    }
    const mime = getRasterMimeFromPath(diskPath);
    if (!mime) {
      return null;
    }
    try {
      const fileStat = await fsp.stat(diskPath);
      if (!fileStat.isFile() || fileStat.size === 0 || fileStat.size > MAX_SOURCE_IMAGE_BYTES) {
        return null;
      }
      const buffer = await fsp.readFile(diskPath);
      return { buffer, mime };
    } catch {
      return null;
    }
  }

  if (candidateUrl.startsWith('https://')) {
    if (!isTrustedOgImageUrl(candidateUrl)) {
      return null;
    }
    const inferredMime = getRasterMimeFromPath(candidateUrl);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(candidateUrl, {
        signal: controller.signal,
        redirect: 'error',
      });
      clearTimeout(timer);

      if (!res.ok) {
        return null;
      }

      const headerMime = res.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? null;
      const mime = headerMime && headerMime.startsWith('image/') && !headerMime.includes('svg')
        ? headerMime
        : inferredMime;
      if (!mime) {
        return null;
      }

      const arrayBuf = await res.arrayBuffer();
      if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_SOURCE_IMAGE_BYTES) {
        return null;
      }
      return { buffer: Buffer.from(arrayBuf), mime };
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Chuyển đổi mọi định dạng ảnh (WebP, PNG, JPG, HEIC...) sang JPEG gọn nhẹ (<= 520px) để dựng thẻ ổn định.
 */
async function prepareEmbeddedPhotoDataUrl(candidateUrl: string): Promise<string | null> {
  const loaded = await readRawImageBuffer(candidateUrl);
  if (!loaded) {
    return null;
  }

  const sharpLib = await getSharp();
  if (sharpLib) {
    try {
      const normalizedJpg = await sharpLib(loaded.buffer)
        .rotate()
        .resize({ width: 520, height: 700, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 86, mozjpeg: true })
        .toBuffer();
      return `data:image/jpeg;base64,${normalizedJpg.toString('base64')}`;
    } catch {
      // Thử dùng trực tiếp nếu ảnh đã là JPEG/PNG chuẩn
    }
  }

  if (loaded.mime === 'image/jpeg' || loaded.mime === 'image/jpg' || loaded.mime === 'image/png') {
    if (loaded.buffer.byteLength <= 1800 * 1024) {
      return `data:${loaded.mime};base64,${loaded.buffer.toString('base64')}`;
    }
  }

  return null;
}

async function resolveFirstUsablePhoto(candidates: string[]): Promise<string | null> {
  const seen = new Set<string>();
  for (const rawCandidate of candidates) {
    const trimmed = rawCandidate?.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    const resolvedUrl = trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)
      ? trimmed
      : resolveTemplateAssetPublicUrl(trimmed);
    if (!resolvedUrl) {
      continue;
    }
    const dataUrl = await prepareEmbeddedPhotoDataUrl(resolvedUrl);
    if (dataUrl) {
      return dataUrl;
    }
  }
  return null;
}

async function resolveWeddingCoverPhotoDataUrl(params: {
  wedding: PublicWeddingRecord;
  template: TemplateSummary;
  hasTemplateOverride: boolean;
}): Promise<string | null> {
  const { wedding, template, hasTemplateOverride } = params;
  const candidates: string[] = [];

  if (isCustomCouplePhotoUrl(wedding.og_image_url)) {
    candidates.push(wedding.og_image_url);
  }

  const hasCustomCoupleCover = isCustomCouplePhotoUrl(wedding.cover_image_url);
  if (!hasTemplateOverride && hasCustomCoupleCover && wedding.cover_image_url) {
    const matchingAlbumItem = (wedding.album_urls ?? []).find(
      (item) =>
        item.full_url === wedding.cover_image_url ||
        item.url === wedding.cover_image_url ||
        item.thumb_url === wedding.cover_image_url,
    );
    if (matchingAlbumItem?.thumb_url && isCustomCouplePhotoUrl(matchingAlbumItem.thumb_url)) {
      candidates.push(matchingAlbumItem.thumb_url);
    }
    candidates.push(wedding.cover_image_url);
    for (const item of wedding.album_urls ?? []) {
      const candidate = item.thumb_url || item.url || item.full_url;
      if (isCustomCouplePhotoUrl(candidate)) {
        candidates.push(candidate);
      }
    }
  }

  // Trường hợp thiệp mẫu xem thử (chưa có ảnh riêng hoặc đang xem thử đổi mẫu): ưu tiên ảnh đại diện của chính mẫu đang mở
  if (template.thumbnail_url) {
    candidates.push(template.thumbnail_url);
  }

  for (const item of wedding.album_urls ?? []) {
    const candidate = item.thumb_url || item.url || item.full_url;
    if (candidate && !candidate.toLowerCase().endsWith('.svg')) {
      candidates.push(candidate);
    }
  }

  return resolveFirstUsablePhoto(candidates);
}

/**
 * Nén ảnh 1200x630 đầu ra thành JPEG tối ưu dung lượng luôn nằm gọn dưới ngưỡng 300 KB của Zalo.
 */
async function finalizeOgImageResponse(
  rawPngBuffer: Buffer,
  cacheControl = OG_CACHE_CONTROL_HEADER,
  cacheKey?: string,
): Promise<Response> {
  const sharpLib = await getSharp();
  if (sharpLib) {
    for (const quality of [86, 74, 62]) {
      try {
        const jpegBuf = await sharpLib(rawPngBuffer)
          .jpeg({ quality, mozjpeg: true })
          .toBuffer();
        if (jpegBuf.byteLength <= MAX_OG_IMAGE_BYTES || quality === 62) {
          const payload = new Uint8Array(jpegBuf);
          if (cacheKey) {
            writeCachedOgImage(cacheKey, payload, 'image/jpeg');
          }
          return new Response(payload, {
            status: 200,
            headers: {
              'Content-Type': 'image/jpeg',
              'Content-Length': String(jpegBuf.byteLength),
              'Cache-Control': cacheControl,
            },
          });
        }
      } catch {
        break;
      }
    }
  }

  const fallbackPayload = new Uint8Array(rawPngBuffer);
  if (cacheKey) {
    writeCachedOgImage(cacheKey, fallbackPayload, 'image/png');
  }
  return new Response(fallbackPayload, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(rawPngBuffer.byteLength),
      'Cache-Control': cacheControl,
    },
  });
}

async function renderTemplateShowcaseOg(
  templateSlug: string,
  cacheKey?: string,
): Promise<Response | null> {
  const template = await loadTemplateSummaryBySlug(templateSlug);
  if (!template) {
    return null;
  }

  const fonts = loadOgFonts();
  const thumbDataUrl = template.thumbnail_url
    ? await resolveFirstUsablePhoto([template.thumbnail_url])
    : null;

  const separatorIdx = template.name.indexOf(' - ');
  const mainTitle =
    separatorIdx !== -1 ? template.name.slice(0, separatorIdx).trim() : template.name;
  const subTitle =
    separatorIdx !== -1 ? template.name.slice(separatorIdx + 3).trim() : null;
  const styleLabel = STYLE_CATEGORY_LABELS[template.style_category] ?? 'Thiết kế tuyển chọn';
  const shortDesc = sanitizeMetaAttributeText(
    template.description ||
      'Thiệp cưới trực tuyến kèm nhạc nền, hộp mừng cưới tiện lợi và sổ lưu bút gửi khách nhanh chóng.',
    145,
  );
  const shortBrand =
    SITE_CONTACT_INFO.brandName.split(' - ')[0]?.trim() || SITE_CONTACT_INFO.brandName;

  const rawPng = Buffer.from(
    await new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FAF4F0',
            padding: '32px',
            fontFamily: 'Be Vietnam Pro',
            color: '#2D2426',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '44px',
              backgroundColor: '#FFFFFF',
              border: '2px solid #E5D4CC',
              borderRadius: '26px',
              padding: '34px 44px',
            }}
          >
            {thumbDataUrl && (
              <div
                style={{
                  width: '286px',
                  height: '496px',
                  display: 'flex',
                  overflow: 'hidden',
                  borderRadius: '20px',
                  border: '3px solid #D9B7AD',
                  backgroundColor: '#FFFDFD',
                  flexShrink: 0,
                }}
              >
                <img
                  src={thumbDataUrl}
                  alt={template.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top',
                  }}
                />
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: thumbDataUrl ? 'flex-start' : 'center',
                justifyContent: 'center',
                flex: 1,
                textAlign: thumbDataUrl ? 'left' : 'center',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  fontSize: '16px',
                  letterSpacing: '4px',
                  textTransform: 'uppercase',
                  color: '#8C3B4A',
                  fontWeight: 600,
                }}
              >
                {`${shortBrand}  ·  ${styleLabel}`}
              </div>

              <div
                style={{
                  display: 'flex',
                  marginTop: '18px',
                  fontSize: '50px',
                  lineHeight: 1.15,
                  fontFamily: 'Playfair Display',
                  fontWeight: 600,
                  color: '#2D2426',
                }}
              >
                {mainTitle}
              </div>

              {subTitle && (
                <div
                  style={{
                    display: 'flex',
                    marginTop: '8px',
                    fontSize: '26px',
                    fontWeight: 600,
                    color: '#8C3B4A',
                  }}
                >
                  {subTitle}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  width: '104px',
                  height: '2px',
                  backgroundColor: '#D4AF37',
                  marginTop: '20px',
                  marginBottom: '20px',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  fontSize: '19px',
                  lineHeight: 1.55,
                  color: '#5C4D50',
                }}
              >
                {shortDesc}
              </div>

              <div
                style={{
                  display: 'flex',
                  marginTop: '28px',
                  padding: '12px 26px',
                  borderRadius: '999px',
                  backgroundColor: '#8C3B4A',
                  color: '#FFFFFF',
                  fontSize: '17px',
                  fontWeight: 600,
                }}
              >
                Xem thử trực tiếp mẫu thiệp
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts },
    ).arrayBuffer(),
  );

  return finalizeOgImageResponse(rawPng, OG_CACHE_CONTROL_HEADER, cacheKey);
}

/**
 * Sinh ảnh xem trước OpenGraph cố định (1200x630, < 300KB JPEG) phía máy chủ cho Zalo, Messenger và Facebook.
 * Không thay đổi ảnh theo từng tên khách mời nhằm giữ cố định ảnh bìa của thiệp và chống lạm dụng vẽ ảnh hàng loạt.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const kind = searchParams.get('kind') === 'template' ? 'template' : 'wedding';
  const templateOverride = searchParams.get('template')?.trim().slice(0, 100) || null;
  const slug = (searchParams.get('slug') ?? 'phuong-huan-wedding').trim().slice(0, 100) || 'phuong-huan-wedding';
  const requestedSide = resolveGuestSideFromQuery(searchParams.get('side'));

  const canonicalCacheKey = [
    kind,
    slug,
    requestedSide ?? 'default',
    templateOverride ?? 'default',
  ].join('|');

  const cachedEntry = readCachedOgImage(canonicalCacheKey);
  if (cachedEntry) {
    return buildOgCacheResponse(cachedEntry);
  }

  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`og-image:${clientIp}`, {
    limit: 40,
    windowMs: 60_000,
  });
  if (!rateCheck.allowed) {
    return new Response('Quá nhiều yêu cầu tải ảnh xem trước. Vui lòng thử lại sau.', {
      status: 429,
      headers: {
        'Retry-After': String(rateCheck.retryAfterSeconds),
        'Cache-Control': 'no-store',
      },
    });
  }

  if (kind === 'template' && templateOverride) {
    const templateOgResponse = await renderTemplateShowcaseOg(templateOverride, canonicalCacheKey);
    if (templateOgResponse) {
      return templateOgResponse;
    }
  }

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    const cachedFallback = readCachedOgImage('__og_fallback_default__');
    if (cachedFallback) {
      return buildOgCacheResponse(cachedFallback);
    }
    try {
      const defaultPath = path.join(process.cwd(), 'public', 'assets', 'og-default.jpg');
      const fallbackBuf = await fsp.readFile(defaultPath);
      const fallbackBytes = new Uint8Array(fallbackBuf);
      writeCachedOgImage('__og_fallback_default__', fallbackBytes, 'image/jpeg');
      return new Response(fallbackBytes, {
        status: 200,
        headers: {
          'Content-Type': 'image/jpeg',
          'Content-Length': String(fallbackBuf.byteLength),
          'Cache-Control': OG_CACHE_CONTROL_HEADER,
        },
      });
    } catch {
      // Tiếp tục dựng khung mặc định bằng chữ nếu chưa có tệp ảnh tĩnh dự phòng
    }
  }

  const wedding = result.payload?.wedding;
  const template = result.payload?.template;
  const isTraditional = template?.style_category === 'traditional';
  const isMinimalist = template?.style_category === 'minimalist';

  const rawBgColor = isTraditional
    ? '#6E131B'
    : isMinimalist
      ? '#FAFAF8'
      : result.payload?.theme.background_color ?? '#FFFDFD';
  const rawPrimaryColor = isTraditional
    ? '#F2D28B'
    : result.payload?.theme.primary_color ?? '#B76E79';
  const rawTextColor = isTraditional
    ? '#FFF7EC'
    : result.payload?.theme.text_color ?? '#2D2426';

  const bgLum = getHexLuminance(rawBgColor) ?? 0.95;
  const textLum = getHexLuminance(rawTextColor) ?? 0.15;
  const primaryLum = getHexLuminance(rawPrimaryColor) ?? 0.35;
  const isDarkTheme = isTraditional || bgLum < 0.32;

  const bgColor = rawBgColor;
  const cardBg = isTraditional ? '#7C1720' : isDarkTheme ? rawBgColor : '#FFFFFF';
  const textColor = isDarkTheme
    ? textLum > 0.62
      ? rawTextColor
      : '#FFF9F2'
    : textLum < 0.45
      ? rawTextColor
      : '#2D2426';
  const primaryColor = isDarkTheme
    ? primaryLum > 0.38
      ? rawPrimaryColor
      : '#F2D28B'
    : primaryLum < 0.55
      ? rawPrimaryColor
      : '#8C3B4A';
  const borderColor = isTraditional ? '#D4AF37' : primaryColor;
  const guestBoxBg = isDarkTheme ? 'rgba(255,255,255,0.08)' : '#FAF6F4';

  const groomName = wedding?.groom_info.short_name ?? 'Chú rể';
  const brideName = wedding?.bride_info.short_name ?? 'Cô dâu';
  const lockedBasicSide = wedding
    ? resolveAllowedBasicSide(wedding.package_type, wedding.custom_config)
    : null;
  const effectiveSide =
    lockedBasicSide ?? requestedSide ?? wedding?.custom_config?.countdown_target_side ?? 'groom';
  const primaryEvent = effectiveSide === 'bride' ? wedding?.bride_event : wedding?.groom_event;

  const formattedSolarDate = primaryEvent?.solar_date
    ? formatVietnamSolarDateDisplay(primaryEvent.solar_date)
    : '';
  const dateLine = primaryEvent
    ? [formattedSolarDate, primaryEvent.lunar_date].filter(Boolean).join('  |  ')
    : 'Trân trọng đón tiếp';
  const venueLine = primaryEvent?.venue_name ?? '';

  const fonts = loadOgFonts();
  const coverDataUrl =
    wedding && template
      ? await resolveWeddingCoverPhotoDataUrl({
          wedding,
          template,
          hasTemplateOverride: Boolean(templateOverride),
        })
      : null;

  function renderCard(withPhotoUrl: string | null) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bgColor,
          padding: '34px',
          fontFamily: 'Be Vietnam Pro',
          color: textColor,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: withPhotoUrl ? 'row' : 'column',
            alignItems: 'center',
            justifyContent: withPhotoUrl ? 'space-between' : 'center',
            gap: '38px',
            backgroundColor: cardBg,
            border: `2px solid ${borderColor}`,
            borderRadius: isTraditional || isMinimalist ? '4px' : '24px',
            padding: withPhotoUrl ? '36px 46px' : '44px 64px',
            textAlign: withPhotoUrl ? 'left' : 'center',
          }}
        >
          {withPhotoUrl && (
            <div
              style={{
                width: '340px',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                borderRadius: isTraditional || isMinimalist ? '4px' : '18px',
                border: `2px solid ${borderColor}`,
                flexShrink: 0,
              }}
            >
              <img
                src={withPhotoUrl}
                alt={`${groomName} & ${brideName}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top',
                }}
              />
            </div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: withPhotoUrl ? 'flex-start' : 'center',
              justifyContent: 'center',
              flex: 1,
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '17px',
                letterSpacing: '5px',
                textTransform: 'uppercase',
                color: primaryColor,
                fontWeight: 600,
              }}
            >
              {primaryEvent?.ceremony_name || 'Thiệp Cưới Thành Hôn'}
            </div>

            <div
              style={{
                display: 'flex',
                marginTop: '18px',
                fontSize: withPhotoUrl ? '52px' : '64px',
                fontFamily: 'Playfair Display',
                fontWeight: 600,
                color: textColor,
              }}
            >
              {`${groomName}  &  ${brideName}`}
            </div>

            <div
              style={{
                display: 'flex',
                width: '110px',
                height: '2px',
                backgroundColor: primaryColor,
                marginTop: '20px',
                marginBottom: '22px',
              }}
            />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: withPhotoUrl ? 'flex-start' : 'center',
                justifyContent: 'center',
                padding: '16px 32px',
                borderRadius: isTraditional || isMinimalist ? '4px' : '16px',
                border: `1px solid ${primaryColor}`,
                backgroundColor: guestBoxBg,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  fontSize: '14px',
                  letterSpacing: '3px',
                  textTransform: 'uppercase',
                  opacity: 0.78,
                  color: textColor,
                }}
              >
                Trân trọng kính mời
              </div>
              <div
                style={{
                  display: 'flex',
                  marginTop: '8px',
                  fontSize: '26px',
                  fontWeight: 600,
                  color: primaryColor,
                }}
              >
                Hân hạnh được đón tiếp
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                marginTop: '22px',
                fontSize: '19px',
                fontWeight: 600,
                opacity: 0.9,
              }}
            >
              {dateLine}
            </div>

            {venueLine && (
              <div
                style={{
                  display: 'flex',
                  marginTop: '8px',
                  fontSize: '16px',
                  opacity: 0.76,
                }}
              >
                {venueLine}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const resolvedCacheKey = result.payload ? canonicalCacheKey : '__og_fallback_text__';

  if (coverDataUrl) {
    try {
      const photoResponse = new ImageResponse(renderCard(coverDataUrl), {
        width: 1200,
        height: 630,
        fonts,
      });
      const rawPng = Buffer.from(await photoResponse.arrayBuffer());
      return finalizeOgImageResponse(rawPng, OG_CACHE_CONTROL_HEADER, resolvedCacheKey);
    } catch {
      // Chuyển sang khung chữ gọn nhẹ nếu không giải mã được ảnh nguồn
    }
  }

  const fallbackPng = Buffer.from(
    await new ImageResponse(renderCard(null), {
      width: 1200,
      height: 630,
      fonts,
    }).arrayBuffer(),
  );
  return finalizeOgImageResponse(fallbackPng, OG_CACHE_CONTROL_HEADER, resolvedCacheKey);
}
