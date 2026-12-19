import { revalidateTag, unstable_cache } from 'next/cache';
import { createSupabaseAdminClient, type TypedSupabaseClient } from '@/config/supabase-client';
import { listMockOrders } from '@/data/mock-order-store';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { runWithKeyLock } from '@/utils/async-key-lock';

export const BASE_WEBSITE_VISITS = 2418;
export const BASE_CUSTOMER_ORDERS = 67;
export const TEMPLATE_STOCK_LABEL = '30+';
const LEGACY_STATS_ANCHOR_SLUG = 'royal-ivory';

export interface SitePublicStats {
  websiteVisits: number;
  customerOrders: number;
  templateStockLabel: string;
}

interface GlobalSiteStatsState {
  visitDelta: number;
  missingSiteStatsTable?: boolean;
}

const globalForSiteStats = globalThis as unknown as {
  __weddingSiteStatsRuntime?: GlobalSiteStatsState;
};

function getRuntimeStatsState(): GlobalSiteStatsState {
  if (!globalForSiteStats.__weddingSiteStatsRuntime) {
    globalForSiteStats.__weddingSiteStatsRuntime = {
      visitDelta: 0,
      missingSiteStatsTable: false,
    };
  }
  return globalForSiteStats.__weddingSiteStatsRuntime;
}

function isMissingSiteStatsTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) {
    return false;
  }
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message && /site_stats/i.test(error.message))
  );
}

function getLegacyAnchorTemplatesClient(client: TypedSupabaseClient) {
  return client as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: unknown) => {
          maybeSingle: () => Promise<{
            data: { id: string; default_config?: Record<string, unknown> | null } | null;
            error: { message?: string } | null;
          }>;
        };
      };
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: unknown) => Promise<{ error: { message?: string } | null }>;
      };
    };
  };
}

function parseStoredVisitCount(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= BASE_WEBSITE_VISITS) {
    return Math.round(raw);
  }
  return null;
}

async function readSupabaseVisitCount(client: TypedSupabaseClient): Promise<number | null> {
  const runtimeState = getRuntimeStatsState();

  if (!runtimeState.missingSiteStatsTable) {
    const { data, error } = await client
      .from('site_stats')
      .select('visit_count')
      .eq('id', 'homepage')
      .maybeSingle();

    if (!error && data && typeof data.visit_count === 'number') {
      return Math.max(BASE_WEBSITE_VISITS, Math.round(data.visit_count));
    }

    if (!error && !data) {
      return BASE_WEBSITE_VISITS;
    }

    if (error && isMissingSiteStatsTableError(error)) {
      runtimeState.missingSiteStatsTable = true;
    } else if (error) {
      return null;
    }
  }

  const anchorRes = await getLegacyAnchorTemplatesClient(client)
    .from('templates')
    .select('id, default_config')
    .eq('slug', LEGACY_STATS_ANCHOR_SLUG)
    .maybeSingle();

  if (!anchorRes.error && anchorRes.data) {
    return parseStoredVisitCount(anchorRes.data.default_config?.site_visit_count) ?? BASE_WEBSITE_VISITS;
  }

  return null;
}

async function readCustomerOrdersCount(client?: TypedSupabaseClient): Promise<number> {
  if (client) {
    try {
      const { count, error } = await client
        .from('orders')
        .select('*', { count: 'exact', head: true });
      if (!error && typeof count === 'number') {
        return BASE_CUSTOMER_ORDERS + Math.max(0, count);
      }
    } catch {
      // Dự phòng sang bộ đếm cục bộ khi kết nối tạm gián đoạn
    }
  }

  return BASE_CUSTOMER_ORDERS + listMockOrders().length;
}

async function fetchSitePublicStatsUncached(): Promise<SitePublicStats> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const [visitCount, ordersCount] = await Promise.all([
        readSupabaseVisitCount(client),
        readCustomerOrdersCount(client),
      ]);

      const runtimeState = getRuntimeStatsState();
      return {
        websiteVisits:
          visitCount !== null ? visitCount : BASE_WEBSITE_VISITS + runtimeState.visitDelta,
        customerOrders: ordersCount,
        templateStockLabel: TEMPLATE_STOCK_LABEL,
      };
    } catch {
      // Rút về nguồn cục bộ khi không kết nối được Supabase
    }
  }

  const runtimeState = getRuntimeStatsState();
  return {
    websiteVisits: BASE_WEBSITE_VISITS + runtimeState.visitDelta,
    customerOrders: BASE_CUSTOMER_ORDERS + listMockOrders().length,
    templateStockLabel: TEMPLATE_STOCK_LABEL,
  };
}

