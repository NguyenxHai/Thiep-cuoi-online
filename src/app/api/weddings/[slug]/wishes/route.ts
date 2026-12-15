import { NextResponse, type NextRequest } from 'next/server';
import { verifyFormShieldSubmission } from '@/security/human-shield';
import { extractClientIp } from '@/security/rate-limiter';
import {
  fetchWeddingWishesPipeline,
  submitWishPipeline,
} from '@/services/wish-submission.service';
import type { EventSide } from '@/types/common.types';
import type { CreateWishInput } from '@/types/wish.types';

/**
 * Cổng API tải danh sách lời chúc công khai có phân trang (GET /api/weddings/:id/wishes?page=1&limit=20).
 * Chỉ trả về guest_name, event_side, message, created_at của các lời chúc đã duyệt và khác rỗng.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug: weddingIdOrSlug } = await context.params;
  const { searchParams } = request.nextUrl;

  const pageParam = Number(searchParams.get('page') ?? 1);
  const limitParam = Number(searchParams.get('limit') ?? 20);
  const page = Number.isFinite(pageParam) ? Math.max(1, Math.floor(pageParam)) : 1;
  const limit = Number.isFinite(limitParam) ? Math.min(50, Math.max(1, Math.floor(limitParam))) : 20;

  const eventSideParam = searchParams.get('event_side') as EventSide | null;

  const outcome = await fetchWeddingWishesPipeline(weddingIdOrSlug, {
    page,
    limit,
    event_side:
      eventSideParam && ['groom', 'bride', 'both'].includes(eventSideParam)
        ? eventSideParam
        : undefined,
  });

  return NextResponse.json(outcome.body, { status: outcome.status });
}

/**
 * Cổng API gửi lời chúc và xác nhận tham dự mới (POST /api/weddings/:id/wishes),
 * tích hợp kiểm tra từ khóa nhạy cảm, giới hạn độ dài, xác minh người thật chạy ngầm, giới hạn tần suất theo IP và phát sóng Realtime.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug: weddingIdOrSlug } = await context.params;

  let rawBody: Record<string, unknown>;
  try {
    const parsedJson = (await request.json()) as unknown;
    if (!parsedJson || typeof parsedJson !== 'object') {
      return NextResponse.json(
        { error: 'Nội dung gửi lên không đúng định dạng.' },
        { status: 400 },
      );
    }
    rawBody = parsedJson as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Nội dung gửi lên không đúng định dạng.' },
      { status: 400 },
    );
  }

  const shieldOutcome = await verifyFormShieldSubmission(request, {
    scope: 'wish',
    shieldPayload: rawBody._shield,
  });
  if (!shieldOutcome.ok) {
    return NextResponse.json({ error: shieldOutcome.error }, { status: shieldOutcome.status });
  }

  const input: Partial<CreateWishInput> = {
    ...(rawBody as Partial<CreateWishInput>),
    wedding_id:
      typeof rawBody.wedding_id === 'string' && rawBody.wedding_id.trim()
        ? rawBody.wedding_id
        : weddingIdOrSlug,
  };

  const clientIp = extractClientIp(request.headers);
  const outcome = await submitWishPipeline(input, clientIp);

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
