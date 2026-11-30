import { redirect } from 'next/navigation';
import { AdminMusicClient } from '@/components/admin/AdminMusicClient';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { isSupabaseStorageConfigured } from '@/config/env';
import { MusicTrackRepository } from '@/repositories/music-track.repository';
import { isAdminAuthenticated } from '@/security/admin-session';
import {
  attachPublicUrlToTrack,
  type AdminMusicTrackItem,
} from '@/services/wedding-music.service';

export const dynamic = 'force-dynamic';

/**
 * Trang quản lý Kho nhạc cưới dùng chung (/admin/music).
 */
export default async function AdminMusicPage() {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin');
  }

  let initialTracks: AdminMusicTrackItem[] = [];
  let initialSchemaReady = true;
  let initialLoadError: string | null = null;

  if (!isSupabaseStorageConfigured()) {
    initialSchemaReady = false;
    initialLoadError = 'Hệ thống lưu trữ trực tuyến chưa được kết nối.';
  } else {
    try {
      const client = createSupabaseAdminClient();
      const repo = new MusicTrackRepository(client);
      const { data, error } = await repo.listTracks();

      if (error) {
        if (/music_tracks|schema cache|does not exist/i.test(error)) {
          initialSchemaReady = false;
        } else {
          initialLoadError = error;
        }
      } else {
        initialTracks = (data ?? []).map((track) => attachPublicUrlToTrack(client, track));
      }
    } catch (err) {
      initialLoadError =
        err instanceof Error ? err.message : 'Chưa thể tải dữ liệu kho nhạc.';
    }
  }

  return (
    <AdminMusicClient
      initialTracks={initialTracks}
      initialSchemaReady={initialSchemaReady}
      initialLoadError={initialLoadError}
    />
  );
}
