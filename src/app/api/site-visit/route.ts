import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import { loadSitePublicStats, recordRealSiteVisit } from '@/services/site-stats.service';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

/**
 * Trả về số liệu thống kê mới nhất trên trang chủ (lượt truy cập, khách đã đặt hàng, mẫu trong kho).
 */
export async function GET() {
  const stats = await loadSitePublicStats({ bypassCache: true });
  return NextResponse.json(stats, { headers: NO_STORE_HEADERS });
}

/**
 * Ghi nhận tăng thêm 1 lượt truy cập website thật cho trang chủ.
 */
export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`site-visit:${clientIp}`, {
    limit: 20,
    windowMs: 60_000,
  });

  if (!rateCheck.allowed) {
    const current = await loadSitePublicStats();
    return NextResponse.json(current, { status: 429, headers: NO_STORE_HEADERS });
  }

  const updated = await recordRealSiteVisit();
  try {
    revalidatePath('/');
  } catch {
    // Bỏ qua nếu chạy ngoài ngữ cảnh Next.js
  }

  return NextResponse.json(updated, { headers: NO_STORE_HEADERS });
}
