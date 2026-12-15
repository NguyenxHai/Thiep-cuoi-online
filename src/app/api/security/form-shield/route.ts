import { NextResponse, type NextRequest } from 'next/server';
import {
  isSameOriginPublicRequest,
  issueFormShieldChallenge,
  type FormShieldScope,
} from '@/security/human-shield';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';

const ALLOWED_SCOPES = new Set<FormShieldScope>(['order', 'wish', 'error']);

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

/**
 * Cấp phiếu xác thực chạy ngầm (không cần nhập mã hình ảnh) cho các biểu mẫu công khai trên website.
 */
export async function GET(request: NextRequest) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`form-shield:${clientIp}`, {
    limit: 30,
    windowMs: 60_000,
  });

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít giây.' },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateCheck.retryAfterSeconds),
        },
      },
    );
  }

  const rawScope = request.nextUrl.searchParams.get('scope')?.trim() as FormShieldScope | undefined;
  const scope: FormShieldScope = rawScope && ALLOWED_SCOPES.has(rawScope) ? rawScope : 'wish';

  const challenge = issueFormShieldChallenge(request, scope);
  return NextResponse.json(challenge, { status: 200, headers: NO_STORE_HEADERS });
}
