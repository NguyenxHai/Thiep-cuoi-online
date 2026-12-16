import crypto from 'node:crypto';
import { getAdminAccessConfig } from '@/config/env';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  computeAdminDeviceBinding,
  signAdminPayload,
  timingSafeCompareStrings,
} from '@/security/admin-session';
import {
  clearPersistentAdminFailBucket,
  readPersistentAdminFailBucket,
  readPersistentOtpEmailCooldown,
  writePersistentAdminFailBucket,
  writePersistentOtpEmailCooldown,
} from '@/security/persistent-lock-store';
import {
  sendAdminUnauthorizedAccessOtpEmail,
  type TelegramNotifyResult,
} from '@/services/telegram-notifier.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

export const ADMIN_OTP_COOKIE_NAME = 'wedding_admin_otp_challenge';
export const ADMIN_FAIL_STATE_COOKIE_NAME = 'wedding_admin_fail_state';
export const ADMIN_LOGIN_FAIL_THRESHOLD = 5;
export const ADMIN_LOGIN_FAIL_WINDOW_MS = 15 * 60 * 1000;
export const ADMIN_OTP_TTL_MS = 5 * 60 * 1000;
export const ADMIN_OTP_MAX_ATTEMPTS = 5;
export const ADMIN_OTP_EMAIL_COOLDOWN_MS = 60 * 1000;

export interface AdminOtpChallengeRecord {
  id: string;
  pinHash: string;
  uaBinding: string;
  clientIp: string;
  failedAttempts: number;
  maxAttempts: number;
  expiresAtMs: number;
  consumedAtMs: number | null;
}

export interface AdminOtpStoreAdapter {
  saveChallenge(record: AdminOtpChallengeRecord): Promise<void>;
  getChallenge(id: string): Promise<AdminOtpChallengeRecord | null>;
  incrementFailure(id: string, nowMs: number): Promise<{ failedAttempts: number; invalidated: boolean }>;
  consumeAtomically(id: string, nowMs: number): Promise<boolean>;
}

export interface AdminOtpDependencies {
  store?: AdminOtpStoreAdapter;
  sendOtpEmail?: (input: {
    otpPin: string;
    expiresMinutes: number;
    clientIp: string;
    userAgent: string;
    attemptCount: number;
    nowMs: number;
  }) => Promise<TelegramNotifyResult>;
  getSessionSecret?: () => string;
  randomPinGenerator?: () => string;
  nowMs?: () => number;
}

interface FailBucket {
  count: number;
  windowStartMs: number;
}

interface SignedOtpCookiePayload {
  cid: string;
  ph: string;
  ua: string;
  iat: number;
  exp: number;
}

const globalForAdminOtp = globalThis as unknown as {
  __weddingAdminOtpChallenges?: Map<string, AdminOtpChallengeRecord>;
  __weddingAdminOtpConsumedIds?: Map<string, number>;
  __weddingAdminIpFailBuckets?: Map<string, FailBucket>;
  __weddingAdminOtpLastSentByIp?: Map<string, number>;
};

function getLastOtpEmailSentMap(): Map<string, number> {
  if (!globalForAdminOtp.__weddingAdminOtpLastSentByIp) {
    globalForAdminOtp.__weddingAdminOtpLastSentByIp = new Map();
  }
  return globalForAdminOtp.__weddingAdminOtpLastSentByIp;
}

function getMemoryChallengeMap(): Map<string, AdminOtpChallengeRecord> {
  if (!globalForAdminOtp.__weddingAdminOtpChallenges) {
    globalForAdminOtp.__weddingAdminOtpChallenges = new Map();
  }
  return globalForAdminOtp.__weddingAdminOtpChallenges;
}

function getMemoryConsumedMap(): Map<string, number> {
  if (!globalForAdminOtp.__weddingAdminOtpConsumedIds) {
    globalForAdminOtp.__weddingAdminOtpConsumedIds = new Map();
  }
  return globalForAdminOtp.__weddingAdminOtpConsumedIds;
}

