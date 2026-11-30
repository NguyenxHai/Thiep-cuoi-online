export interface TemplateEngagementMetrics {
  view_count: number;
  like_count: number;
  share_count: number;
}

const KNOWN_SEEDED_METRICS: Record<string, TemplateEngagementMetrics> = {
  'crimson-double-happiness': {
    view_count: 30420,
    like_count: 0,
    share_count: 1640,
  },
  'vintage-crimson-collage': {
    view_count: 28940,
    like_count: 0,
    share_count: 1580,
  },
  'livestream-on-air': {
    view_count: 27490,
    like_count: 0,
    share_count: 1490,
  },
  'long-phung-emerald': {
    view_count: 19860,
    like_count: 0,
    share_count: 1045,
  },
  'baroque-crimson-gold': {
    view_count: 25180,
    like_count: 0,
    share_count: 1310,
  },
  'long-phung-red': {
    view_count: 22450,
    like_count: 0,
    share_count: 1180,
  },
  'love-letter-toast': {
    view_count: 16420,
    like_count: 0,
    share_count: 890,
  },
  'minimalism-burgundy-velvet': {
    view_count: 19480,
    like_count: 0,
    share_count: 1024,
  },
  'minimalism-nau': {
    view_count: 16820,
    like_count: 0,
    share_count: 915,
  },
  'green-love': {
    view_count: 18500,
    like_count: 0,
    share_count: 980,
  },
  'thiep-cuoi-110-pre': {
    view_count: 21300,
    like_count: 0,
    share_count: 1120,
  },
  'hoa-moc-nau': {
    view_count: 23500,
    like_count: 0,
    share_count: 1250,
  },
  'long-phung-huyen': {
    view_count: 28900,
    like_count: 0,
    share_count: 1580,
  },
  'thiep-cuoi-44': {
    view_count: 25400,
    like_count: 0,
    share_count: 1360,
  },
  'thiep-cuoi-2': {
    view_count: 31200,
    like_count: 0,
    share_count: 1690,
  },
  'thiep-cuoi-53': {
    view_count: 34500,
    like_count: 0,
    share_count: 1820,
  },
  'thiep-cuoi-47': {
    view_count: 36800,
    like_count: 0,
    share_count: 1940,
  },
  'thiep-cuoi-7': {
    view_count: 65100,
    like_count: 0,
    share_count: 3820,
  },
  'thiep-cuoi-14': {
    view_count: 38900,
    like_count: 0,
    share_count: 2150,
  },
  'royal-ivory': {
    view_count: 68400,
    like_count: 0,
    share_count: 3890,
  },
  'navy-romance': {
    view_count: 61200,
    like_count: 0,
    share_count: 3420,
  },
  'ruby-calla': {
    view_count: 58900,
    like_count: 0,
    share_count: 3180,
  },
  'olive-calla': {
    view_count: 54700,
    like_count: 0,
    share_count: 2940,
  },
  'velvet-romance': {
    view_count: 63500,
    like_count: 0,
    share_count: 3560,
  },
  'golden-hour': {
    view_count: 59800,
    like_count: 0,
    share_count: 3310,
  },
  'pink-love': {
    view_count: 57300,
    like_count: 0,
    share_count: 3090,
  },
  'lotus-grace': {
    view_count: 52600,
    like_count: 0,
    share_count: 2790,
  },
  'hong-lien': {
    view_count: 55100,
    like_count: 0,
    share_count: 2980,
  },
  'bach-lien': {
    view_count: 53400,
    like_count: 0,
    share_count: 2850,
  },
  'red-wine': {
    view_count: 51800,
    like_count: 0,
    share_count: 2740,
  },
  'floral-garden': {
    view_count: 49600,
    like_count: 0,
    share_count: 2610,
  },
  'thanh-dat': {
    view_count: 48200,
    like_count: 0,
    share_count: 2490,
  },
  'pearl-orchid': {
    view_count: 50400,
    like_count: 0,
    share_count: 2680,
  },
  autumn: {
    view_count: 47900,
    like_count: 0,
    share_count: 2440,
  },
  'viet-hoang': {
    view_count: 46500,
    like_count: 0,
    share_count: 2370,
  },
  'thiep-cuoi-68': {
    view_count: 41200,
    like_count: 0,
    share_count: 2340,
  },
  'ren-theu-trang': {
    view_count: 22450,
    like_count: 0,
    share_count: 1180,
  },
  'hoang-kim-ii-do': {
    view_count: 68500,
    like_count: 0,
    share_count: 3890,
  },
  'modern-elegant-rose': {
    view_count: 24372,
    like_count: 0,
    share_count: 1248,
  },
  'traditional-crimson-lotus': {
    view_count: 18640,
    like_count: 0,
    share_count: 964,
  },
  'minimalist-ivory-silk': {
    view_count: 14890,
    like_count: 0,
    share_count: 782,
  },
  'chibi-sweet-memory': {
    view_count: 21150,
    like_count: 0,
    share_count: 1105,
  },
};

