import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { resolveEffectiveWeddingPackageType, validateAlbumCountForPackage } from '@/config/pricing-packages';
import {
  DEFAULT_WEDDING_MUSIC_TRACK,
  sanitizeMediaPathOrUrl,
} from '@/config/wedding-music-library';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  createMockWeddingRecord,
  deleteMockWedding,
  getMockTemplateById,
  listMockWeddingSlugs,
} from '@/data/mock-admin-store';
import { TemplateRepository } from '@/repositories/template.repository';
import { WeddingRepository } from '@/repositories/wedding.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { handleAdminPatchWeddingRequest } from '@/services/admin-wedding-patch.service';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { buildTemplateConfigSnapshot } from '@/services/template-lifecycle.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import {
  cleanupRemovedWeddingMedia,
  cleanupWeddingStorageFolder,
  collectWeddingMediaUrls,
  MAX_VIDEO_DURATION_SECONDS,
} from '@/storage/supabase-storage.service';
import type { AlbumPhoto, CreateWeddingInput, WeddingBankInfo } from '@/types/wedding.types';
import { musicConfigSchema, normalizeMusicConfig } from '@/validators/music.validator';
import {
  adminWeddingCustomizationFieldsSchema,
  optionalBankAccountDigitsSchema,
} from '@/validators/wedding.validator';
import {
  generateSixDigitPasscode,
  generateUniqueWeddingSlug,
} from '@/utils/wedding-generator';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const adminCreateWeddingPayloadSchema = z
  .object({
    template_id: z.string().min(1, 'Vui lòng chọn mẫu thiệp'),
    package_type: z.enum(['basic', 'premium', 'vip']).default('basic'),
    basic_invite_side: z.enum(['groom', 'bride']).nullable().optional(),
    customer_name: z.string().trim().max(120).optional(),
    customer_phone: z.string().trim().max(30).optional(),
    groom_full_name: z.string().trim().max(120).optional(),
    groom_short_name: z.string().trim().max(60).optional(),
    groom_father_name: z.string().trim().max(120).optional(),
    groom_mother_name: z.string().trim().max(120).optional(),
    groom_family_address: z.string().trim().max(255).optional(),
    bride_full_name: z.string().trim().max(120).optional(),
    bride_short_name: z.string().trim().max(60).optional(),
    bride_father_name: z.string().trim().max(120).optional(),
    bride_mother_name: z.string().trim().max(120).optional(),
    bride_family_address: z.string().trim().max(255).optional(),
    groom_solar_date: z.string().trim().max(40).optional(),
    groom_lunar_date: z.string().trim().max(100).optional(),
    groom_time_range: z.string().trim().max(60).optional(),
    groom_venue_name: z.string().trim().max(160).optional(),
    groom_address: z.string().trim().max(300).optional(),
    groom_map_url: z.string().trim().optional(),
    groom_ceremony_name: z.string().trim().max(120).optional(),
    bride_solar_date: z.string().trim().max(40).optional(),
    bride_lunar_date: z.string().trim().max(100).optional(),
    bride_time_range: z.string().trim().max(60).optional(),
    bride_venue_name: z.string().trim().max(160).optional(),
    bride_address: z.string().trim().max(300).optional(),
    bride_map_url: z.string().trim().optional(),
    bride_ceremony_name: z.string().trim().max(120).optional(),
    music_url: z.string().trim().optional(),
    music_title: z.string().trim().max(120).optional(),
    music_config: z.unknown().optional(),
    invitation_quote: z.string().trim().max(500).optional(),
    ...adminWeddingCustomizationFieldsSchema.shape,
    groom_bank_name: z.string().trim().max(100).optional(),
    groom_account_number: optionalBankAccountDigitsSchema,
    groom_account_holder: z.string().trim().max(120).optional(),
    groom_qr_url: z.string().trim().optional(),
    bride_bank_name: z.string().trim().max(100).optional(),
    bride_account_number: optionalBankAccountDigitsSchema,
    bride_account_holder: z.string().trim().max(120).optional(),
    bride_qr_url: z.string().trim().optional(),
    og_image_url: z.string().trim().max(500).nullable().optional(),
    custom_design_idea: z.string().trim().max(1000).nullable().optional(),
    video_url: z.string().trim().max(500).nullable().optional(),
    video_title: z.string().trim().max(120).nullable().optional(),
    video_duration_seconds: z
      .number()
      .min(0.1)
      .max(MAX_VIDEO_DURATION_SECONDS + 0.5, `Video kỷ niệm tối đa ${MAX_VIDEO_DURATION_SECONDS} giây.`)
      .nullable()
      .optional(),
    album_urls: z
      .array(
        z.object({
          url: z.string().trim().min(1).optional(),
          thumb_url: z.string().trim().min(1).optional(),
          full_url: z.string().trim().min(1).optional(),
          caption: z.string().trim().max(200).nullable().optional(),
          order: z.number().int().min(0),
          type: z.enum(['cover', 'gallery']).optional(),
        }),
      )
      .default([]),
  })
  .superRefine((data, ctx) => {
    const hasQuickCustomer =
      (data.customer_name?.trim().length ?? 0) >= 2 &&
      (data.customer_phone?.trim().length ?? 0) >= 6;
    const hasCoupleNames =
      (data.groom_full_name?.trim().length ?? 0) >= 2 &&
      (data.bride_full_name?.trim().length ?? 0) >= 2;

    if (!hasQuickCustomer && !hasCoupleNames) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customer_name'],
        message: 'Vui lòng nhập họ tên và số điện thoại khách hàng (tối thiểu 6 số) để xuất bản.',
      });
    }
  });

