import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';

export const ADMIN_SESSION_COOKIE_NAME = 'wedding_admin_session';
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function timingSafeCompareDigests(inputDigestHex: string, targetDigestHex: string): boolean {
  if (!inputDigestHex || !targetDigestHex) {
    return false;
  }
  const bufA = Buffer.from(inputDigestHex, 'utf8');
  const bufB = Buffer.from(targetDigestHex, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signAdminPayload(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function computeAdminDeviceBinding(
  userAgent: string | null | undefined,
  secret: string,
): string {
  const normalized = (userAgent || 'unknown').trim().toLowerCase().slice(0, 200);
  return crypto.createHmac('sha256', secret).update(`ua:${normalized}`).digest('hex').slice(0, 16);
}

/**
 * Kiểm tra mật khẩu hoặc mã PIN đăng nhập Trang Admin bằng phép so sánh băm SHA-256 hằng thời gian.
 */
export function verifyAdminAccessCredential(inputCredential: string): boolean {
  const trimmed = inputCredential.trim();
  if (!trimmed || trimmed.length > 128) {
    return false;
  }

  const config = getAdminAccessConfig();
  if (!config.isAdminLoginReady) {
    return false;
  }

  const candidateHash = sha256Hex(trimmed);
  const matchesPassword = config.accessPasswordHash
    ? timingSafeCompareDigests(candidateHash, config.accessPasswordHash)
    : false;
  const matchesPin = config.accessPinHash
    ? timingSafeCompareDigests(candidateHash, config.accessPinHash)
    : false;

  return matchesPassword || matchesPin;
}

/**
 * Bí danh giữ tương thích ngược khi kiểm tra mật khẩu quản trị.
 */
export function verifyAdminAccessPassword(inputPassword: string): boolean {
  return verifyAdminAccessCredential(inputPassword);
}

/**
 * Tạo chuỗi token phiên đăng nhập Admin có chữ ký HMAC-SHA256, gắn định danh trình duyệt và thời hạn hết hạn.
 */
export function createAdminSessionToken(
  options: { nowMs?: number; userAgent?: string | null } = {},
): string {
  const nowMs = options.nowMs ?? Date.now();
  const { sessionSecret } = getAdminAccessConfig();
  const expiresAt = nowMs + ADMIN_SESSION_TTL_MS;
  const uaBinding = computeAdminDeviceBinding(options.userAgent, sessionSecret);
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `v2.${nowMs}.${expiresAt}.${uaBinding}.${nonce}`;
  const signature = signAdminPayload(payload, sessionSecret);
  return `${payload}.${signature}`;
}

/**
 * Xác thực token phiên đăng nhập Admin từ Cookie trình duyệt và đối chiếu chữ ký + thiết bị truy cập.
 */
export function verifyAdminSessionToken(
  token: string | undefined | null,
  options: { userAgent?: string | null } = {},
): boolean {
  if (!token) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 6 || parts[0] !== 'v2') {
    return false;
  }

  const issuedAt = Number(parts[1]);
  const expiresAt = Number(parts[2]);
  const uaBinding = parts[3];
  const nonce = parts[4];
  const providedSig = parts[5];

  const nowMs = Date.now();
  if (
    !Number.isFinite(issuedAt) ||
    !Number.isFinite(expiresAt) ||
    issuedAt > nowMs + 60_000 ||
    expiresAt <= nowMs ||
    expiresAt - issuedAt > ADMIN_SESSION_TTL_MS + 60_000 ||
    !uaBinding ||
    !nonce ||
    !providedSig
  ) {
    return false;
  }

  const { sessionSecret, isAdminLoginReady } = getAdminAccessConfig();
  if (!isAdminLoginReady) {
    return false;
  }

  const expectedUaBinding = computeAdminDeviceBinding(options.userAgent, sessionSecret);
  if (!timingSafeCompareStrings(uaBinding, expectedUaBinding)) {
    return false;
  }

  const payload = `v2.${issuedAt}.${expiresAt}.${uaBinding}.${nonce}`;
  const expectedSig = signAdminPayload(payload, sessionSecret);
  return timingSafeCompareStrings(providedSig, expectedSig);
}

/**
 * Kiểm tra yêu cầu có xuất phát cùng nguồn gốc tên miền để ngăn tấn công CSRF trên các thao tác quản trị.
 */
export function isSameOriginAdminRequest(request: NextRequest): boolean {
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
  if (referer && MUTATING_METHODS.has(request.method)) {
    try {
      return new URL(referer).host.toLowerCase() === requestHost;
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Kiểm tra kết nối hiện tại có đi qua HTTPS hay không để gắn cờ Secure chính xác cho Cookie.
 */
export function isHttpsAdminRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto) {
    return forwardedProto === 'https';
  }
  return request.nextUrl.protocol === 'https:';
}

/**
 * Kiểm tra phiên đăng nhập Admin hiện tại trên máy chủ (dùng cho Server Component & API Routes).
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
    const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    const userAgent = headerList.get('user-agent');
    return verifyAdminSessionToken(rawCookie, { userAgent });
  } catch {
    return false;
  }
}

/**
 * Bộ bảo vệ dùng chung cho mọi cổng quản trị: kiểm tra chống giả mạo nguồn gốc và phiên Admin hợp lệ.
 */
export async function requireAdminApiAccess(request: NextRequest): Promise<NextResponse | null> {
  if (MUTATING_METHODS.has(request.method) && !isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu quản trị không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: 'Vui lòng đăng nhập Quản trị viên.' },
      { status: 401, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  return null;
}

export const ADMIN_SESSION_MAX_AGE_SECONDS = Math.floor(ADMIN_SESSION_TTL_MS / 1000);
