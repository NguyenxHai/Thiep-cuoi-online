import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseStorageConfigured } from '@/config/env';
import {
  PRICING_PACKAGES,
  type PricingPackageType,
  validateAlbumCountForPackage,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWeddingBySlugForOwner } from '@/data/mock-admin-store';
import { WeddingRepository } from '@/repositories/wedding.repository';
import {
  isAdminAuthenticated,
  isSameOriginAdminRequest,
  requireAdminApiAccess,
} from '@/security/admin-session';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from '@/security/rate-limiter';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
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

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const PORTAL_UPLOAD_PIN_LOCK = {
  limit: 10,
  windowMs: 15 * 60 * 1000,
};

async function verifyWeddingPortalPasscode(slug: string, passcode: string): Promise<boolean> {
  const cleanSlug = slug.trim();
  const cleanPasscode = passcode.trim();
  if (!cleanSlug || !cleanPasscode) {
    return false;
  }

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new WeddingRepository(client);
      const weddingRes = await repo.getWeddingBySlug(cleanSlug, {
        allowedStatuses: ['draft', 'published', 'archived'],
        onlyActive: false,
      });
      if (weddingRes.data) {
        const verifyRes = await repo.verifyPasscode(weddingRes.data.id, cleanPasscode);
        return Boolean(verifyRes.data);
      }
    } catch {
      // Rút về nguồn cục bộ khi không có kết nối Supabase
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(cleanSlug);
  return Boolean(localWedding && localWedding.passcode === cleanPasscode);
}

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
 * Cổng tải tệp lên Supabase Storage (dùng service_role nên bắt buộc khóa phân quyền nghiêm ngặt ở đầu route):
 * - Admin đã đăng nhập (session cookie hợp lệ + cùng nguồn gốc): được tải toàn bộ loại tệp,
 *   bao gồm ảnh phông nền mẫu Studio vào templates/drafts/...
 * - Chủ thiệp (không có phiên Admin): tuyệt đối không được tải vào templates/, chỉ được tải ảnh/nhạc
 *   vào đúng weddings/<slug>/... khi xuất trình mã PIN 6 số hợp lệ khớp với thiệp của mình.
 */
export async function POST(request: NextRequest) {
  // 1. Chặn truy cập khác nguồn gốc (CSRF)
  if (!isSameOriginAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu tải tệp không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  // 2. Kiểm tra phiên đăng nhập Admin nghiêm ngặt ngay đầu route (dùng chung cơ chế @/security/admin-session)
  const isAdmin = await isAdminAuthenticated();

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

  // 3. Chỉ Admin mới được tải ảnh phông nền mẫu Studio hoặc video kỷ niệm dưới 30s
  if ((mediaKind === 'template_background' || mediaKind === 'video') && !isAdmin) {
    return NextResponse.json(
      {
        error:
          mediaKind === 'video'
            ? 'Chỉ Quản trị viên mới được phép tải video kỷ niệm lên thiệp cưới.'
            : 'Vui lòng đăng nhập Quản trị viên để tải ảnh phông nền mẫu.',
      },
      { status: 401, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  // 4. Nếu không phải phiên Admin -> bắt buộc xác thực mã PIN chủ thiệp khớp với wedding_slug
  if (!isAdmin) {
    const rawPortalPasscode = formData.get('portal_passcode');
    const portalPasscode = typeof rawPortalPasscode === 'string' ? rawPortalPasscode.trim() : '';

    if (!weddingSlug || !portalPasscode) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập Quản trị viên hoặc mở khóa thiệp bằng mã PIN trước khi tải tệp.' },
        { status: 401, headers: { 'Cache-Control': 'private, no-store' } },
      );
    }

    const clientIp = extractClientIp(request.headers);
    const lockKey = `media-upload-pin:${clientIp}:${weddingSlug}`;
    const lockCheck = checkFailedAttemptLock(lockKey, PORTAL_UPLOAD_PIN_LOCK);
    if (!lockCheck.allowed) {
      return NextResponse.json(
        {
          error: `Bạn đã nhập sai mã xác thực quá nhiều lần. Vui lòng thử lại sau ${Math.ceil(lockCheck.retryAfterSeconds / 60)} phút.`,
        },
        { status: 429 },
      );
    }

    const passcodeValid = await verifyWeddingPortalPasscode(weddingSlug, portalPasscode);
    if (!passcodeValid) {
      recordFailedAttempt(lockKey, PORTAL_UPLOAD_PIN_LOCK);
      return NextResponse.json(
        { error: 'Không có quyền tải tệp lên thiệp cưới này.' },
        { status: 401, headers: { 'Cache-Control': 'private, no-store' } },
      );
    }
    clearFailedAttempts(lockKey);
  }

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