function toOptionalUrl(raw?: string): string | null {
  const val = raw?.trim();
  if (!val) {
    return null;
  }
  if (/^https?:\/\/.+/i.test(val) || val.startsWith('/')) {
    return val;
  }
  return null;
}

/**
 * Xuất bản hồ sơ thiệp cưới mới từ Trang Admin:
 * - Tự sinh đường dẫn riêng (slug) không trùng (tự nối ngày cưới hoặc số nếu trùng tên cặp đôi).
 * - Tự sinh mã PIN bảo mật 6 chữ số ngẫu nhiên.
 * - Kiểm soát hạn mức ảnh cưới theo gói 199k / 399k và lưu thứ tự ảnh bìa / ảnh giữa.
 */
export async function POST(request: NextRequest) {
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

  const parsed = adminCreateWeddingPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin khởi tạo thiệp chưa đầy đủ.' },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.music_config !== undefined && data.music_config !== null) {
    const musicCheck = musicConfigSchema.safeParse(data.music_config);
    if (!musicCheck.success) {
      return NextResponse.json(
        { error: musicCheck.error.issues[0]?.message || 'Cấu hình nhạc nền không hợp lệ.' },
        { status: 400 },
      );
    }
  }

  const resolvedCreateMusicConfig = normalizeMusicConfig(
    data.music_config !== undefined && data.music_config !== null
      ? data.music_config
      : data.music_url === undefined
        ? {
          music_url: DEFAULT_WEDDING_MUSIC_TRACK.url,
          music_title: data.music_title || DEFAULT_WEDDING_MUSIC_TRACK.title,
        }
        : {
          music_url: data.music_url,
          music_title: data.music_title,
        },
  );
  const hasCreateMusicEnabled =
    resolvedCreateMusicConfig.mode !== 'none' && Boolean(resolvedCreateMusicConfig.url);
  const albumLimitCheck = validateAlbumCountForPackage(data.package_type, data.album_urls.length);
  if (!albumLimitCheck.valid) {
    return NextResponse.json({ error: albumLimitCheck.error }, { status: 400 });
  }

  const normalizedAlbum: AlbumPhoto[] = [...data.album_urls]
    .sort((a, b) => a.order - b.order)
    .map((photo, index) => ({
      url: photo.url || photo.full_url || photo.thumb_url,
      thumb_url: photo.thumb_url || photo.url || photo.full_url,
      full_url: photo.full_url || photo.url || photo.thumb_url,
      caption: photo.caption || null,
      order: index,
      type: photo.type ?? (index === 0 ? 'cover' : 'gallery'),
    }));

  const coverPhoto =
    normalizedAlbum.find((item) => item.type === 'cover') ?? normalizedAlbum[0] ?? null;
  const coverImageUrl = coverPhoto?.full_url || coverPhoto?.url || '/assets/weddings/phuong-huan/cover.svg';

  const bankInfo: WeddingBankInfo = [];
  if (data.groom_bank_name && data.groom_account_number && data.groom_account_holder) {
    bankInfo.push({
      side: 'groom',
      bank_name: data.groom_bank_name,
      account_number: data.groom_account_number,
      account_holder: data.groom_account_holder,
      qr_image_url: toOptionalUrl(data.groom_qr_url),
    });
  }
  if (data.bride_bank_name && data.bride_account_number && data.bride_account_holder) {
    bankInfo.push({
      side: 'bride',
      bank_name: data.bride_bank_name,
      account_number: data.bride_account_number,
      account_holder: data.bride_account_holder,
      qr_image_url: toOptionalUrl(data.bride_qr_url),
    });
  }

  const resolvedBasicSide: 'groom' | 'bride' =
    data.basic_invite_side === 'bride' ? 'bride' : 'groom';

  const generatedPasscode = generateSixDigitPasscode();

  let existingSlugs: string[] = listMockWeddingSlugs();
  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: slugRows } = await client.from('weddings').select('slug');
      if (Array.isArray(slugRows)) {
        existingSlugs = slugRows.map((row) => row.slug);
      }
    } catch {
      // Dùng danh sách cục bộ
    }
  }

  const customerName = data.customer_name?.trim() || '';
  const customerPhone = data.customer_phone?.trim() || '';

  const resolvedGroomFullName =
    (data.groom_full_name && data.groom_full_name.length >= 2 ? data.groom_full_name : '') ||
    (customerName.length >= 2 ? customerName : 'Chú rể (Đang cập nhật)');
  const resolvedGroomShortName =
    (data.groom_short_name && data.groom_short_name.length >= 1 ? data.groom_short_name : '') ||
    (customerName
      ? customerName.split(/\s+/).slice(-2).join(' ')
      : 'Chú rể');
  const resolvedBrideFullName =
    (data.bride_full_name && data.bride_full_name.length >= 2 ? data.bride_full_name : '') ||
    'Cô dâu (Đang cập nhật)';
  const resolvedBrideShortName =
    (data.bride_short_name && data.bride_short_name.length >= 1 ? data.bride_short_name : '') ||
    'Cô dâu';

  const resolvedGroomSolarDate =
    data.groom_solar_date && data.groom_solar_date.length >= 4 ? data.groom_solar_date : '2026-12-20';
  const resolvedGroomLunarDate =
    data.groom_lunar_date && data.groom_lunar_date.length >= 4
      ? data.groom_lunar_date
      : 'Đang cập nhật ngày âm lịch';
  const resolvedGroomTimeRange =
    data.groom_time_range && data.groom_time_range.length >= 2 ? data.groom_time_range : '11:00 - 13:30';
  const resolvedGroomVenueName =
    data.groom_venue_name && data.groom_venue_name.length >= 2
      ? data.groom_venue_name
      : 'Đang cập nhật địa điểm';
  const resolvedGroomAddress =
    data.groom_address && data.groom_address.length >= 4
      ? data.groom_address
      : 'Đang cập nhật địa chỉ';

  const resolvedBrideSolarDate =
    data.bride_solar_date && data.bride_solar_date.length >= 4 ? data.bride_solar_date : '2026-12-20';
  const resolvedBrideLunarDate =
    data.bride_lunar_date && data.bride_lunar_date.length >= 4
      ? data.bride_lunar_date
      : 'Đang cập nhật ngày âm lịch';
  const resolvedBrideTimeRange =
    data.bride_time_range && data.bride_time_range.length >= 2 ? data.bride_time_range : '09:00 - 11:00';
  const resolvedBrideVenueName =
    data.bride_venue_name && data.bride_venue_name.length >= 2
      ? data.bride_venue_name
      : 'Đang cập nhật địa điểm';
  const resolvedBrideAddress =
    data.bride_address && data.bride_address.length >= 4
      ? data.bride_address
      : 'Đang cập nhật địa chỉ';

  const uniqueSlug = generateUniqueWeddingSlug(
    resolvedGroomShortName,
    resolvedBrideShortName,
    resolvedGroomSolarDate,
    existingSlugs,
  );

  const weddingInput: CreateWeddingInput = {
    slug: uniqueSlug,
    template_id: data.template_id,
    package_type: data.package_type,
    passcode: generatedPasscode,
    is_active: true,
    status: 'published',
    groom_info: {
      full_name: resolvedGroomFullName,
      short_name: resolvedGroomShortName,
      father_name: data.groom_father_name || null,
      mother_name: data.groom_mother_name || null,
      family_address: data.groom_family_address || null,
    },
    bride_info: {
      full_name: resolvedBrideFullName,
      short_name: resolvedBrideShortName,
      father_name: data.bride_father_name || null,
      mother_name: data.bride_mother_name || null,
      family_address: data.bride_family_address || null,
    },
    groom_event: {
      ceremony_name: data.groom_ceremony_name?.trim() || 'Lễ Thành Hôn (Nhà Trai)',
      solar_date: resolvedGroomSolarDate,
      lunar_date: resolvedGroomLunarDate,
      time_range: resolvedGroomTimeRange,
      venue_name: resolvedGroomVenueName,
      address: resolvedGroomAddress,
      address_text: resolvedGroomAddress,
      map_url: /^https?:\/\/.+/i.test(data.groom_map_url || '') ? data.groom_map_url! : null,
    },
    bride_event: {
      ceremony_name: data.bride_ceremony_name?.trim() || 'Lễ Vu Quy (Nhà Gái)',
      solar_date: resolvedBrideSolarDate,
      lunar_date: resolvedBrideLunarDate,
      time_range: resolvedBrideTimeRange,
      venue_name: resolvedBrideVenueName,
      address: resolvedBrideAddress,
      address_text: resolvedBrideAddress,
      map_url: /^https?:\/\/.+/i.test(data.bride_map_url || '') ? data.bride_map_url! : null,
    },
    cover_image_url: /^https?:\/\/.+/i.test(coverImageUrl) ? coverImageUrl : null,
    og_image_url: sanitizeMediaPathOrUrl(data.og_image_url),
    album_urls: normalizedAlbum,
    timeline: data.timeline ?? [],
    music_url: resolvedCreateMusicConfig.url,
    music_title: resolvedCreateMusicConfig.title || null,
    bank_info: bankInfo,
    custom_config: {
      customer_name: customerName || null,
      customer_phone: customerPhone || null,
      custom_design_idea: data.custom_design_idea?.trim() || null,
      ...(data.package_type === 'vip' ? { package_tier_override: 'vip' as const } : {}),
      ...(data.package_type === 'basic' ? { basic_invite_side: resolvedBasicSide } : {}),
      video_url:
        data.package_type === 'vip' ? sanitizeMediaPathOrUrl(data.video_url) : null,
      video_title: data.package_type === 'vip' ? data.video_title?.trim() || null : null,
      video_duration_seconds:
        data.package_type === 'vip' && typeof data.video_duration_seconds === 'number'
          ? data.video_duration_seconds
          : null,
      invitation_quote: data.invitation_quote?.trim() || null,
      ...(data.dresscode ? { dresscode: data.dresscode } : {}),
      ...(data.copy_overrides ? { copy_overrides: data.copy_overrides } : {}),
      countdown_target_side: data.package_type === 'basic' ? resolvedBasicSide : 'groom',
      show_countdown: data.section_toggles?.show_countdown ?? true,
      show_album: data.section_toggles?.show_album ?? true,
      show_dresscode: data.section_toggles?.show_dresscode ?? true,
      show_love_story: data.section_toggles?.show_love_story ?? true,
      show_timeline: data.section_toggles?.show_timeline ?? true,
      show_bank_info: data.section_toggles?.show_bank_info ?? true,
      show_rsvp: data.section_toggles?.show_rsvp ?? true,
      show_music: hasCreateMusicEnabled,
      autoplay_music: resolvedCreateMusicConfig.autoplayOnOpen,
      music_config: resolvedCreateMusicConfig,
      show_map: data.section_toggles?.show_map ?? true,
    },
  };

  let templateConfigSnapshot = buildTemplateConfigSnapshot(getMockTemplateById(data.template_id));

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const templateRepo = new TemplateRepository(client);
      const tplRes = await templateRepo.getTemplateById(data.template_id);
      if (tplRes.data) {
        templateConfigSnapshot = buildTemplateConfigSnapshot(tplRes.data);
      }

      const repo = new WeddingRepository(client);
      const saved = await repo.createWedding({
        ...weddingInput,
        template_config_snapshot: templateConfigSnapshot,
      });
      if (saved.error || !saved.data) {
        if (
          process.env.NODE_ENV !== 'production' &&
          saved.error &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(saved.error)
        ) {
          // Chuyển sang kho cục bộ trong môi trường phát triển khi mạng tạm thời không chạm được Supabase
        } else {
          return NextResponse.json(
            { error: saved.error || 'Không thể xuất bản hồ sơ đám cưới.' },
            { status: 400 },
          );
        }
      } else {
        revalidateWeddingCache({ slug: saved.data.slug, weddingId: saved.data.id });
        await recordAdminAuditEvent({
          request,
          action: 'wedding_create',
          targetType: 'wedding',
          targetId: saved.data.id,
          summary: `Tạo mới thiệp cưới "${saved.data.slug}".`,
        });

        return NextResponse.json(
          {
            wedding: saved.data,
            slug: saved.data.slug,
            passcode: generatedPasscode,
            wedding_url: `/${saved.data.slug}`,
          },
          { status: 201 },
        );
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
          {
            error:
              'Chưa lưu được hồ sơ thiệp lên Supabase. Vui lòng kiểm tra cấu trúc lưu trữ Supabase đã được khởi tạo chưa.',
          },
          { status: 500 },
        );
      }
    }
  }

  // Ở môi trường cục bộ, giữ nguyên cả ảnh nội bộ (/uploads/...) làm ảnh bìa & nhạc nền mặc định
  const localRecord = createMockWeddingRecord({
    ...weddingInput,
    template_config_snapshot: templateConfigSnapshot,
    package_type: data.package_type,
    cover_image_url: coverImageUrl,
    music_url: resolvedCreateMusicConfig.url,
  });

  await recordAdminAuditEvent({
    request,
    action: 'wedding_create',
    targetType: 'wedding',
    targetId: localRecord.id,
    summary: `Tạo mới thiệp cưới "${localRecord.slug}".`,
  });

  return NextResponse.json(
    {
      wedding: localRecord,
      slug: localRecord.slug,
      passcode: generatedPasscode,
      wedding_url: `/${localRecord.slug}`,
    },
    { status: 201 },
  );
}

