import { NextResponse, type NextRequest } from 'next/server';
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminAccessPassword,
} from '@/security/admin-session';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from '@/security/rate-limiter';

/**
 * POST /api/admin/auth
 * Xác thực mật khẩu Trang Admin (có khóa IP 15 phút khi nhập sai quá 5 lần) và cấp HttpOnly Cookie.
 */
export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const lockKey = `admin-login:${clientIp}`;
  const lockStatus = checkFailedAttemptLock(lockKey, { limit: 5, windowMs: 15 * 60 * 1000 });

  if (!lockStatus.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mật khẩu quá 5 lần. Vui lòng thử lại sau ${Math.ceil(lockStatus.retryAfterSeconds / 60)} phút.`,
      },
      { status: 429 },
    );
  }

  let password = '';
  try {
    const body = (await request.json()) as { password?: string };
    password = typeof body.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Dữ liệu đăng nhập không hợp lệ.' }, { status: 400 });
  }

  if (!password.trim()) {
    return NextResponse.json({ error: 'Vui lòng nhập mật khẩu quản trị.' }, { status: 400 });
  }

  if (!verifyAdminAccessPassword(password)) {
    const failRes = recordFailedAttempt(lockKey, { limit: 5, windowMs: 15 * 60 * 1000 });
    if (!failRes.allowed) {
      return NextResponse.json(
        { error: 'Bạn đã nhập sai mật khẩu 5 lần liên tiếp. Hệ thống tạm khóa 15 phút.' },
        { status: 429 },
      );
    }
    return NextResponse.json(
      {
        error: `Mật khẩu quản trị không chính xác (còn ${failRes.remaining} lần thử trước khi bị khóa 15 phút).`,
      },
      { status: 401 },
    );
  }

  clearFailedAttempts(lockKey);
  const token = createAdminSessionToken();
  const response = NextResponse.json({ authenticated: true }, { status: 200 });

  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 12 * 60 * 60,
  });

  return response;
}

/**
 * DELETE /api/admin/auth
 * Đăng xuất khỏi phiên quản trị Trang Admin.
 */
export async function DELETE() {
  const response = NextResponse.json({ authenticated: false }, { status: 200 });
  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
