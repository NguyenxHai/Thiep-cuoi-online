/**
 * Bộ giới hạn tần suất gửi lời chúc theo địa chỉ IP (Rate Limiting).
 * Nới lỏng ngưỡng theo IP lên 20 lượt / 10 phút để tránh chặn nhầm các khách mời dùng chung Wi-Fi
 * tại nhà hàng tiệc cưới (NAT IP), kết hợp với bộ đếm thời gian chờ trên từng thiết bị trình duyệt.
 */

export const DEFAULT_WISH_RATE_LIMIT = 20;
export const DEFAULT_WISH_WINDOW_MS = 10 * 60 * 1000;

interface RateLimitBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetAt: number;
}

export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
  nowMs?: number;
}

// Lưu trữ trạng thái theo từng khóa trên toàn bộ tiến trình máy chủ
const rateLimitStore = new Map<string, RateLimitBucket>();

function pruneExpiredEntries(windowMs: number, nowMs: number): void {
  if (rateLimitStore.size < 500) {
    return;
  }
  const cutoff = nowMs - windowMs;
  for (const [key, bucket] of rateLimitStore.entries()) {
    const active = bucket.timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      rateLimitStore.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

/**
 * Trích xuất địa chỉ IP gốc của khách mời từ HTTP Headers khi chạy sau Reverse Proxy (Nginx, Cloudflare, Vercel, Render).
 * Thiết lập `TRUST_PROXY=false` nếu máy chủ nhận kết nối trực tiếp không qua Proxy tin cậy.
 */
export function extractClientIp(headers: Headers): string {
  const trustProxy = process.env.TRUST_PROXY !== 'false';

  if (trustProxy) {
    const cfConnectingIp = headers.get('cf-connecting-ip')?.trim();
    if (cfConnectingIp) {
      return cfConnectingIp;
    }

    const vercelIp = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
    if (vercelIp) {
      return vercelIp;
    }

    const forwardedFor = headers.get('x-forwarded-for');
    if (forwardedFor) {
      const firstIp = forwardedFor.split(',')[0]?.trim();
      if (firstIp) {
        return firstIp;
      }
    }
  }

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }

  return 'local-client';
}

/**
 * Kiểm tra và ghi nhận một lượt gửi theo khóa (IP + weddingId).
 * Sử dụng thuật toán cửa sổ trượt (sliding window) để tính chính xác số lượt còn lại.
 */
export function checkRateLimit(
  bucketKey: string,
  options: RateLimitOptions = {},
): RateLimitResult {
  const limit = options.limit ?? DEFAULT_WISH_RATE_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WISH_WINDOW_MS;
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = nowMs - windowMs;

  pruneExpiredEntries(windowMs, nowMs);

  const existing = rateLimitStore.get(bucketKey);
  const recentTimestamps = (existing?.timestamps ?? []).filter((ts) => ts > cutoff);

  if (recentTimestamps.length >= limit) {
    const oldestActive = recentTimestamps[0] ?? nowMs;
    const resetAt = oldestActive + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - nowMs) / 1000));

    rateLimitStore.set(bucketKey, { timestamps: recentTimestamps });

    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
      resetAt,
    };
  }

  recentTimestamps.push(nowMs);
  rateLimitStore.set(bucketKey, { timestamps: recentTimestamps });

  const oldestAfterPush = recentTimestamps[0] ?? nowMs;
  const resetAt = oldestAfterPush + windowMs;

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - recentTimestamps.length),
    retryAfterSeconds: 0,
    resetAt,
  };
}

/**
 * Đặt lại bộ đếm giới hạn tần suất (dùng cho kiểm thử).
 */
export function resetRateLimitStore(bucketKey?: string): void {
  if (bucketKey) {
    rateLimitStore.delete(bucketKey);
    return;
  }
  rateLimitStore.clear();
}
