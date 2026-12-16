import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  resolveEffectiveWeddingPackageType,
  validateAlbumCountForPackage,
} from '@/config/pricing-packages';
import { sanitizeMediaPathOrUrl } from '@/config/wedding-music-library';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  getMockTemplateById,
  listMockPublishedWeddingsForAdmin,
  toggleMockWeddingActive,
  updateMockWeddingForAdmin,
} from '@/data/mock-admin-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { WeddingRepository } from '@/repositories/wedding.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { buildTemplateConfigSnapshot } from '@/services/template-lifecycle.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import { cleanupReplacedWeddingCustomMusic } from '@/services/wedding-music.service';
import {
  cleanupRemovedWeddingMedia,
  collectWeddingMediaUrls,
  MAX_VIDEO_DURATION_SECONDS,
  MUSIC_WEDDING_STORAGE_PREFIX,
} from '@/storage/supabase-storage.service';
import type { MusicConfig } from '@/types/music.types';
import type { TemplateDynamicConfig } from '@/types/template.types';
import type {
  AlbumPhoto,
  PublicWeddingRecord,
  UpdateWeddingInput,
  WeddingCustomConfig,
} from '@/types/wedding.types';
import { musicConfigSchema, normalizeMusicConfig } from '@/validators/music.validator';
import {
  adminWeddingCustomizationFieldsSchema,
  albumPhotoSchema,
  personProfileSchema,
  weddingBankInfoSchema,
  weddingEventDetailSchema,
} from '@/validators/wedding.validator';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const adminPatchWeddingSchema = z.object({
  id: z.string().min(1),
  template_id: z.string().trim().min(1).optional(),
  is_active: z.boolean().optional(),
  package_type: z.enum(['basic', 'premium', 'vip']).optional(),
  basic_invite_side: z.enum(['groom', 'bride']).nullable().optional(),
  customer_name: z.string().trim().max(120).nullable().optional(),
  customer_phone: z.string().trim().max(30).nullable().optional(),
  groom_info: personProfileSchema.optional(),
  bride_info: personProfileSchema.optional(),
  groom_event: weddingEventDetailSchema.optional(),
  bride_event: weddingEventDetailSchema.optional(),
  invitation_quote: z.string().trim().max(500).nullable().optional(),
  bank_info: weddingBankInfoSchema.optional(),
  og_image_url: z.string().trim().max(500).nullable().optional(),
  album_urls: z.array(albumPhotoSchema).optional(),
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
  ...adminWeddingCustomizationFieldsSchema.shape,
});

type AdminPatchWeddingInput = z.infer<typeof adminPatchWeddingSchema>;

