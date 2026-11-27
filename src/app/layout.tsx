import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ClientErrorTracker } from '@/components/shared/ClientErrorTracker';
import { DEFAULT_SITE_FONT_CLASSES } from '@/config/font-registry';
import { SITE_CONTACT_INFO } from '@/config/site-contact';
import './globals.css';

function resolveMetadataBase(): URL {
  const rawBaseUrl = process.env.APP_BASE_URL?.trim();
  if (rawBaseUrl) {
    try {
      return new URL(rawBaseUrl);
    } catch {
      // Dùng URL cục bộ nếu cấu hình APP_BASE_URL không hợp lệ
    }
  }
  return new URL('http://localhost:3000');
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light',
};

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: `Thiệp cưới online — ${SITE_CONTACT_INFO.brandName}`,
  description:
    'Mẫu thiệp cưới trực tuyến sang trọng, có nhạc nền, mã QR mừng cưới và sổ lưu bút gửi khách mời nhanh chóng qua Zalo.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    images: [
      {
        url: '/assets/og-default.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: `Thiệp cưới online — ${SITE_CONTACT_INFO.brandName}`,
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={DEFAULT_SITE_FONT_CLASSES}>
      <head>
        <meta name="color-scheme" content="light only" />
        <meta
          name="format-detection"
          content="telephone=no, date=no, address=no, email=no"
        />
      </head>
      <body className="bg-site-bg font-sansModern text-site-ink">
        <ClientErrorTracker />
        {children}
      </body>
    </html>
  );
}
