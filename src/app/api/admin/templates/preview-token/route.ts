import { NextResponse, type NextRequest } from 'next/server';
import QRCode from 'qrcode';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { getMockTemplateById } from '@/data/mock-admin-store';
import { MOCK_WEDDING_PHUONG_HUAN } from '@/data/mock-weddings';
import { TemplateRepository } from '@/repositories/template.repository';
import { requireAdminApiAccess } from '@/security/admin-session';
import { createTemplatePreviewToken } from '@/security/preview-token';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import type { TemplateRecord } from '@/types/template.types';

const createPreviewTokenSchema = z.object({
  template_id: z.string().trim().min(1, 'Thiếu định danh mẫu thiệp cần xem thử.'),
});

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

function resolveRequestSiteOrigin(request: NextRequest): string {
  const requestHost = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  )
    .split(',')[0]
    ?.trim();

  if (requestHost) {
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
    const proto =
      forwardedProto ||
      (requestHost.startsWith('localhost') || requestHost.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${requestHost}`;
  }

  const configured = process.env.APP_BASE_URL?.trim().replace(/\/+$/, '');
  return configured || 'http://localhost:3000';
}

/**
 * POST /api/admin/templates/preview-token
 * Tạo liên kết xem thử có chữ ký giới hạn đúng 1 mẫu thiệp (hết hạn sau 30 phút)
 * và sinh ảnh mã QR ngay tại máy chủ để quét trực tiếp từ Zalo / Safari trên điện thoại thật.
 */
export async function POST(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Thông tin yêu cầu không hợp lệ.' }, { status: 400 });
  }

  const parsed = createPreviewTokenSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thiếu thông tin mẫu thiệp.' },
      { status: 400 },
    );
  }

  const templateId = parsed.data.template_id;
  let targetTemplate: TemplateRecord | null = null;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new TemplateRepository(client);
      const res = await repo.getTemplateById(templateId);
      if (res.data) {
        targetTemplate = res.data;
      }
    } catch {
      // Dự phòng tra cứu trong danh mục cục bộ nếu bảng trên Supabase chưa phản hồi
    }
  }

  if (!targetTemplate) {
    targetTemplate = getMockTemplateById(templateId);
  }

  if (!targetTemplate) {
    return NextResponse.json(
      { error: 'Không tìm thấy bản mẫu tương ứng. Hãy bấm Lưu bản nháp trước khi tạo mã QR.' },
      { status: 404 },
    );
  }

  const signed = createTemplatePreviewToken({
    templateId: targetTemplate.id,
    templateSlug: targetTemplate.slug,
  });

  const origin = resolveRequestSiteOrigin(request);
  const query = new URLSearchParams({
    template: targetTemplate.slug,
    preview: '1',
    preview_token: signed.token,
  });
  const previewUrl = `${origin}/thiep/${MOCK_WEDDING_PHUONG_HUAN.slug}?${query.toString()}`;

  const qrDataUrl = await QRCode.toDataURL(previewUrl, {
    width: 280,
    margin: 2,
    errorCorrectionLevel: 'M',
  });

  return NextResponse.json(
    {
      preview_url: previewUrl,
      qr_data_url: qrDataUrl,
      expires_at: signed.expiresAtIso,
      expires_in_seconds: signed.expiresInSeconds,
      template_id: targetTemplate.id,
      template_slug: targetTemplate.slug,
    },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
      },
    },
  );
}
