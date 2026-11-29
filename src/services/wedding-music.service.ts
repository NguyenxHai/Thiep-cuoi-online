import { getSupabaseStorageBucket, isSupabaseStorageConfigured } from '../config/env.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import { MusicTrackRepository } from '../repositories/music-track.repository.js';
import {
  cleanupReplacedWeddingCustomMusic,
  MUSIC_LIBRARY_STORAGE_PREFIX,
} from '../storage/supabase-storage.service.js';

export { cleanupReplacedWeddingCustomMusic };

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
