import type { NextRequest } from 'next/server';
import { subscribeLocalWishEvents } from '@/data/mock-wish-store';
import { isSameOriginPublicRequest } from '@/security/human-shield';
import { extractClientIp } from '@/security/rate-limiter';
import { acquireSseConnectionSlot } from '@/security/sse-connection-guard';
import { resolveWeddingIdentifier } from '@/services/wish-submission.service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_STREAM_LIFETIME_MS = 10 * 60 * 1000;

/**
 * Luồng SSE đồng bộ lời chúc theo thời gian thực cho các trình duyệt đang mở cùng thiệp cưới.
 * Có giới hạn số kết nối đồng thời theo địa chỉ mạng, giới hạn tổng kết nối và thời gian sống tối đa mỗi phiên.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  if (!isSameOriginPublicRequest(request)) {
    return new Response(JSON.stringify({ error: 'Yêu cầu kết nối không hợp lệ.' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const { slug: weddingIdOrSlug } = await context.params;
  const target = await resolveWeddingIdentifier(weddingIdOrSlug);

  if (!target) {
    return new Response(JSON.stringify({ error: 'Không tìm thấy hồ sơ đám cưới.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  const clientIp = extractClientIp(request.headers);
  const slot = acquireSseConnectionSlot(clientIp);
  if (!slot.allowed) {
    return new Response(JSON.stringify({ error: slot.error }), {
      status: slot.status,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(slot.retryAfterSeconds),
        'Cache-Control': 'no-store',
      },
    });
  }

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  let maxLifetimeTimer: ReturnType<typeof setTimeout> | null = null;
  let cleanedUp = false;

  const cleanup = () => {
    if (cleanedUp) {
      return;
    }
    cleanedUp = true;

    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (maxLifetimeTimer) {
      clearTimeout(maxLifetimeTimer);
      maxLifetimeTimer = null;
    }
    slot.release();
  };

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const sendChunk = (chunk: string) => {
        if (cleanedUp) {
          return;
        }
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      sendChunk(`event: connected\ndata: ${JSON.stringify({ wedding_id: target.weddingId })}\n\n`);

      unsubscribe = subscribeLocalWishEvents(target.weddingId, (event) => {
        sendChunk(`event: wish\ndata: ${JSON.stringify(event)}\n\n`);
      });

      heartbeatTimer = setInterval(() => {
        sendChunk(': keep-alive\n\n');
      }, 20000);

      maxLifetimeTimer = setTimeout(() => {
        cleanup();
        try {
          controller.close();
        } catch {
          // Kết nối đã đóng trước đó
        }
      }, MAX_STREAM_LIFETIME_MS);

      request.signal.addEventListener('abort', () => {
        cleanup();
        try {
          controller.close();
        } catch {
          // Kết nối đã đóng trước đó
        }
      });
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