function hashSlugDeterministically(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Trả về bộ thông số khởi tạo minh họa cho từng mẫu thiệp (riêng lượt thích/tim luôn khởi đầu bằng 0).
 */
export function getInitialTemplateMetrics(slug: string): TemplateEngagementMetrics {
  const normalized = slug.trim().toLowerCase();
  if (KNOWN_SEEDED_METRICS[normalized]) {
    return { ...KNOWN_SEEDED_METRICS[normalized] };
  }

  const hash = hashSlugDeterministically(normalized || 'mau-thiep');
  const seededViews = 4200 + (hash % 8600);
  const seededShares = 180 + (hash % 440);

  return {
    view_count: seededViews,
    like_count: 0,
    share_count: seededShares,
  };
}

interface GlobalEngagementRuntimeState {
  deltasBySlug: Record<string, TemplateEngagementMetrics>;
  persistedOverridesBySlug: Record<string, TemplateEngagementMetrics>;
}

const globalForMetrics = globalThis as unknown as {
  __weddingTemplateEngagementStore?: GlobalEngagementRuntimeState;
};

function getEngagementStore(): GlobalEngagementRuntimeState {
  if (!globalForMetrics.__weddingTemplateEngagementStore) {
    globalForMetrics.__weddingTemplateEngagementStore = {
      deltasBySlug: {},
      persistedOverridesBySlug: {},
    };
  }
  return globalForMetrics.__weddingTemplateEngagementStore;
}

/**
 * Hợp nhất thông số từ cơ sở dữ liệu hoặc dữ liệu khởi tạo với mức tăng tương tác thật trong phiên máy chủ.
 */
export function resolveTemplateEngagementMetrics(template: {
  slug: string;
  view_count?: number | null;
  like_count?: number | null;
  share_count?: number | null;
}): TemplateEngagementMetrics {
  const cleanSlug = template.slug.trim().toLowerCase();
  const store = getEngagementStore();

  const hasPersistedColumns =
    typeof template.view_count === 'number' &&
    typeof template.like_count === 'number' &&
    typeof template.share_count === 'number';

  if (hasPersistedColumns) {
    const isUnseededRow =
      (template.view_count ?? 0) === 0 &&
      (template.like_count ?? 0) === 0 &&
      (template.share_count ?? 0) === 0;

    if (!isUnseededRow) {
      return {
        view_count: Math.max(0, template.view_count ?? 0),
        like_count: Math.max(0, template.like_count ?? 0),
        share_count: Math.max(0, template.share_count ?? 0),
      };
    }
  }

  const override = store.persistedOverridesBySlug[cleanSlug];
  if (override) {
    return { ...override };
  }

  const seed = getInitialTemplateMetrics(cleanSlug);
  const delta = store.deltasBySlug[cleanSlug];
  return {
    view_count: Math.max(0, seed.view_count + (delta?.view_count ?? 0)),
    like_count: Math.max(0, seed.like_count + (delta?.like_count ?? 0)),
    share_count: Math.max(0, seed.share_count + (delta?.share_count ?? 0)),
  };
}

/**
 * Tăng giảm chỉ số tương tác thật trong bộ nhớ máy chủ dự phòng (khi cột thống kê chưa tạo trên Supabase).
 */
export function applyRuntimeTemplateMetricDelta(
  slug: string,
  metric: 'view' | 'like' | 'unlike' | 'share',
): TemplateEngagementMetrics {
  const cleanSlug = slug.trim().toLowerCase();
  const store = getEngagementStore();
  if (!store.deltasBySlug[cleanSlug]) {
    store.deltasBySlug[cleanSlug] = { view_count: 0, like_count: 0, share_count: 0 };
  }

  const target = store.deltasBySlug[cleanSlug]!;
  if (metric === 'view') {
    target.view_count += 1;
  } else if (metric === 'like') {
    target.like_count += 1;
  } else if (metric === 'unlike') {
    const seedLikes = getInitialTemplateMetrics(cleanSlug).like_count;
    if (seedLikes + target.like_count > 0) {
      target.like_count -= 1;
    }
  } else if (metric === 'share') {
    target.share_count += 1;
  }

  return resolveTemplateEngagementMetrics({ slug: cleanSlug });
}

export function cachePersistedTemplateMetrics(
  slug: string,
  metrics: TemplateEngagementMetrics,
): void {
  const cleanSlug = slug.trim().toLowerCase();
  const store = getEngagementStore();
  store.persistedOverridesBySlug[cleanSlug] = { ...metrics };
}

export function formatEngagementCount(value: number | null | undefined): string {
  return Math.max(0, Math.round(value ?? 0)).toLocaleString('vi-VN');
}

export function getTemplateDisplayCode(slug: string, sortOrder?: number): string {
  const num = typeof sortOrder === 'number' && sortOrder > 0 ? sortOrder : (hashSlugDeterministically(slug) % 90) + 10;
  return `M${String(num).padStart(2, '0')}`;
}
