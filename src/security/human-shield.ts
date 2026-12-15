import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';
import {
  computeAdminDeviceBinding,
  signAdminPayload,
  timingSafeCompareStrings,
} from '@/security/admin-session';
import { extractClientIp } from '@/security/rate-limiter';
import { hasLeadingZeroBits, sha256HexPure } from '@/security/sha256-pure';

export type FormShieldScope = 'order' | 'wish' | 'error';

export interface FormShieldChallengePayload {
  nonce: string;
  scope: FormShieldScope;
  issued_at: number;
  expires_at: number;
  difficulty: number;
  ua: string;
}

export interface IssuedFormShieldChallenge {
  challenge_token: string;
  nonce: string;
  issued_at: number;
  difficulty: number;
  turnstile_site_key: string | null;
}

export interface ClientFormShieldProof {
  challenge_token?: unknown;
  solution?: unknown;
  hp?: unknown;
  turnstile_token?: unknown;
  signals?: {
    ptr?: unknown;
    key?: unknown;
    scroll?: unknown;
    dwell_ms?: unknown;
  };
}

export type VerifyFormShieldOutcome =
  | { ok: true }
  | { ok: false; status: number; error: string };

const SHIELD_TOKEN_TTL_MS = 20 * 60 * 1000;
const CONSUMED_NONCE_LIMIT = 4000;

const globalForShield = globalThis as unknown as {
  __weddingConsumedShieldNonces?: Map<string, number>;
  __weddingFormShieldFallbackSecret?: string;
};

function getConsumedNonceMap(): Map<string, number> {
  if (!globalForShield.__weddingConsumedShieldNonces) {
    globalForShield.__weddingConsumedShieldNonces = new Map();
  }
  return globalForShield.__weddingConsumedShieldNonces;
}

function pruneConsumedNonces(nowMs: number): void {
  const map = getConsumedNonceMap();
  if (map.size < 400) {
    return;
  }
  for (const [nonce, expMs] of map.entries()) {
    if (expMs <= nowMs) {
      map.delete(nonce);
    }
  }
  while (map.size > CONSUMED_NONCE_LIMIT) {
    const oldest = map.keys().next().value;
    if (!oldest) {
      break;
    }
    map.delete(oldest);
  }
}

/**
 * Lấy khóa ký bí mật thống nhất trên mọi tiến trình máy chủ để xác minh phiếu tương tác trình duyệt.
 */
function getPublicShieldSecret(): string {
  const explicit = process.env.FORM_SHIELD_SECRET?.trim();
  if (explicit) {
    return explicit;
  }

  const adminConfig = getAdminAccessConfig();
  if (adminConfig.hasConfiguredCredentials || process.env.ADMIN_SESSION_SECRET?.trim()) {
    return crypto
      .createHmac('sha256', adminConfig.sessionSecret)
      .update('public-form-shield-key-v1')
      .digest('hex');
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceRoleKey && !serviceRoleKey.includes('your-supabase')) {
    return crypto
      .createHmac('sha256', serviceRoleKey)
      .update('public-form-shield-derived-v1')
      .digest('hex');
  }

  if (!globalForShield.__weddingFormShieldFallbackSecret) {
    globalForShield.__weddingFormShieldFallbackSecret = crypto
      .randomBytes(32)
      .toString('hex');
  }
  return globalForShield.__weddingFormShieldFallbackSecret;
}

/**
 * Kiểm tra yêu cầu phát sinh từ chính tên miền website đang phục vụ, chặn gửi chéo trang từ tên miền lạ.
 */
export function isSameOriginPublicRequest(request: NextRequest): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const requestHost = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  )
    .split(',')[0]
    ?.trim()
    .toLowerCase();

  if (!requestHost) {
    return true;
  }

  const origin = request.headers.get('origin')?.trim();
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === requestHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer')?.trim();
  if (referer && request.method !== 'GET' && request.method !== 'HEAD') {
    try {
      return new URL(referer).host.toLowerCase() === requestHost;
    } catch {
      return false;
    }
  }

  return true;
}

