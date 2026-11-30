import { getSupabaseStorageBucket, isSupabaseStorageConfigured } from '../config/env.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import { WEDDING_MUSIC_LIBRARY, findMusicTrackByUrl } from '../config/wedding-music-library.js';
import { MusicTrackRepository } from '../repositories/music-track.repository.js';
import type { MusicTrackMoodTag, MusicTrackRecord } from '../types/database.types.js';
import type { MusicConfig } from '../types/music.types.js';
import type { WeddingCustomConfig } from '../types/wedding.types.js';
import { musicConfigSchema, normalizeMusicConfig } from '../validators/music.validator.js';
import {
  cleanupReplacedWeddingCustomMusic,
  MUSIC_LIBRARY_STORAGE_PREFIX,
} from '../storage/supabase-storage.service.js';

export { cleanupReplacedWeddingCustomMusic };

export interface AdminMusicTrackItem extends MusicTrackRecord {
  public_url: string;
}

const FALLBACK_TRACK_METADATA_BY_ID: Record<
  string,
  { id: string; artist: string; mood_tag: MusicTrackMoodTag; duration_seconds: number; file_size_bytes: number }
> = {
  'wedding-melody': {
    id: '22222222-2222-4222-8222-222222222201',
    artist: 'Đoàn nhạc thính phòng',
    mood_tag: 'romantic',
    duration_seconds: 185,
    file_size_bytes: 573440,
  },
  'beautiful-in-white': {
    id: '22222222-2222-4222-8222-222222222202',
    artist: 'Shane Filan (Piano Tribute)',
    mood_tag: 'romantic',
    duration_seconds: 215,
    file_size_bytes: 448512,
  },
  'a-thousand-years': {
    id: '22222222-2222-4222-8222-222222222203',
    artist: 'Christina Perri (Acoustic Ensemble)',
    mood_tag: 'romantic',
    duration_seconds: 260,
    file_size_bytes: 448512,
  },
  'canon-in-d': {
    id: '22222222-2222-4222-8222-222222222204',
    artist: 'Johann Pachelbel',
    mood_tag: 'instrumental',
    duration_seconds: 240,
    file_size_bytes: 448512,
  },
  'perfect-waltz': {
    id: '22222222-2222-4222-8222-222222222205',
    artist: 'Ed Sheeran (Piano Waltz)',
    mood_tag: 'romantic',
    duration_seconds: 230,
    file_size_bytes: 448512,
  },
  'marry-you': {
    id: '22222222-2222-4222-8222-222222222206',
    artist: 'Bruno Mars (Music Box)',
    mood_tag: 'cheerful',
    duration_seconds: 210,
    file_size_bytes: 448512,
  },
  'i-do-ballad': {
    id: '22222222-2222-4222-8222-222222222207',
    artist: '911 (Music Box Cover)',
    mood_tag: 'romantic',
    duration_seconds: 195,
    file_size_bytes: 448512,
  },
  'ngay-dau-tien': {
    id: '22222222-2222-4222-8222-222222222208',
    artist: 'Đức Phúc (Acoustic Chime)',
    mood_tag: 'modern',
    duration_seconds: 205,
    file_size_bytes: 448512,
  },
  'hon-ca-yeu': {
    id: '22222222-2222-4222-8222-222222222209',
    artist: 'Đức Phúc (Solo Piano)',
    mood_tag: 'romantic',
    duration_seconds: 220,
    file_size_bytes: 448512,
  },
  'giai-dieu-moc-mac': {
    id: '22222222-2222-4222-8222-222222222210',
    artist: 'Acoustic Strings',
    mood_tag: 'instrumental',
    duration_seconds: 175,
    file_size_bytes: 448512,
  },
  'tram-nam-hanh-phuc': {
    id: '22222222-2222-4222-8222-222222222211',
    artist: 'Nhạc lễ truyền thống',
    mood_tag: 'traditional',
    duration_seconds: 200,
    file_size_bytes: 448512,
  },
  'sunset-vows': {
    id: '22222222-2222-4222-8222-222222222212',
    artist: 'Lo-fi Wedding Studio',
    mood_tag: 'modern',
    duration_seconds: 190,
    file_size_bytes: 448512,
  },
};

/**
 * Danh sách bản nhạc mặc định an toàn khi kho lưu trữ đám mây chưa khởi tạo bảng dữ liệu.
 */
