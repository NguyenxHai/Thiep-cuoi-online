import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseStorageConfigured } from '@/config/env';
import {
  PRICING_PACKAGES,
  type PricingPackageType,
  validateAlbumCountForPackage,
} from '@/config/pricing-packages';
import { requireAdminApiAccess } from '@/security/admin-session';
import {
  deleteTemplateBackgroundAssetSafely,
  MAX_AUDIO_BYTES,
  MAX_PHOTO_BYTES,
  MAX_TEMPLATE_BG_BYTES,
  MAX_VIDEO_BYTES,
  MAX_VIDEO_DURATION_SECONDS,
  uploadWeddingMedia,
  validateDeletableTemplateBackgroundPath,
  type WeddingMediaKind,
} from '@/storage/supabase-storage.service';

export const runtime = 'nodejs';

/**
 * Kiểm tra trạng thái dịch vụ lưu trữ (chỉ dành cho phiên Admin hợp lệ).
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  return NextResponse.json({
    supabase_storage_configured: isSupabaseStorageConfigured(),
    max_photo_bytes: MAX_PHOTO_BYTES,
    max_template_bg_bytes: MAX_TEMPLATE_BG_BYTES,
    max_audio_bytes: MAX_AUDIO_BYTES,
    max_video_bytes: MAX_VIDEO_BYTES,
    max_video_duration_seconds: MAX_VIDEO_DURATION_SECONDS,
    basic_max_album_photos: PRICING_PACKAGES.basic.max_album_photos,
    premium_max_album_photos: PRICING_PACKAGES.premium.max_album_photos,
    vip_max_album_photos: PRICING_PACKAGES.vip.max_album_photos,
    supported_image_formats: ['jpg', 'png', 'webp', 'heic'],
    supported_template_bg_formats: ['webp', 'jpg', 'png'],
    supported_audio_formats: ['mp3', 'wav', 'm4a', 'ogg'],
    supported_video_formats: ['mp4', 'webm', 'mov'],
  });
}

/**
 * Cổng tải tệp lên Supabase Storage (chỉ dành cho phiên Quản trị viên đã xác thực).
 */
export async function POST(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Yêu cầu tải tệp phải sử dụng định dạng multipart/form-data.' },
      { status: 400 },
    );
  }

  const rawKind = formData.get('media_kind');
  const mediaKind: WeddingMediaKind =
    rawKind === 'template_background'
      ? 'template_background'
      : rawKind === 'video'
        ? 'video'
        : rawKind === 'audio'
          ? 'audio'
          : rawKind === 'og'
            ? 'og'
            : 'photo';

  const rawSlug = formData.get('wedding_slug');
  const weddingSlug = typeof rawSlug === 'string' ? rawSlug.trim() : undefined;

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: 'Vui lòng đính kèm tệp ảnh hoặc nhạc nền cần tải lên.' },
      { status: 400 },
    );
  }

  const rawCustomName = formData.get('custom_filename');
  const customFilename =
    typeof rawCustomName === 'string' && rawCustomName.trim()
      ? rawCustomName.trim()
      : fileEntry.name || undefined;

  if (mediaKind === 'photo') {
    const rawPackage = formData.get('package_type');
    const rawCurrentCount = formData.get('current_photo_count');
    if (rawPackage !== null || rawCurrentCount !== null) {
      const packageType: PricingPackageType =
        rawPackage === 'vip' ? 'vip' : rawPackage === 'premium' ? 'premium' : 'basic';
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

/**
 * DELETE /api/media/upload
 * Cho phép Admin xóa tệp ảnh phông nền TẠM vừa tải lên trong cùng phiên làm việc (chỉ thuộc templates/drafts/),
 * tuyệt đối không cho xóa trực tiếp tệp đã xuất bản hay ảnh cưới khách hàng từ cổng này.
 */
export async function DELETE(request: NextRequest) {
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

  const rawStoragePath =
    rawBody && typeof rawBody === 'object' && 'storage_path' in rawBody
      ? (rawBody as { storage_path?: unknown }).storage_path
      : undefined;

  if (typeof rawStoragePath !== 'string' || !rawStoragePath.trim()) {
    return NextResponse.json({ error: 'Thiếu đường dẫn tệp cần xóa.' }, { status: 400 });
  }

  const check = validateDeletableTemplateBackgroundPath(rawStoragePath, { allowPublished: false });
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    const deleted = await deleteTemplateBackgroundAssetSafely(check.path, { allowPublished: false });
    return NextResponse.json({ deleted, storage_path: check.path }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể xóa tệp tạm lúc này.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
