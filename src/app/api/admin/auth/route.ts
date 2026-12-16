import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';
import { recordAdminSuccessfulLoginAndAlertIfNewDevice } from '@/security/admin-audit.service';
import {
  ADMIN_FAIL_STATE_COOKIE_NAME,
  ADMIN_OTP_COOKIE_NAME,
  ADMIN_OTP_TTL_MS,
  clearAdminFailAndChallengeState,
  inspectActiveAdminOtpChallenge,
  recordAdminPasswordFailureOrIssueOtp,
  verifyAndConsumeAdminOtpChallenge,
} from '@/security/admin-otp-challenge';
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
  isAdminAuthenticated,
  isHttpsAdminRequest,
  isSameOriginAdminRequest,
  verifyAdminAccessCredential,
} from '@/security/admin-session';
import { extractClientIp } from '@/security/rate-limiter';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

function pauseJitterMs(): Promise<void> {
  const delayMs = 120 + Math.floor(Math.random() * 140);
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

function buildCookieAttrs(request: NextRequest, maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isHttpsAdminRequest(request),
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

function formatRemainingDurationText(seconds: number): string {
  const safe = Math.max(1, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins <= 0) {
    return `${secs} giây`;
  }
  return secs > 0 ? `${mins} phút ${secs} giây` : `${mins} phút`;
}

/**
 * GET /api/admin/auth
 * Trả về trạng thái đăng nhập quản trị và trạng thái mã PIN dùng 1 lần (nếu thiết bị đang có phiên thử thách).
 */
export async function GET(request: NextRequest) {
  const config = getAdminAccessConfig();
  const authenticated = await isAdminAuthenticated();
  const otpCookie = request.cookies.get(ADMIN_OTP_COOKIE_NAME)?.value;
  const userAgent = request.headers.get('user-agent');
  const activeOtp = authenticated
    ? null
    : await inspectActiveAdminOtpChallenge({ otpCookie, userAgent });

  return NextResponse.json(
    {
      authenticated,
      configured: config.isAdminLoginReady,
      otpChallenge: activeOtp,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

/**
 * POST /api/admin/auth
 * Xác thực mật khẩu quản trị hoặc mã PIN dùng 1 lần (hiệu lực 5 phút cho đúng thiết bị vừa thử sai 5 lần).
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

  const clientIp = extractClientIp(request.headers);
  const userAgent = request.headers.get('user-agent');
  const otpCookie = request.cookies.get(ADMIN_OTP_COOKIE_NAME)?.value;
  const failStateCookie = request.cookies.get(ADMIN_FAIL_STATE_COOKIE_NAME)?.value;

  // Cho phép đăng nhập thẳng nếu đúng mật khẩu hoặc mã PIN quản trị chính
  if (verifyAdminAccessCredential(trimmedCredential)) {
    await clearAdminFailAndChallengeState({ clientIp, otpCookie, userAgent });
    await recordAdminSuccessfulLoginAndAlertIfNewDevice({ request, viaOtp: false });

    const token = createAdminSessionToken({ userAgent });
    const response = NextResponse.json(
      { authenticated: true },
      { status: 200, headers: NO_STORE_HEADERS },
    );
    response.cookies.set(
      ADMIN_SESSION_COOKIE_NAME,
      token,
      buildCookieAttrs(request, ADMIN_SESSION_MAX_AGE_SECONDS),
    );
    response.cookies.set(ADMIN_FAIL_STATE_COOKIE_NAME, '', buildCookieAttrs(request, 0));
    response.cookies.set(ADMIN_OTP_COOKIE_NAME, '', buildCookieAttrs(request, 0));
    return response;
  }

  // Nếu thiết bị đang giữ mã PIN 1 lần đã gửi qua Gmail, kiểm tra xác thực bằng mã này trước
  if (otpCookie) {
    const otpOutcome = await verifyAndConsumeAdminOtpChallenge({
      inputPin: trimmedCredential,
      otpCookie,
      userAgent,
    });

    if (otpOutcome.status === 'valid') {
      await clearAdminFailAndChallengeState({ clientIp });
      await recordAdminSuccessfulLoginAndAlertIfNewDevice({ request, viaOtp: true });
      const token = createAdminSessionToken({ userAgent });
      const response = NextResponse.json(
        { authenticated: true, viaOtp: true },
        { status: 200, headers: NO_STORE_HEADERS },
      );
      response.cookies.set(
        ADMIN_SESSION_COOKIE_NAME,
        token,
        buildCookieAttrs(request, ADMIN_SESSION_MAX_AGE_SECONDS),
      );
      response.cookies.set(ADMIN_FAIL_STATE_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      response.cookies.set(ADMIN_OTP_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      return response;
    }

    await pauseJitterMs();

    if (otpOutcome.status === 'wrong_pin') {
      const durationText = formatRemainingDurationText(otpOutcome.expiresInSeconds);
      return NextResponse.json(
        {
          authenticated: false,
          challengeActive: true,
          otpExpiresInSeconds: otpOutcome.expiresInSeconds,
          otpRemainingAttempts: otpOutcome.remainingAttempts,
          error: `Mã PIN dùng 1 lần hoặc mật khẩu chưa chính xác. Mã đã gửi qua Gmail còn hiệu lực ${durationText} (còn ${otpOutcome.remainingAttempts} lần thử cho mã này).`,
        },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    if (otpOutcome.status === 'invalidated_max_attempts') {
      const response = NextResponse.json(
        {
          authenticated: false,
          challengeActive: false,
          error:
            'Mã PIN dùng 1 lần đã bị hủy do nhập sai quá 5 lần liên tiếp. Vui lòng thử đăng nhập lại để hệ thống cấp mã mới nếu cần.',
        },
        { status: 401, headers: NO_STORE_HEADERS },
      );
      response.cookies.set(ADMIN_OTP_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      response.cookies.set(ADMIN_FAIL_STATE_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      return response;
    }

    if (
      otpOutcome.status === 'expired' ||
      otpOutcome.status === 'consumed' ||
      otpOutcome.status === 'wrong_device'
    ) {
      const reasonText =
        otpOutcome.status === 'expired'
          ? 'Mã PIN dùng 1 lần đã hết hạn sau 5 phút.'
          : otpOutcome.status === 'consumed'
            ? 'Mã PIN này đã được sử dụng trước đó và không thể dùng lại.'
            : 'Mã PIN dùng 1 lần chỉ có hiệu lực trên đúng thiết bị đã gửi yêu cầu.';
      const response = NextResponse.json(
        {
          authenticated: false,
          challengeActive: false,
          error: `${reasonText} Vui lòng nhập mật khẩu hoặc thử lại để nhận mã PIN mới qua Gmail.`,
        },
        { status: 401, headers: NO_STORE_HEADERS },
      );
      response.cookies.set(ADMIN_OTP_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      response.cookies.set(ADMIN_FAIL_STATE_COOKIE_NAME, '', buildCookieAttrs(request, 0));
      return response;
    }
  }

  await pauseJitterMs();

  const failOutcome = await recordAdminPasswordFailureOrIssueOtp({
    failStateCookie,
    clientIp,
    userAgent,
  });

  if (!failOutcome.triggeredOtp) {
    const response = NextResponse.json(
      {
        authenticated: false,
        challengeActive: false,
        error: `Mật khẩu hoặc mã PIN quản trị không chính xác (còn ${failOutcome.remainingBeforeAlert} lần thử trước khi gửi cảnh báo kèm mã PIN dùng 1 lần về Gmail).`,
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
    response.cookies.set(
      ADMIN_FAIL_STATE_COOKIE_NAME,
      failOutcome.nextFailStateCookie,
      buildCookieAttrs(request, 15 * 60),
    );
    return response;
  }

  if (!failOutcome.emailSent) {
    const status = failOutcome.throttled ? 429 : 503;
    const response = NextResponse.json(
      {
        authenticated: false,
        challengeActive: false,
        error: failOutcome.throttled
          ? failOutcome.emailError
          : `Phát hiện 5 lần nhập sai liên tiếp nhưng chưa gửi được cảnh báo kèm mã PIN về Gmail (${failOutcome.emailError}).`,
      },
      { status, headers: NO_STORE_HEADERS },
    );
    response.cookies.set(
      ADMIN_FAIL_STATE_COOKIE_NAME,
      failOutcome.nextFailStateCookie,
      buildCookieAttrs(request, 15 * 60),
    );
    return response;
  }

  const response = NextResponse.json(
    {
      authenticated: false,
      challengeActive: true,
      emailSent: true,
      otpExpiresInSeconds: failOutcome.otpExpiresInSeconds,
      otpRemainingAttempts: 5,
      error:
        'Phát hiện 5 lần nhập sai liên tiếp. Hệ thống đã gửi thông báo cảnh báo kèm mã PIN dùng 1 lần (hiệu lực 5 phút) về Gmail của bạn. Hãy nhập mã PIN đó vào ô trên tại thiết bị này để đăng nhập.',
    },
    { status: 401, headers: NO_STORE_HEADERS },
  );
  response.cookies.set(
    ADMIN_OTP_COOKIE_NAME,
    failOutcome.otpCookie,
    buildCookieAttrs(request, Math.floor(ADMIN_OTP_TTL_MS / 1000)),
  );
  response.cookies.set(ADMIN_FAIL_STATE_COOKIE_NAME, '', buildCookieAttrs(request, 0));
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
