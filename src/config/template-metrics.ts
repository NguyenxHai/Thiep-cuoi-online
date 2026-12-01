export interface TemplateEngagementMetrics {
  view_count: number;
  like_count: number;
  share_count: number;
}

/**
 * Băm FNV-1a 32-bit ổn định để sinh số liệu ban đầu khác nhau theo từng đường dẫn mẫu.
 */
function hashSlugDeterministically(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  // Trộn thêm vòng avalanche để các mẫu cùng tiền tố vẫn phân bố đều
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  return (hash ^ (hash >>> 16)) >>> 0;
}

/**
 * Trả về bộ thông số khởi tạo ban đầu ngẫu nhiên ổn định theo từng mẫu thiệp:
 * - Lượt xem: 300 - 500
 * - Lượt chia sẻ: 10 - 60
 * - Lượt thích: 5 - 20
 */
export function getInitialTemplateMetrics(slug: string): TemplateEngagementMetrics {
  const normalized = slug.trim().toLowerCase() || 'mau-thiep';

  const viewHash = hashSlugDeterministically(`view:${normalized}`);
  const shareHash = hashSlugDeterministically(`share:${normalized}`);
  const likeHash = hashSlugDeterministically(`like:${normalized}`);

  return {
    view_count: 300 + (viewHash % 201),
    like_count: 5 + (likeHash % 16),
    share_count: 10 + (shareHash % 51),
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

function parsePersistedJsonMetrics(raw: unknown): TemplateEngagementMetrics | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const candidate = raw as Partial<TemplateEngagementMetrics>;
  if (
    typeof candidate.view_count === 'number' &&
    typeof candidate.like_count === 'number' &&
    typeof candidate.share_count === 'number' &&
    Number.isFinite(candidate.view_count) &&
    Number.isFinite(candidate.like_count) &&
    Number.isFinite(candidate.share_count)
  ) {
    return {
      view_count: Math.max(0, Math.round(candidate.view_count)),
      like_count: Math.max(0, Math.round(candidate.like_count)),
      share_count: Math.max(0, Math.round(candidate.share_count)),
    };
  }
  return null;
}

/**
 * Hợp nhất thông số từ cơ sở dữ liệu (cột riêng hoặc default_config) hoặc dữ liệu khởi tạo với mức tăng tương tác thật.
 */
export function resolveTemplateEngagementMetrics(template: {
  slug: string;
  view_count?: number | null;
  like_count?: number | null;
  share_count?: number | null;
  default_config?: { engagement_metrics?: unknown } | null;
}): TemplateEngagementMetrics {
  const cleanSlug = template.slug.trim().toLowerCase();
  const store = getEngagementStore();

  const jsonMetrics = parsePersistedJsonMetrics(template.default_config?.engagement_metrics);
  if (jsonMetrics) {
    return jsonMetrics;
  }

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

export function applyMetricAction(
  current: TemplateEngagementMetrics,
  metric: 'view' | 'like' | 'unlike' | 'share',
): TemplateEngagementMetrics {
  return {
    view_count: metric === 'view' ? current.view_count + 1 : current.view_count,
    like_count:
      metric === 'like'
        ? current.like_count + 1
        : metric === 'unlike'
          ? Math.max(0, current.like_count - 1)
          : current.like_count,
    share_count: metric === 'share' ? current.share_count + 1 : current.share_count,
  };
}

/**
 * Tăng giảm chỉ số tương tác thật trong bộ nhớ máy chủ dự phòng (khi chưa lưu trực tiếp được trên Supabase).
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
  const num =
    typeof sortOrder === 'number' && sortOrder > 0
      ? sortOrder
      : (hashSlugDeterministically(`code:${slug}`) % 90) + 10;
  return `M${String(num).padStart(2, '0')}`;
}