function getIpFailBuckets(): Map<string, FailBucket> {
  if (!globalForAdminOtp.__weddingAdminIpFailBuckets) {
    globalForAdminOtp.__weddingAdminIpFailBuckets = new Map();
  }
  return globalForAdminOtp.__weddingAdminIpFailBuckets;
}

function pruneMemoryState(nowMs: number): void {
  const challengeMap = getMemoryChallengeMap();
  if (challengeMap.size > 100) {
    for (const [id, rec] of challengeMap.entries()) {
      if (rec.expiresAtMs <= nowMs) {
        challengeMap.delete(id);
      }
    }
  }

  const consumedMap = getMemoryConsumedMap();
  if (consumedMap.size > 200) {
    for (const [id, expMs] of consumedMap.entries()) {
      if (expMs <= nowMs) {
        consumedMap.delete(id);
      }
    }
  }

  const failBuckets = getIpFailBuckets();
  if (failBuckets.size > 300) {
    for (const [key, bucket] of failBuckets.entries()) {
      if (nowMs - bucket.windowStartMs >= ADMIN_LOGIN_FAIL_WINDOW_MS) {
        failBuckets.delete(key);
      }
    }
  }
}

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

function isMissingChallengeTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) {
    return false;
  }
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message && /admin_login_challenges/i.test(error.message))
  );
}

