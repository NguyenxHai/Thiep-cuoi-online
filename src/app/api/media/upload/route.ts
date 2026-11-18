import { NextResponse, type NextRequest } from 'next/server';
import { isCloudinaryConfigured } from '@/config/env';
import { uploadWeddingMedia, type WeddingMediaKind } from '@/storage/cloudinary.service';

export const runtime = 'nodejs';

/**
 * Kiểm tra trạng thái dịch vụ lưu trữ đám mây (không lộ khóa bí mật).
 */
export async function GET() {
  return NextResponse.json({
    cloudinary_configured: isCloudinaryConfigured(),
    max_file_bytes: 15 * 1024 * 1024,
    supported_image_formats: ['jpg', 'png', 'webp', 'heic'],
    supported_audio_formats: ['mp3', 'wav', 'm4a', 'ogg'],
  });
}

/**
 * Cổng tải ảnh cưới độ phân giải cao và nhạc nền lên Cloudinary (tự nén & chuyển đổi WebP),
 * hoặc lưu cục bộ phục vụ kiểm thử khi chưa cấu hình khóa Cloudinary.
 */
export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Yêu cầu tải tệp phải sử dụng định dạng multipart/form-data.' },
      { status: 400 },
    );
  }

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: 'Vui lòng đính kèm tệp ảnh hoặc nhạc nền cần tải lên.' },
      { status: 400 },
    );
  }

  const rawKind = formData.get('media_kind');
  const mediaKind: WeddingMediaKind = rawKind === 'audio' ? 'audio' : 'photo';
  const rawSlug = formData.get('wedding_slug');
  const weddingSlug = typeof rawSlug === 'string' ? rawSlug : undefined;

  try {
    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadWeddingMedia(buffer, {
      mimeType: fileEntry.type || 'application/octet-stream',
      mediaKind,
      weddingSlug,
    });

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tải tệp lên lúc này.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