export function listFallbackMusicTracks(): AdminMusicTrackItem[] {
  return WEDDING_MUSIC_LIBRARY.map((track, index) => {
    const meta = FALLBACK_TRACK_METADATA_BY_ID[track.id];
    return {
      id: meta?.id ?? `fallback-${track.id}`,
      title: track.title,
      artist: meta?.artist ?? null,
      mood_tag: meta?.mood_tag ?? 'romantic',
      storage_path: track.url,
      duration_seconds: meta?.duration_seconds ?? 180,
      default_start_time: 0,
      file_size_bytes: meta?.file_size_bytes ?? null,
      status: 'active',
      sort_order: index + 1,
      created_at: '2026-01-01T00:00:00.000Z',
      public_url: track.url,
    };
  });
}

export function isMusicTableUnavailableError(errorMessage?: string | null): boolean {
  if (!errorMessage) return false;
  return /music_tracks|schema cache|does not exist|fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(
    errorMessage,
  );
}

/**
 * Chuẩn hóa đồng bộ cấu hình nhạc từ thao tác chỉnh sửa ở Cổng khách hàng và trả kèm storagePath cũ để dọn dẹp an toàn.
 */
export function resolvePortalUpdatedMusicState(params: {
  existingMusicUrl?: string | null;
  existingMusicTitle?: string | null;
  existingCustomConfig?: WeddingCustomConfig;
  incomingMusicUrl?: string | null;
  incomingMusicTitle?: string | null;
  incomingCustomConfig?: WeddingCustomConfig;
}): {
  oldStoragePath: string | null;
  nextMusicConfig: MusicConfig;
  musicUrl: string | null;
  musicTitle: string | null;
  showMusic: boolean;
  autoplayMusic: boolean;
} {
  const existingNormalized = normalizeMusicConfig(
    params.existingCustomConfig?.music_config ?? {
      music_url: params.existingMusicUrl,
      music_title: params.existingMusicTitle,
      show_music: params.existingCustomConfig?.show_music,
      autoplay_music: params.existingCustomConfig?.autoplay_music,
    },
  );

  let nextMusicConfig = existingNormalized;
  if (params.incomingCustomConfig?.music_config) {
    nextMusicConfig = normalizeMusicConfig(params.incomingCustomConfig.music_config);
  } else if (params.incomingMusicUrl !== undefined || params.incomingMusicTitle !== undefined) {
    nextMusicConfig = normalizeMusicConfig({
      music_url:
        params.incomingMusicUrl !== undefined ? params.incomingMusicUrl : params.existingMusicUrl,
      music_title:
        params.incomingMusicTitle !== undefined
          ? params.incomingMusicTitle
          : params.existingMusicTitle,
      show_music: params.incomingCustomConfig?.show_music ?? params.existingCustomConfig?.show_music,
      autoplay_music:
        params.incomingCustomConfig?.autoplay_music ?? params.existingCustomConfig?.autoplay_music,
    });
  }

  const showMusic = nextMusicConfig.mode !== 'none' && Boolean(nextMusicConfig.url);
  return {
    oldStoragePath: existingNormalized.storagePath,
    nextMusicConfig,
    musicUrl: nextMusicConfig.url,
    musicTitle: nextMusicConfig.title || null,
    showMusic,
    autoplayMusic: nextMusicConfig.autoplayOnOpen,
  };
}

export interface PortalMusicAuthorizationSuccess {
  allowed: true;
  oldStoragePath: string | null;
  nextMusicConfig: MusicConfig;
  musicUrl: string | null;
  musicTitle: string | null;
  showMusic: boolean;
  autoplayMusic: boolean;
}

export interface PortalMusicAuthorizationDenied {
  allowed: false;
  status: 400 | 403;
  error: string;
}

export type PortalMusicAuthorizationResult =
  | PortalMusicAuthorizationSuccess
  | PortalMusicAuthorizationDenied;

/**
 * Kiểm duyệt phân quyền cập nhật nhạc nền từ Cổng khách hàng (/quan-ly):
 * - Chặn tuyệt đối mọi yêu cầu gắn URL ngoài hoặc chế độ tải nhạc riêng mới từ khách hàng (403).
 * - Chỉ cho phép chọn bài hợp lệ trong kho dùng chung, tắt nhạc hoặc cắt/chỉnh phát lại bài nhạc sẵn có trên thiệp.
 */
