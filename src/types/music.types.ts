/**
 * Định nghĩa cấu trúc cấu hình âm thanh đồng bộ cho toàn bộ nền tảng thiệp cưới.
 * Hỗ trợ lưu trữ trực tiếp trong templates.config và weddings.couple_data (hoặc custom_config)
 * mà không cần thêm cột dư thừa vào cơ sở dữ liệu.
 */

export const MUSIC_TRACK_MOOD_TAGS = [
  'romantic',
  'traditional',
  'modern',
  'cheerful',
  'instrumental',
] as const;

export type MusicMode = 'none' | 'library' | 'custom';

export interface MusicConfig {
  /**
   * Chế độ âm thanh:
   * - 'none': Không sử dụng nhạc nền
   * - 'library': Chọn từ Kho nhạc cưới dùng chung của hệ thống
   * - 'custom': Tải tệp nhạc riêng của từng đám cưới
   */
  mode: MusicMode;

  /** Mã bài hát trong kho dùng chung (chỉ áp dụng khi mode === 'library') */
  trackId: string | null;

  /**
   * Đường dẫn tương đối trên Supabase Storage
   * - Nhạc kho: music/library/<track-id>.mp3
   * - Nhạc riêng: music/weddings/<wedding-slug>/<timestamp>.mp3
   * Dùng để dọn dẹp hoặc xóa tệp cũ an toàn khi khách đổi nhạc
   */
  storagePath: string | null;

  /** Liên kết công khai (Public URL) từ Supabase Storage hoặc đường dẫn nội bộ */
  url: string | null;

  /** Tên bài hát hiển thị trên thanh phát nhạc */
  title: string;

  /** Tên nghệ sĩ hoặc tác giả */
  artist: string;

  /** Mốc thời gian bắt đầu phát nhạc tính bằng giây (mặc định 0) */
  startTime: number;

  /**
   * Mốc thời gian kết thúc vòng lặp tính bằng giây
   * Để null nếu muốn phát hết toàn bộ bài hát
   */
  endTime: number | null;

  /** Tự động phát nhạc ngay khi khách nhấn mở phong bì thiệp (mặc định true) */
  autoplayOnOpen: boolean;

  /** Tự động lặp lại bản nhạc khi phát hết (mặc định true) */
  loop: boolean;
}

/**
 * Cấu hình nhạc mặc định khi tạo mới hoặc khi tắt nhạc
 */
export const DEFAULT_NONE_MUSIC_CONFIG: MusicConfig = {
  mode: 'none',
  trackId: null,
  storagePath: null,
  url: null,
  title: '',
  artist: '',
  startTime: 0,
  endTime: null,
  autoplayOnOpen: false,
  loop: true,
};
