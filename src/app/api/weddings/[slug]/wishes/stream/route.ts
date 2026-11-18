import type { NextRequest } from 'next/server';
import { subscribeLocalWishEvents } from '@/data/mock-wish-store';
import { resolveWeddingIdentifier } from '@/services/wish-submission.service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Luồng SSE đồng bộ lời chúc theo thời gian thực cho các trình duyệt đang mở cùng thiệp cưới.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug: weddingIdOrSlug } = await context.params;
  const target = await resolveWeddingIdentifier(weddingIdOrSlug);

  if (!target) {
    return new Response(JSON.stringify({ error: 'Không tìm thấy hồ sơ đám cưới.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | null = null;
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const sendChunk = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          // Bỏ qua nếu kết nối phía trình duyệt đã đóng
        }
      };

      sendChunk(`event: connected\ndata: ${JSON.stringify({ wedding_id: target.weddingId })}\n\n`);

      unsubscribe = subscribeLocalWishEvents(target.weddingId, (event) => {
        sendChunk(`event: wish\ndata: ${JSON.stringify(event)}\n\n`);
      });

      heartbeatTimer = setInterval(() => {
        sendChunk(': keep-alive\n\n');
      }, 20000);

      request.signal.addEventListener('abort', () => {
        if (unsubscribe) {
          unsubscribe();
          unsubscribe = null;
        }
        if (heartbeatTimer) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
        try {
          controller.close();
        } catch {
          // Kết nối đã đóng trước đó
        }
      });
    },
    cancel() {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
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
