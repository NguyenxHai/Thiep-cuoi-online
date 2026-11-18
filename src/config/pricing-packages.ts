/**
 * Cấu hình đồng giá 2 gói dịch vụ thống nhất cho toàn bộ mẫu thiệp.
 * Mọi mẫu đều sở hữu đầy đủ tính năng (Nhạc nền, QR mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược),
 * chỉ khác nhau về giới hạn số lượng ảnh cưới và thời hạn lưu giữ liên kết.
 */

export type PricingPackageType = 'basic' | 'premium';

export interface PricingPackageSpec {
  code: PricingPackageType;
  name: string;
  price_vnd: number;
  price_display: string;
  max_album_photos: number | null;
  retention_months: number | null;
  retention_label: string;
  photo_limit_label: string;
  summary: string;
  highlights: string[];
}

export const PRICING_PACKAGES: Record<PricingPackageType, PricingPackageSpec> = {
  basic: {
    code: 'basic',
    name: 'Gói Cơ bản',
    price_vnd: 199000,
    price_display: '199.000 đ',
    max_album_photos: 10,
    retention_months: 3,
    retention_label: 'Giữ liên kết hoạt động trong 3 tháng',
    photo_limit_label: 'Tối đa 10 ảnh cưới',
    summary: 'Phù hợp cho lễ cưới gọn gàng với đầy đủ mọi tính năng tương tác.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược',
      'Tối đa 10 ảnh cưới trong thư viện ảnh',
      'Giữ liên kết hoạt động trong 3 tháng',
    ],
  },
  premium: {
    code: 'premium',
    name: 'Gói Nâng cao',
    price_vnd: 399000,
    price_display: '399.000 đ',
    max_album_photos: null,
    retention_months: null,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    photo_limit_label: 'Không giới hạn ảnh cưới',
    summary: 'Lưu giữ trọn vẹn bộ ảnh cưới không giới hạn và bảo toàn kỷ niệm vĩnh viễn.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược',
      'Không giới hạn số lượng ảnh cưới tải lên',
      'Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm',
    ],
  },
};

export const PRICING_PACKAGE_LIST: PricingPackageSpec[] = [
  PRICING_PACKAGES.basic,
  PRICING_PACKAGES.premium,
];

/**
 * Lấy thông tin cấu hình của một gói dịch vụ theo mã gói.
 */
export function getPricingPackageSpec(packageType: PricingPackageType = 'basic'): PricingPackageSpec {
  return PRICING_PACKAGES[packageType] ?? PRICING_PACKAGES.basic;
}

/**
 * Tính thời điểm hết hạn liên kết thiệp dựa trên gói dịch vụ:
 * - Gói Cơ bản: +3 tháng kể từ ngày phát hành/khởi tạo.
 * - Gói Nâng cao: null (vĩnh viễn).
 */
export function calculatePackageExpiresAt(
  packageType: PricingPackageType,
  referenceDate: Date = new Date(),
): string | null {
  const spec = getPricingPackageSpec(packageType);
  if (spec.retention_months === null) {
    return null;
  }

  const expires = new Date(referenceDate.getTime());
  expires.setUTCMonth(expires.getUTCMonth() + spec.retention_months);
  return expires.toISOString();
}

/**
 * Kiểm tra xem số lượng ảnh cưới có nằm trong hạn mức của gói dịch vụ hay không.
 */
export function validateAlbumCountForPackage(
  packageType: PricingPackageType,
  photoCount: number,
): { valid: true } | { valid: false; error: string } {
  const spec = getPricingPackageSpec(packageType);
  if (spec.max_album_photos !== null && photoCount > spec.max_album_photos) {
    return {
      valid: false,
      error: `${spec.name} chỉ cho phép tối đa ${spec.max_album_photos} ảnh cưới. Vui lòng giảm số lượng ảnh hoặc chọn Gói Nâng cao để tải ảnh không giới hạn.`,
    };
  }
  return { valid: true };
}

/**
 * Kiểm tra liên kết thiệp đã quá thời hạn lưu trữ hay chưa.
 */
export function isWeddingLinkExpired(expiresAt: string | null | undefined, nowMs: number = Date.now()): boolean {
  if (!expiresAt) {
    return false;
  }
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) {
    return false;
  }
  return parsed <= nowMs;
}
