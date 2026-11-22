import type { Metadata, Viewport } from 'next';
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Dancing_Script,
  Lora,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Quicksand,
} from 'next/font/google';
import type { ReactNode } from 'react';
import { ClientErrorTracker } from '@/components/shared/ClientErrorTracker';
import './globals.css';

// Chỉ preload cặp phông nền mặc định; các phông chuyên biệt đặt preload: false
// để trình duyệt chỉ tải đúng file .woff2 của mẫu thiệp đang mở trên mạng 4G/Zalo.
const playfairDisplay = Playfair_Display({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
  preload: true,
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
  preload: true,
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: false,
});

const lora = Lora({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
  preload: false,
});

const quicksand = Quicksand({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
  preload: false,
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  preload: false,
});

const dancingScript = Dancing_Script({
  subsets: ['vietnamese', 'latin'],
  weight: ['600', '700'],
  variable: '--font-dancing-script',
  display: 'swap',
  preload: false,
});

const FONT_VARIABLES_CLASS = [
  playfairDisplay.variable,
  cormorantGaramond.variable,
  lora.variable,
  beVietnamPro.variable,
  quicksand.variable,
  plusJakartaSans.variable,
  dancingScript.variable,
].join(' ');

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
    <html lang="vi" className={FONT_VARIABLES_CLASS}>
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
