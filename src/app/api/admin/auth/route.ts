import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
  isAdminAuthenticated,
  isHttpsAdminRequest,
  isSameOriginAdminRequest,
  verifyAdminAccessCredential,
} from '@/security/admin-session';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from '@/security/rate-limiter';
import { sendTelegramSystemAlert } from '@/services/telegram-notifier.service';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

function pauseJitterMs(): Promise<void> {
  const delayMs = 120 + Math.floor(Math.random() * 140);
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

/**
 * GET /api/admin/auth
 * Trả về trạng thái đăng nhập quản trị hiện tại mà không làm lộ thông tin cấu hình bí mật.
 */
export async function GET() {
  const config = getAdminAccessConfig();
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      configured: config.isAdminLoginReady,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

/**
 * POST /api/admin/auth
 * Xác thực mật khẩu hoặc mã PIN Trang Admin (chống giả mạo nguồn gốc, khóa IP 15 phút khi nhập sai quá 5 lần,
 * giới hạn tần suất toàn cục, làm chậm phản hồi sai và cảnh báo Telegram) rồi cấp HttpOnly Cookie gắn thiết bị.
 */
export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu đăng nhập không hợp lệ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const config = getAdminAccessConfig();
  if (!config.isAdminLoginReady) {
    return NextResponse.json(
      { error: 'Hệ thống chưa cấu hình mật khẩu hoặc mã PIN quản trị trên máy chủ.' },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const clientIp = extractClientIp(request.headers);
  const ipLockKey = `admin-login:ip:${clientIp}`;
  const globalLockKey = 'admin-login:global';

  const ipLock = checkFailedAttemptLock(ipLockKey, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (!ipLock.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau ${Math.ceil(ipLock.retryAfterSeconds / 60)} phút.`,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(ipLock.retryAfterSeconds),
        },
      },
    );
  }

  const globalLock = checkFailedAttemptLock(globalLockKey, { limit: 20, windowMs: 15 * 60 * 1000 });
  if (!globalLock.allowed) {
    return NextResponse.json(
      {
        error: 'Cổng đăng nhập quản trị đang tạm khóa bảo vệ do có quá nhiều lần thử sai.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(globalLock.retryAfterSeconds),
        },
      },
    );
  }

  let credential = '';
  try {
    const body = (await request.json()) as { credential?: string; password?: string };
    credential =
      typeof body.credential === 'string'
        ? body.credential
        : typeof body.password === 'string'
          ? body.password
          : '';
  } catch {
    return NextResponse.json(
      { error: 'Thông tin đăng nhập không đúng định dạng.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const trimmedCredential = credential.trim();
  if (!trimmedCredential || trimmedCredential.length > 128) {
    return NextResponse.json(
      { error: 'Vui lòng nhập mật khẩu hoặc mã PIN quản trị.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!verifyAdminAccessCredential(trimmedCredential)) {
    await pauseJitterMs();

    const failIpRes = recordFailedAttempt(ipLockKey, { limit: 5, windowMs: 15 * 60 * 1000 });
    recordFailedAttempt(globalLockKey, { limit: 20, windowMs: 15 * 60 * 1000 });

    if (!failIpRes.allowed) {
      void sendTelegramSystemAlert(
        `admin-bruteforce:${clientIp}`,
        'Cảnh báo khóa đăng nhập Quản trị viên',
        `Phát hiện 5 lần nhập sai mật khẩu hoặc mã PIN liên tiếp từ địa chỉ ${clientIp}. Hệ thống đã tự động tạm khóa 15 phút.`,
      );
      return NextResponse.json(
        { error: 'Bạn đã nhập sai 5 lần liên tiếp. Hệ thống tạm khóa 15 phút để bảo vệ.' },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(failIpRes.retryAfterSeconds),
          },
        },
      );
    }

    return NextResponse.json(
      {
        error: `Mật khẩu hoặc mã PIN quản trị không chính xác (còn ${failIpRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  clearFailedAttempts(ipLockKey);

  const userAgent = request.headers.get('user-agent');
  const token = createAdminSessionToken({ userAgent });
  const response = NextResponse.json(
    { authenticated: true },
    { status: 200, headers: NO_STORE_HEADERS },
  );

  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsAdminRequest(request),
    path: '/',
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });

  return response;
}

/**
 * DELETE /api/admin/auth
 * Đăng xuất khỏi phiên quản trị Trang Admin.
 */
export async function DELETE(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: NO_STORE_HEADERS },
  );
  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsAdminRequest(request),
    path: '/',
    maxAge: 0,
  });
  return response;
}
