import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isWeddingLinkExpired, validateAlbumCountForPackage } from '@/config/pricing-packages';
import { sanitizeMediaPathOrUrl } from '@/config/wedding-music-library';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { updateMockWeddingForOwner } from '@/data/mock-admin-store';
import { WeddingRepository } from '@/repositories/wedding.repository';
import {
  buildPinLockBucketKey,
  checkPinLockStatus,
  clearPinFailure,
  extractPasscodeFromHeaders,
  findWeddingRecordForPortal,
  hasAdminSupabaseConfigured,
  recordPinFailure,
} from '@/security/portal-passcode-guard';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { loadRenderedWedding } from '@/services/wedding-data-loader';
import { authorizeAndResolvePortalMusicState } from '@/services/wedding-music.service';
import {
  cleanupReplacedWeddingCustomMusic,
  resolvePortalUpdatedMusicState,
} from '@/services/wedding-music.service';
import {
  cleanupRemovedWeddingMedia,
  collectWeddingMediaUrls,
} from '@/storage/supabase-storage.service';
import {
  albumPhotoSchema,
  personProfileSchema,
  weddingBankInfoSchema,
  weddingCustomConfigSchema,
  weddingEventDetailSchema,
} from '@/validators/wedding.validator';

const ownerUpdateWeddingSchema = z.object({
  is_active: z.boolean().optional(),
  groom_info: personProfileSchema,
  bride_info: personProfileSchema,
  groom_event: weddingEventDetailSchema,
  bride_event: weddingEventDetailSchema,
  music_title: z.string().trim().max(120).nullable().optional(),
  music_url: z.string().trim().max(500).nullable().optional(),
  bank_info: weddingBankInfoSchema.optional(),
  og_image_url: z.string().trim().max(500).nullable().optional(),
  album_urls: z.array(albumPhotoSchema),
  custom_config: weddingCustomConfigSchema.optional(),
});

function toSafeSupabaseUrl(raw?: string | null): string | null {
  const val = raw?.trim();
  if (!val) {
    return null;
  }
  return /^https?:\/\/.+/i.test(val) ? val : null;
}

