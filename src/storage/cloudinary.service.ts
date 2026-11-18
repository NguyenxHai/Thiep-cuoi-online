import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getCloudinaryEnv, isCloudinaryConfigured } from '../config/env';

export type WeddingMediaKind = 'photo' | 'audio';

export interface CloudinaryImageVariants {
  thumb_url: string;
  full_url: string;
}

export interface UploadedWeddingMediaResult {
  source: 'cloudinary' | 'local';
  media_kind: WeddingMediaKind;
  public_id: string | null;
  url: string;
  thumb_url?: string;
  full_url?: string;
  format: string;
  bytes: number;
}

export interface SignedUploadParams {
  cloud_name: string;
  api_key: string;
  timestamp: number;
  folder: string;
  signature: string;
  upload_url: string;
}

const MAX_MEDIA_BYTES = 15 * 1024 * 1024; // 15 MB cho ảnh cưới độ phân giải cao và nhạc nền

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

const ALLOWED_AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/mp4': 'm4a',
  'audio/ogg': 'ogg',
};

const THUMB_TRANSFORM = 'f_auto,q_auto,w_800,c_limit';
const FULL_TRANSFORM = 'f_auto,q_auto,w_1600,c_limit';

function signCloudinaryParams(params: Record<string, string | number>, apiSecret: string): string {
  const sortedKeys = Object.keys(params).sort();
  const serialized = sortedKeys.map((key) => `${key}=${params[key]}`).join('&');
  return crypto.createHash('sha1').update(`${serialized}${apiSecret}`).digest('hex');
}

/**
 * Tạo cặp đường dẫn tối ưu Cloudinary (f_auto,q_auto kèm w_800 cho lưới ảnh và w_1600 cho Lightbox)
 * giúp ảnh gốc 4000x6000px nén xuống mức 50KB–150KB/tấm ở định dạng WebP/AVIF.
 */
export function buildCloudinaryImageVariants(
  cloudName: string,
  publicId: string,
  version?: number | string,
): CloudinaryImageVariants {
  const cleanPublicId = publicId.replace(/^\/+/, '');
  const versionSegment = version ? `v${version}/` : '';
  const base = `https://res.cloudinary.com/${cloudName}/image/upload`;

  return {
    thumb_url: `${base}/${THUMB_TRANSFORM}/${versionSegment}${cleanPublicId}`,
    full_url: `${base}/${FULL_TRANSFORM}/${versionSegment}${cleanPublicId}`,
  };
}

/**
 * Tự động chèn tham số nén f_auto,q_auto và giới hạn chiều rộng (w_800 / w_1600)
 * nếu đường dẫn đầu vào là ảnh Cloudinary chưa có bộ biến đổi.
 */
export function optimizeCloudinaryUrl(
  rawUrl: string,
  variant: 'thumb' | 'full',
): string {
  if (!rawUrl.includes('res.cloudinary.com') || !rawUrl.includes('/image/upload/')) {
    return rawUrl;
  }

  const transform = variant === 'thumb' ? THUMB_TRANSFORM : FULL_TRANSFORM;
  const marker = '/image/upload/';
  const idx = rawUrl.indexOf(marker);
  const afterMarker = rawUrl.slice(idx + marker.length);

  // Nếu đã có tham số f_auto, f_webp hoặc w_ thì giữ nguyên
  if (/^(?:f_auto|f_webp|w_\d+)/.test(afterMarker)) {
    return rawUrl;
  }

  return `${rawUrl.slice(0, idx + marker.length)}${transform}/${afterMarker}`;
}

/**
 * Tạo bộ tham số ký sẵn (Signed Upload) phục vụ tải ảnh thẳng từ trình duyệt quản trị lên Cloudinary.
 */
export function createCloudinarySignedUploadParams(
  folderSuffix: string = 'general',
  mediaKind: WeddingMediaKind = 'photo',
): SignedUploadParams {
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const safeSuffix = folderSuffix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 50) || 'general';
  const folder = `${env.uploadFolder}/${safeSuffix}`;

  const signature = signCloudinaryParams({ folder, timestamp }, env.apiSecret);
  const resourceType = mediaKind === 'audio' ? 'video' : 'image';

  return {
    cloud_name: env.cloudName,
    api_key: env.apiKey,
    timestamp,
    folder,
    signature,
    upload_url: `https://api.cloudinary.com/v1_1/${env.cloudName}/${resourceType}/upload`,
  };
}

/**
 * Kiểm tra tính hợp lệ về loại tệp và dung lượng trước khi lưu trữ.
 */
