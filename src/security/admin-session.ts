import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getAdminAccessConfig } from '@/config/env';

export const ADMIN_SESSION_COOKIE_NAME = 'wedding_admin_session';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function timingSafeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

/**
 * Kiểm tra mật khẩu đăng nhập Trang Admin bằng phép so sánh hằng thời gian.
 */
export function verifyAdminAccessPassword(inputPassword: string): boolean {
  const { accessPassword } = getAdminAccessConfig();
  return timingSafeCompareStrings(inputPassword.trim(), accessPassword);
}

/**
 * Tạo chuỗi token phiên đăng nhập Admin có chữ ký HMAC-SHA256 kèm thời hạn hết hạn.
 */
export function createAdminSessionToken(nowMs: number = Date.now()): string {
  const { sessionSecret } = getAdminAccessConfig();
  const expiresAt = nowMs + ADMIN_SESSION_TTL_MS;
  const payload = `admin.${expiresAt}`;
  const signature = signPayload(payload, sessionSecret);
  return `${payload}.${signature}`;
}

/**
 * Xác thực token phiên đăng nhập Admin từ Cookie trình duyệt.
 */
export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'admin') {
    return false;
  }

  const expiresAt = Number(parts[1]);
  const providedSig = parts[2];
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() || !providedSig) {
    return false;
  }

  const { sessionSecret } = getAdminAccessConfig();
  const expectedSig = signPayload(`admin.${expiresAt}`, sessionSecret);
  return timingSafeCompareStrings(providedSig, expectedSig);
}

/**
 * Kiểm tra phiên đăng nhập Admin hiện tại trên máy chủ (dùng cho Server Component & API Routes).
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(rawCookie);
  } catch {
    return false;
  }
}
