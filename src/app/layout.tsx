import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ClientErrorTracker } from '@/components/shared/ClientErrorTracker';
import { DEFAULT_SITE_FONT_CLASSES } from '@/config/font-registry';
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
  title: 'Nền tảng Thiệp cưới Trực tuyến Đa mẫu',
  description:
    'Hệ thống thiệp cưới trực tuyến tách biệt giao diện mẫu và thông tin từng đám cưới.',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    images: [
      {
        url: '/assets/og-default.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Nền tảng Thiệp cưới Trực tuyến Đa mẫu',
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
      <body className="bg-[#FAF8F5] text-[#2D2426]">
        <ClientErrorTracker />
        {children}
      </body>
    </html>
  );
}