export async function authorizeAndResolvePortalMusicState(params: {
  existingMusicUrl?: string | null;
  existingMusicTitle?: string | null;
  existingCustomConfig?: WeddingCustomConfig;
  incomingMusicUrl?: string | null;
  incomingMusicTitle?: string | null;
  incomingCustomConfig?: WeddingCustomConfig;
  client?: TypedSupabaseClient;
}): Promise<PortalMusicAuthorizationResult> {
  if (params.incomingCustomConfig?.music_config !== undefined) {
    const schemaCheck = musicConfigSchema.safeParse(params.incomingCustomConfig.music_config);
    if (!schemaCheck.success) {
      return {
        allowed: false,
        status: 400,
        error: schemaCheck.error.issues[0]?.message || 'Cấu hình nhạc nền không hợp lệ.',
      };
    }
  }

  const resolved = resolvePortalUpdatedMusicState(params);
  const existingNormalized = normalizeMusicConfig(
    params.existingCustomConfig?.music_config ?? {
      music_url: params.existingMusicUrl,
      music_title: params.existingMusicTitle,
      show_music: params.existingCustomConfig?.show_music,
      autoplay_music: params.existingCustomConfig?.autoplay_music,
    },
  );
  const next = resolved.nextMusicConfig;

  if (next.mode === 'none') {
    return { allowed: true, ...resolved };
  }

  if (next.mode === 'custom') {
    const matchesExistingCustomTrack =
      existingNormalized.mode === 'custom' &&
      Boolean(existingNormalized.url) &&
      next.url === existingNormalized.url &&
      (next.storagePath ?? null) === (existingNormalized.storagePath ?? null);

    if (!matchesExistingCustomTrack) {
      return {
        allowed: false,
        status: 403,
        error:
          'Khách hàng không có quyền tải hoặc gắn tệp nhạc riêng ngoài kho. Vui lòng chọn bài hát từ kho nhạc dùng chung.',
      };
    }

    return {
      allowed: true,
      ...resolved,
      nextMusicConfig: {
        ...next,
        url: existingNormalized.url,
        storagePath: existingNormalized.storagePath,
      },
      musicUrl: existingNormalized.url,
    };
  }

  // Trường hợp mode === 'library': xác minh bài hát thuộc kho dùng chung hoặc đúng bài đã lưu trên thiệp cũ
  if (!next.url) {
    return {
      allowed: false,
      status: 400,
      error: 'Vui lòng chọn một bài hát hợp lệ trong kho nhạc dùng chung.',
    };
  }

  const matchesExistingLibraryTrack =
    existingNormalized.mode === 'library' &&
    next.url === existingNormalized.url &&
    (!next.trackId || next.trackId === existingNormalized.trackId);

  if (matchesExistingLibraryTrack) {
    return { allowed: true, ...resolved };
  }

  const fallbackMatched =
    listFallbackMusicTracks().some(
      (track) =>
        track.public_url === next.url &&
        (!next.trackId || next.trackId === track.id || next.trackId === track.storage_path),
    ) || Boolean(findMusicTrackByUrl(next.url));

  if (fallbackMatched) {
    return { allowed: true, ...resolved };
  }

  if (params.client) {
    try {
      const repo = new MusicTrackRepository(params.client);
      if (next.trackId) {
        const trackRes = await repo.getTrackById(next.trackId);
        if (trackRes.data) {
          const publicUrl = resolveMusicTrackPublicUrl(params.client, trackRes.data.storage_path);
          const isAllowedStatus =
            trackRes.data.status === 'active' || existingNormalized.trackId === trackRes.data.id;
          if (isAllowedStatus && publicUrl === next.url) {
            return {
              allowed: true,
              ...resolved,
              nextMusicConfig: {
                ...next,
                storagePath: trackRes.data.storage_path,
              },
            };
          }
        }
      } else {
        const listRes = await repo.listTracks({ status: 'active' });
        const matchedDb = listRes.data?.find(
          (item) => resolveMusicTrackPublicUrl(params.client!, item.storage_path) === next.url,
        );
        if (matchedDb) {
          return {
            allowed: true,
            ...resolved,
            nextMusicConfig: {
              ...next,
              trackId: matchedDb.id,
              storagePath: matchedDb.storage_path,
            },
          };
        }
      }
    } catch {
      // Nếu lỗi truy xuất bảng DB ngoài ý muốn, tiếp tục chặn theo mặc định an toàn
    }
  }

  return {
    allowed: false,
    status: 403,
    error:
      'Bản nhạc được chọn không nằm trong kho nhạc dùng chung của hệ thống. Vui lòng chọn lại trong danh sách kho nhạc.',
  };
}

