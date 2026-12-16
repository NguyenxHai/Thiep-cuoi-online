import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  recordFailedAttempt,
  type RateLimitOptions,
  type RateLimitResult,
} from '@/security/rate-limiter';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

const DEFAULT_LOCK_LIMIT = 5;
const DEFAULT_LOCK_WINDOW_MS = 15 * 60 * 1000;

const globalForPersistentLock = globalThis as unknown as {
  __weddingMissingSecurityRateLimitsTable?: boolean;
};

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

function isMissingRateLimitsTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) {
    return false;
  }
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message && /security_rate_limits/i.test(error.message))
  );
}

function normalizeAttemptsArray(raw: unknown, cutoffMs: number): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .map((item) => Number(item))
    .filter((ts) => Number.isFinite(ts) && ts > cutoffMs)
    .sort((a, b) => a - b);
}

async function readSupabaseBucket(
  bucketKey: string,
): Promise<{ attempts: unknown; cooldownUntilMs: number | null } | null> {
  if (!hasAdminSupabase() || globalForPersistentLock.__weddingMissingSecurityRateLimitsTable) {
    return null;
  }

  try {
    const client = createSupabaseAdminClient();
    const { data, error } = await client
      .from('security_rate_limits')
      .select('attempts_json, cooldown_until')
      .eq('bucket_key', bucketKey)
      .maybeSingle();

    if (error) {
      if (isMissingRateLimitsTableError(error)) {
        globalForPersistentLock.__weddingMissingSecurityRateLimitsTable = true;
      }
      return null;
    }

    if (!data) {
      return { attempts: [], cooldownUntilMs: null };
    }

    const parsedCooldown = data.cooldown_until ? Date.parse(data.cooldown_until) : NaN;
    return {
      attempts: data.attempts_json,
      cooldownUntilMs: Number.isFinite(parsedCooldown) ? parsedCooldown : null,
    };
  } catch {
    return null;
  }
}

async function writeSupabaseBucket(
  bucketKey: string,
  attempts: number[],
  cooldownUntilMs: number | null,
  nowMs: number,
): Promise<void> {
  if (!hasAdminSupabase() || globalForPersistentLock.__weddingMissingSecurityRateLimitsTable) {
    return;
  }

  try {
    const client = createSupabaseAdminClient();
    const { error } = await client.from('security_rate_limits').upsert({
      bucket_key: bucketKey,
      attempts_json: attempts,
      cooldown_until: cooldownUntilMs ? new Date(cooldownUntilMs).toISOString() : null,
      updated_at: new Date(nowMs).toISOString(),
    });

    if (error && isMissingRateLimitsTableError(error)) {
      globalForPersistentLock.__weddingMissingSecurityRateLimitsTable = true;
    }
  } catch {
    // Giữ hoạt động qua bộ nhớ tiến trình khi mất kết nối tạm thời
  }
}

async function deleteSupabaseBucket(bucketKey: string): Promise<void> {
  if (!hasAdminSupabase() || globalForPersistentLock.__weddingMissingSecurityRateLimitsTable) {
    return;
  }

  try {
    const client = createSupabaseAdminClient();
    const { error } = await client
      .from('security_rate_limits')
      .delete()
      .eq('bucket_key', bucketKey);

    if (error && isMissingRateLimitsTableError(error)) {
      globalForPersistentLock.__weddingMissingSecurityRateLimitsTable = true;
    }
  } catch {
    // Bỏ qua lỗi mạng tạm thời
  }
}

/**
 * Kiểm tra trạng thái khóa tạm thời từ kho lưu trữ tập trung (đồng bộ qua nhiều máy chủ),
 * kết hợp dự phòng qua bộ nhớ tiến trình nếu chưa khởi tạo bảng.
 */
export async function checkPersistentFailedAttemptLock(
  bucketKey: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limit = options.limit ?? DEFAULT_LOCK_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_LOCK_WINDOW_MS;
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = nowMs - windowMs;

  const memStatus = checkFailedAttemptLock(bucketKey, { limit, windowMs, nowMs });
  const dbRow = await readSupabaseBucket(bucketKey);
  if (!dbRow) {
    return memStatus;
  }

  const dbFailures = normalizeAttemptsArray(dbRow.attempts, cutoff);
  const memFailuresCount = limit - memStatus.remaining;
  const effectiveCount = Math.max(dbFailures.length, memFailuresCount);

  if (effectiveCount >= limit) {
    const oldestDb = dbFailures[0] ?? nowMs;
    const resetAt =
      dbFailures.length >= limit ? oldestDb + windowMs : memStatus.resetAt;
    return {
      allowed: false,
      limit,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((resetAt - nowMs) / 1000)),
      resetAt,
    };
  }

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - effectiveCount),
    retryAfterSeconds: 0,
    resetAt: dbFailures[0] ? dbFailures[0] + windowMs : nowMs + windowMs,
  };
}

