import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { sendTelegramSystemAlert } from '@/services/telegram-notifier.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Điểm kiểm tra sức khỏe hệ thống phục vụ UptimeRobot / Better Stack ping định kỳ:
 * - Giữ kết nối tới máy chủ lưu trữ luôn hoạt động, tránh tự ngủ đông ở gói miễn phí.
 * - Gửi cảnh báo tức thời về Telegram nếu phát hiện gián đoạn kết nối.
 */
export async function GET() {
  const startedAt = Date.now();

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        status: 'ok',
        service: 'ready',
        mode: 'local-preview',
        response_time_ms: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      },
    );
  }

  try {
    const client = createSupabaseAdminClient();
    const { error } = await client.from('templates').select('id').limit(1);

    if (error) {
      await sendTelegramSystemAlert(
        'supabase-connection',
        'Gián đoạn kết nối kho lưu trữ trực tuyến',
        error.message,
      );

      return NextResponse.json(
        {
          status: 'degraded',
          service: 'unreachable',
          mode: 'supabase',
          response_time_ms: Date.now() - startedAt,
          timestamp: new Date().toISOString(),
        },
        {
          status: 503,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          },
        },
      );
    }

    return NextResponse.json(
      {
        status: 'ok',
        service: 'connected',
        mode: 'supabase',
        response_time_ms: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi không xác định khi kiểm tra kết nối.';
    await sendTelegramSystemAlert(
      'supabase-exception',
      'Hệ thống gặp lỗi khi kiểm tra kết nối định kỳ',
      message,
    );

    return NextResponse.json(
      {
        status: 'error',
        service: 'unreachable',
        mode: 'supabase',
        response_time_ms: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      },
    );
  }
}

export async function HEAD() {
  const response = await GET();
  return new NextResponse(null, {
    status: response.status,
    headers: response.headers,
  });
}
