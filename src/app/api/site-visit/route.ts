import { NextResponse, type NextRequest } from 'next/server';
import { isHttpsAdminRequest } from '@/security/admin-session';
import { isSameOriginPublicRequest } from '@/security/human-shield';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import { loadSitePublicStats, recordRealSiteVisit } from '@/services/site-stats.service';

const SITE_VISIT_COOKIE_NAME = 'chamstudio_site_visited';
const SITE_VISIT_COOKIE_TTL_SECONDS = 30 * 60;

const PUBLIC_STATS_CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=120',
};

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

/**
 * Trả về số liệu thống kê trang chủ qua bộ nhớ đệm cập nhật định kỳ 60 giây.
 */
export async function GET() {
  const stats = await loadSitePublicStats();
  return NextResponse.json(stats, { headers: PUBLIC_STATS_CACHE_HEADERS });
}

/**
 * Ghi nhận tăng thêm 1 lượt truy cập website thật cho trang chủ.
 * Không ép làm mới toàn bộ trang chủ; sử dụng cookie chống đếm trùng và giới hạn tần suất theo nguồn mạng.
 */
export async function POST(request: NextRequest) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (request.cookies.get(SITE_VISIT_COOKIE_NAME)?.value === '1') {
    const current = await loadSitePublicStats();
    return NextResponse.json(current, { status: 200, headers: NO_STORE_HEADERS });
  }

  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`site-visit:${clientIp}`, {
    limit: 5,
    windowMs: 60_000,
  });

  if (!rateCheck.allowed) {
    const current = await loadSitePublicStats();
    return NextResponse.json(current, {
      status: 429,
      headers: {
        ...NO_STORE_HEADERS,
        'Retry-After': String(rateCheck.retryAfterSeconds),
      },
    });
  }

  const updated = await recordRealSiteVisit();
  const response = NextResponse.json(updated, { status: 200, headers: NO_STORE_HEADERS });
  response.cookies.set(SITE_VISIT_COOKIE_NAME, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsAdminRequest(request),
    path: '/',
    maxAge: SITE_VISIT_COOKIE_TTL_SECONDS,
  });

  return response;
}
