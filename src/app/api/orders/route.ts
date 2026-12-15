import { NextResponse, type NextRequest } from 'next/server';
import { verifyFormShieldSubmission } from '@/security/human-shield';
import { extractClientIp } from '@/security/rate-limiter';
import { submitOrderPipeline } from '@/services/order-submission.service';
import type { CreateOrderInput } from '@/types/order.types';

/**
 * Cổng tiếp nhận yêu cầu đặt làm mẫu thiệp mới, lưu trữ tập trung và bắn thông báo Telegram.
 */
export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Nội dung gửi lên không đúng định dạng.' },
      { status: 400 },
    );
  }

  const shieldOutcome = await verifyFormShieldSubmission(request, {
    scope: 'order',
    shieldPayload:
      rawBody && typeof rawBody === 'object' ? (rawBody as { _shield?: unknown })._shield : null,
  });
  if (!shieldOutcome.ok) {
    return NextResponse.json({ error: shieldOutcome.error }, { status: shieldOutcome.status });
  }

  const clientIp = extractClientIp(request.headers);
  const outcome = await submitOrderPipeline(rawBody as Partial<CreateOrderInput>, clientIp);

  const headers = new Headers();
  if (outcome.body.rate_limit) {
    headers.set('X-RateLimit-Limit', String(outcome.body.rate_limit.limit));
    headers.set('X-RateLimit-Remaining', String(outcome.body.rate_limit.remaining));
    if (outcome.body.rate_limit.retry_after_seconds > 0) {
      headers.set('Retry-After', String(outcome.body.rate_limit.retry_after_seconds));
    }
  }

  return NextResponse.json(outcome.body, { status: outcome.status, headers });
}
