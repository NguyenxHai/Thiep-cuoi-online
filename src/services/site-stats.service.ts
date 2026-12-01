import { createSupabaseAdminClient, type TypedSupabaseClient } from '@/config/supabase-client';
import { listMockOrders } from '@/data/mock-order-store';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { runWithKeyLock } from '@/utils/async-key-lock';

export const BASE_WEBSITE_VISITS = 2418;
export const BASE_CUSTOMER_ORDERS = 63;
export const TEMPLATE_STOCK_LABEL = '30+';
const LEGACY_STATS_ANCHOR_SLUG = 'royal-ivory';

export interface SitePublicStats {
  websiteVisits: number;
  customerOrders: number;
  templateStockLabel: string;
}

interface GlobalSiteStatsState {
  visitDelta: number;
}

const globalForSiteStats = globalThis as unknown as {
  __weddingSiteStatsRuntime?: GlobalSiteStatsState;
};

function getRuntimeStatsState(): GlobalSiteStatsState {
  if (!globalForSiteStats.__weddingSiteStatsRuntime) {
    globalForSiteStats.__weddingSiteStatsRuntime = {
      visitDelta: 0,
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

async function readSupabaseVisitCount(client: TypedSupabaseClient): Promise<{
  count: number | null;
  useLegacyAnchor: boolean;
}> {
  const { data, error } = await client
    .from('site_stats')
    .select('visit_count')
    .eq('id', 'homepage')
    .maybeSingle();

  if (!error && data && typeof data.visit_count === 'number') {
    return {
      count: Math.max(BASE_WEBSITE_VISITS, Math.round(data.visit_count)),
      useLegacyAnchor: false,
    };
  }

  if (error && !isMissingSiteStatsTableError(error)) {
    return { count: null, useLegacyAnchor: false };
  }

  if (!error && !data) {
    return { count: BASE_WEBSITE_VISITS, useLegacyAnchor: false };
  }

  const anchorRes = await getLegacyAnchorTemplatesClient(client)
    .from('templates')
    .select('id, default_config')
    .eq('slug', LEGACY_STATS_ANCHOR_SLUG)
    .maybeSingle();

  if (!anchorRes.error && anchorRes.data) {
    const parsed = parseStoredVisitCount(anchorRes.data.default_config?.site_visit_count);
    return {
      count: parsed ?? BASE_WEBSITE_VISITS,
      useLegacyAnchor: true,
    };
  }

  return { count: null, useLegacyAnchor: false };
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

/**
 * Tải 3 thông số thống kê trang chủ:
 * - Lượt truy cập website (từ mốc > 2000 và cộng dồn lượt ghé thăm thật)
 * - Khách đã đặt hàng (mốc 63 cộng thêm các đơn hàng thực tế)
 * - Số lượng mẫu trong kho (30+)
 */
export async function loadSitePublicStats(): Promise<SitePublicStats> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const [visitRes, ordersCount] = await Promise.all([
        readSupabaseVisitCount(client),
        readCustomerOrdersCount(client),
      ]);

      const runtimeState = getRuntimeStatsState();
      return {
        websiteVisits:
          visitRes.count !== null
            ? visitRes.count
            : BASE_WEBSITE_VISITS + runtimeState.visitDelta,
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

/**
 * Ghi nhận tăng thêm 1 lượt truy cập website thật (lưu vào Supabase nếu sẵn sàng hoặc bộ nhớ máy chủ).
 */
export async function recordRealSiteVisit(): Promise<SitePublicStats> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const [visitResult, customerOrders] = await Promise.all([
        runWithKeyLock(`tpl-config:${LEGACY_STATS_ANCHOR_SLUG}`, async () => {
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
          }

          if (statErr && isMissingSiteStatsTableError(statErr)) {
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

  const runtimeState = getRuntimeStatsState();
  runtimeState.visitDelta += 1;
  return {
    websiteVisits: BASE_WEBSITE_VISITS + runtimeState.visitDelta,
    customerOrders: BASE_CUSTOMER_ORDERS + listMockOrders().length,
    templateStockLabel: TEMPLATE_STOCK_LABEL,
  };
}
