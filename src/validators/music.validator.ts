import { z } from 'zod';
import {
  findMusicTrackByUrl,
  WEDDING_MUSIC_LIBRARY,
} from '../config/wedding-music-library.js';
import type { MusicConfig, MusicMode } from '../types/music.types.js';

/**
 * Hằng số kiểm duyệt tệp âm thanh tải lên theo tiêu chuẩn hệ thống
 */
export const MAX_CUSTOM_MUSIC_BYTES = 5 * 1024 * 1024; // 5 MB tối đa (giới hạn cứng)
export const RECOMMENDED_MAX_MUSIC_BYTES = 2.5 * 1024 * 1024; // 2.5 MB (ngưỡng cảnh báo vàng)
export const MIN_LOOP_DURATION_SECONDS = 5; // Khoảng cách tối thiểu giữa startTime và endTime

export const ALLOWED_AUDIO_MIME_TYPES = ['audio/mpeg', 'audio/mp3'] as const;
export const ALLOWED_AUDIO_EXTENSIONS = ['.mp3'] as const;

export interface MusicFileValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
  fileSizeBytes?: number;
}

/**
 * Kiểm duyệt tệp âm thanh tải lên từ giao diện:
 * - Chỉ chấp nhận định dạng .mp3 (audio/mpeg)
 * - Chặn cứng nếu vượt quá 5MB
 * - Đưa ra cảnh báo vàng nhắc nhở nén về 96–128kbps nếu tệp lớn hơn 2.5MB
 */
export function validateMusicUploadFile(file: {
  size: number;
  type?: string | null;
  name?: string | null;
}): MusicFileValidationResult {
  const fileName = file.name?.trim().toLowerCase() || '';
  const mimeType = file.type?.trim().toLowerCase() || '';

  const hasMp3Ext = fileName.endsWith('.mp3');
  const hasMp3Mime = mimeType === 'audio/mpeg' || mimeType === 'audio/mp3';

  // Yêu cầu bắt buộc là tệp .mp3
  if (!hasMp3Ext && !hasMp3Mime) {
    return {
      valid: false,
      error: 'Chỉ chấp nhận tệp âm thanh định dạng .mp3 (audio/mpeg).',
      fileSizeBytes: file.size,
    };
  }

  // Chặn dung lượng cứng tối đa 5MB
  if (file.size > MAX_CUSTOM_MUSIC_BYTES) {
    return {
      valid: false,
      error: 'Dung lượng tệp nhạc vượt quá giới hạn tối đa 5MB. Vui lòng nén nhỏ hơn trước khi tải lên.',
      fileSizeBytes: file.size,
    };
  }

  // Cảnh báo vàng nếu lớn hơn 2.5MB
  let warning: string | undefined;
  if (file.size > RECOMMENDED_MAX_MUSIC_BYTES) {
    warning =
      'Tệp nhạc có dung lượng lớn hơn 2.5MB. Khuyến nghị nén âm thanh về 96–128kbps để trang thiệp tải tức thì trên điện thoại.';
  }

  return {
    valid: true,
    warning,
    fileSizeBytes: file.size,
  };
}

/**
 * Schema Zod kiểm tra cấu trúc MusicConfig với các ràng buộc logic chặt chẽ:
 * - startTime >= 0
 * - endTime null hoặc endTime >= startTime + 5
 */