function buildMergedPatchMusicAndConfig(params: {
  currentMusicUrl: string | null;
  currentMusicTitle: string | null;
  currentCustomConfig?: WeddingCustomConfig;
  currentBankCount: number;
  patchData: AdminPatchWeddingInput;
  nextPackage: ReturnType<typeof resolveEffectiveWeddingPackageType>;
  nextVideoUrl: string | null;
  hasMusicPatch: boolean;
}): {
  oldStoragePath: string | null;
  nextMusicConfig: MusicConfig;
  nextCustomConfig: WeddingCustomConfig;
} {
  const {
    currentMusicUrl,
    currentMusicTitle,
    currentCustomConfig,
    currentBankCount,
    patchData,
    nextPackage,
    nextVideoUrl,
    hasMusicPatch,
  } = params;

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
    ...(patchData.customer_name !== undefined
      ? { customer_name: patchData.customer_name?.trim() || null }
      : {}),
    ...(patchData.customer_phone !== undefined
      ? { customer_phone: patchData.customer_phone?.trim() || null }
      : {}),
    ...(patchData.invitation_quote !== undefined
      ? { invitation_quote: patchData.invitation_quote?.trim() || null }
      : {}),
    ...(patchData.dresscode !== undefined ? { dresscode: patchData.dresscode } : {}),
    ...(patchData.copy_overrides !== undefined
      ? { copy_overrides: patchData.copy_overrides }
      : {}),
    ...(patchData.section_toggles?.show_countdown !== undefined
      ? { show_countdown: patchData.section_toggles.show_countdown }
      : {}),
    ...(patchData.section_toggles?.show_album !== undefined
      ? { show_album: patchData.section_toggles.show_album }
      : {}),
    ...(patchData.section_toggles?.show_dresscode !== undefined
      ? { show_dresscode: patchData.section_toggles.show_dresscode }
      : {}),
    ...(patchData.section_toggles?.show_love_story !== undefined
      ? { show_love_story: patchData.section_toggles.show_love_story }
      : {}),
    ...(patchData.section_toggles?.show_timeline !== undefined
      ? { show_timeline: patchData.section_toggles.show_timeline }
      : {}),
    ...(patchData.section_toggles?.show_rsvp !== undefined
      ? { show_rsvp: patchData.section_toggles.show_rsvp }
      : {}),
    ...(patchData.section_toggles?.show_map !== undefined
      ? { show_map: patchData.section_toggles.show_map }
      : {}),
    ...(patchData.section_toggles?.show_bank_info !== undefined
      ? { show_bank_info: patchData.section_toggles.show_bank_info }
      : patchData.bank_info !== undefined
        ? { show_bank_info: patchData.bank_info.length > 0 }
        : currentCustomConfig?.show_bank_info === undefined && currentBankCount > 0
          ? { show_bank_info: true }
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

  if (nextPackage === 'basic') {
    const resolvedBasicSide =
      patchData.basic_invite_side ??
      currentCustomConfig?.basic_invite_side ??
      (currentCustomConfig?.countdown_target_side === 'bride' ? 'bride' : 'groom');
    nextCustomConfig.basic_invite_side = resolvedBasicSide;
    nextCustomConfig.countdown_target_side = resolvedBasicSide;
  } else {
    delete nextCustomConfig.basic_invite_side;
  }

  return {
    oldStoragePath: oldMusicConfig.storagePath,
    nextMusicConfig,
    nextCustomConfig,
  };
}

function collectAllWeddingMediaUrls(
  wedding: Pick<
    PublicWeddingRecord,
    'cover_image_url' | 'album_urls' | 'og_image_url' | 'custom_config' | 'bank_info'
  >,
): string[] {
  const baseUrls = collectWeddingMediaUrls(
    wedding.cover_image_url,
    Array.isArray(wedding.album_urls) ? wedding.album_urls : [],
    wedding.og_image_url,
    wedding.custom_config?.video_url,
  );
  const qrUrls = Array.isArray(wedding.bank_info)
    ? wedding.bank_info
        .map((bank) => bank.qr_image_url?.trim())
        .filter((url): url is string => Boolean(url))
    : [];
  return Array.from(new Set([...baseUrls, ...qrUrls]));
}

function normalizeAlbumPhotosForSave(albumUrls: AdminPatchWeddingInput['album_urls']): {
  normalizedAlbum: AlbumPhoto[];
  coverImageUrl: string | null;
} | null {
  if (albumUrls === undefined) {
    return null;
  }

  const normalizedAlbum: AlbumPhoto[] = [...albumUrls]
    .sort((a, b) => a.order - b.order)
    .map((photo, index) => ({
      url: photo.url || photo.full_url || photo.thumb_url || null,
      thumb_url: photo.thumb_url || photo.url || photo.full_url || null,
      full_url: photo.full_url || photo.url || photo.thumb_url || null,
      caption: photo.caption || null,
      order: index,
      type: photo.type ?? (index === 0 ? 'cover' : 'gallery'),
    }));

  const coverPhoto =
    normalizedAlbum.find((item) => item.type === 'cover') ?? normalizedAlbum[0] ?? null;

  return {
    normalizedAlbum,
    coverImageUrl: sanitizeMediaPathOrUrl(coverPhoto?.full_url || coverPhoto?.url || null),
  };
}

function prepareAdminWeddingMutation(params: {
  currentWedding: PublicWeddingRecord;
  patchData: AdminPatchWeddingInput;
  hasMusicPatch: boolean;
  nextTemplateConfigSnapshot?: TemplateDynamicConfig | null;
}):
  | { error: string; status: number }
  | {
      updatePayload: UpdateWeddingInput;
      previousMediaUrls: string[];
      oldStoragePath: string | null;
      nextMusicConfig: MusicConfig;
    } {
  const { currentWedding, patchData, hasMusicPatch, nextTemplateConfigSnapshot } = params;

  const nextPackage =
    patchData.package_type ??
    resolveEffectiveWeddingPackageType(currentWedding.package_type, currentWedding.custom_config);

  const nextVideoUrl =
    patchData.video_url !== undefined
      ? sanitizeMediaPathOrUrl(patchData.video_url)
      : currentWedding.custom_config?.video_url ?? null;

  if (nextVideoUrl && nextPackage !== 'vip') {
    return {
      error: 'Chỉ thiệp Gói Premium (799.000 đ) mới được gắn video kỷ niệm.',
      status: 400,
    };
  }

  const normalizedAlbumResult = normalizeAlbumPhotosForSave(patchData.album_urls);
  const albumForCheck =
    normalizedAlbumResult?.normalizedAlbum ??
    (Array.isArray(currentWedding.album_urls) ? currentWedding.album_urls : []);

  const { oldStoragePath, nextMusicConfig, nextCustomConfig } = buildMergedPatchMusicAndConfig({
    currentMusicUrl: currentWedding.music_url,
    currentMusicTitle: currentWedding.music_title,
    currentCustomConfig: currentWedding.custom_config,
    currentBankCount: Array.isArray(currentWedding.bank_info) ? currentWedding.bank_info.length : 0,
    patchData,
    nextPackage,
    nextVideoUrl,
    hasMusicPatch,
  });

  const albumLimitCheck = validateAlbumCountForPackage(
    nextPackage,
    albumForCheck.length,
    nextCustomConfig,
  );
  if (!albumLimitCheck.valid) {
    return {
      error: albumLimitCheck.error || 'Số lượng ảnh vượt quá hạn mức gói dịch vụ.',
      status: 400,
    };
  }

  const updatePayload: UpdateWeddingInput = {
    ...(patchData.template_id !== undefined && patchData.template_id !== currentWedding.template_id
      ? {
          template_id: patchData.template_id,
          template_config_snapshot: nextTemplateConfigSnapshot ?? null,
        }
      : {}),
    ...(patchData.is_active !== undefined ? { is_active: patchData.is_active } : {}),
    ...(patchData.package_type !== undefined ? { package_type: patchData.package_type } : {}),
    ...(patchData.groom_info !== undefined ? { groom_info: patchData.groom_info } : {}),
    ...(patchData.bride_info !== undefined ? { bride_info: patchData.bride_info } : {}),
    ...(patchData.groom_event !== undefined ? { groom_event: patchData.groom_event } : {}),
    ...(patchData.bride_event !== undefined ? { bride_event: patchData.bride_event } : {}),
    ...(patchData.timeline !== undefined ? { timeline: patchData.timeline } : {}),
    ...(patchData.bank_info !== undefined ? { bank_info: patchData.bank_info } : {}),
    ...(patchData.og_image_url !== undefined
      ? { og_image_url: sanitizeMediaPathOrUrl(patchData.og_image_url) }
      : {}),
    ...(normalizedAlbumResult !== null
      ? {
          album_urls: normalizedAlbumResult.normalizedAlbum,
          cover_image_url: normalizedAlbumResult.coverImageUrl,
        }
      : {}),
    ...(hasMusicPatch
      ? {
          music_url: nextMusicConfig.url,
          music_title: nextMusicConfig.title || null,
        }
      : {}),
    custom_config: nextCustomConfig,
  };

  return {
    updatePayload,
    previousMediaUrls: collectAllWeddingMediaUrls(currentWedding),
    oldStoragePath,
    nextMusicConfig,
  };
}

/**
 * Thực thi chuẩn thứ tự sau khi ghi thành công bản ghi đơn cưới vào DB:
 * 1) Làm mới bộ nhớ đệm (revalidatePath) để đường dẫn thiệp cập nhật nội dung mới ngay lập tức.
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

    const nextMediaUrls = collectAllWeddingMediaUrls(params.savedWedding);
    await cleanupRemovedWeddingMedia(params.previousMediaUrls, nextMediaUrls);
  } catch (cleanupError) {
    console.error('[finalizeSavedWeddingCacheAndCleanup] Lỗi khi dọn tệp cũ sau lưu:', cleanupError);
  }
}

/**
 * Xử lý dùng chung cho PATCH /api/admin/weddings và PATCH /api/admin/weddings/[id],
 * cho phép Quản trị viên cập nhật toàn bộ nội dung, mẫu giao diện, gói, ảnh, nhạc và video thiệp.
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

  const hasMusicPatch =
    patchData.music_config !== undefined ||
    patchData.music_url !== undefined ||
    patchData.music_title !== undefined;

  const hasComplexPatch =
    hasMusicPatch ||
    patchData.template_id !== undefined ||
    patchData.package_type !== undefined ||
    patchData.basic_invite_side !== undefined ||
    patchData.customer_name !== undefined ||
    patchData.customer_phone !== undefined ||
    patchData.groom_info !== undefined ||
    patchData.bride_info !== undefined ||
    patchData.groom_event !== undefined ||
    patchData.bride_event !== undefined ||
    patchData.invitation_quote !== undefined ||
    patchData.bank_info !== undefined ||
    patchData.og_image_url !== undefined ||
    patchData.album_urls !== undefined ||
    patchData.custom_design_idea !== undefined ||
    patchData.video_url !== undefined ||
    patchData.video_title !== undefined ||
    patchData.video_duration_seconds !== undefined;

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
          await recordAdminAuditEvent({
            request,
            action: 'wedding_update',
            targetType: 'wedding',
            targetId: res.data.id,
            summary: `Cập nhật trạng thái hiển thị thiệp "${res.data.slug}" (${patchData.is_active ? 'bật' : 'tắt'}).`,
          });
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
        let nextTemplateSnapshot: TemplateDynamicConfig | null | undefined;
        if (patchData.template_id && patchData.template_id !== currentRow.template_id) {
          const templateRepo = new TemplateRepository(client);
          const tplRes = await templateRepo.getTemplateById(patchData.template_id);
          if (tplRes.error || !tplRes.data) {
            return NextResponse.json(
              { error: 'Không tìm thấy mẫu giao diện cần chuyển.' },
              { status: 404 },
            );
          }
          nextTemplateSnapshot = buildTemplateConfigSnapshot(tplRes.data);
        }

        const prepared = prepareAdminWeddingMutation({
          currentWedding: currentRow as PublicWeddingRecord,
          patchData,
          hasMusicPatch,
          nextTemplateConfigSnapshot: nextTemplateSnapshot,
        });

        if ('error' in prepared) {
          return NextResponse.json({ error: prepared.error }, { status: prepared.status });
        }

        const res = await repo.updateWedding(patchData.id, prepared.updatePayload);
        if (res.error || !res.data) {
          return NextResponse.json(
            { error: res.error || 'Chưa cập nhật được thông tin thiệp trên Supabase.' },
            { status: 400 },
          );
        }

        await finalizeSavedWeddingCacheAndCleanup({
          savedWedding: res.data,
          previousMediaUrls: prepared.previousMediaUrls,
          oldMusicStoragePath: prepared.oldStoragePath,
          newMusicStoragePath: prepared.nextMusicConfig.storagePath,
          hasMusicPatch,
        });
        await recordAdminAuditEvent({
          request,
          action: 'wedding_update',
          targetType: 'wedding',
          targetId: res.data.id,
          summary: `Cập nhật thông tin thiệp cưới "${res.data.slug}".`,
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
    await recordAdminAuditEvent({
      request,
      action: 'wedding_update',
      targetType: 'wedding',
      targetId: updated.id,
      summary: `Cập nhật trạng thái hiển thị thiệp "${updated.slug}".`,
    });
    return NextResponse.json({ wedding: updated });
  }

  let nextLocalTemplateSnapshot: TemplateDynamicConfig | null | undefined;
  if (patchData.template_id && patchData.template_id !== localCurrent.template_id) {
    const matchedTemplate = getMockTemplateById(patchData.template_id);
    if (!matchedTemplate) {
      return NextResponse.json(
        { error: 'Không tìm thấy mẫu giao diện cần chuyển.' },
        { status: 404 },
      );
    }
    nextLocalTemplateSnapshot = buildTemplateConfigSnapshot(matchedTemplate);
  }

  const preparedLocal = prepareAdminWeddingMutation({
    currentWedding: localCurrent,
    patchData,
    hasMusicPatch,
    nextTemplateConfigSnapshot: nextLocalTemplateSnapshot,
  });

  if ('error' in preparedLocal) {
    return NextResponse.json({ error: preparedLocal.error }, { status: preparedLocal.status });
  }

  const updated = updateMockWeddingForAdmin(patchData.id, preparedLocal.updatePayload);
  if (!updated) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  await finalizeSavedWeddingCacheAndCleanup({
    savedWedding: updated,
    previousMediaUrls: preparedLocal.previousMediaUrls,
    oldMusicStoragePath: preparedLocal.oldStoragePath,
    newMusicStoragePath: preparedLocal.nextMusicConfig.storagePath,
    hasMusicPatch,
  });

  await recordAdminAuditEvent({
    request,
    action: 'wedding_update',
    targetType: 'wedding',
    targetId: updated.id,
    summary: `Cập nhật thông tin thiệp cưới "${updated.slug}".`,
  });

  return NextResponse.json({ wedding: updated });
}
