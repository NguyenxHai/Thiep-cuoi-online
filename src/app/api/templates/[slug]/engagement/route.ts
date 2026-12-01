import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { resolveTemplateEngagementMetrics } from '@/config/template-metrics';
import {
  getMockTemplateBySlug,
  incrementMockTemplateMetric,
} from '@/data/mock-admin-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import { revalidateTemplateCache } from '@/services/cache-revalidation';
import {
  isSupabaseConfigured,
  loadTemplateSummaryBySlug,
} from '@/services/wedding-data-loader';

const engagementActionSchema = z.object({
  action: z.enum(['view', 'like', 'unlike', 'share']),
});

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

/**
 * Lấy số liệu lượt xem, lượt thích và lượt chia sẻ hiện tại của một mẫu đang mở bán.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const publishedRes = await repo.getPublishedTemplateSummaryBySlug(cleanSlug);
      if (publishedRes.data) {
        return NextResponse.json(resolveTemplateEngagementMetrics(publishedRes.data), {
          headers: { 'Cache-Control': 'private, no-store, max-age=0' },
        });
      }
      const legacyOverlay = await repo.getLegacyMetricsOverlayBySlug(cleanSlug);
      if (legacyOverlay) {
        return NextResponse.json(legacyOverlay, {
          headers: { 'Cache-Control': 'private, no-store, max-age=0' },
        });
      }
    } catch {
      // Dự phòng sang bộ tải tóm tắt mẫu
    }
  }

  const summary = await loadTemplateSummaryBySlug(cleanSlug);

  if (!summary) {
    return NextResponse.json(
      { error: 'Không tìm thấy mẫu thiệp đang mở bán.' },
      { status: 404 },
    );
  }

  return NextResponse.json(resolveTemplateEngagementMetrics(summary), {
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
    },
  });
}

/**
 * Ghi nhận tăng lượt xem, lượt thích (tim) hoặc lượt chia sẻ thật cho mẫu thiệp.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  const clientIp = extractClientIp(request.headers);
  const rateCheck = checkRateLimit(`tpl-metric:${clientIp}:${cleanSlug}`, {
    limit: 24,
    windowMs: 60_000,
  });

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít giây.' },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Yêu cầu không đúng định dạng.' }, { status: 400 });
  }

  const parsed = engagementActionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Hành động ghi nhận không hợp lệ.' }, { status: 400 });
  }

  const { action } = parsed.data;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const result = await repo.incrementPublishedTemplateMetric(cleanSlug, action);
      if (result.data) {
        revalidateTemplateCache({ slug: cleanSlug });
        return NextResponse.json(result.data, {
          headers: { 'Cache-Control': 'private, no-store, max-age=0' },
        });
      }
    } catch {
      // Dự phòng sang bộ lưu tạm cục bộ nếu kết nối trực tuyến gặp sự cố
    }
  }

  const localTpl = getMockTemplateBySlug(cleanSlug);
  if (!localTpl || localTpl.status !== 'published') {
    return NextResponse.json(
      { error: 'Không tìm thấy mẫu thiệp đang mở bán.' },
      { status: 404 },
    );
  }

  const updated = incrementMockTemplateMetric(cleanSlug, action);
  if (!updated) {
    return NextResponse.json(
      { error: 'Không thể ghi nhận tương tác cho mẫu thiệp này.' },
      { status: 400 },
    );
  }

  revalidateTemplateCache({ slug: cleanSlug });
  return NextResponse.json(updated, {
    headers: { 'Cache-Control': 'private, no-store, max-age=0' },
  });
}
