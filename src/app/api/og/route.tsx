import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { loadRenderedWedding } from '@/services/wedding-data-loader';
import type { PublicWeddingRecord } from '@/types/wedding.types';
import { resolveGuestNameFromQuery } from '@/utils/guest-personalization';

export const runtime = 'nodejs';

const MAX_OG_IMAGE_BYTES = 295 * 1024;
const MAX_SOURCE_IMAGE_BYTES = 1800 * 1024;

type OgFontOption = {
  name: string;
  data: Buffer;
  weight: 400 | 600;
  style: 'normal';
};

let cachedOgFonts: OgFontOption[] | null = null;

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

function getSupportedRasterMime(urlOrExt: string): 'image/jpeg' | 'image/png' | null {
  const lower = urlOrExt.toLowerCase().split('?')[0] ?? '';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (lower.endsWith('.png')) {
    return 'image/png';
  }
  return null;
}

async function readLocalPublicFileAsDataUrl(relativeUrl: string): Promise<string | null> {
  const publicRoot = path.resolve(process.cwd(), 'public');
  let diskPath: string | null = null;

  if (relativeUrl.startsWith('/api/media/local/')) {
    const subPath = relativeUrl.replace('/api/media/local/', '').split('?')[0] ?? '';
    const segments = subPath.split('/').filter((s) => s && s !== '.' && s !== '..');
    const uploadsRoot = path.resolve(publicRoot, 'uploads');
    const resolved = path.resolve(uploadsRoot, ...segments);
    if (resolved.startsWith(`${uploadsRoot}${path.sep}`)) {
      diskPath = resolved;
    }
  } else if (relativeUrl.startsWith('/')) {
    const cleanPath = relativeUrl.slice(1).split('?')[0] ?? '';
    const resolved = path.resolve(publicRoot, cleanPath);
    if (resolved.startsWith(`${publicRoot}${path.sep}`)) {
      diskPath = resolved;
    }
  }

  if (!diskPath) {
    return null;
  }

  const mime = getSupportedRasterMime(diskPath);
  if (!mime) {
    return null;
  }

  try {
    const fileStat = await fsp.stat(diskPath);
    if (!fileStat.isFile() || fileStat.size > MAX_SOURCE_IMAGE_BYTES) {
      return null;
    }
    const buffer = await fsp.readFile(diskPath);
    return `data:${mime};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

async function resolveCoverImageDataUrl(wedding?: PublicWeddingRecord): Promise<string | null> {
  if (!wedding) {
    return null;
  }

  const candidates: string[] = [];
  if (wedding.og_image_url) {
    candidates.push(wedding.og_image_url);
  }
  if (wedding.cover_image_url) {
    const matchingAlbumItem = (wedding.album_urls ?? []).find(
      (item) =>
        item.full_url === wedding.cover_image_url ||
        item.url === wedding.cover_image_url ||
        item.thumb_url === wedding.cover_image_url,
    );
    if (matchingAlbumItem?.thumb_url) {
      candidates.push(matchingAlbumItem.thumb_url);
    }
    candidates.push(wedding.cover_image_url);
  }

  for (const item of wedding.album_urls ?? []) {
    if (item.thumb_url) {
      candidates.push(item.thumb_url);
    }
  }

  for (const candidate of candidates) {
    if (!candidate) {
      continue;
    }

    if (candidate.startsWith('/')) {
      const localDataUrl = await readLocalPublicFileAsDataUrl(candidate);
      if (localDataUrl) {
        return localDataUrl;
      }
      continue;
    }

    if (candidate.startsWith('https://')) {
      const mime = getSupportedRasterMime(candidate);
      if (!mime) {
        continue;
      }

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        const res = await fetch(candidate, { signal: controller.signal });
        clearTimeout(timer);

        if (!res.ok) {
          continue;
        }

        const arrayBuf = await res.arrayBuffer();
        if (arrayBuf.byteLength > 0 && arrayBuf.byteLength <= MAX_SOURCE_IMAGE_BYTES) {
          return `data:${mime};base64,${Buffer.from(arrayBuf).toString('base64')}`;
        }
      } catch {
        // Bỏ qua nếu ảnh từ xa không kịp phản hồi trong giới hạn thời gian
      }
    }
  }

  return null;
}

/**
 * Sinh ảnh xem trước OpenGraph (1200x630, luôn < 300KB) phía máy chủ cho Zalo, Messenger và Facebook.
 * Hiển thị tên cặp đôi, ảnh bìa cưới (khi đủ gọn), ngày cưới và tên khách mời đã làm sạch.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get('slug') ?? 'phuong-huan-wedding';
  const templateOverride = searchParams.get('template');
  const guestName = resolveGuestNameFromQuery(searchParams.get('name'), 'Quý khách');

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    try {
      const defaultPath = path.join(process.cwd(), 'public', 'assets', 'og-default.png');
      const fallbackBuf = await fsp.readFile(defaultPath);
      return new Response(fallbackBuf, {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          'Content-Length': String(fallbackBuf.byteLength),
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } catch {
      // Tiếp tục dựng khung mặc định bằng chữ nếu chưa có tệp ảnh tĩnh dự phòng
    }
  }

  const isTraditional = result.payload?.template.style_category === 'traditional';
  const isMinimalist = result.payload?.template.style_category === 'minimalist';

  const bgColor = isTraditional
    ? '#6E131B'
    : isMinimalist
      ? '#FAFAF8'
      : result.payload?.theme.background_color ?? '#FFFDFD';
  const cardBg = isTraditional ? '#7C1720' : '#FFFFFF';
  const primaryColor = isTraditional
    ? '#F2D28B'
    : result.payload?.theme.primary_color ?? '#B76E79';
  const borderColor = isTraditional ? '#D4AF37' : primaryColor;
  const textColor = isTraditional ? '#FFF7EC' : result.payload?.theme.text_color ?? '#2D2426';

  const groomName = result.payload?.wedding.groom_info.short_name ?? 'Chú rể';
  const brideName = result.payload?.wedding.bride_info.short_name ?? 'Cô dâu';
  const primaryEvent =
    result.payload?.wedding.custom_config?.countdown_target_side === 'bride'
      ? result.payload?.wedding.bride_event
      : result.payload?.wedding.groom_event;

  const dateLine = primaryEvent
    ? `${primaryEvent.solar_date}  |  ${primaryEvent.lunar_date}`
    : 'Trân trọng đón tiếp';
  const venueLine = primaryEvent?.venue_name ?? '';

  const fonts = loadOgFonts();
  const coverDataUrl = await resolveCoverImageDataUrl(result.payload?.wedding);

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
                width: '360px',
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
              Thiệp Cưới Thành Hôn
            </div>

            <div
              style={{
                display: 'flex',
                marginTop: '18px',
                fontSize: withPhotoUrl ? '54px' : '64px',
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
                backgroundColor: isTraditional ? 'rgba(255,255,255,0.06)' : '#FAF6F4',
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
                  fontSize: '30px',
                  fontWeight: 600,
                  color: isTraditional ? '#F2D28B' : primaryColor,
                }}
              >
                {guestName}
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

  if (coverDataUrl) {
    try {
      const photoResponse = new ImageResponse(renderCard(coverDataUrl), {
        width: 1200,
        height: 630,
        fonts,
      });
      const photoBuffer = Buffer.from(await photoResponse.arrayBuffer());
      if (photoBuffer.byteLength <= MAX_OG_IMAGE_BYTES) {
        return new Response(photoBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'image/png',
            'Content-Length': String(photoBuffer.byteLength),
            'Cache-Control': 'public, max-age=300',
          },
        });
      }
    } catch {
      // Quay về phiên bản chữ gọn nhẹ nếu ảnh nguồn vượt ngưỡng dung lượng hoặc không giải mã được
    }
  }

  return new ImageResponse(renderCard(null), {
    width: 1200,
    height: 630,
    fonts,
    headers: {
      'Cache-Control': 'public, max-age=300',
    },
  });
}
