/**
 * Giới hạn dung lượng và thời lượng chuẩn cho video kỷ niệm gắn trên thiệp Gói Premium (799k).
 */
export const MAX_VIDEO_BYTES = 35 * 1024 * 1024;
export const MAX_VIDEO_DURATION_SECONDS = 30;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'] as const;
