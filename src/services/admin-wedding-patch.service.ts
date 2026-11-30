import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { resolveEffectiveWeddingPackageType } from '@/config/pricing-packages';
import { sanitizeMediaPathOrUrl } from '@/config/wedding-music-library';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  listMockPublishedWeddingsForAdmin,
  toggleMockWeddingActive,
  updateMockWeddingForAdmin,
} from '@/data/mock-admin-store';
import { WeddingRepository } from '@/repositories/wedding.repository';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { cleanupReplacedWeddingCustomMusic } from '@/services/wedding-music.service';
import {
  cleanupRemovedWeddingMedia,
  collectWeddingMediaUrls,
  MAX_VIDEO_DURATION_SECONDS,
  MUSIC_WEDDING_STORAGE_PREFIX,
} from '@/storage/supabase-storage.service';
import type { MusicConfig } from '@/types/music.types';
import type { PublicWeddingRecord, WeddingCustomConfig } from '@/types/wedding.types';
import { musicConfigSchema, normalizeMusicConfig } from '@/validators/music.validator';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const adminPatchWeddingSchema = z.object({
  id: z.string().min(1),
  is_active: z.boolean().optional(),
  package_type: z.enum(['basic', 'premium', 'vip']).optional(),
  custom_design_idea: z.string().trim().max(1000).nullable().optional(),
  video_url: z.string().trim().max(500).nullable().optional(),
  video_title: z.string().trim().max(120).nullable().optional(),
  video_duration_seconds: z
    .number()
    .min(0.1)
    .max(MAX_VIDEO_DURATION_SECONDS + 0.5, `Video kỷ niệm tối đa ${MAX_VIDEO_DURATION_SECONDS} giây.`)
    .nullable()
    .optional(),
  music_config: z.unknown().optional(),
  music_url: z.string().trim().max(500).nullable().optional(),
  music_title: z.string().trim().max(120).nullable().optional(),
});

type AdminPatchWeddingInput = z.infer<typeof adminPatchWeddingSchema>;

function buildMergedPatchMusicAndConfig(params: {
  currentMusicUrl: string | null;
  currentMusicTitle: string | null;
  currentCustomConfig?: WeddingCustomConfig;
  patchData: AdminPatchWeddingInput;
  nextPackage: ReturnType<typeof resolveEffectiveWeddingPackageType>;
  nextVideoUrl: string | null;
  hasMusicPatch: boolean;
}): {
  oldStoragePath: string | null;
  nextMusicConfig: MusicConfig;
  nextCustomConfig: WeddingCustomConfig;
} {
  const { currentMusicUrl, currentMusicTitle, currentCustomConfig, patchData, nextPackage, nextVideoUrl, hasMusicPatch } = params;

  const oldMusicConfig = normalizeMusicConfig(
    currentCustomConfig?.music_config ?? {
      music_url: currentMusicUrl,
      music_title: currentMusicTitle,
    },
  );

  let nextMusicConfig = oldMusicConfig;
  if (patchData.music_config !== undefined) {
    nextMusicConfig = normalizeMusicConfig(patchData.music_config);
  } else if (patchData.music_url !== undefined || patchData.music_title !== undefined) {
    nextMusicConfig = normalizeMusicConfig({
      music_url: patchData.music_url !== undefined ? patchData.music_url : currentMusicUrl,
      music_title: patchData.music_title !== undefined ? patchData.music_title : currentMusicTitle,
    });
  }

  const nextCustomConfig: WeddingCustomConfig = {
    ...(currentCustomConfig ?? {}),
    ...(hasMusicPatch
      ? {
          music_config: nextMusicConfig,
          show_music: nextMusicConfig.mode !== 'none' && Boolean(nextMusicConfig.url),
          autoplay_music: nextMusicConfig.autoplayOnOpen,
        }
      : {}),
    ...(patchData.custom_design_idea !== undefined
      ? { custom_design_idea: patchData.custom_design_idea?.trim() || null }
      : {}),
    ...(nextPackage === 'vip' ? { package_tier_override: 'vip' as const } : {}),
    video_url: nextPackage === 'vip' ? nextVideoUrl : null,
    video_title:
      nextPackage === 'vip'
        ? patchData.video_title !== undefined
          ? patchData.video_title?.trim() || null
          : currentCustomConfig?.video_title ?? null
        : null,
    video_duration_seconds:
      nextPackage === 'vip'
        ? patchData.video_duration_seconds !== undefined
          ? patchData.video_duration_seconds
          : currentCustomConfig?.video_duration_seconds ?? null
        : null,
  };

  if (nextPackage !== 'vip') {
    delete nextCustomConfig.package_tier_override;
  }

  return {
    oldStoragePath: oldMusicConfig.storagePath,
    nextMusicConfig,
    nextCustomConfig,
  };
}