/**
 * Tạo đường dẫn phát âm thanh công khai cho một bản ghi kho nhạc dùng chung.
 */
export function resolveMusicTrackPublicUrl(
  client: TypedSupabaseClient,
  storagePath: string,
): string {
  const cleanPath = storagePath.trim().replace(/^\/+/, '');
  if (!cleanPath) {
    return '';
  }
  if (/^https?:\/\//i.test(cleanPath)) {
    return cleanPath;
  }
  if (isSupabaseStorageConfigured()) {
    const bucketName = getSupabaseStorageBucket();
    const { data } = client.storage.from(bucketName).getPublicUrl(cleanPath);
    if (data?.publicUrl) {
      return data.publicUrl;
    }
  }
  return `/api/media/local/${cleanPath}`;
}

export function attachPublicUrlToTrack(
  client: TypedSupabaseClient,
  track: MusicTrackRecord,
): AdminMusicTrackItem {
  return {
    ...track,
    public_url: resolveMusicTrackPublicUrl(client, track.storage_path),
  };
}

export interface DeleteTrackResult {
  action: 'archived' | 'deleted';
  success: boolean;
  message: string;
  usageCount?: number;
}

/**
 * Xử lý vòng đời xóa bản nhạc trong kho dùng chung:
 * - Nếu có bất kỳ mẫu thiệp hoặc đám cưới nào đang sử dụng bài hát -> tự động chuyển status = 'archived' để bảo toàn thiệp khách cũ.
 * - Nếu hoàn toàn không có thiệp nào sử dụng -> xóa bản ghi cơ sở dữ liệu và dọn dẹp tệp trên Supabase Storage.
 */
export async function handleDeleteMusicTrack(
  client: TypedSupabaseClient,
  trackId: string,
): Promise<DeleteTrackResult> {
  const repo = new MusicTrackRepository(client);

  const { data: track, error: getErr } = await repo.getTrackById(trackId);
  if (getErr || !track) {
    return {
      action: 'archived',
      success: false,
      message: getErr || 'Không tìm thấy thông tin bài hát cần xử lý.',
    };
  }

  // 1. Kiểm tra mức độ sử dụng thực tế
  const usage = await repo.countTrackUsage(track.id, track.storage_path);

  if (usage.total > 0) {
    // Tự động chuyển sang archived, giữ nguyên file trên Storage
    const updateRes = await repo.updateTrack(track.id, { status: 'archived' });
    if (updateRes.error) {
      return {
        action: 'archived',
        success: false,
        message: updateRes.error,
        usageCount: usage.total,
      };
    }

    return {
      action: 'archived',
      success: true,
      message: `Bài hát đang được sử dụng trong ${usage.total} mẫu/thiệp cưới nên đã được chuyển sang chế độ lưu trữ an toàn nhằm bảo toàn âm thanh cho các thiệp đã phát hành.`,
      usageCount: usage.total,
    };
  }

  // 2. Không có thiệp nào sử dụng -> Xóa bản ghi DB rồi xóa file Storage
  const deleteDbRes = await repo.deleteTrack(track.id);
  if (!deleteDbRes.success) {
    return {
      action: 'deleted',
      success: false,
      message: deleteDbRes.error || 'Chưa thể xóa bản ghi bài hát khỏi hệ thống.',
    };
  }

  // Xóa tệp tương ứng trên Supabase Storage nếu đường dẫn hợp lệ
  if (
    isSupabaseStorageConfigured() &&
    track.storage_path &&
    track.storage_path.startsWith(MUSIC_LIBRARY_STORAGE_PREFIX)
  ) {
    try {
      const bucketName = getSupabaseStorageBucket();
      await client.storage.from(bucketName).remove([track.storage_path]);
    } catch {
      // Bỏ qua lỗi xóa tệp vật lý khi bản ghi DB đã được dọn
    }
  }

  return {
    action: 'deleted',
    success: true,
    message: 'Đã xóa hoàn toàn bài hát khỏi danh mục và giải phóng dung lượng trên bộ nhớ lưu trữ.',
  };
}