/**
 * Cổng API trả về toàn bộ thông tin động của thiệp cưới theo đường dẫn riêng.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const templateOverride = request.nextUrl.searchParams.get('template');

  const result = await loadRenderedWedding(slug, templateOverride);

  if (!result.payload) {
    return NextResponse.json(
      { error: result.error ?? 'Không tìm thấy thiệp cưới.' },
      { status: 404 },
    );
  }

  return NextResponse.json({
    source: result.source,
    ...result.payload,
  });
}

/**
 * PUT /api/weddings/[slug] (hỗ trợ truyền ID hoặc Slug)
 * API dành riêng cho Client Portal để chủ thiệp tự chỉnh sửa thông tin thiệp và Album.
 * Bắt buộc truyền mã passcode trong Header (x-wedding-passcode hoặc x-passcode).
 */
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const lockKey = buildPinLockBucketKey(request.headers, slug);
  const lockStatus = checkPinLockStatus(lockKey);

  if (!lockStatus.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockStatus.retryAfterSeconds / 60)} phút.`,
      },
      { status: 429 },
    );
  }

  const passcode = extractPasscodeFromHeaders(request.headers);
  if (!passcode) {
    return NextResponse.json(
      { error: 'Thiếu mã passcode trong Header xác thực.' },
      { status: 401 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Nội dung gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = ownerUpdateWeddingSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin chỉnh sửa thiệp chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const found = await findWeddingRecordForPortal(slug);
  if (!found) {
    return NextResponse.json({ error: 'Không tìm thấy hồ sơ đám cưới.' }, { status: 404 });
  }

  if (found.wedding.passcode !== passcode) {
    const failRes = recordPinFailure(lockKey);
    if (!failRes.allowed) {
      return NextResponse.json(
        { error: 'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa 15 phút.' },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử).` },
      { status: 401 },
    );
  }

  if (isWeddingLinkExpired(found.wedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403 },
    );
  }

  clearPinFailure(lockKey);

  const input = parsed.data;
  const reindexedAlbum = [...input.album_urls]
    .sort((a, b) => a.order - b.order)
    .map((photo, index) => ({
      ...photo,
      order: index,
    }));

  const albumCheck = validateAlbumCountForPackage(
    found.wedding.package_type,
    reindexedAlbum.length,
    found.wedding.custom_config,
  );
  if (!albumCheck.valid) {
    return NextResponse.json({ error: albumCheck.error }, { status: 400 });
  }

  const client =
    found.source === 'supabase' && hasAdminSupabaseConfigured()
      ? createSupabaseAdminClient()
      : undefined;

  const musicAuth = await authorizeAndResolvePortalMusicState({
    existingMusicUrl: found.wedding.music_url,
    existingMusicTitle: found.wedding.music_title,
    existingCustomConfig: found.wedding.custom_config,
    incomingMusicUrl: input.music_url,
    incomingMusicTitle: input.music_title,
    incomingCustomConfig: input.custom_config,
    client,
  });

  if (!musicAuth.allowed) {
    return NextResponse.json({ error: musicAuth.error }, { status: musicAuth.status });
  }

  const lockedCustomConfig = {
    ...found.wedding.custom_config,
    ...(input.custom_config ?? {}),
    music_config: musicAuth.nextMusicConfig,
    show_music: musicAuth.showMusic,
    autoplay_music: musicAuth.autoplayMusic,
    video_url: found.wedding.custom_config?.video_url,
    video_title: found.wedding.custom_config?.video_title,
    video_duration_seconds: found.wedding.custom_config?.video_duration_seconds,
    package_tier_override: found.wedding.custom_config?.package_tier_override,
  };

  const coverPhoto = reindexedAlbum.find((p) => p.type === 'cover') ?? reindexedAlbum[0] ?? null;

  if (client) {
    const repo = new WeddingRepository(client);
    const nextCoverUrl = toSafeSupabaseUrl(coverPhoto?.full_url || coverPhoto?.url);
    const updatedRes = await repo.updateWeddingWithPasscode(found.wedding.id, passcode, {
      ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
      groom_info: input.groom_info,
      bride_info: input.bride_info,
      groom_event: input.groom_event,
      bride_event: input.bride_event,
      music_title: musicAuth.musicTitle,
      music_url: musicAuth.musicUrl,
      bank_info: input.bank_info ?? found.wedding.bank_info,
      album_urls: reindexedAlbum,
      ...(nextCoverUrl ? { cover_image_url: nextCoverUrl } : {}),
      ...(input.og_image_url !== undefined
        ? { og_image_url: sanitizeMediaPathOrUrl(input.og_image_url) }
        : {}),
      custom_config: lockedCustomConfig,
    });

    if (updatedRes.error || !updatedRes.data) {
      return NextResponse.json(
        { error: updatedRes.error || 'Chưa thể lưu thông tin lúc này.' },
        { status: 400 },
      );
    }

    const previousMediaUrls = collectWeddingMediaUrls(
      found.wedding.cover_image_url,
      found.wedding.album_urls,
      found.wedding.og_image_url,
      found.wedding.custom_config?.video_url,
    );
    const currentMediaUrls = collectWeddingMediaUrls(
      updatedRes.data.cover_image_url,
      updatedRes.data.album_urls,
      updatedRes.data.og_image_url,
      updatedRes.data.custom_config?.video_url,
    );
    await cleanupRemovedWeddingMedia(previousMediaUrls, currentMediaUrls);
    revalidateWeddingCache({ slug: updatedRes.data.slug, weddingId: updatedRes.data.id });

    return NextResponse.json({ source: 'supabase', wedding: updatedRes.data });
  }

  const previousLocalMedia = collectWeddingMediaUrls(
    found.wedding.cover_image_url,
    found.wedding.album_urls,
    found.wedding.og_image_url,
    found.wedding.custom_config?.video_url,
  );

  const nextCoverLocal =
    coverPhoto?.full_url || coverPhoto?.url || found.wedding.cover_image_url;

  const updatedLocal = updateMockWeddingForOwner(found.wedding.slug, passcode, {
    ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    groom_info: input.groom_info,
    bride_info: input.bride_info,
    groom_event: input.groom_event,
    bride_event: input.bride_event,
    music_title: musicAuth.musicTitle,
    music_url: musicAuth.musicUrl,
    bank_info: input.bank_info ?? found.wedding.bank_info,
    album_urls: reindexedAlbum,
    cover_image_url: nextCoverLocal,
    ...(input.og_image_url !== undefined
      ? { og_image_url: sanitizeMediaPathOrUrl(input.og_image_url) }
      : {}),
    custom_config: lockedCustomConfig,
  });

  if (updatedLocal.error || !updatedLocal.data) {
    return NextResponse.json({ error: updatedLocal.error }, { status: 400 });
  }

  const currentLocalMedia = collectWeddingMediaUrls(
    updatedLocal.data.cover_image_url,
    updatedLocal.data.album_urls,
    updatedLocal.data.og_image_url,
    updatedLocal.data.custom_config?.video_url,
  );
  await cleanupRemovedWeddingMedia(previousLocalMedia, currentLocalMedia);
  revalidateWeddingCache({ slug: updatedLocal.data.slug, weddingId: updatedLocal.data.id });

  return NextResponse.json({ source: 'local', wedding: updatedLocal.data });
}