export function createDefaultAdminOtpStore(): AdminOtpStoreAdapter {
  return {
    async saveChallenge(record) {
      pruneMemoryState(Date.now());
      getMemoryChallengeMap().set(record.id, { ...record });

      if (!hasAdminSupabase()) {
        return;
      }

      try {
        const client = createSupabaseAdminClient();
        const { error } = await client.from('admin_login_challenges').insert({
          id: record.id,
          pin_hash: record.pinHash,
          ua_binding: record.uaBinding,
          client_ip: record.clientIp,
          failed_attempts: record.failedAttempts,
          max_attempts: record.maxAttempts,
          expires_at: new Date(record.expiresAtMs).toISOString(),
          consumed_at: null,
        });
        if (error && !isMissingChallengeTableError(error)) {
          // Tiếp tục giữ dự phòng trong bộ nhớ tiến trình nếu kết nối tạm gián đoạn
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời, vẫn đảm bảo hoạt động qua bản lưu tiến trình
      }
    },

    async getChallenge(id) {
      const consumedMap = getMemoryConsumedMap();
      if (consumedMap.has(id)) {
        const cached = getMemoryChallengeMap().get(id);
        return cached ? { ...cached, consumedAtMs: cached.consumedAtMs ?? Date.now() } : null;
      }

      if (hasAdminSupabase()) {
        try {
          const client = createSupabaseAdminClient();
          const { data, error } = await client
            .from('admin_login_challenges')
            .select('id, pin_hash, ua_binding, client_ip, failed_attempts, max_attempts, expires_at, consumed_at')
            .eq('id', id)
            .maybeSingle();

          if (!error && data) {
            const parsed: AdminOtpChallengeRecord = {
              id: data.id,
              pinHash: data.pin_hash,
              uaBinding: data.ua_binding,
              clientIp: data.client_ip,
              failedAttempts: data.failed_attempts,
              maxAttempts: data.max_attempts,
              expiresAtMs: Date.parse(data.expires_at),
              consumedAtMs: data.consumed_at ? Date.parse(data.consumed_at) : null,
            };
            getMemoryChallengeMap().set(id, parsed);
            return parsed;
          }
          if (!error && !data) {
            return null;
          }
        } catch {
          // Rút về bộ nhớ cục bộ
        }
      }

      const mem = getMemoryChallengeMap().get(id);
      return mem ? { ...mem } : null;
    },

    async incrementFailure(id, nowMs) {
      const mem = getMemoryChallengeMap().get(id);
      let nextFailed = (mem?.failedAttempts ?? 0) + 1;
      const maxAttempts = mem?.maxAttempts ?? ADMIN_OTP_MAX_ATTEMPTS;
      let invalidated = nextFailed >= maxAttempts;

      if (mem) {
        mem.failedAttempts = nextFailed;
        if (invalidated) {
          mem.consumedAtMs = nowMs;
          getMemoryConsumedMap().set(id, mem.expiresAtMs);
        }
      } else if (invalidated) {
        getMemoryConsumedMap().set(id, nowMs + ADMIN_OTP_TTL_MS);
      }

      if (hasAdminSupabase()) {
        try {
          const client = createSupabaseAdminClient();
          const { data: current, error } = await client
            .from('admin_login_challenges')
            .select('failed_attempts, max_attempts')
            .eq('id', id)
            .maybeSingle();

          if (!error && current) {
            nextFailed = current.failed_attempts + 1;
            invalidated = nextFailed >= current.max_attempts;
            await client
              .from('admin_login_challenges')
              .update({
                failed_attempts: nextFailed,
                ...(invalidated ? { consumed_at: new Date(nowMs).toISOString() } : {}),
              })
              .eq('id', id);

            if (mem) {
              mem.failedAttempts = nextFailed;
              if (invalidated) {
                mem.consumedAtMs = nowMs;
              }
            }
          }
        } catch {
          // Bỏ qua lỗi mạng tạm thời
        }
      }

      return { failedAttempts: nextFailed, invalidated };
    },

    async consumeAtomically(id, nowMs) {
      const consumedMap = getMemoryConsumedMap();
      if (consumedMap.has(id)) {
        return false;
      }

      const mem = getMemoryChallengeMap().get(id);
      if (mem && (mem.consumedAtMs !== null || mem.expiresAtMs <= nowMs)) {
        return false;
      }

      if (hasAdminSupabase()) {
        try {
          const client = createSupabaseAdminClient();
          const nowIso = new Date(nowMs).toISOString();
          const { data, error } = await client
            .from('admin_login_challenges')
            .update({ consumed_at: nowIso })
            .eq('id', id)
            .is('consumed_at', null)
            .gt('expires_at', nowIso)
            .select('id');

          if (!error) {
            if (!data || data.length === 0) {
              consumedMap.set(id, mem?.expiresAtMs ?? nowMs + ADMIN_OTP_TTL_MS);
              return false;
            }
            if (mem) {
              mem.consumedAtMs = nowMs;
            }
            consumedMap.set(id, mem?.expiresAtMs ?? nowMs + ADMIN_OTP_TTL_MS);
            return true;
          }

          if (!isMissingChallengeTableError(error)) {
            return false;
          }
        } catch {
          // Chỉ dùng bộ nhớ tiến trình khi bảng chưa khởi tạo
        }
      }

      if (mem) {
        mem.consumedAtMs = nowMs;
      }
      consumedMap.set(id, mem?.expiresAtMs ?? nowMs + ADMIN_OTP_TTL_MS);
      return true;
    },
  };
}

const defaultStore = createDefaultAdminOtpStore();

function defaultSecretReader(): string {
  return getAdminAccessConfig().sessionSecret;
}

function generateSixDigitOtpPin(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtpPin(challengeId: string, rawPin: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`otp:${challengeId}:${rawPin.trim()}`)
    .digest('hex');
}

function buildFailStateCookieValue(
  count: number,
  windowStartMs: number,
  uaBinding: string,
  secret: string,
): string {
  const payload = `f1.${count}.${windowStartMs}.${uaBinding}`;
  const sig = signAdminPayload(payload, secret);
  return `${payload}.${sig}`;
}

function readFailStateCookie(
  rawCookie: string | undefined,
  expectedUaBinding: string,
  secret: string,
  nowMs: number,
): FailBucket {
  if (!rawCookie) {
    return { count: 0, windowStartMs: nowMs };
  }
  const parts = rawCookie.split('.');
  if (parts.length !== 5 || parts[0] !== 'f1') {
    return { count: 0, windowStartMs: nowMs };
  }

  const count = Number(parts[1]);
  const windowStartMs = Number(parts[2]);
  const uaBinding = parts[3] || '';
  const providedSig = parts[4] || '';
  if (
    !Number.isInteger(count) ||
    count < 0 ||
    !Number.isFinite(windowStartMs) ||
    nowMs - windowStartMs >= ADMIN_LOGIN_FAIL_WINDOW_MS ||
    !timingSafeCompareStrings(uaBinding, expectedUaBinding)
  ) {
    return { count: 0, windowStartMs: nowMs };
  }

  const expectedSig = signAdminPayload(
    `f1.${count}.${windowStartMs}.${uaBinding}`,
    secret,
  );
  if (!timingSafeCompareStrings(providedSig, expectedSig)) {
    return { count: 0, windowStartMs: nowMs };
  }

  return { count, windowStartMs };
}

function buildOtpChallengeCookieValue(payload: SignedOtpCookiePayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signAdminPayload(`o1.${encoded}`, secret);
  return `o1.${encoded}.${sig}`;
}

function parseOtpChallengeCookie(
  rawCookie: string | undefined,
  userAgent: string | null | undefined,
  secret: string,
  nowMs: number,
): {
  status: 'valid' | 'missing' | 'invalid' | 'wrong_device' | 'expired';
  payload?: SignedOtpCookiePayload;
} {
  if (!rawCookie) {
    return { status: 'missing' };
  }

  const parts = rawCookie.split('.');
  if (parts.length !== 3 || parts[0] !== 'o1') {
    return { status: 'invalid' };
  }

  const encoded = parts[1];
  const providedSig = parts[2];
  if (!encoded || !providedSig) {
    return { status: 'invalid' };
  }

  const expectedSig = signAdminPayload(`o1.${encoded}`, secret);
  if (!timingSafeCompareStrings(providedSig, expectedSig)) {
    return { status: 'invalid' };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<SignedOtpCookiePayload>;
    if (
      typeof parsed.cid !== 'string' ||
      typeof parsed.ph !== 'string' ||
      typeof parsed.ua !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return { status: 'invalid' };
    }

    const payload = parsed as SignedOtpCookiePayload;
    const expectedUaBinding = computeAdminDeviceBinding(userAgent, secret);
    if (!timingSafeCompareStrings(payload.ua, expectedUaBinding)) {
      return { status: 'wrong_device', payload };
    }

    if (nowMs >= payload.exp) {
      return { status: 'expired', payload };
    }

    return { status: 'valid', payload };
  } catch {
    return { status: 'invalid' };
  }
}

export interface InspectedAdminOtpStatus {
  active: boolean;
  expiresAtMs: number;
  expiresInSeconds: number;
  remainingAttempts: number;
}

/**
 * Kiểm tra trạng thái mã PIN dùng 1 lần hiện có trên thiết bị hiện tại (chỉ đọc, không tiêu thụ mã).
 */
export async function inspectActiveAdminOtpChallenge(
  options: {
    otpCookie?: string;
    userAgent?: string | null;
  },
  deps: AdminOtpDependencies = {},
): Promise<InspectedAdminOtpStatus | null> {
  const nowMs = (deps.nowMs ?? Date.now)();
  const secret = (deps.getSessionSecret ?? defaultSecretReader)();
  const parsed = parseOtpChallengeCookie(options.otpCookie, options.userAgent, secret, nowMs);
  if (parsed.status !== 'valid' || !parsed.payload) {
    return null;
  }

  const store = deps.store ?? defaultStore;
  const record = await store.getChallenge(parsed.payload.cid);
  if (record) {
    if (record.consumedAtMs !== null || record.expiresAtMs <= nowMs) {
      return null;
    }
    if (record.failedAttempts >= record.maxAttempts) {
      return null;
    }
  } else if (getMemoryConsumedMap().has(parsed.payload.cid)) {
    return null;
  }

  return {
    active: true,
    expiresAtMs: parsed.payload.exp,
    expiresInSeconds: Math.max(1, Math.ceil((parsed.payload.exp - nowMs) / 1000)),
    remainingAttempts: record
      ? Math.max(0, record.maxAttempts - record.failedAttempts)
      : ADMIN_OTP_MAX_ATTEMPTS,
  };
}

export type AdminOtpVerificationOutcome =
  | { status: 'valid'; challengeId: string }
  | { status: 'no_challenge' }
  | { status: 'wrong_device' }
  | { status: 'expired' }
  | { status: 'consumed' }
  | { status: 'invalidated_max_attempts' }
  | { status: 'wrong_pin'; expiresInSeconds: number; remainingAttempts: number };

/**
 * Kiểm tra mã PIN dùng 1 lần nhập từ Gmail; bắt buộc khớp đúng thiết bị, trong 5 phút và chỉ tiêu thụ 1 lần.
 */
export async function verifyAndConsumeAdminOtpChallenge(
  options: {
    inputPin: string;
    otpCookie?: string;
    userAgent?: string | null;
  },
  deps: AdminOtpDependencies = {},
): Promise<AdminOtpVerificationOutcome> {
  const nowMs = (deps.nowMs ?? Date.now)();
  const secret = (deps.getSessionSecret ?? defaultSecretReader)();
  const store = deps.store ?? defaultStore;

  const parsed = parseOtpChallengeCookie(options.otpCookie, options.userAgent, secret, nowMs);
  if (parsed.status === 'missing' || parsed.status === 'invalid') {
    return { status: 'no_challenge' };
  }
  if (parsed.status === 'wrong_device') {
    return { status: 'wrong_device' };
  }
  if (parsed.status === 'expired' || !parsed.payload) {
    return { status: 'expired' };
  }

  const payload = parsed.payload;
  const existingRecord = await store.getChallenge(payload.cid);
  if (existingRecord) {
    if (existingRecord.consumedAtMs !== null) {
      return { status: 'consumed' };
    }
    if (existingRecord.expiresAtMs <= nowMs) {
      return { status: 'expired' };
    }
    if (existingRecord.failedAttempts >= existingRecord.maxAttempts) {
      return { status: 'invalidated_max_attempts' };
    }
  } else if (getMemoryConsumedMap().has(payload.cid)) {
    return { status: 'consumed' };
  }

  const candidateHash = hashOtpPin(payload.cid, options.inputPin, secret);
  if (timingSafeCompareStrings(candidateHash, payload.ph)) {
    const consumedOk = await store.consumeAtomically(payload.cid, nowMs);
    if (!consumedOk) {
      return { status: 'consumed' };
    }
    return { status: 'valid', challengeId: payload.cid };
  }

  const failUpdate = await store.incrementFailure(payload.cid, nowMs);
  if (failUpdate.invalidated) {
    return { status: 'invalidated_max_attempts' };
  }

  return {
    status: 'wrong_pin',
    expiresInSeconds: Math.max(1, Math.ceil((payload.exp - nowMs) / 1000)),
    remainingAttempts: Math.max(1, ADMIN_OTP_MAX_ATTEMPTS - failUpdate.failedAttempts),
  };
}

export type RecordAdminFailOutcome =
  | {
      triggeredOtp: false;
      failedCount: number;
      remainingBeforeAlert: number;
      nextFailStateCookie: string;
    }
  | {
      triggeredOtp: true;
      emailSent: false;
      throttled?: boolean;
      retryAfterSeconds?: number;
      emailError: string;
      nextFailStateCookie: string;
    }
  | {
      triggeredOtp: true;
      emailSent: true;
      otpExpiresInSeconds: number;
      otpCookie: string;
    };

/**
 * Ghi nhận một lần nhập sai mật khẩu quản trị.
 * Khi chạm 5 lần sai liên tiếp, không khóa 15 phút mà gửi cảnh báo + mã PIN 6 số dùng 1 lần (5 phút) về Gmail.
 */
export async function recordAdminPasswordFailureOrIssueOtp(
  options: {
    failStateCookie?: string;
    clientIp: string;
    userAgent?: string | null;
  },
  deps: AdminOtpDependencies = {},
): Promise<RecordAdminFailOutcome> {
  const nowMs = (deps.nowMs ?? Date.now)();
  pruneMemoryState(nowMs);
  const secret = (deps.getSessionSecret ?? defaultSecretReader)();
  const store = deps.store ?? defaultStore;
  const sendOtpEmail = deps.sendOtpEmail ?? sendAdminUnauthorizedAccessOtpEmail;
  const uaBinding = computeAdminDeviceBinding(options.userAgent, secret);

  const cookieBucket = readFailStateCookie(options.failStateCookie, uaBinding, secret, nowMs);
  const ipBuckets = getIpFailBuckets();
  const ipKey = options.clientIp || 'unknown';
  const rawIpBucket = ipBuckets.get(ipKey);
  const activeIpBucket =
    rawIpBucket && nowMs - rawIpBucket.windowStartMs < ADMIN_LOGIN_FAIL_WINDOW_MS
      ? rawIpBucket
      : { count: 0, windowStartMs: nowMs };

  const persistentIpBucket = await readPersistentAdminFailBucket(
    ipKey,
    ADMIN_LOGIN_FAIL_WINDOW_MS,
    nowMs,
  );

  const currentCount = Math.max(
    cookieBucket.count,
    activeIpBucket.count,
    persistentIpBucket.count,
  );
  const nextCount = currentCount + 1;
  const windowStartMs =
    currentCount > 0
      ? Math.min(cookieBucket.windowStartMs, activeIpBucket.windowStartMs, persistentIpBucket.windowStartMs)
      : nowMs;

  if (nextCount < ADMIN_LOGIN_FAIL_THRESHOLD) {
    ipBuckets.set(ipKey, { count: nextCount, windowStartMs });
    await writePersistentAdminFailBucket(ipKey, ADMIN_LOGIN_FAIL_WINDOW_MS, nowMs);
    return {
      triggeredOtp: false,
      failedCount: nextCount,
      remainingBeforeAlert: ADMIN_LOGIN_FAIL_THRESHOLD - nextCount,
      nextFailStateCookie: buildFailStateCookieValue(nextCount, windowStartMs, uaBinding, secret),
    };
  }

  const lastSentAtMem = getLastOtpEmailSentMap().get(ipKey) ?? 0;
  const persistentCooldownUntil = await readPersistentOtpEmailCooldown(ipKey);
  const persistentElapsed =
    persistentCooldownUntil > 0
      ? ADMIN_OTP_EMAIL_COOLDOWN_MS - (persistentCooldownUntil - nowMs)
      : ADMIN_OTP_EMAIL_COOLDOWN_MS + 1;
  const memElapsed = lastSentAtMem > 0 ? nowMs - lastSentAtMem : ADMIN_OTP_EMAIL_COOLDOWN_MS + 1;
  const elapsedSinceLastSend = Math.min(memElapsed, persistentElapsed);

  if (elapsedSinceLastSend < ADMIN_OTP_EMAIL_COOLDOWN_MS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((ADMIN_OTP_EMAIL_COOLDOWN_MS - elapsedSinceLastSend) / 1000),
    );
    const cappedCount = ADMIN_LOGIN_FAIL_THRESHOLD - 1;
    ipBuckets.set(ipKey, { count: cappedCount, windowStartMs });
    return {
      triggeredOtp: true,
      emailSent: false,
      throttled: true,
      retryAfterSeconds,
      emailError: `Hệ thống vừa gửi cảnh báo kèm mã PIN về Gmail ít giây trước. Vui lòng kiểm tra hộp thư hoặc đợi ${retryAfterSeconds} giây trước khi yêu cầu cấp lại mã mới.`,
      nextFailStateCookie: buildFailStateCookieValue(cappedCount, windowStartMs, uaBinding, secret),
    };
  }

  const otpPin = (deps.randomPinGenerator ?? generateSixDigitOtpPin)();
  const challengeId = crypto.randomUUID();
  const expiresAtMs = nowMs + ADMIN_OTP_TTL_MS;
  const pinHash = hashOtpPin(challengeId, otpPin, secret);

  const emailResult = await sendOtpEmail({
    otpPin,
    expiresMinutes: Math.floor(ADMIN_OTP_TTL_MS / 60_000),
    clientIp: options.clientIp,
    userAgent: options.userAgent || 'Không xác định',
    attemptCount: nextCount,
    nowMs,
  });

  if (!emailResult.sent) {
    const cappedCount = ADMIN_LOGIN_FAIL_THRESHOLD - 1;
    ipBuckets.set(ipKey, { count: cappedCount, windowStartMs });
    return {
      triggeredOtp: true,
      emailSent: false,
      emailError:
        emailResult.reason || 'Hệ thống chưa gửi được thông báo bảo mật về Gmail.',
      nextFailStateCookie: buildFailStateCookieValue(cappedCount, windowStartMs, uaBinding, secret),
    };
  }

  getLastOtpEmailSentMap().set(ipKey, nowMs);
  await writePersistentOtpEmailCooldown(ipKey, nowMs + ADMIN_OTP_EMAIL_COOLDOWN_MS, nowMs);

  await store.saveChallenge({
    id: challengeId,
    pinHash,
    uaBinding,
    clientIp: options.clientIp,
    failedAttempts: 0,
    maxAttempts: ADMIN_OTP_MAX_ATTEMPTS,
    expiresAtMs,
    consumedAtMs: null,
  });

  ipBuckets.delete(ipKey);
  await clearPersistentAdminFailBucket(ipKey);

  const otpCookie = buildOtpChallengeCookieValue(
    {
      cid: challengeId,
      ph: pinHash,
      ua: uaBinding,
      iat: nowMs,
      exp: expiresAtMs,
    },
    secret,
  );

  return {
    triggeredOtp: true,
    emailSent: true,
    otpExpiresInSeconds: Math.floor(ADMIN_OTP_TTL_MS / 1000),
    otpCookie,
  };
}

/**
 * Xóa bộ đếm lỗi IP và tiêu thụ mã thử thách nếu chủ quản trị đăng nhập thành công bằng mật khẩu chính.
 */
export async function clearAdminFailAndChallengeState(
  options: {
    clientIp: string;
    otpCookie?: string;
    userAgent?: string | null;
  },
  deps: AdminOtpDependencies = {},
): Promise<void> {
  const nowMs = (deps.nowMs ?? Date.now)();
  const ipKey = options.clientIp || 'unknown';
  getIpFailBuckets().delete(ipKey);
  await clearPersistentAdminFailBucket(ipKey);

  if (!options.otpCookie) {
    return;
  }

  const secret = (deps.getSessionSecret ?? defaultSecretReader)();
  const parsed = parseOtpChallengeCookie(options.otpCookie, options.userAgent, secret, nowMs);
  if (parsed.payload) {
    const store = deps.store ?? defaultStore;
    await store.consumeAtomically(parsed.payload.cid, nowMs);
  }
}

export function resetAdminOtpInMemoryStateForTests(): void {
  getMemoryChallengeMap().clear();
  getMemoryConsumedMap().clear();
  getIpFailBuckets().clear();
  getLastOtpEmailSentMap().clear();
}