/**
 * Thực thi chuẩn thứ tự sau khi ghi thành công bản ghi đơn cưới vào DB:
 * 1) Làm mới bộ nhớ đệm (revalidatePath) để đường dẫn thiệp cập nhật bài hát mới ngay lập tức.
 * 2) Cuối cùng mới dọn rác tệp nhạc/ảnh cũ trên Storage (bọc try/catch ghi log, không làm hỏng response).
 */
async function finalizeSavedWeddingCacheAndCleanup(params: {
  savedWedding: PublicWeddingRecord;
  previousMediaUrls: string[];
  oldMusicStoragePath: string | null;
  newMusicStoragePath: string | null;
  hasMusicPatch: boolean;
}): Promise<void> {
  revalidateWeddingCache({
    slug: params.savedWedding.slug,
    weddingId: params.savedWedding.id,
  });

  try {
    if (
      params.hasMusicPatch &&
      params.oldMusicStoragePath &&
      params.oldMusicStoragePath !== params.newMusicStoragePath &&
      params.oldMusicStoragePath.startsWith(MUSIC_WEDDING_STORAGE_PREFIX)
    ) {
      await cleanupReplacedWeddingCustomMusic(
        params.oldMusicStoragePath,
        params.newMusicStoragePath,
      );
    }

    const nextMediaUrls = collectWeddingMediaUrls(
      params.savedWedding.cover_image_url,
      Array.isArray(params.savedWedding.album_urls) ? params.savedWedding.album_urls : [],
      params.savedWedding.og_image_url,
      params.savedWedding.custom_config?.video_url,
    );
    await cleanupRemovedWeddingMedia(params.previousMediaUrls, nextMediaUrls);
  } catch (cleanupError) {
    console.error('[finalizeSavedWeddingCacheAndCleanup] Lỗi khi dọn tệp cũ sau lưu:', cleanupError);
  }
}

/**
 * Xử lý dùng chung cho PATCH /api/admin/weddings và PATCH /api/admin/weddings/[id],
 * đồng bộ dọn tệp cũ trên Storage và gọi revalidateWeddingCache ngay sau khi lưu thành công.
 */