export function validateMediaFile(
  mimeType: string,
  sizeBytes: number,
  mediaKind: WeddingMediaKind,
): { ok: true; extension: string } | { ok: false; error: string } {
  if (sizeBytes <= 0) {
    return { ok: false, error: 'Tệp tải lên bị rỗng.' };
  }

  if (sizeBytes > MAX_MEDIA_BYTES) {
    return {
      ok: false,
      error: 'Dung lượng tệp vượt quá giới hạn tối đa 15 MB.',
    };
  }

  const allowedMap = mediaKind === 'audio' ? ALLOWED_AUDIO_TYPES : ALLOWED_IMAGE_TYPES;
  const extension = allowedMap[mimeType.toLowerCase()];

  if (!extension) {
    return {
      ok: false,
      error:
        mediaKind === 'audio'
          ? 'Định dạng nhạc nền chưa hỗ trợ (chấp nhận MP3, WAV, M4A, OGG).'
          : 'Định dạng ảnh chưa hỗ trợ (chấp nhận JPG, PNG, WebP, HEIC).',
    };
  }

  return { ok: true, extension };
}

/**
 * Tải ảnh cưới hoặc nhạc nền lên Cloudinary (tự động nén WebP cho ảnh),
 * hoặc lưu vào thư mục xem thử cục bộ nếu chưa cấu hình khóa Cloudinary.
 */
export async function uploadWeddingMedia(
  fileBuffer: Buffer,
  options: {
    mimeType: string;
    mediaKind: WeddingMediaKind;
    weddingSlug?: string;
  },
): Promise<UploadedWeddingMediaResult> {
  const validation = validateMediaFile(options.mimeType, fileBuffer.byteLength, options.mediaKind);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const safeSlug =
    options.weddingSlug?.replace(/[^a-z0-9-]/gi, '-').toLowerCase().slice(0, 60) || 'shared';

  if (isCloudinaryConfigured()) {
    const env = getCloudinaryEnv();
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `${env.uploadFolder}/${safeSlug}`;
    const signature = signCloudinaryParams({ folder, timestamp }, env.apiSecret);
    const resourceType = options.mediaKind === 'audio' ? 'video' : 'image';

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(fileBuffer)], { type: options.mimeType });
    formData.append('file', blob, `upload.${validation.extension}`);
    formData.append('api_key', env.apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${env.cloudName}/${resourceType}/upload`,
      {
        method: 'POST',
        body: formData,
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Không thể tải tệp lên Cloudinary: ${errorText}`);
    }

    const uploaded = (await response.json()) as {
      public_id: string;
      version?: number;
      secure_url: string;
      format?: string;
      bytes?: number;
    };

    if (options.mediaKind === 'photo') {
      const variants = buildCloudinaryImageVariants(
        env.cloudName,
        uploaded.public_id,
        uploaded.version,
      );

      return {
        source: 'cloudinary',
        media_kind: 'photo',
        public_id: uploaded.public_id,
        url: variants.full_url,
        thumb_url: variants.thumb_url,
        full_url: variants.full_url,
        format: 'webp',
        bytes: uploaded.bytes ?? fileBuffer.byteLength,
      };
    }

    return {
      source: 'cloudinary',
      media_kind: 'audio',
      public_id: uploaded.public_id,
      url: uploaded.secure_url,
      format: uploaded.format ?? validation.extension,
      bytes: uploaded.bytes ?? fileBuffer.byteLength,
    };
  }

  // Chế độ xem thử cục bộ khi chưa điền khóa Cloudinary trong biến môi trường
  const fileName = `${crypto.randomUUID()}.${validation.extension}`;
  const relativeDir = path.posix.join('uploads', safeSlug);
  const diskDir = path.join(process.cwd(), 'public', relativeDir);
  await fs.mkdir(diskDir, { recursive: true });
  await fs.writeFile(path.join(diskDir, fileName), fileBuffer);

  const publicUrl = `/${relativeDir}/${fileName}`;

  if (options.mediaKind === 'photo') {
    return {
      source: 'local',
      media_kind: 'photo',
      public_id: null,
      url: publicUrl,
      thumb_url: publicUrl,
      full_url: publicUrl,
      format: validation.extension,
      bytes: fileBuffer.byteLength,
    };
  }

  return {
    source: 'local',
    media_kind: 'audio',
    public_id: null,
    url: publicUrl,
    format: validation.extension,
    bytes: fileBuffer.byteLength,
  };
}
