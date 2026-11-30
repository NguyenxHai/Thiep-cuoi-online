import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { MusicTrackRepository } from '@/repositories/music-track.repository';
import {
  attachPublicUrlToTrack,
  type AdminMusicTrackItem,
} from '@/services/wedding-music.service';
import {
  isSupabaseConfigured,
  loadActiveMusicCatalogCached,
} from '@/services/wedding-data-loader';
import type { MusicTrackMoodTag } from '@/types/database.types';
import { MUSIC_TRACK_MOOD_TAGS } from '@/types/music.types';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'));
}

function isValidMoodTag(raw: string | null): raw is MusicTrackMoodTag {
  return Boolean(raw && (MUSIC_TRACK_MOOD_TAGS as readonly string[]).includes(raw));
}

function filterTracksByQueryAndMood(
  tracks: AdminMusicTrackItem[],
  mood: string | null,
  query: string,
): AdminMusicTrackItem[] {
  const normalizedQ = query.trim().toLowerCase();
  return tracks.filter((track) => {
    if (isValidMoodTag(mood) && track.mood_tag !== mood) {
      return false;
    }
    if (!normalizedQ) {
      return true;
    }
    const haystack = `${track.title} ${track.artist || ''}`.toLowerCase();
    return haystack.includes(normalizedQ);
  });
}

/**
 * GET /api/music?mood=...&q=...&includeTrackId=...
 * Cung cấp danh sách nhạc cưới đang hoạt động qua bộ nhớ đệm gắn thẻ music-tracks.
 * Nếu đơn cưới đang dùng một bài đã chuyển sang lưu trữ (archived), trả kèm ở archived_selected.
 */
export async function GET(request: NextRequest) {
  const mood = request.nextUrl.searchParams.get('mood');
  const q = request.nextUrl.searchParams.get('q') ?? '';
  const includeTrackId = request.nextUrl.searchParams.get('includeTrackId')?.trim() || '';

  try {
    const catalog = await loadActiveMusicCatalogCached();
    const filteredTracks = filterTracksByQueryAndMood(catalog.tracks, mood, q);

    let archivedSelected: AdminMusicTrackItem | null = null;
    if (
      includeTrackId &&
      catalog.source === 'supabase' &&
      hasAdminSupabase() &&
      !catalog.tracks.some((t) => t.id === includeTrackId)
    ) {
      try {
        const client = createSupabaseAdminClient();
        const repo = new MusicTrackRepository(client);
        const singleRes = await repo.getTrackById(includeTrackId);
        if (singleRes.data && singleRes.data.status === 'archived') {
          archivedSelected = attachPublicUrlToTrack(client, singleRes.data);
        }
      } catch {
        // Bỏ qua nếu không truy xuất được bản ghi lưu trữ
      }
    }

    return NextResponse.json({
      source: catalog.source,
      tracks: filteredTracks,
      archived_selected: archivedSelected,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi kết nối khi tải kho nhạc dùng chung.' },
      { status: 500 },
    );
  }
}