function resolveDifficultyForScope(scope: FormShieldScope): number {
  // 10 bit (~1.024 phép thử SHA-256 = vài mili-giây trên điện thoại, đủ chặn kịch bản gửi ồ ạt)
  return scope === 'error' ? 8 : 10;
}

/**
 * Cấp phiếu thử thách chạy ngầm có chữ ký HMAC-SHA256 gắn với trình duyệt hiện tại và phạm vi biểu mẫu.
 */
export function issueFormShieldChallenge(
  request: NextRequest,
  scope: FormShieldScope,
  nowMs: number = Date.now(),
): IssuedFormShieldChallenge {
  const secret = getPublicShieldSecret();
  const nonce = crypto.randomBytes(12).toString('hex');
  const difficulty = resolveDifficultyForScope(scope);
  const uaBinding = computeAdminDeviceBinding(request.headers.get('user-agent'), secret);
  const expiresAt = nowMs + SHIELD_TOKEN_TTL_MS;

  const payloadObj: FormShieldChallengePayload = {
    nonce,
    scope,
    issued_at: nowMs,
    expires_at: expiresAt,
    difficulty,
    ua: uaBinding,
  };

  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = signAdminPayload(`fs1.${encoded}`, secret);

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
  const hasTurnstileSecret = Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());

  return {
    challenge_token: `fs1.${encoded}.${sig}`,
    nonce,
    issued_at: nowMs,
    difficulty,
    turnstile_site_key: turnstileSiteKey && hasTurnstileSecret ? turnstileSiteKey : null,
  };
}

