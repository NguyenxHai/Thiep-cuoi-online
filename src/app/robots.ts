import type { MetadataRoute } from 'next';

/**
 * Cho phép bộ máy tìm kiếm lập chỉ mục Trang chủ và Kho mẫu thiệp,
 * đồng thời chặn lập chỉ mục toàn bộ thiệp cưới riêng tư của khách hàng (/thiep/), Cổng chủ thiệp và Trang quản trị.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/templates/'],
        disallow: ['/thiep/', '/quan-ly/', '/admin', '/api/'],
      },
    ],
  };
}
