import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { verifyFormShieldSubmission } from '@/security/human-shield';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import { sendTelegramSystemAlert } from '@/services/telegram-notifier.service';

const clientErrorSchema = z.object({
  message: z.string().trim().min(1).max(300),
  pathname: z.string().trim().max(200).optional(),
  source: z.enum(['error-boundary', 'window-error', 'unhandled-rejection']).default('window-error'),
});

/**
 * Tiếp nhận báo cáo sự cố phát sinh trên trình duyệt khách (ví dụ lỗi trắng màn hình trên iOS / Android WebView)
 * và gửi cảnh báo ngắn gọn về Telegram để kịp thời khắc phục.
 */
export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const limitRes = checkRateLimit(`client-error:${clientIp}`, {
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!limitRes.allowed) {
    return NextResponse.json({ accepted: false }, { status: 429 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ accepted: false }, { status: 400 });
  }

  const shieldOutcome = await verifyFormShieldSubmission(request, {
    scope: 'error',
    shieldPayload:
      rawBody && typeof rawBody === 'object' ? (rawBody as { _shield?: unknown })._shield : null,
    minDwellMs: 0,
    requireInteraction: false,
  });
  if (!shieldOutcome.ok) {
    return NextResponse.json({ accepted: false }, { status: shieldOutcome.status });
  }

  const parsed = clientErrorSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ accepted: false }, { status: 400 });
  }

  const userAgent = (request.headers.get('user-agent') || 'Không rõ thiết bị').slice(0, 160);
  const pathname = parsed.data.pathname || '/';
  const alertFingerprint = `client:${parsed.data.source}:${pathname}:${parsed.data.message.slice(0, 60)}`;

  await sendTelegramSystemAlert(
    alertFingerprint,
    `Lỗi hiển thị trên thiết bị khách (${parsed.data.source})`,
    `Trang: ${pathname}\nThiết bị: ${userAgent}\nNội dung: ${parsed.data.message}`,
  );

  return NextResponse.json({ accepted: true }, { status: 202 });
}