export const musicConfigSchema = z
  .object({
    mode: z.enum(['none', 'library', 'custom'] as const, {
      required_error: 'Vui lòng chọn chế độ phát nhạc.',
    }),
    trackId: z.string().trim().nullable().default(null),
    storagePath: z.string().trim().nullable().default(null),
    url: z.string().trim().nullable().default(null),
    title: z.string().trim().default(''),
    artist: z.string().trim().default(''),
    startTime: z
      .number({ invalid_type_error: 'Thời gian bắt đầu phát phải là số giây.' })
      .int('Thời gian bắt đầu phải là số nguyên giây.')
      .min(0, 'Thời gian bắt đầu phát phải từ 0 giây trở lên.')
      .default(0),
    endTime: z
      .number({ invalid_type_error: 'Thời gian kết thúc phải là số giây.' })
      .int('Thời gian kết thúc phải là số nguyên giây.')
      .min(0, 'Thời gian kết thúc phát phải từ 0 giây trở lên.')
      .nullable()
      .default(null),
    autoplayOnOpen: z.boolean().default(true),
    loop: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    // Ràng buộc logic thời gian: nếu có endTime thì bắt buộc endTime >= startTime + 5
    if (data.endTime !== null && data.endTime !== undefined) {
      if (data.endTime < data.startTime + MIN_LOOP_DURATION_SECONDS) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Thời gian kết thúc vòng lặp phải lớn hơn thời gian bắt đầu ít nhất ${MIN_LOOP_DURATION_SECONDS} giây để tránh ngắt quãng âm thanh.`,
          path: ['endTime'],
        });
      }
    }

    // Ràng buộc theo chế độ
    if (data.mode === 'library') {
      if (!data.url && !data.trackId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Chế độ kho nhạc yêu cầu chọn một bài hát từ danh mục.',
          path: ['trackId'],
        });
      }
    } else if (data.mode === 'custom') {
      if (!data.url && !data.storagePath) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Chế độ nhạc riêng yêu cầu tải lên hoặc cung cấp đường dẫn tệp âm thanh hợp lệ.',
          path: ['url'],
        });
      }
    }
  });

/**
 * Trích xuất đường dẫn tương đối trên Storage từ một URL đầy đủ nếu thuộc Bucket hệ thống
 */
function extractRelativeStoragePath(url: string): string | null {
  const normalized = url.trim();
  if (normalized.startsWith('music/')) {
    return normalized;
  }
  const match = normalized.match(/(?:wedding-media\/)(music\/[^?#]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return null;
}

/**
 * Bộ chuyển đổi tương thích ngược (normalizeMusicConfig):
 * Tự động đọc dữ liệu cũ (chuỗi music_url đơn lẻ, cấu hình thiệp cũ hoặc 4 mẫu tĩnh ban đầu)
 * và bọc sang chuẩn MusicConfig mới nhất, bảo đảm không làm mất nhạc của bất kỳ thiệp cưới nào đang hoạt động.
 */
export function normalizeMusicConfig(raw: unknown): MusicConfig {
  // 1. Trường hợp rỗng hoặc null/undefined -> Trả về cấu hình tắt nhạc an toàn
  if (!raw) {
    return {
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
  }

  // 2. Trường hợp là một chuỗi URL đơn lẻ (dạng legacy string: "/assets/audio/wedding-melody.wav" hoặc "https://...")
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === 'none' || trimmed === 'null') {
      return {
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
    }

    // Tra cứu xem có thuộc kho 12 bài mẫu có sẵn hay không
    const matchedLibraryTrack = findMusicTrackByUrl(trimmed);
    if (matchedLibraryTrack) {
      return {
        mode: 'library',
        trackId: matchedLibraryTrack.id,
        storagePath: `music/library/${matchedLibraryTrack.id}.mp3`,
        url: matchedLibraryTrack.url,
        title: matchedLibraryTrack.title,
        artist: '',
        startTime: 0,
        endTime: null,
        autoplayOnOpen: true,
        loop: true,
      };
    }

    // Nếu không thuộc kho nhưng có URL -> xem như nhạc riêng của khách
    return {
      mode: 'custom',
      trackId: null,
      storagePath: extractRelativeStoragePath(trimmed),
      url: trimmed,
      title: 'Nhạc nền ngày cưới',
      artist: '',
      startTime: 0,
      endTime: null,
      autoplayOnOpen: true,
      loop: true,
    };
  }

  // 3. Trường hợp là đối tượng (Object)
  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;

    // Kiểm tra xem đối tượng có thuộc định dạng mới đã có `mode` hay chưa
    const rawMode = obj.mode as string | undefined;
    const hasNewFormat =
      rawMode === 'none' || rawMode === 'library' || rawMode === 'custom';

    if (hasNewFormat) {
      const mode = rawMode as MusicMode;
      if (mode === 'none') {
        return {
          mode: 'none',
          trackId: null,
          storagePath: null,
          url: null,
          title: '',
          artist: '',
          startTime: 0,
          endTime: null,
          autoplayOnOpen: false,
          loop: typeof obj.loop === 'boolean' ? obj.loop : true,
        };
      }

      const startTime = Math.max(0, typeof obj.startTime === 'number' ? Math.floor(obj.startTime) : 0);
      let endTime: number | null = null;
      if (typeof obj.endTime === 'number' && obj.endTime >= startTime + MIN_LOOP_DURATION_SECONDS) {
        endTime = Math.floor(obj.endTime);
      }

      return {
        mode,
        trackId: typeof obj.trackId === 'string' && obj.trackId.trim() ? obj.trackId.trim() : null,
        storagePath:
          typeof obj.storagePath === 'string' && obj.storagePath.trim() ? obj.storagePath.trim() : null,
        url: typeof obj.url === 'string' && obj.url.trim() ? obj.url.trim() : null,
        title: typeof obj.title === 'string' ? obj.title.trim() : '',
        artist: typeof obj.artist === 'string' ? obj.artist.trim() : '',
        startTime,
        endTime,
        autoplayOnOpen: typeof obj.autoplayOnOpen === 'boolean' ? obj.autoplayOnOpen : true,
        loop: typeof obj.loop === 'boolean' ? obj.loop : true,
      };
    }

    // Đối tượng định dạng cũ (ví dụ { music_url: '...', music_title: '...', show_music: true, autoplay_music: true })
    const legacyUrl = (obj.music_url || obj.musicUrl || obj.url) as string | undefined;
    const legacyTitle = (obj.music_title || obj.musicTitle || obj.title) as string | undefined;
    const legacyArtist = (obj.artist || '') as string;
    const legacyShow = obj.show_music ?? obj.showMusic ?? true;
    const legacyAutoplay = obj.autoplay_music ?? obj.autoplayMusic ?? obj.autoplayOnOpen ?? true;

    if (!legacyUrl || !legacyShow) {
      return {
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
    }

    const trimmedUrl = String(legacyUrl).trim();
    const matchedTrack = findMusicTrackByUrl(trimmedUrl);

    if (matchedTrack) {
      return {
        mode: 'library',
        trackId: matchedTrack.id,
        storagePath: `music/library/${matchedTrack.id}.mp3`,
        url: matchedTrack.url,
        title: legacyTitle?.trim() || matchedTrack.title,
        artist: legacyArtist.trim(),
        startTime: 0,
        endTime: null,
        autoplayOnOpen: Boolean(legacyAutoplay),
        loop: true,
      };
    }

    return {
      mode: 'custom',
      trackId: null,
      storagePath: extractRelativeStoragePath(trimmedUrl),
      url: trimmedUrl,
      title: legacyTitle?.trim() || 'Nhạc nền ngày cưới',
      artist: legacyArtist.trim(),
      startTime: 0,
      endTime: null,
      autoplayOnOpen: Boolean(legacyAutoplay),
      loop: true,
    };
  }

  // 4. Mặc định an toàn cho mọi kiểu dữ liệu không xác định
  return {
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
}
