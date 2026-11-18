import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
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

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: 'Nền tảng Thiệp cưới Trực tuyến Đa mẫu',
  description:
    'Hệ thống thiệp cưới trực tuyến tách biệt giao diện mẫu và thông tin từng đám cưới.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#2D2426]">{children}</body>
    </html>
  );
}
