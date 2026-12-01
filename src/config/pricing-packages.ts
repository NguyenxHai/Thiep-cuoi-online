/**
 * Cấu hình đồng giá 3 gói dịch vụ thống nhất cho toàn bộ mẫu thiệp:
 * - Cơ bản (199k): tối đa 10 ảnh cưới.
 * - Nâng cao (299k / 399k): tối đa 25-30 ảnh cưới.
 * - Premium (799k): tùy chọn số lượng ảnh cưới, thiết kế ý tưởng riêng theo yêu cầu và tặng kèm 1 video kỷ niệm dưới 30 giây.
 */

export type PricingPackageType = 'basic' | 'premium' | 'vip';

export interface PricingPackageSpec {
  code: PricingPackageType;
  name: string;
  price_vnd: number;
  price_display: string;
  max_album_photos: number | null;
  retention_months: number | null;
  retention_label: string;
  photo_limit_label: string;
  allow_video: boolean;
  allow_custom_idea: boolean;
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
    allow_video: false,
    allow_custom_idea: false,
    summary: 'Phù hợp cho lễ cưới gọn gàng với đầy đủ mọi tính năng tương tác.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect',
      'Tối đa 10 ảnh cưới trong thư viện ảnh',
      'Chỉ có 1 link cho Nhà trai hoặc Nhà gái',
      'Hoàn thành thiệp từ 2-3 ngày',
      'Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 2 lần',
      'Giữ liên kết hoạt động vĩnh viễn',
    ],
  },
  premium: {
    code: 'premium',
    name: 'Gói Nâng cao',
    price_vnd: 299000,
    price_display: '299.000 đ',
    max_album_photos: 30,
    retention_months: null,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    photo_limit_label: 'Tối đa 30 ảnh cưới',
    allow_video: false,
    allow_custom_idea: false,
    summary: 'Lưu giữ trọn vẹn bộ ảnh cưới chất lượng cao lên tới 30 tấm và bảo toàn kỷ niệm vĩnh viễn.',
    highlights: [
      'Áp dụng cho mọi mẫu giao diện trong kho',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect',
      'Tối đa 30 ảnh cưới trong thư viện ảnh',
      'Xuất 2 link cho Nhà trai và Nhà gái',
      'Hoàn thành thiệp từ 2-3 ngày',
      'Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần',
      'Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm',
    ],
  },
  vip: {
    code: 'vip',
    name: 'Gói Premium',
    price_vnd: 799000,
    price_display: '799.000 đ',
    max_album_photos: null,
    retention_months: null,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    photo_limit_label: 'Số lượng ảnh tùy chọn',
    allow_video: true,
    allow_custom_idea: true,
    summary:
      'Gói thiết kế theo ý tưởng riêng của hai bạn: tùy chọn số lượng ảnh cưới và đính kèm thêm 1 video kỷ niệm dưới 30 giây.',
    highlights: [
      'Đưa ra ý tưởng làm thiệp riêng theo phong cách mong muốn của bạn',
      'Số lượng ảnh cưới tùy chọn theo yêu cầu, không giới hạn cứng',
      'Thêm 1 video kỷ niệm dưới 30s',
      'Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect',
      'Xuất link cho cả Nhà trai và Nhà gái',
      'Hoàn thành thiệp từ 7-10 ngày',
      'Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần',
      'Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm',
    ],
  },
};

export const PRICING_PACKAGE_LIST: PricingPackageSpec[] = [
  PRICING_PACKAGES.basic,
  PRICING_PACKAGES.premium,
  PRICING_PACKAGES.vip,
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
        vip: { ...PRICING_PACKAGES.vip, highlights: [...PRICING_PACKAGES.vip.highlights] },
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
  return [store.basic, store.premium, store.vip];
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

  const rawSummary = patch.summary?.trim() || current.summary;
  const synchronizedSummary =
    nextMaxPhotos !== null
      ? rawSummary.replace(/lên tới \d+ tấm/i, `lên tới ${nextMaxPhotos} tấm`)
      : rawSummary;

  const rawHighlights =
    patch.highlights && patch.highlights.length > 0 ? patch.highlights : current.highlights;
  const synchronizedHighlights = rawHighlights.map((item) => {
    if (nextMaxPhotos !== null && /Tối đa \d+ ảnh cưới/i.test(item)) {
      return `Tối đa ${nextMaxPhotos} ảnh cưới trong thư viện ảnh`;
    }
    return item;
  });

  return {
    ...current,
    name: patch.name?.trim() || current.name,
    price_vnd: nextPrice,
    price_display: formatVndPriceDisplay(nextPrice),
    max_album_photos: nextMaxPhotos,
    retention_months: null,
    allow_video: packageType === 'vip',
    allow_custom_idea: packageType === 'vip',
    photo_limit_label:
      nextMaxPhotos === null ? 'Số lượng ảnh tùy chọn' : `Tối đa ${nextMaxPhotos} ảnh cưới`,
    retention_label: 'Giữ liên kết hoạt động vĩnh viễn',
    summary: synchronizedSummary,
    highlights: synchronizedHighlights,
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
 * Xác định gói thực tế của thiệp (hỗ trợ trường hợp cơ sở dữ liệu tạm dùng trường phụ trước khi nâng cấp cấu trúc).
 */
export function resolveEffectiveWeddingPackageType(
  packageType: PricingPackageType = 'basic',
  customConfig?: { package_tier_override?: PricingPackageType | null } | null,
): PricingPackageType {
  if (packageType === 'vip' || customConfig?.package_tier_override === 'vip') {
    return 'vip';
  }
  return packageType === 'premium' ? 'premium' : 'basic';
}

/**
 * Với Gói Cơ bản (chỉ xuất 1 liên kết), xác định bên gia đình cố định ('groom' | 'bride');
 * Gói Nâng cao và Gói Premium cho phép xuất cả hai bên nên trả về null.
 */
export function resolveAllowedBasicSide(
  packageType: PricingPackageType = 'basic',
  customConfig?: {
    package_tier_override?: PricingPackageType | null;
    basic_invite_side?: 'groom' | 'bride' | null;
    countdown_target_side?: 'groom' | 'bride';
  } | null,
): 'groom' | 'bride' | null {
  const effective = resolveEffectiveWeddingPackageType(packageType, customConfig);
  if (effective !== 'basic') {
    return null;
  }
  if (customConfig?.basic_invite_side === 'bride') {
    return 'bride';
  }
  if (customConfig?.basic_invite_side === 'groom') {
    return 'groom';
  }
  return customConfig?.countdown_target_side === 'bride' ? 'bride' : 'groom';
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
  customConfig?: { package_tier_override?: PricingPackageType | null } | null,
): { valid: true } | { valid: false; error: string } {
  const effectiveType = resolveEffectiveWeddingPackageType(packageType, customConfig);
  const spec = getPricingPackageSpec(effectiveType);
  if (spec.max_album_photos !== null && photoCount > spec.max_album_photos) {
    const upgradeHint =
      effectiveType === 'basic'
        ? ' Vui lòng giảm số lượng ảnh hoặc chọn Gói Nâng cao / Gói Premium.'
        : ' Vui lòng giảm bớt ảnh hoặc nâng cấp Gói Premium (799.000 đ) để tùy chọn số lượng ảnh.';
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