async function verifyOptionalTurnstileToken(
  token: string,
  clientIp: string,
): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return true;
  }
  if (!token) {
    return false;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
      remoteip: clientIp,
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return false;
    }
    const json = (await res.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

/**
 * Xác thực lớp bảo vệ chạy ngầm trên tất cả biểu mẫu công khai và luồng ghi nhận lỗi tự động:
 * 1. Cùng nguồn gốc website.
 * 2. Bẫy ẩn chống tự động điền phải rỗng.
 * 3. Phiếu thử thách còn hạn, đúng chữ ký, đúng thiết bị, đúng phạm vi và dùng 1 lần duy nhất.
 * 4. Thời gian tương tác tự nhiên và chữ ký giải thử thách trình duyệt hợp lệ.
 * 5. Tùy chọn xác thực thêm Cloudflare Turnstile nếu chủ website cấu hình khóa bảo vệ.
 */
export async function verifyFormShieldSubmission(
  request: NextRequest,
  options: {
    scope: FormShieldScope;
    shieldPayload: unknown;
    minDwellMs?: number;
    requireInteraction?: boolean;
  },
): Promise<VerifyFormShieldOutcome> {
  if (!isSameOriginPublicRequest(request)) {
    return {
      ok: false,
      status: 403,
      error: 'Yêu cầu không hợp lệ do gửi từ nguồn trang web khác.',
    };
  }

  const rawShield =
    options.shieldPayload && typeof options.shieldPayload === 'object'
      ? (options.shieldPayload as ClientFormShieldProof)
      : null;

  if (!rawShield) {
    return {
      ok: false,
      status: 400,
      error: 'Phiên làm việc chưa được xác thực. Vui lòng tải lại trang và thử gửi lại.',
    };
  }

  const honeypotVal = typeof rawShield.hp === 'string' ? rawShield.hp.trim() : '';
  if (honeypotVal.length > 0) {
    return {
      ok: false,
      status: 400,
      error: 'Dữ liệu gửi lên không hợp lệ.',
    };
  }

  const token =
    typeof rawShield.challenge_token === 'string' ? rawShield.challenge_token.trim() : '';
  const solution =
    typeof rawShield.solution === 'string' || typeof rawShield.solution === 'number'
      ? String(rawShield.solution).trim()
      : '';

  if (!token || !solution || solution.length > 32) {
    return {
      ok: false,
      status: 400,
      error: 'Phiên gửi biểu mẫu đã hết hạn. Vui lòng thử gửi lại.',
    };
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'fs1') {
    return {
      ok: false,
      status: 400,
      error: 'Mã xác thực phiên không hợp lệ. Vui lòng tải lại trang.',
    };
  }

  const encoded = parts[1] ?? '';
  const providedSig = parts[2] ?? '';
  const secret = getPublicShieldSecret();
  const expectedSig = signAdminPayload(`fs1.${encoded}`, secret);

  if (!encoded || !providedSig || !timingSafeCompareStrings(providedSig, expectedSig)) {
    return {
      ok: false,
      status: 400,
      error: 'Mã xác thực phiên không hợp lệ. Vui lòng tải lại trang.',
    };
  }

  let payload: FormShieldChallengePayload;
  try {
    payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as FormShieldChallengePayload;
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Mã xác thực phiên bị sai định dạng.',
    };
  }

  const nowMs = Date.now();
  if (
    !payload ||
    payload.scope !== options.scope ||
    typeof payload.nonce !== 'string' ||
    !payload.nonce ||
    !Number.isFinite(payload.issued_at) ||
    !Number.isFinite(payload.expires_at)
  ) {
    return {
      ok: false,
      status: 400,
      error: 'Thông tin xác thực biểu mẫu không hợp lệ.',
    };
  }

  if (payload.expires_at <= nowMs) {
    return {
      ok: false,
      status: 400,
      error: 'Phiên thao tác đã quá thời hạn. Vui lòng thử bấm gửi lại.',
    };
  }

  const expectedUa = computeAdminDeviceBinding(request.headers.get('user-agent'), secret);
  if (!timingSafeCompareStrings(payload.ua, expectedUa)) {
    return {
      ok: false,
      status: 403,
      error: 'Trình duyệt xác thực không khớp với phiên ban đầu.',
    };
  }

  const minDwellMs = options.minDwellMs ?? (options.scope === 'error' ? 0 : 800);
  if (minDwellMs > 0 && nowMs - payload.issued_at < minDwellMs) {
    return {
      ok: false,
      status: 400,
      error: 'Thao tác gửi quá nhanh. Vui lòng chờ giây lát rồi bấm gửi lại.',
    };
  }

  if (options.requireInteraction ?? options.scope !== 'error') {
    const ptrCount = Number(rawShield.signals?.ptr ?? 0);
    const keyCount = Number(rawShield.signals?.key ?? 0);
    const scrollCount = Number(rawShield.signals?.scroll ?? 0);
    const hasHumanSignal =
      (Number.isFinite(ptrCount) && ptrCount > 0) ||
      (Number.isFinite(keyCount) && keyCount > 0) ||
      (Number.isFinite(scrollCount) && scrollCount > 0);
    if (!hasHumanSignal) {
      return {
        ok: false,
        status: 400,
        error: 'Chưa ghi nhận thao tác xác nhận trên trình duyệt. Vui lòng chạm lại nút gửi.',
      };
    }
  }

  pruneConsumedNonces(nowMs);
  const consumedMap = getConsumedNonceMap();
  if (consumedMap.has(payload.nonce)) {
    return {
      ok: false,
      status: 409,
      error: 'Yêu cầu này đã được xử lý trước đó. Vui lòng chờ phiên mới trước khi gửi tiếp.',
    };
  }

  const digest = sha256HexPure(`${payload.nonce}:${solution}`);
  if (!hasLeadingZeroBits(digest, payload.difficulty)) {
    return {
      ok: false,
      status: 400,
      error: 'Xác thực an toàn trình duyệt chưa hợp lệ. Vui lòng thử lại.',
    };
  }

  if (process.env.TURNSTILE_SECRET_KEY?.trim()) {
    const turnstileToken =
      typeof rawShield.turnstile_token === 'string' ? rawShield.turnstile_token.trim() : '';
    const clientIp = extractClientIp(request.headers);
    const turnstileOk = await verifyOptionalTurnstileToken(turnstileToken, clientIp);
    if (!turnstileOk) {
      return {
        ok: false,
        status: 403,
        error: 'Hệ thống đang xác minh bảo mật tự động. Vui lòng chờ giây lát và thử gửi lại.',
      };
    }
  }

  consumedMap.set(payload.nonce, payload.expires_at);
  return { ok: true };
}
