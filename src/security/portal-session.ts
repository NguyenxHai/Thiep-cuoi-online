import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';
import {
  computeAdminDeviceBinding,
  isHttpsAdminRequest,
  signAdminPayload,
  timingSafeCompareStrings,
} from '@/security/admin-session';

export const PORTAL_SESSION_COOKIE_NAME = 'wedding_portal_session';
const PORTAL_SESSION_TTL_MS = 4 * 60 * 60 * 1000;
export const PORTAL_SESSION_MAX_AGE_SECONDS = Math.floor(PORTAL_SESSION_TTL_MS / 1000);

interface PortalSessionPayload {
  wid: string;
  slug: string;
  ua: string;
  iat: number;
  exp: number;
  nonce: string;
}

export interface VerifiedPortalSession {
  weddingId: string;
  slug: string;
  issuedAt: number;
  expiresAt: number;
}

const globalForPortalSecret = globalThis as unknown as {
  __weddingPortalFallbackSecret?: string;
};

function getPortalSessionSecret(): string {
  const explicit = process.env.PORTAL_SESSION_SECRET?.trim();
  if (explicit) {
    return explicit;
  }

  const adminConfig = getAdminAccessConfig();
  if (adminConfig.hasConfiguredCredentials || process.env.ADMIN_SESSION_SECRET?.trim()) {
    return crypto
      .createHmac('sha256', adminConfig.sessionSecret)
      .update('client-portal-session-key-v1')
      .digest('hex');
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceRoleKey && !serviceRoleKey.includes('your-supabase')) {
    return crypto
      .createHmac('sha256', serviceRoleKey)
      .update('client-portal-session-derived-v1')
      .digest('hex');
  }

  if (!globalForPortalSecret.__weddingPortalFallbackSecret) {
    globalForPortalSecret.__weddingPortalFallbackSecret = crypto
      .randomBytes(32)
      .toString('hex');
  }
  return globalForPortalSecret.__weddingPortalFallbackSecret;
}

/**
 * Tạo token phiên đăng nhập Cổng quản lý thiệp cưới (4 giờ, có chữ ký HMAC-SHA256 và gắn thiết bị).
 */
export function createPortalSessionToken(options: {
  weddingId: string;
  slug: string;
  userAgent?: string | null;
  nowMs?: number;
}): string {
  const nowMs = options.nowMs ?? Date.now();
  const secret = getPortalSessionSecret();
  const payload: PortalSessionPayload = {
    wid: options.weddingId,
    slug: options.slug,
    ua: computeAdminDeviceBinding(options.userAgent, secret),
    iat: nowMs,
    exp: nowMs + PORTAL_SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signAdminPayload(`p1.${encoded}`, secret);
  return `p1.${encoded}.${sig}`;
}

/**
 * Xác thực token phiên Cổng quản lý thiệp cưới, kiểm tra chữ ký, thời hạn và đúng thiệp + thiết bị.
 */
export function verifyPortalSessionToken(
  token: string | undefined | null,
  options: {
    expectedWeddingId?: string;
    expectedSlug?: string;
    userAgent?: string | null;
    nowMs?: number;
  } = {},
): VerifiedPortalSession | null {
  if (!token) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'p1') {
    return null;
  }

  const encoded = parts[1];
  const providedSig = parts[2];
  if (!encoded || !providedSig) {
    return null;
  }

  const secret = getPortalSessionSecret();
  const expectedSig = signAdminPayload(`p1.${encoded}`, secret);
  if (!timingSafeCompareStrings(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<PortalSessionPayload>;

    if (
      typeof parsed.wid !== 'string' ||
      !parsed.wid ||
      typeof parsed.slug !== 'string' ||
      !parsed.slug ||
      typeof parsed.ua !== 'string' ||
      !parsed.ua ||
      !Number.isFinite(parsed.iat) ||
      !Number.isFinite(parsed.exp)
    ) {
      return null;
    }

    const nowMs = options.nowMs ?? Date.now();
    const issuedAt = Number(parsed.iat);
    const expiresAt = Number(parsed.exp);
    if (
      issuedAt > nowMs + 60_000 ||
      expiresAt <= nowMs ||
      expiresAt - issuedAt > PORTAL_SESSION_TTL_MS + 60_000
    ) {
      return null;
    }

    const expectedUa = computeAdminDeviceBinding(options.userAgent, secret);
    if (!timingSafeCompareStrings(parsed.ua, expectedUa)) {
      return null;
    }

    if (options.expectedWeddingId && parsed.wid !== options.expectedWeddingId) {
      return null;
    }
    if (options.expectedSlug && parsed.slug !== options.expectedSlug) {
      return null;
    }

    return {
      weddingId: parsed.wid,
      slug: parsed.slug,
      issuedAt,
      expiresAt,
    };
  } catch {
    return null;
  }
}

/**
 * Đọc và xác thực phiên Cổng quản lý thiệp cưới từ Cookie của yêu cầu HTTP.
 */
export function getVerifiedPortalSessionFromRequest(
  request: NextRequest,
  options: { expectedWeddingId?: string; expectedSlug?: string } = {},
): VerifiedPortalSession | null {
  const rawToken = request.cookies.get(PORTAL_SESSION_COOKIE_NAME)?.value;
  return verifyPortalSessionToken(rawToken, {
    ...options,
    userAgent: request.headers.get('user-agent'),
  });
}

/**
 * Thuộc tính Cookie HttpOnly chuẩn an toàn cho Cổng quản lý thiệp cưới.
 */
export function buildPortalSessionCookieAttrs(
  request: NextRequest,
  maxAgeSeconds: number = PORTAL_SESSION_MAX_AGE_SECONDS,
) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isHttpsAdminRequest(request),
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