/**
 * Ghi nhận một lần nhập sai mã PIN vào cả bộ nhớ tiến trình và kho lưu trữ tập trung.
 */
export async function recordPersistentFailedAttempt(
  bucketKey: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limit = options.limit ?? DEFAULT_LOCK_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_LOCK_WINDOW_MS;
  const nowMs = options.nowMs ?? Date.now();
  const cutoff = nowMs - windowMs;

  const memResult = recordFailedAttempt(bucketKey, { limit, windowMs, nowMs });
  const dbRow = await readSupabaseBucket(bucketKey);

  if (!dbRow) {
    return memResult;
  }

  const recentDbFailures = normalizeAttemptsArray(dbRow.attempts, cutoff);
  recentDbFailures.push(nowMs);
  await writeSupabaseBucket(bucketKey, recentDbFailures, null, nowMs);

  const memCount = limit - memResult.remaining;
  const effectiveCount = Math.max(recentDbFailures.length, memCount);
  const locked = effectiveCount >= limit;
  const oldestFailure = recentDbFailures[0] ?? nowMs;
  const resetAt = Math.max(memResult.resetAt, oldestFailure + windowMs);

  return {
    allowed: !locked,
    limit,
    remaining: Math.max(0, limit - effectiveCount),
    retryAfterSeconds: locked ? Math.max(1, Math.ceil((resetAt - nowMs) / 1000)) : 0,
    resetAt,
  };
}

/**
 * Xóa lịch sử thử sai trên cả bộ nhớ và kho lưu trữ tập trung khi xác thực thành công.
 */
export async function clearPersistentFailedAttempts(bucketKey: string): Promise<void> {
  clearFailedAttempts(bucketKey);
  await deleteSupabaseBucket(bucketKey);
}

/**
 * Đọc bộ đếm sai đăng nhập quản trị theo địa chỉ mạng từ kho lưu trữ tập trung.
 */
export async function readPersistentAdminFailBucket(
  clientIp: string,
  windowMs: number,
  nowMs: number = Date.now(),
): Promise<{ count: number; windowStartMs: number }> {
  const bucketKey = `admin-fail:${clientIp || 'unknown'}`;
  const cutoff = nowMs - windowMs;
  const dbRow = await readSupabaseBucket(bucketKey);
  if (!dbRow) {
    return { count: 0, windowStartMs: nowMs };
  }
  const active = normalizeAttemptsArray(dbRow.attempts, cutoff);
  if (active.length === 0) {
    return { count: 0, windowStartMs: nowMs };
  }
  return {
    count: active.length,
    windowStartMs: active[0] ?? nowMs,
  };
}

/**
 * Ghi nhận thêm một lần thử sai đăng nhập quản trị vào kho lưu trữ tập trung.
 */
export async function writePersistentAdminFailBucket(
  clientIp: string,
  windowMs: number,
  nowMs: number = Date.now(),
): Promise<{ count: number; windowStartMs: number }> {
  const bucketKey = `admin-fail:${clientIp || 'unknown'}`;
  const cutoff = nowMs - windowMs;
  const dbRow = await readSupabaseBucket(bucketKey);
  const existing = dbRow ? normalizeAttemptsArray(dbRow.attempts, cutoff) : [];
  existing.push(nowMs);
  await writeSupabaseBucket(bucketKey, existing, null, nowMs);
  return {
    count: existing.length,
    windowStartMs: existing[0] ?? nowMs,
  };
}

/**
 * Đặt lại bộ đếm thử sai đăng nhập quản trị trên kho lưu trữ tập trung.
 */
export async function clearPersistentAdminFailBucket(clientIp: string): Promise<void> {
  const bucketKey = `admin-fail:${clientIp || 'unknown'}`;
  await deleteSupabaseBucket(bucketKey);
}

/**
 * Kiểm tra thời gian giãn cách gửi email OTP cảnh báo đăng nhập quản trị theo IP.
 */
export async function readPersistentOtpEmailCooldown(
  clientIp: string,
): Promise<number> {
  const bucketKey = `admin-otp-cooldown:${clientIp || 'unknown'}`;
  const dbRow = await readSupabaseBucket(bucketKey);
  return dbRow?.cooldownUntilMs ?? 0;
}

/**
 * Lưu mốc thời gian giãn cách gửi email OTP cảnh báo đăng nhập quản trị theo IP.
 */
export async function writePersistentOtpEmailCooldown(
  clientIp: string,
  cooldownUntilMs: number,
  nowMs: number = Date.now(),
): Promise<void> {
  const bucketKey = `admin-otp-cooldown:${clientIp || 'unknown'}`;
  await writeSupabaseBucket(bucketKey, [], cooldownUntilMs, nowMs);
}
