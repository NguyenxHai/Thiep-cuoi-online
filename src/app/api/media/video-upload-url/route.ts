import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isSameOriginAdminRequest, requireAdminApiAccess } from '@/security/admin-session';
import {
  createAdminSignedVideoUpload,
  MAX_VIDEO_DURATION_SECONDS,
} from '@/storage/supabase-storage.service';

export const runtime = 'nodejs';

const requestVideoUploadSchema = z
  .object({
    mime_type: z.string().trim().min(3).optional(),
    content_type: z.string().trim().min(3).optional(),
    filename: z.string().trim().max(240).optional(),
    size_bytes: z.number().int().positive(),
    duration_seconds: z
      .number()
      .min(0.2, 'Thời lượng video chưa hợp lệ')
      .max(MAX_VIDEO_DURATION_SECONDS + 0.5, 'Video kỷ niệm bắt buộc từ 30 giây trở xuống')
      .optional(),
    wedding_slug: z.string().trim().max(80).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.mime_type && !data.content_type) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['mime_type'],
        message: 'Thiếu định dạng tệp video (mime_type).',
      });
    }
  });

/**
 * Cổng cấp liên kết tải trực tiếp 1 video dưới 30 giây lên Supabase Storage (chỉ dành cho Quản trị viên).
 */
export async function POST(request: NextRequest) {
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu tải video không hợp lệ do khác nguồn truy cập.' },
      { status: 403 },
    );
  }

  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = requestVideoUploadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin tệp video chưa hợp lệ.' },
      { status: 400 },
    );
  }

  try {
    const resolvedMimeType = parsed.data.mime_type || parsed.data.content_type || 'video/mp4';
    const result = await createAdminSignedVideoUpload({
      mimeType: resolvedMimeType,
      sizeBytes: parsed.data.size_bytes,
      durationSeconds: parsed.data.duration_seconds ?? null,
      weddingSlug: parsed.data.wedding_slug,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Chưa thể khởi tạo tải video lên.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