/**
 * Bật/tắt nhanh trạng thái hiển thị hoặc gắn/đổi gói dịch vụ, nhạc nền & video <30s cho thiệp đã xuất bản (chỉ Admin).
 */
export async function PATCH(request: NextRequest) {
  return handleAdminPatchWeddingRequest(request);
}

const cleanupFolderSchema = z.object({
  action: z.literal('cleanup_storage').optional(),
  slug: z.string().trim().min(1),
});

const deleteWeddingRecordSchema = z.object({
  action: z.literal('delete_wedding'),
  id: z.string().trim().min(1),
  slug: z.string().trim().optional(),
});

/**
 * Xử lý xóa vĩnh viễn hồ sơ thiệp cưới hoặc dọn sạch thư mục ảnh/nhạc trên kho lưu trữ (chỉ Admin).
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
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const deleteParsed = deleteWeddingRecordSchema.safeParse(rawBody);
  if (deleteParsed.success) {
    const { id, slug: fallbackSlug } = deleteParsed.data;
    let deletedSlug = fallbackSlug?.trim() || '';
    let collectedUrls: string[] = [];

    if (hasAdminSupabase()) {
      try {
        const client = createSupabaseAdminClient();
        const repo = new WeddingRepository(client);
        const delRes = await repo.deleteWedding(id);
        if (delRes.error || !delRes.data) {
          const isOfflineFallback =
            process.env.NODE_ENV !== 'production' &&
            Boolean(delRes.error && /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(delRes.error));
          if (!isOfflineFallback) {
            return NextResponse.json(
              { error: delRes.error || 'Không thể xóa thiệp cưới.' },
              { status: delRes.error?.includes('Không tìm thấy') ? 404 : 400 },
            );
          }
        } else {
          deletedSlug = delRes.data.slug;
          collectedUrls = collectWeddingMediaUrls(
            delRes.data.cover_image_url,
            delRes.data.album_urls,
            delRes.data.og_image_url,
            delRes.data.custom_config?.video_url,
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (
          !(
            process.env.NODE_ENV !== 'production' &&
            /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
          )
        ) {
          return NextResponse.json({ error: 'Không thể xóa thiệp cưới lúc này.' }, { status: 500 });
        }
      }
    }

    const removedMock = deleteMockWedding(id);
    if (removedMock) {
      deletedSlug = deletedSlug || removedMock.slug;
      if (collectedUrls.length === 0) {
        collectedUrls = collectWeddingMediaUrls(
          removedMock.cover_image_url,
          removedMock.album_urls,
          removedMock.og_image_url,
          removedMock.custom_config?.video_url,
        );
      }
    }

    if (!deletedSlug && collectedUrls.length === 0 && !removedMock && !hasAdminSupabase()) {
      return NextResponse.json({ error: 'Không tìm thấy thiệp cưới cần xóa.' }, { status: 404 });
    }

    let deletedFiles = 0;
    if (collectedUrls.length > 0) {
      deletedFiles += await cleanupRemovedWeddingMedia(collectedUrls, []);
    }
    if (deletedSlug) {
      deletedFiles += await cleanupWeddingStorageFolder(deletedSlug);
    }

    revalidateWeddingCache({ slug: deletedSlug || null, weddingId: id });
    await recordAdminAuditEvent({
      request,
      action: 'wedding_delete',
      targetType: 'wedding',
      targetId: id,
      summary: `Xóa thiệp cưới "${deletedSlug || id}".`,
    });
    return NextResponse.json({
      deleted: true,
      id,
      slug: deletedSlug,
      deleted_files: deletedFiles,
    });
  }

  const parsed = cleanupFolderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thiếu thông tin thiệp cần xử lý.' }, { status: 400 });
  }

  const deletedFiles = await cleanupWeddingStorageFolder(parsed.data.slug);
  await recordAdminAuditEvent({
    request,
    action: 'wedding_storage_cleanup',
    targetType: 'wedding_storage',
    targetId: parsed.data.slug,
    summary: `Dọn tệp lưu trữ của thiệp "${parsed.data.slug}" (${deletedFiles} tệp).`,
  });
  return NextResponse.json({
    slug: parsed.data.slug,
    deleted_files: deletedFiles,
  });
}