const getCachedSitePublicStats = unstable_cache(
  async () => fetchSitePublicStatsUncached(),
  ['site-public-stats'],
  { revalidate: 60, tags: ['site-stats'] },
);

export function revalidateSiteStatsCache(): void {
  try {
    revalidateTag('site-stats', { expire: 0 });
  } catch {
    // Bỏ qua nếu chạy ngoài ngữ cảnh yêu cầu Next.js
  }
}

/**
 * Tải 3 thông số thống kê trang chủ (cập nhật định kỳ mỗi 60 giây để tránh tải lại trang chủ liên tục).
 */
export async function loadSitePublicStats(
  options: { bypassCache?: boolean } = {},
): Promise<SitePublicStats> {
  if (options.bypassCache) {
    return fetchSitePublicStatsUncached();
  }
  return getCachedSitePublicStats();
}

/**
 * Ghi nhận tăng thêm 1 lượt truy cập website thật (lưu vào Supabase nếu sẵn sàng hoặc bộ nhớ máy chủ).
 */
export async function recordRealSiteVisit(): Promise<SitePublicStats> {
  const runtimeState = getRuntimeStatsState();

  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const [visitResult, customerOrders] = await Promise.all([
        runWithKeyLock(`tpl-config:${LEGACY_STATS_ANCHOR_SLUG}`, async () => {
          if (!runtimeState.missingSiteStatsTable) {
            const { data: statRow, error: statErr } = await client
              .from('site_stats')
              .select('visit_count')
              .eq('id', 'homepage')
              .maybeSingle();

            if (!statErr) {
              const current = Math.max(
                BASE_WEBSITE_VISITS,
                Math.round(statRow?.visit_count ?? BASE_WEBSITE_VISITS),
              );
              const next = current + 1;
              const upsertRes = await client
                .from('site_stats')
                .upsert({ id: 'homepage', visit_count: next, updated_at: new Date().toISOString() });
              if (!upsertRes.error) {
                return next;
              }
            } else if (isMissingSiteStatsTableError(statErr)) {
              runtimeState.missingSiteStatsTable = true;
            }
          }

          if (runtimeState.missingSiteStatsTable) {
            const legacyClient = getLegacyAnchorTemplatesClient(client);
            const anchorRes = await legacyClient
              .from('templates')
              .select('id, default_config')
              .eq('slug', LEGACY_STATS_ANCHOR_SLUG)
              .maybeSingle();

            if (!anchorRes.error && anchorRes.data) {
              const current =
                parseStoredVisitCount(anchorRes.data.default_config?.site_visit_count) ??
                BASE_WEBSITE_VISITS;
              const next = current + 1;
              const mergedConfig = {
                ...(anchorRes.data.default_config ?? {}),
                site_visit_count: next,
              };
              const saveRes = await legacyClient
                .from('templates')
                .update({ default_config: mergedConfig })
                .eq('id', anchorRes.data.id);
              if (!saveRes.error) {
                return next;
              }
            }
          }

          return null;
        }),
        readCustomerOrdersCount(client),
      ]);

      if (visitResult !== null) {
        // Không phá bộ nhớ đệm trang chủ ở từng lượt ghé thăm; để bộ đếm định kỳ 60 giây cập nhật nhẹ nhàng
        return {
          websiteVisits: visitResult,
          customerOrders,
          templateStockLabel: TEMPLATE_STOCK_LABEL,
        };
      }
    } catch {
      // Rút về tăng cục bộ khi kết nối tạm gián đoạn
    }
  }

  runtimeState.visitDelta += 1;
  return {
    websiteVisits: BASE_WEBSITE_VISITS + runtimeState.visitDelta,
    customerOrders: BASE_CUSTOMER_ORDERS + listMockOrders().length,
    templateStockLabel: TEMPLATE_STOCK_LABEL,
  };
}
