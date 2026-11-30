import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getPricingPackageSpec,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
  validateAlbumCountForPackage,
} from '@/config/pricing-packages';
import { sanitizeMediaPathOrUrl } from '@/config/wedding-music-library';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  findMockWeddingBySlugForOwner,
  updateMockWeddingForOwner,
} from '@/data/mock-admin-store';
import { listMockWishesForOwner, toggleMockWishApproval } from '@/data/mock-wish-store';
import { WeddingRepository } from '@/repositories/wedding.repository';
import { WishRepository } from '@/repositories/wish.repository';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from '@/security/rate-limiter';
import { computeRsvpAnalytics } from '@/services/rsvp-analytics.service';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { authorizeAndResolvePortalMusicState } from '@/services/wedding-music.service';
import {
  cleanupRemovedWeddingMedia,
  collectWeddingMediaUrls,
} from '@/storage/supabase-storage.service';
import type { PublicWeddingRecord, WeddingRecord } from '@/types/wedding.types';
import type { WishRecord } from '@/types/wish.types';
import {
  albumPhotoSchema,
  personProfileSchema,
  weddingBankInfoSchema,
  weddingCustomConfigSchema,
  weddingEventDetailSchema,
} from '@/validators/wedding.validator';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const portalAuthSchema = z.object({
  passcode: z.string().trim().min(4, 'Vui lòng nhập mã PIN quản lý thiệp').max(50),
});

