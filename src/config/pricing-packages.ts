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

export function buildPricingPackageSpec(
  packageType: PricingPackageType,
  patch: {
    name?: string;
    price_vnd?: number;
    max_album_photos?: number | null;
    retention_months?: number | null;
    summary?: string;
    highlights?: string[];
  },
  base?: PricingPackageSpec,
): PricingPackageSpec {
  const current = base ?? PRICING_PACKAGES[packageType];
  const nextPrice = patch.price_vnd ?? current.price_vnd;
  const nextMaxPhotos =
    patch.max_album_photos !== undefined ? patch.max_album_photos : current.max_album_photos;

  return {
    ...current,
    name: patch.name?.trim() || current.name,
    price_vnd: nextPrice,
    price_display: formatVndPriceDisplay(nextPrice),
    max_album_photos: nextMaxPhotos,
    retention_months: null,
    photo_limit_label:
      nextMaxPhotos === null ? 'Không giới hạn ảnh cưới' : `Tối đa ${nextMaxPhotos} ảnh cưới`,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    summary: patch.summary?.trim() || current.summary,
    highlights:
      patch.highlights && patch.highlights.length > 0 ? patch.highlights : current.highlights,
  };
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
  const updated = buildPricingPackageSpec(packageType, patch, current);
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
 * Thời hạn lưu giữ liên kết được cố định vĩnh viễn cho mọi gói dịch vụ.
 */
export function calculatePackageExpiresAt(
  _packageType: PricingPackageType,
  _referenceDate: Date = new Date(),
): string | null {
  return null;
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
 * Liên kết thiệp cưới luôn hoạt động vĩnh viễn trừ khi Quản trị viên chủ động tạm đóng thiệp.
 */
export function isWeddingLinkExpired(_expiresAt: string | null | undefined, _nowMs: number = Date.now()): boolean {
  return false;
}
