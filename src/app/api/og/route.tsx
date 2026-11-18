import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { loadRenderedWedding } from '@/services/wedding-data-loader';
import { resolveGuestNameFromQuery } from '@/utils/guest-personalization';

export const runtime = 'nodejs';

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

/**
 * Sinh ảnh xem trước OpenGraph (1200x630) phía máy chủ cho Zalo, Messenger và Facebook.
 * Hiển thị tên cặp đôi, ngày cưới và tên khách mời đã làm sạch theo tham số URL.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slug = searchParams.get('slug') ?? 'phuong-huan-wedding';
  const templateOverride = searchParams.get('template');
  const guestName = resolveGuestNameFromQuery(searchParams.get('name'), 'Quý khách');

  const result = await loadRenderedWedding(slug, templateOverride);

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

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bgColor,
          padding: '38px',
          fontFamily: 'Be Vietnam Pro',
          color: textColor,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: cardBg,
            border: `2px solid ${borderColor}`,
            borderRadius: isTraditional || isMinimalist ? '4px' : '24px',
            padding: '44px 64px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '18px',
              letterSpacing: '6px',
              textTransform: 'uppercase',
              color: primaryColor,
              fontWeight: 600,
            }}
          >
            Thiệp Mời Thành Hôn
          </div>

          <div
            style={{
              display: 'flex',
              marginTop: '24px',
              fontSize: '64px',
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
              width: '120px',
              height: '2px',
              backgroundColor: primaryColor,
              marginTop: '26px',
              marginBottom: '26px',
            }}
          />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px 40px',
              borderRadius: isTraditional || isMinimalist ? '4px' : '16px',
              border: `1px solid ${primaryColor}`,
              backgroundColor: isTraditional ? 'rgba(255,255,255,0.06)' : '#FAF6F4',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '15px',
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
                fontSize: '34px',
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
              marginTop: '28px',
              fontSize: '20px',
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
                marginTop: '10px',
                fontSize: '17px',
                opacity: 0.76,
              }}
            >
              {venueLine}
            </div>
          )}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': 'public, max-age=300',
      },
    },
  );
}