const portalUpdateSchema = z.object({
  passcode: z.string().trim().min(4, 'Thiếu mã PIN xác thực').max(50),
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

const portalToggleWishSchema = z.object({
  passcode: z.string().trim().min(4).max(50),
  wish_id: z.string().min(1),
  is_approved: z.boolean(),
});

function stripPasscode(record: WeddingRecord): PublicWeddingRecord {
  const { passcode: _passcode, ...publicRecord } = record;
  return publicRecord;
}

function toSafeSupabaseUrl(raw?: string | null): string | null {
  const val = raw?.trim();
  if (!val) {
    return null;
  }
  return /^https?:\/\/.+/i.test(val) ? val : null;
}

const PIN_LOCK_OPTIONS = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
};

function createPinLockKey(clientIp: string, slug: string): string {
  return `portal-pin:${clientIp}:${slug}`;
}

/**
 * POST /api/client-portal/[slug]
 * Xác thực Mã PIN 6 số của cô dâu chú rể để mở khóa trang tự chỉnh sửa và xem danh sách khách tham dự.
 * Khóa IP 15 phút nếu nhập sai quá 5 lần liên tiếp.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const clientIp = extractClientIp(request.headers);
  const lockKey = createPinLockKey(clientIp, slug);

  const lockCheck = checkFailedAttemptLock(lockKey, PIN_LOCK_OPTIONS);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockCheck.retryAfterSeconds / 60)} phút để bảo vệ thiệp cưới.`,
      },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = portalAuthSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Vui lòng nhập mã PIN 6 số.' },
      { status: 400 },
    );
  }

  const inputPasscode = parsed.data.passcode;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: weddingRow, error } = await client
        .from('weddings')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && weddingRow) {
        if (weddingRow.passcode !== inputPasscode) {
          const failRes = recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
          if (!failRes.allowed) {
            return NextResponse.json(
              {
                error:
                  'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong 15 phút để bảo vệ thiệp cưới.',
              },
              { status: 429 },
            );
          }
          return NextResponse.json(
            {
              error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
            },
            { status: 401 },
          );
        }

        clearFailedAttempts(lockKey);

        if (isWeddingLinkExpired(weddingRow.expires_at)) {
          return NextResponse.json(
            { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
            { status: 403 },
          );
        }

        const wishRepo = new WishRepository(client);
        const wishesRes = await wishRepo.listWishesByWeddingId(weddingRow.id, {
          only_approved: false,
          limit: 200,
        });
        const wishes: WishRecord[] = wishesRes.data ?? [];
        const analytics = computeRsvpAnalytics(weddingRow.id, wishes);
        const packageSpec = getPricingPackageSpec(
          resolveEffectiveWeddingPackageType(weddingRow.package_type, weddingRow.custom_config),
        );

        return NextResponse.json({
          source: 'supabase',
          wedding: stripPasscode(weddingRow),
          package_spec: packageSpec,
          wishes,
          analytics,
        });
      }
    } catch {
      // Rút về nguồn cục bộ khi máy chủ cơ sở dữ liệu chưa cấu hình
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(slug);
  if (!localWedding) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới theo đường dẫn này.' },
      { status: 404 },
    );
  }

  if (localWedding.passcode !== inputPasscode) {
    const failRes = recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
    if (!failRes.allowed) {
      return NextResponse.json(
        {
          error:
            'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong 15 phút để bảo vệ thiệp cưới.',
        },
        { status: 429 },
      );
    }
    return NextResponse.json(
      {
        error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
      },
      { status: 401 },
    );
  }

  clearFailedAttempts(lockKey);

  if (isWeddingLinkExpired(localWedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403 },
    );
  }

  const wishes = listMockWishesForOwner(localWedding.id);
  const analytics = computeRsvpAnalytics(localWedding.id, wishes);
  const packageSpec = getPricingPackageSpec(
    resolveEffectiveWeddingPackageType(localWedding.package_type, localWedding.custom_config),
  );

  return NextResponse.json({
    source: 'local',
    wedding: stripPasscode(localWedding),
    package_spec: packageSpec,
    wishes,
    analytics,
  });
}

/**
 * PUT /api/client-portal/[slug]
 * Cho phép chủ thiệp lưu thông tin tự chỉnh sửa (tên bố mẹ, giờ đón khách, địa chỉ, số tài khoản, album)
 * sau khi xác thực mã PIN và luôn khóa cứng giới hạn số lượng ảnh theo gói 199k / 399k.
 */
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const clientIp = extractClientIp(request.headers);
  const lockKey = createPinLockKey(clientIp, slug);
  const lockCheck = checkFailedAttemptLock(lockKey, PIN_LOCK_OPTIONS);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      { error: 'Địa chỉ của bạn đang tạm khóa 15 phút do nhập sai mã PIN quá nhiều lần.' },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = portalUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin chỉnh sửa chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const reindexedAlbum = [...input.album_urls]
    .sort((a, b) => a.order - b.order)
    .map((photo, index) => ({
      ...photo,
      order: index,
    }));

  const coverPhoto = reindexedAlbum.find((p) => p.type === 'cover') ?? reindexedAlbum[0] ?? null;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: currentWedding, error: lookupError } = await client
        .from('weddings')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!lookupError && currentWedding) {
        if (currentWedding.passcode !== input.passcode) {
          recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
          return NextResponse.json(
            { error: 'Mã PIN quản lý thiệp không chính xác.' },
            { status: 401 },
          );
        }
        clearFailedAttempts(lockKey);

        if (isWeddingLinkExpired(currentWedding.expires_at)) {
          return NextResponse.json(
            { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
            { status: 403 },
          );
        }

        const albumCheck = validateAlbumCountForPackage(
          currentWedding.package_type,
          reindexedAlbum.length,
          currentWedding.custom_config,
        );
        if (!albumCheck.valid) {
          return NextResponse.json({ error: albumCheck.error }, { status: 400 });
        }

        const nextCoverUrl = toSafeSupabaseUrl(coverPhoto?.full_url || coverPhoto?.url);
        const musicAuth = await authorizeAndResolvePortalMusicState({
          existingMusicUrl: currentWedding.music_url,
          existingMusicTitle: currentWedding.music_title,
          existingCustomConfig: currentWedding.custom_config,
          incomingMusicUrl: input.music_url,
          incomingMusicTitle: input.music_title,
          incomingCustomConfig: input.custom_config,
          client,
        });
        if (!musicAuth.allowed) {
          return NextResponse.json({ error: musicAuth.error }, { status: musicAuth.status });
        }

        // Video <30s và hạng gói chỉ do quản trị viên cập nhật; chủ thiệp không thể tự thêm hoặc xóa video
        const sanitizedPortalCustomConfig = {
          ...currentWedding.custom_config,
          ...(input.custom_config ?? {}),
          music_config: musicAuth.nextMusicConfig,
          show_music: musicAuth.showMusic,
          autoplay_music: musicAuth.autoplayMusic,
          video_url: currentWedding.custom_config?.video_url,
          video_title: currentWedding.custom_config?.video_title,
          video_duration_seconds: currentWedding.custom_config?.video_duration_seconds,
          package_tier_override: currentWedding.custom_config?.package_tier_override,
        };
        const repo = new WeddingRepository(client);
        const updatedRes = await repo.updateWeddingWithPasscode(
          currentWedding.id,
          input.passcode,
          {
            ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
            groom_info: input.groom_info,
            bride_info: input.bride_info,
            groom_event: input.groom_event,
            bride_event: input.bride_event,
            music_title: musicAuth.musicTitle,
            music_url: musicAuth.musicUrl,
            bank_info: input.bank_info ?? currentWedding.bank_info,
            album_urls: reindexedAlbum,
            ...(nextCoverUrl ? { cover_image_url: nextCoverUrl } : {}),
            ...(input.og_image_url !== undefined
              ? { og_image_url: sanitizeMediaPathOrUrl(input.og_image_url) }
              : {}),
            custom_config: sanitizedPortalCustomConfig,
          },
        );

        if (updatedRes.error || !updatedRes.data) {
          return NextResponse.json(
            { error: updatedRes.error || 'Chưa thể lưu thay đổi lúc này.' },
            { status: 400 },
          );
        }

        const previousMediaUrls = collectWeddingMediaUrls(
          currentWedding.cover_image_url,
          Array.isArray(currentWedding.album_urls) ? currentWedding.album_urls : [],
          currentWedding.og_image_url,
          currentWedding.custom_config?.video_url,
        );
        const currentMediaUrls = collectWeddingMediaUrls(
          updatedRes.data.cover_image_url,
          updatedRes.data.album_urls,
          updatedRes.data.og_image_url,
          updatedRes.data.custom_config?.video_url,
        );
        await cleanupRemovedWeddingMedia(previousMediaUrls, currentMediaUrls);
        revalidateWeddingCache({ slug, weddingId: updatedRes.data.id });

        return NextResponse.json({
          source: 'supabase',
          wedding: updatedRes.data,
        });
      }
    } catch {
      // Rút về nguồn cục bộ
    }
  }

  const localCurrent = findMockWeddingBySlugForOwner(slug);
  if (!localCurrent) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  const previousLocalMedia = collectWeddingMediaUrls(
    localCurrent.cover_image_url,
    localCurrent.album_urls,
    localCurrent.og_image_url,
    localCurrent.custom_config?.video_url,
  );

  const nextCoverLocal =
    coverPhoto?.full_url || coverPhoto?.url || localCurrent.cover_image_url;

  const localMusicAuth = await authorizeAndResolvePortalMusicState({
    existingMusicUrl: localCurrent.music_url,
    existingMusicTitle: localCurrent.music_title,
    existingCustomConfig: localCurrent.custom_config,
    incomingMusicUrl: input.music_url,
    incomingMusicTitle: input.music_title,
    incomingCustomConfig: input.custom_config,
  });
  if (!localMusicAuth.allowed) {
    return NextResponse.json({ error: localMusicAuth.error }, { status: localMusicAuth.status });
  }

  const updatedLocal = updateMockWeddingForOwner(slug, input.passcode, {
    ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
    groom_info: input.groom_info,
    bride_info: input.bride_info,
    groom_event: input.groom_event,
    bride_event: input.bride_event,
    music_title: localMusicAuth.musicTitle,
    music_url: localMusicAuth.musicUrl,
    bank_info: input.bank_info ?? localCurrent.bank_info,
    album_urls: reindexedAlbum,
    cover_image_url: nextCoverLocal,
    ...(input.og_image_url !== undefined
      ? { og_image_url: sanitizeMediaPathOrUrl(input.og_image_url) }
      : {}),
    custom_config: {
      ...localCurrent.custom_config,
      ...(input.custom_config ?? {}),
      music_config: localMusicAuth.nextMusicConfig,
      show_music: localMusicAuth.showMusic,
      autoplay_music: localMusicAuth.autoplayMusic,
      video_url: localCurrent.custom_config?.video_url,
      video_title: localCurrent.custom_config?.video_title,
      video_duration_seconds: localCurrent.custom_config?.video_duration_seconds,
      package_tier_override: localCurrent.custom_config?.package_tier_override,
    },
  });

  if (updatedLocal.error || !updatedLocal.data) {
    const isPinError = Boolean(updatedLocal.error?.includes('Mã PIN'));
    if (isPinError) {
      recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
    }
    const status = isPinError ? 401 : 400;
    return NextResponse.json({ error: updatedLocal.error }, { status });
  }

  clearFailedAttempts(lockKey);

  const currentLocalMedia = collectWeddingMediaUrls(
    updatedLocal.data.cover_image_url,
    updatedLocal.data.album_urls,
    updatedLocal.data.og_image_url,
    updatedLocal.data.custom_config?.video_url,
  );
  await cleanupRemovedWeddingMedia(previousLocalMedia, currentLocalMedia);
  revalidateWeddingCache({ slug, weddingId: updatedLocal.data.id });

  return NextResponse.json({
    source: 'local',
    wedding: updatedLocal.data,
  });
}

