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
    retention_months: null,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    photo_limit_label: 'Tối đa 10 ảnh cưới',
    summary: 'Phù hợp cho lễ cưới gọn gàng với đầy đủ mọi tính năng tương tác.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược',
      'Tối đa 10 ảnh cưới trong thư viện ảnh',
      'Giữ liên kết hoạt động vĩnh viễn',
    ],
  },
  premium: {
    code: 'premium',
    name: 'Gói Nâng cao',
    price_vnd: 399000,
    price_display: '399.000 đ',
    max_album_photos: 30,
    retention_months: null,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    photo_limit_label: 'Tối đa 30 ảnh cưới',
    summary: 'Lưu giữ trọn vẹn bộ ảnh cưới chất lượng cao lên tới 30 tấm và bảo toàn kỷ niệm vĩnh viễn.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược',
      'Tối đa 30 ảnh cưới trong thư viện ảnh',
      'Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm',
    ],
  },
};

export const PRICING_PACKAGE_LIST: PricingPackageSpec[] = [
  PRICING_PACKAGES.basic,
  PRICING_PACKAGES.premium,
];

interface GlobalPricingRuntimeState {
  packages: Record<PricingPackageType, PricingPackageSpec>;
}

const globalForPricing = globalThis as unknown as {
  __weddingPricingRuntimeState?: GlobalPricingRuntimeState;
};

function getPricingRuntimeStore(): GlobalPricingRuntimeState {
  if (!globalForPricing.__weddingPricingRuntimeState) {
    globalForPricing.__weddingPricingRuntimeState = {
      packages: {
        basic: { ...PRICING_PACKAGES.basic, highlights: [...PRICING_PACKAGES.basic.highlights] },
        premium: {
          ...PRICING_PACKAGES.premium,
          highlights: [...PRICING_PACKAGES.premium.highlights],
        },
      },
    };
  }
  return globalForPricing.__weddingPricingRuntimeState;
}

export function formatVndPriceDisplay(priceVnd: number): string {
  return `${Math.max(0, Math.round(priceVnd)).toLocaleString('vi-VN')} đ`;
}

export function getEffectivePricingPackages(): Record<PricingPackageType, PricingPackageSpec> {
  return getPricingRuntimeStore().packages;
}

export function getEffectivePricingPackageList(): PricingPackageSpec[] {
  const store = getPricingRuntimeStore().packages;
  return [store.basic, store.premium];
}

export function updateRuntimePricingPackage(
  packageType: PricingPackageType,
  patch: {
    name?: string;
    price_vnd?: number;
    max_album_photos?: number | null;
    retention_months?: number | null;
    summary?: string;
    highlights?: string[];
  },
): PricingPackageSpec {
  const store = getPricingRuntimeStore().packages;
  const current = store[packageType] ?? PRICING_PACKAGES[packageType];
  const nextPrice = patch.price_vnd ?? current.price_vnd;
  const nextMaxPhotos =
    patch.max_album_photos !== undefined ? patch.max_album_photos : current.max_album_photos;
  const nextRetention =
    patch.retention_months !== undefined ? patch.retention_months : current.retention_months;

  const updated: PricingPackageSpec = {
    ...current,
    name: patch.name?.trim() || current.name,
    price_vnd: nextPrice,
    price_display: formatVndPriceDisplay(nextPrice),
    max_album_photos: nextMaxPhotos,
    retention_months: nextRetention,
    photo_limit_label:
      nextMaxPhotos === null ? 'Không giới hạn ảnh cưới' : `Tối đa ${nextMaxPhotos} ảnh cưới`,
    retention_label:
      nextRetention === null
        ? 'Giữ liên kết hoạt động vĩnh viễn'
        : `Giữ liên kết hoạt động trong ${nextRetention} tháng`,
    summary: patch.summary?.trim() || current.summary,
    highlights:
      patch.highlights && patch.highlights.length > 0 ? patch.highlights : current.highlights,
  };

  store[packageType] = updated;
  return updated;
}

/**
 * Lấy thông tin cấu hình của một gói dịch vụ theo mã gói.
 */
export function getPricingPackageSpec(packageType: PricingPackageType = 'basic'): PricingPackageSpec {
  const effective = getEffectivePricingPackages();
  return effective[packageType] ?? effective.basic;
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
    const upgradeHint =
      packageType === 'basic'
        ? ' Vui lòng giảm số lượng ảnh hoặc chọn Gói Nâng cao (tối đa 30 ảnh).'
        : ' Vui lòng chọn tối đa 30 ảnh đẹp nhất để đảm bảo tốc độ tải thiệp.';
    return {
      valid: false,
      error: `${spec.name} chỉ cho phép tối đa ${spec.max_album_photos} ảnh cưới.${upgradeHint}`,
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
