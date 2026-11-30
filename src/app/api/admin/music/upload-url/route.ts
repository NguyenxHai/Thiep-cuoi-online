import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAdminApiAccess } from '@/security/admin-session';
import {
  createMusicSignedUploadUrl,
} from '@/storage/supabase-storage.service';
import { MAX_CUSTOM_MUSIC_BYTES } from '@/validators/music.validator';

const uploadUrlPayloadSchema = z.object({
  scope: z.enum(['library', 'wedding'], {
    required_error: 'Vui lòng xác định phạm vi tải nhạc (library hoặc wedding).',
  }),
  weddingSlug: z.string().trim().max(100).optional().nullable(),
  fileSize: z
    .number({ required_error: 'Vui lòng cung cấp dung lượng tệp tính bằng byte.' })
    .int('Dung lượng tệp phải là số nguyên.')
    .min(1, 'Dung lượng tệp không hợp lệ.')
    .max(MAX_CUSTOM_MUSIC_BYTES, 'Dung lượng tệp nhạc vượt quá giới hạn tối đa 5MB.'),
  contentType: z.literal('audio/mpeg', {
    errorMap: () => ({ message: 'Chỉ chấp nhận tệp âm thanh định dạng .mp3 (audio/mpeg).' }),
  }),
});

/**
 * POST /api/admin/music/upload-url
 * Cấp quyền Upload trực tiếp tệp âm thanh từ trình duyệt lên Supabase Storage qua Signed URL
 */
export async function POST(request: NextRequest) {
  // 1. Xác thực quyền Quản trị viên
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  // 2. Đọc và kiểm duyệt dữ liệu đầu vào
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu yêu cầu không hợp lệ.' }, { status: 400 });
  }

  const parsed = uploadUrlPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin tải tệp không hợp lệ.' },
      { status: 400 },
    );
  }

  const { scope, weddingSlug, fileSize, contentType } = parsed.data;

  try {
    const result = await createMusicSignedUploadUrl({
      scope,
      weddingSlug,
      fileSize,
      contentType,
    });

    return NextResponse.json({
      success: true,
      signedUrl: result.signedUrl,
      token: result.token,
      storagePath: result.storagePath,
      publicUrl: result.publicUrl,
      requiredHeaders: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': '31536000',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chưa thể tạo liên kết tải nhạc trực tiếp.' },
      { status: 500 },
    );
  }
}