/**
 * PATCH /api/client-portal/[slug]
 * Cho phép chủ thiệp bật hoặc ẩn từng lời chúc của khách mời trên sổ lưu bút.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const clientIp = extractClientIp(request.headers);
  const lockKey = createPinLockKey(clientIp, slug);
  const lockCheck = checkFailedAttemptLock(lockKey, PIN_LOCK_OPTIONS);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      { error: 'Địa chỉ của bạn đang tạm khóa 15 phút do nhập sai mã PIN quá nhiều lần.' },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const parsed = portalToggleWishSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thiếu thông tin kiểm duyệt lời chúc.' }, { status: 400 });
  }

  const { passcode, wish_id: wishId, is_approved: isApproved } = parsed.data;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: weddingRow } = await client
        .from('weddings')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();

      if (weddingRow) {
        const wishRepo = new WishRepository(client);
        const res = await wishRepo.setWishApprovalWithPasscode(
          weddingRow.id,
          wishId,
          passcode,
          isApproved,
        );
        if (res.error || !res.data) {
          return NextResponse.json(
            { error: res.error || 'Không thể cập nhật lời chúc.' },
            { status: res.error?.includes('chính xác') ? 401 : 400 },
          );
        }
        revalidateWeddingCache({ slug, weddingId: weddingRow.id });
        return NextResponse.json({ wish: res.data });
      }
    } catch {
      // Rút về cục bộ
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(slug);
  if (!localWedding) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  if (localWedding.passcode !== passcode.trim()) {
    recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
    return NextResponse.json({ error: 'Mã PIN quản lý thiệp không chính xác.' }, { status: 401 });
  }

  clearFailedAttempts(lockKey);

  const updatedWish = toggleMockWishApproval(localWedding.id, wishId, isApproved);
  if (!updatedWish) {
    return NextResponse.json({ error: 'Không tìm thấy lời chúc tương ứng.' }, { status: 404 });
  }

  return NextResponse.json({ wish: updatedWish });
}
