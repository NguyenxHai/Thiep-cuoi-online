import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { MusicTrackRepository } from '@/repositories/music-track.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateMusicLibraryCache } from '@/services/cache-revalidation';
import { attachPublicUrlToTrack, handleDeleteMusicTrack } from '@/services/wedding-music.service';

const updateMusicTrackSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  artist: z.string().trim().max(100).nullable().optional(),
  mood_tag: z.enum(['romantic', 'traditional', 'modern', 'cheerful', 'instrumental']).optional(),
  duration_seconds: z.number().int().min(1).nullable().optional(),
  default_start_time: z.number().int().min(0).optional(),
  status: z.enum(['active', 'archived']).optional(),
  sort_order: z.number().int().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/music/[id]
 * Lấy chi tiết một bài hát
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: 'Mã bài hát không hợp lệ' }, { status: 400 });
  }

  try {
    const client = createSupabaseAdminClient();
    const repo = new MusicTrackRepository(client);

    const { data, error } = await repo.getTrackById(id);
    if (error || !data) {
      return NextResponse.json({ error: error || 'Không tìm thấy bài hát' }, { status: 404 });
    }

    return NextResponse.json({ track: attachPublicUrlToTrack(client, data) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi truy xuất bài hát' },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/admin/music/[id]
 * Cập nhật tiêu đề, ca sĩ, phân loại giai điệu, mốc phát mặc định và thứ tự hiển thị
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: 'Mã bài hát không hợp lệ' }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu yêu cầu không hợp lệ.' }, { status: 400 });
  }

  const parsed = updateMusicTrackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin cập nhật không hợp lệ.' },
      { status: 400 },
    );
  }

  try {
    const client = createSupabaseAdminClient();
    const repo = new MusicTrackRepository(client);

    const { data, error } = await repo.updateTrack(id, parsed.data);
    if (error || !data) {
      return NextResponse.json({ error: error || 'Chưa thể cập nhật bài hát' }, { status: 400 });
    }

    revalidateMusicLibraryCache();
    await recordAdminAuditEvent({
      request,
      action: 'music_update',
      targetType: 'music_track',
      targetId: data.id,
      summary: `Cập nhật bài hát "${data.title}".`,
    });
    return NextResponse.json({ track: attachPublicUrlToTrack(client, data) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi hệ thống khi cập nhật bài hát.' },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/admin/music/[id]
 * Xử lý xóa an toàn:
 * - Nếu đang dùng ở mẫu hoặc thiệp cưới -> chuyển sang status = 'archived' để bảo toàn thiệp cũ.
 * - Nếu không có thiệp nào dùng -> xóa hẳn bản ghi DB và xóa file trên Storage.
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: 'Mã bài hát không hợp lệ' }, { status: 400 });
  }

  try {
    const client = createSupabaseAdminClient();
    const result = await handleDeleteMusicTrack(client, id);

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    revalidateMusicLibraryCache();
    await recordAdminAuditEvent({
      request,
      action: 'music_delete',
      targetType: 'music_track',
      targetId: id,
      summary: `Xóa/lưu trữ bài hát "${id}" (${result.action}).`,
    });
    return NextResponse.json({
      success: true,
      action: result.action,
      message: result.message,
      usageCount: result.usageCount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi hệ thống khi xử lý xóa bài hát.' },
      { status: 500 },
    );
  }
}
