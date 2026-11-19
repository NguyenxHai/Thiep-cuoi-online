import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseStorageConfigured } from '@/config/env';
import {
  PRICING_PACKAGES,
  type PricingPackageType,
  validateAlbumCountForPackage,
} from '@/config/pricing-packages';
import {
  MAX_AUDIO_BYTES,
  MAX_PHOTO_BYTES,
  uploadWeddingMedia,
  type WeddingMediaKind,
} from '@/storage/supabase-storage.service';

export const runtime = 'nodejs';

/**
 * Kiểm tra trạng thái dịch vụ lưu trữ Supabase Storage (không lộ khóa bí mật).
 */
export async function GET() {
  return NextResponse.json({
    supabase_storage_configured: isSupabaseStorageConfigured(),
    max_photo_bytes: MAX_PHOTO_BYTES,
    max_audio_bytes: MAX_AUDIO_BYTES,
    basic_max_album_photos: PRICING_PACKAGES.basic.max_album_photos,
    premium_max_album_photos: PRICING_PACKAGES.premium.max_album_photos,
    supported_image_formats: ['jpg', 'png', 'webp', 'heic'],
    supported_audio_formats: ['mp3', 'wav', 'm4a', 'ogg'],
  });
}

/**
 * Cổng tải ảnh cưới và nhạc nền lên Supabase Storage,
 * hoặc lưu tạm cục bộ phục vụ kiểm thử khi chưa điền khóa Supabase.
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
  const mediaKind: WeddingMediaKind =
    rawKind === 'audio' ? 'audio' : rawKind === 'og' ? 'og' : 'photo';
  const rawSlug = formData.get('wedding_slug');
  const weddingSlug = typeof rawSlug === 'string' ? rawSlug : undefined;
  const rawCustomName = formData.get('custom_filename');
  const customFilename =
    typeof rawCustomName === 'string' && rawCustomName.trim()
      ? rawCustomName.trim()
      : fileEntry.name || undefined;

  if (mediaKind === 'photo') {
    const rawPackage = formData.get('package_type');
    const rawCurrentCount = formData.get('current_photo_count');
    if (rawPackage !== null || rawCurrentCount !== null) {
      const packageType: PricingPackageType = rawPackage === 'premium' ? 'premium' : 'basic';
      const parsedCount =
        typeof rawCurrentCount === 'string' ? Number.parseInt(rawCurrentCount, 10) : 0;
      const currentCount = Number.isFinite(parsedCount) && parsedCount >= 0 ? parsedCount : 0;
      const limitCheck = validateAlbumCountForPackage(packageType, currentCount + 1);
      if (!limitCheck.valid) {
        return NextResponse.json({ error: limitCheck.error }, { status: 400 });
      }
    }
  }

  try {
    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadWeddingMedia(buffer, {
      mimeType: fileEntry.type || 'application/octet-stream',
      mediaKind,
      weddingSlug,
      customFilename,
    });

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tải tệp lên lúc này.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