export async function handleAdminPatchWeddingRequest(
  request: NextRequest,
  overrideWeddingId?: string,
) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const mergedBody =
    overrideWeddingId && rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody)
      ? { ...(rawBody as Record<string, unknown>), id: overrideWeddingId }
      : rawBody;

  const parsed = adminPatchWeddingSchema.safeParse(mergedBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thiếu thông tin cập nhật thiệp.' },
      { status: 400 },
    );
  }

  const patchData = parsed.data;
  if (patchData.music_config !== undefined && patchData.music_config !== null) {
    const musicCheck = musicConfigSchema.safeParse(patchData.music_config);
    if (!musicCheck.success) {
      return NextResponse.json(
        { error: musicCheck.error.issues[0]?.message || 'Cấu hình nhạc nền không hợp lệ.' },
        { status: 400 },
      );
    }
  }

  const hasVideoOrPackagePatch =
    patchData.package_type !== undefined ||
    patchData.custom_design_idea !== undefined ||
    patchData.video_url !== undefined ||
    patchData.video_title !== undefined ||
    patchData.video_duration_seconds !== undefined;

  const hasMusicPatch =
    patchData.music_config !== undefined ||
    patchData.music_url !== undefined ||
    patchData.music_title !== undefined;

  const hasComplexPatch = hasVideoOrPackagePatch || hasMusicPatch;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new WeddingRepository(client);

      if (!hasComplexPatch && patchData.is_active !== undefined) {
        const res = await repo.updateWedding(patchData.id, { is_active: patchData.is_active });
        if (res.error || !res.data) {
          if (
            process.env.NODE_ENV !== 'production' &&
            res.error &&
            /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(res.error)
          ) {
            // Chuyển sang kho cục bộ
          } else {
            return NextResponse.json(
              { error: res.error || 'Chưa cập nhật được trạng thái thiệp trên Supabase.' },
              { status: 400 },
            );
          }
        } else {
          revalidateWeddingCache({ slug: res.data.slug, weddingId: res.data.id });
          return NextResponse.json({ wedding: res.data });
        }
      }

      const { data: currentRow, error: currentErr } = await client
        .from('weddings')
        .select('*')
        .eq('id', patchData.id)
        .maybeSingle();

      if (
        process.env.NODE_ENV !== 'production' &&
        currentErr &&
        /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(currentErr.message)
      ) {
        // Rút về kho cục bộ khi phát triển offline
      } else if (currentErr || !currentRow) {
        return NextResponse.json(
          { error: 'Không tìm thấy thiệp cưới cần cập nhật.' },
          { status: 404 },
        );
      } else {
        const nextEffectivePackage =
          patchData.package_type ??
          resolveEffectiveWeddingPackageType(currentRow.package_type, currentRow.custom_config);

        const nextVideoUrl =
          patchData.video_url !== undefined
            ? sanitizeMediaPathOrUrl(patchData.video_url)
            : currentRow.custom_config?.video_url ?? null;

        if (nextVideoUrl && nextEffectivePackage !== 'vip') {
          return NextResponse.json(
            { error: 'Chỉ thiệp Gói Premium (799.000 đ) mới được gắn video kỷ niệm.' },
            { status: 400 },
          );
        }

        const { oldStoragePath, nextMusicConfig, nextCustomConfig } = buildMergedPatchMusicAndConfig({
          currentMusicUrl: currentRow.music_url,
          currentMusicTitle: currentRow.music_title,
          currentCustomConfig: currentRow.custom_config,
          patchData,
          nextPackage: nextEffectivePackage,
          nextVideoUrl,
          hasMusicPatch,
        });

        const previousMedia = collectWeddingMediaUrls(
          currentRow.cover_image_url,
          Array.isArray(currentRow.album_urls) ? currentRow.album_urls : [],
          currentRow.og_image_url,
          currentRow.custom_config?.video_url,
        );

        const res = await repo.updateWedding(patchData.id, {
          ...(patchData.is_active !== undefined ? { is_active: patchData.is_active } : {}),
          ...(patchData.package_type !== undefined ? { package_type: patchData.package_type } : {}),
          ...(hasMusicPatch
            ? {
                music_url: nextMusicConfig.url,
                music_title: nextMusicConfig.title || null,
              }
            : {}),
          custom_config: nextCustomConfig,
        });

        if (res.error || !res.data) {
          return NextResponse.json(
            { error: res.error || 'Chưa cập nhật được thông tin thiệp trên Supabase.' },
            { status: 400 },
          );
        }

        await finalizeSavedWeddingCacheAndCleanup({
          savedWedding: res.data,
          previousMediaUrls: previousMedia,
          oldMusicStoragePath: oldStoragePath,
          newMusicStoragePath: nextMusicConfig.storagePath,
          hasMusicPatch,
        });
        return NextResponse.json({ wedding: res.data });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        !(
          process.env.NODE_ENV !== 'production' &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
        )
      ) {
        return NextResponse.json(
          { error: 'Lỗi kết nối khi cập nhật thông tin thiệp lên Supabase.' },
          { status: 500 },
        );
      }
    }
  }

  const localCurrent = listMockPublishedWeddingsForAdmin().find((w) => w.id === patchData.id);
  if (!localCurrent) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  if (!hasComplexPatch && patchData.is_active !== undefined) {
    const updated = toggleMockWeddingActive(patchData.id, patchData.is_active);
    if (!updated) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
    }
    revalidateWeddingCache({ slug: updated.slug, weddingId: updated.id });
    return NextResponse.json({ wedding: updated });
  }

  const nextPackage =
    patchData.package_type ??
    resolveEffectiveWeddingPackageType(localCurrent.package_type, localCurrent.custom_config);
  const nextVideoUrl =
    patchData.video_url !== undefined
      ? sanitizeMediaPathOrUrl(patchData.video_url)
      : localCurrent.custom_config?.video_url ?? null;

  if (nextVideoUrl && nextPackage !== 'vip') {
    return NextResponse.json(
      { error: 'Chỉ thiệp Gói Premium (799.000 đ) mới được gắn video kỷ niệm.' },
      { status: 400 },
    );
  }

  const { oldStoragePath, nextMusicConfig, nextCustomConfig } = buildMergedPatchMusicAndConfig({
    currentMusicUrl: localCurrent.music_url,
    currentMusicTitle: localCurrent.music_title,
    currentCustomConfig: localCurrent.custom_config,
    patchData,
    nextPackage,
    nextVideoUrl,
    hasMusicPatch,
  });

  const previousLocalMedia = collectWeddingMediaUrls(
    localCurrent.cover_image_url,
    localCurrent.album_urls,
    localCurrent.og_image_url,
    localCurrent.custom_config?.video_url,
  );

  const updated = updateMockWeddingForAdmin(patchData.id, {
    ...(patchData.is_active !== undefined ? { is_active: patchData.is_active } : {}),
    ...(patchData.package_type !== undefined ? { package_type: patchData.package_type } : {}),
    ...(hasMusicPatch
      ? {
          music_url: nextMusicConfig.url,
          music_title: nextMusicConfig.title || null,
        }
      : {}),
    custom_config: nextCustomConfig,
  });
  if (!updated) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  await finalizeSavedWeddingCacheAndCleanup({
    savedWedding: updated,
    previousMediaUrls: previousLocalMedia,
    oldMusicStoragePath: oldStoragePath,
    newMusicStoragePath: nextMusicConfig.storagePath,
    hasMusicPatch,
  });

  return NextResponse.json({ wedding: updated });
}
