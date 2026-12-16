import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { MusicTrackRepository } from '@/repositories/music-track.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { revalidateMusicLibraryCache } from '@/services/cache-revalidation';
import { attachPublicUrlToTrack } from '@/services/wedding-music.service';

const createMusicTrackSchema = z.object({
  title: z.string().trim().min(1, 'Vui lòng nhập tiêu đề bài hát').max(120),
  artist: z.string().trim().max(100).optional().nullable(),
  mood_tag: z
    .enum(['romantic', 'traditional', 'modern', 'cheerful', 'instrumental'], {
      errorMap: () => ({ message: 'Nhóm nhạc phải thuộc giá trị hợp lệ hoặc để trống' }),
    })
    .optional()
    .nullable()
    .default(null),
  storage_path: z.string().trim().min(5, 'Đường dẫn tệp âm thanh không hợp lệ'),
  duration_seconds: z.number().int().min(1).optional().nullable(),
  default_start_time: z.number().int().min(0).default(0),
  file_size_bytes: z.number().int().min(1).optional().nullable(),
  status: z.enum(['active', 'archived']).default('active'),
  sort_order: z.number().int().default(0),
});

/**
 * GET /api/admin/music
 * Lấy danh sách các bài hát trong kho dùng chung (hỗ trợ lọc theo mood_tag và status)
 */
export async function GET(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const { searchParams } = new URL(request.url);
  const moodTag = searchParams.get('mood_tag');
  const statusParam = searchParams.get('status') as 'active' | 'archived' | null;

  try {
    const client = createSupabaseAdminClient();
    const repo = new MusicTrackRepository(client);

    const { data, error } = await repo.listTracks({
      mood_tag: moodTag,
      status: statusParam,
    });

    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const tracks = (data ?? []).map((track) => attachPublicUrlToTrack(client, track));
    return NextResponse.json({ tracks });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chưa thể tải danh sách bài hát' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/admin/music
 * Lưu mới một bản ghi bài hát vào Kho nhạc dùng chung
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
    return NextResponse.json({ error: 'Dữ liệu yêu cầu không hợp lệ.' }, { status: 400 });
  }

  const parsed = createMusicTrackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Thông tin bài hát không hợp lệ.' },
      { status: 400 },
    );
  }

  const trackData = parsed.data;

  try {
    const client = createSupabaseAdminClient();
    const repo = new MusicTrackRepository(client);

    const { data, error } = await repo.createTrack({
      title: trackData.title,
      artist: trackData.artist || null,
      mood_tag: trackData.mood_tag ?? null,
      storage_path: trackData.storage_path,
      duration_seconds: trackData.duration_seconds || null,
      default_start_time: trackData.default_start_time,
      file_size_bytes: trackData.file_size_bytes || null,
      status: trackData.status,
      sort_order: trackData.sort_order,
    });

    if (error || !data) {
      return NextResponse.json({ error: error || 'Chưa thể thêm bài hát vào kho.' }, { status: 400 });
    }

    revalidateMusicLibraryCache();
    await recordAdminAuditEvent({
      request,
      action: 'music_create',
      targetType: 'music_track',
      targetId: data.id,
      summary: `Thêm bài hát "${data.title}" vào kho nhạc.`,
    });
    return NextResponse.json({ track: attachPublicUrlToTrack(client, data) }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi hệ thống khi lưu bài hát.' },
      { status: 500 },
    );
  }
}
