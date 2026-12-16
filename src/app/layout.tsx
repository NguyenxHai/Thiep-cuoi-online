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
  title: SITE_CONTACT_INFO.brandName,
  description:
    'Mẫu thiệp cưới trực tuyến sang trọng, có nhạc nền, mã QR mừng cưới và sổ lưu bút gửi khách mời nhanh chóng qua Zalo.',
  icons: {
    icon: [
      { url: '/brand/logo.webp', type: 'image/webp' },
      { url: '/brand/logo.png', type: 'image/png' },
    ],
    apple: [
      { url: '/brand/logo.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    images: [
      {
        url: '/assets/og-default.jpg?v=3',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: SITE_CONTACT_INFO.brandName,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/assets/og-default.jpg?v=3'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={DEFAULT_SITE_FONT_CLASSES}>
      <head>
        <meta name="color-scheme" content="light only" />
        <meta name="referrer" content="same-origin" />
        <meta
          name="format-detection"
          content="telephone=no, date=no, address=no, email=no"
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href="/fonts/high-spirited.otf" as="font" type="font/otf" crossOrigin="anonymous" />
      </head>
      <body className="bg-site-bg font-siteSans text-site-ink">
        <ClientErrorTracker />
        {children}
      </body>
    </html>
  );
}
