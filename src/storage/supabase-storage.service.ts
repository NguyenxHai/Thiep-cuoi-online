import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseStorageBucket, isSupabaseStorageConfigured } from '../config/env';
import { createSupabaseAdminClient } from '../config/supabase-client';
import type { TemplateRelativeAssetPath } from '../types/ai-template.types';
import type { TemplateDynamicConfig } from '../types/template.types';

export type WeddingMediaKind = 'photo' | 'audio' | 'video' | 'og' | 'template_background';

export const TEMPLATE_DRAFT_PREFIX = 'templates/drafts/';
export const TEMPLATE_PUBLISHED_PREFIX = 'templates/published/';
export const PUBLISHED_MEDIA_CACHE_CONTROL = '31536000';

/**
 * Quy hoạch tiền tố lưu trữ âm thanh trên Supabase Storage (Bucket Public)
 * Tách biệt tuyệt đối giữa Kho nhạc dùng chung và Nhạc riêng từng đám cưới
 */
export const MUSIC_LIBRARY_STORAGE_PREFIX = 'music/library/';
export const MUSIC_WEDDING_STORAGE_PREFIX = 'music/weddings/';

export function buildMusicLibraryStoragePath(trackId: string, ext = 'mp3'): string {
  const cleanId = trackId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'track';
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'mp3';
  return `${MUSIC_LIBRARY_STORAGE_PREFIX}${cleanId}.${cleanExt}`;
}

export function buildWeddingCustomMusicStoragePath(
  weddingSlug: string,
  timestamp: number = Date.now(),
  ext = 'mp3',
): string {
  const safeSlug = weddingSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'wedding';
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'mp3';
  return `${MUSIC_WEDDING_STORAGE_PREFIX}${safeSlug}/${timestamp}.${cleanExt}`;
}

export interface UploadedWeddingMediaResult {
  source: 'supabase-storage' | 'local';
  media_kind: WeddingMediaKind;
  storage_path: string | null;
  url: string;
  thumb_url?: string;
  full_url?: string;
  format: string;
  bytes: number;
}

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB tối đa cho mỗi ảnh cưới
export const MAX_TEMPLATE_BG_BYTES = 350 * 1024; // 350 KB tối đa cho ảnh phông nền mẫu đã nén WebP
export const MAX_OG_BYTES = 300 * 1024; // 300 KB tối đa cho ảnh bìa chia sẻ Zalo / Messenger (1200x630 JPG)
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB tối đa cho tệp nhạc nền
export const MAX_VIDEO_BYTES = 35 * 1024 * 1024; // 35 MB tối đa cho video kỷ niệm dưới 30 giây
export const MAX_VIDEO_DURATION_SECONDS = 30;

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

const ALLOWED_TEMPLATE_BG_MIME_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
};

const ALLOWED_OG_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
};

const ALLOWED_AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/mp4': 'm4a',
  'audio/m4a': 'm4a',
  'audio/ogg': 'ogg',
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

/**
 * Chuẩn hóa tên tệp sang chữ thường không dấu tiếng Việt, thay khoảng trắng bằng dấu gạch ngang
 * (ví dụ: "OG Tuấn & Linh.jpg" -> "og-tuan-linh.jpg") để bot Zalo / Facebook đọc URL ổn định.
 */
export function normalizeSeoMediaFileName(rawName: string, extension = 'jpg'): string {
  const withoutExt = rawName.replace(/\.[a-z0-9]{1,8}$/i, '');
  const slugified = withoutExt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

  const safeBase = slugified || 'og-cover';
  const cleanExt = extension.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'jpg';
  return `${safeBase}.${cleanExt}`;
}

/**
 * Kiểm tra chữ ký nhị phân (magic bytes) để xác nhận tệp tải lên thực sự là ảnh raster WebP, JPEG hoặc PNG.
 */
export function detectRealRasterImageMime(
  buffer: Buffer,
): 'image/webp' | 'image/jpeg' | 'image/png' | null {
  if (buffer.byteLength >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  if (
    buffer.byteLength >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    buffer.byteLength >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

const HEIC_MAJOR_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1']);

/**
 * Kiểm tra chữ ký nhị phân (magic bytes) cho toàn bộ ảnh cưới & ảnh bìa tải lên (JPEG, PNG, WebP, HEIC).
 */
export function detectRealUploadImageMime(
  buffer: Buffer,
): 'image/webp' | 'image/jpeg' | 'image/png' | 'image/heic' | null {
  const raster = detectRealRasterImageMime(buffer);
  if (raster) {
    return raster;
  }

  if (buffer.byteLength >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    if (HEIC_MAJOR_BRANDS.has(brand)) {
      return 'image/heic';
    }
  }

  return null;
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

  const maxBytes =
    mediaKind === 'audio'
      ? MAX_AUDIO_BYTES
      : mediaKind === 'video'
        ? MAX_VIDEO_BYTES
        : mediaKind === 'og'
          ? MAX_OG_BYTES
          : mediaKind === 'template_background'
            ? MAX_TEMPLATE_BG_BYTES
            : MAX_PHOTO_BYTES;

  if (sizeBytes > maxBytes) {
    return {
      ok: false,
      error:
        mediaKind === 'audio'
          ? 'Dung lượng nhạc nền vượt quá giới hạn tối đa 15 MB.'
          : mediaKind === 'video'
            ? 'Dung lượng video kỷ niệm vượt quá giới hạn tối đa 35 MB. Vui lòng nén gọn trước khi tải lên.'
            : mediaKind === 'og'
              ? 'Ảnh bìa chia sẻ OpenGraph phải nhỏ hơn 300 KB để bot Zalo và Messenger quét kịp.'
              : mediaKind === 'template_background'
                ? 'Ảnh phông nền mẫu vượt quá dung lượng tối đa 350 KB. Vui lòng nén sang định dạng WebP dưới 250 KB trước khi tải lên.'
                : 'Dung lượng ảnh cưới vượt quá giới hạn tối đa 5 MB mỗi tấm. Vui lòng nén nhẹ ảnh trước khi tải lên.',
    };
  }

  const allowedMap =
    mediaKind === 'audio'
      ? ALLOWED_AUDIO_TYPES
      : mediaKind === 'video'
        ? ALLOWED_VIDEO_TYPES
        : mediaKind === 'og'
          ? ALLOWED_OG_TYPES
          : mediaKind === 'template_background'
            ? ALLOWED_TEMPLATE_BG_MIME_EXT
            : ALLOWED_IMAGE_TYPES;
  const extension = allowedMap[mimeType.toLowerCase()];

  if (!extension) {
    return {
      ok: false,
      error:
        mediaKind === 'audio'
          ? 'Định dạng nhạc nền chưa hỗ trợ (chấp nhận MP3, WAV, M4A, OGG).'
          : mediaKind === 'video'
            ? 'Định dạng video chưa hỗ trợ (chấp nhận MP4, WebM hoặc MOV).'
            : mediaKind === 'og'
              ? 'Ảnh bìa chia sẻ Zalo / Messenger bắt buộc sử dụng định dạng JPG.'
              : mediaKind === 'template_background'
                ? 'Ảnh phông nền mẫu chỉ chấp nhận định dạng WebP, JPG hoặc PNG.'
                : 'Định dạng ảnh chưa hỗ trợ (chấp nhận JPG, PNG, WebP, HEIC).',
    };
  }

  return { ok: true, extension };
}

/**
 * Đảm bảo bucket Supabase Storage đã tồn tại ở chế độ đọc công khai trước khi lưu tệp.
 */
async function ensurePublicStorageBucket(
  client: ReturnType<typeof createSupabaseAdminClient>,
  bucketName: string,
): Promise<void> {
  const { data: buckets, error } = await client.storage.listBuckets();
  const existing = !error && Array.isArray(buckets) ? buckets.find((b) => b.name === bucketName) : null;
  if (existing) {
    if (!existing.public) {
      await client.storage.updateBucket(bucketName, { public: true });
    }
    return;
  }

  await client.storage.createBucket(bucketName, {
    public: true,
    fileSizeLimit: MAX_VIDEO_BYTES,
  });
}

/**
 * Cấp liên kết tải video kỷ niệm (dưới 30 giây) trực tiếp lên Supabase Storage dành riêng cho Quản trị viên.
 */
export async function createAdminSignedVideoUpload(options: {
  mimeType: string;
  sizeBytes: number;
  durationSeconds?: number | null;
  weddingSlug?: string;
}): Promise<
  | {
      mode: 'signed';
      upload_url: string;
      public_url: string;
      storage_path: string;
      format: string;
    }
  | {
      mode: 'local';
      upload_url: string;
      storage_path: null;
      format: string;
    }
> {
  if (
    typeof options.durationSeconds === 'number' &&
    Number.isFinite(options.durationSeconds) &&
    options.durationSeconds > MAX_VIDEO_DURATION_SECONDS + 0.5
  ) {
    throw new Error('Video kỷ niệm bắt buộc ngắn hơn hoặc bằng 30 giây.');
  }

  const validation = validateMediaFile(options.mimeType, options.sizeBytes, 'video');
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  if (isSupabaseStorageConfigured()) {
    try {
      const safeSlug = options.weddingSlug?.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'general';
      const fileName = `${crypto.randomUUID()}.${validation.extension}`;
      const objectPath = `weddings/${safeSlug}/video/${fileName}`;

      const client = createSupabaseAdminClient();
      const bucketName = getSupabaseStorageBucket();
      await ensurePublicStorageBucket(client, bucketName);

      const signedRes = await client.storage.from(bucketName).createSignedUploadUrl(objectPath);
      if (signedRes.error || !signedRes.data?.signedUrl) {
        const msg = signedRes.error?.message || 'Lỗi không xác định';
        if (
          process.env.NODE_ENV !== 'production' &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
        ) {
          return {
            mode: 'local',
            upload_url: '/api/media/upload',
            storage_path: null,
            format: validation.extension,
          };
        }
        throw new Error(`Không thể khởi tạo đường dẫn tải video lên kho lưu trữ: ${msg}`);
      }

      const { data: urlData } = client.storage.from(bucketName).getPublicUrl(objectPath);

      return {
        mode: 'signed',
        upload_url: signedRes.data.signedUrl,
        public_url: urlData.publicUrl,
        storage_path: objectPath,
        format: validation.extension,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        process.env.NODE_ENV !== 'production' &&
        /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
      ) {
        return {
          mode: 'local',
          upload_url: '/api/media/upload',
          storage_path: null,
          format: validation.extension,
        };
      }
      throw err;
    }
  }

  return {
    mode: 'local',
    upload_url: '/api/media/upload',
    storage_path: null,
    format: validation.extension,
  };
}

/**
 * Tải ảnh cưới hoặc nhạc nền lên Supabase Storage,
 * hoặc lưu vào thư mục xem thử cục bộ phục vụ qua /api/media/local khi chưa điền khóa Supabase.
 */
export async function uploadWeddingMedia(
  fileBuffer: Buffer,
  options: {
    mimeType: string;
    mediaKind: WeddingMediaKind;
    weddingSlug?: string;
    customFilename?: string;
  },
): Promise<UploadedWeddingMediaResult> {
  const validation = validateMediaFile(options.mimeType, fileBuffer.byteLength, options.mediaKind);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  let effectiveMimeType = options.mimeType || 'application/octet-stream';
  let effectiveExtension = validation.extension;

  if (options.mediaKind === 'template_background') {
    const detectedMime = detectRealRasterImageMime(fileBuffer);
    if (!detectedMime) {
      throw new Error(
        'Nội dung tệp không phải ảnh hợp lệ (yêu cầu chữ ký ảnh thật WebP, JPG hoặc PNG).',
      );
    }
    effectiveMimeType = detectedMime;
    effectiveExtension = ALLOWED_TEMPLATE_BG_MIME_EXT[detectedMime] ?? validation.extension;
  } else if (options.mediaKind === 'og') {
    const detectedMime = detectRealUploadImageMime(fileBuffer);
    if (detectedMime !== 'image/jpeg') {
      throw new Error(
        'Ảnh bìa chia sẻ Zalo / Messenger phải là tệp JPEG hợp lệ thực sự.',
      );
    }
    effectiveMimeType = 'image/jpeg';
    effectiveExtension = 'jpg';
  } else if (options.mediaKind === 'photo') {
    const detectedMime = detectRealUploadImageMime(fileBuffer);
    if (!detectedMime || !ALLOWED_IMAGE_TYPES[detectedMime]) {
      throw new Error(
        'Nội dung tệp không phải ảnh hợp lệ (chỉ chấp nhận chữ ký ảnh thật JPG, PNG, WebP hoặc HEIC).',
      );
    }
    effectiveMimeType = detectedMime;
    effectiveExtension = ALLOWED_IMAGE_TYPES[detectedMime] ?? validation.extension;
  }

  const safeSlug = options.weddingSlug?.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'general';
  let fileName: string;
  if (options.mediaKind === 'og') {
    fileName = normalizeSeoMediaFileName(
      options.customFilename || `og-${safeSlug}`,
      effectiveExtension,
    );
  } else if (options.mediaKind === 'template_background') {
    const normalizedBase = normalizeSeoMediaFileName(
      options.customFilename || `nen-${safeSlug}`,
      effectiveExtension,
    ).replace(/\.[a-z0-9]+$/i, '');
    const shortUid = crypto.randomUUID().slice(0, 8);
    fileName = `${normalizedBase}-${shortUid}.${effectiveExtension}`;
  } else {
    fileName = `${crypto.randomUUID()}.${effectiveExtension}`;
  }

  // Tách thư mục nháp templates/drafts/... cho ảnh phông nền mẫu khi đang tạo/thử ở Studio
  // Và quy hoạch nhánh nhạc riêng: music/weddings/<wedding-slug>/<timestamp>.mp3
  let objectPath: string;
  if (options.mediaKind === 'template_background') {
    objectPath = `${TEMPLATE_DRAFT_PREFIX}${safeSlug}/${fileName}`;
  } else if (options.mediaKind === 'audio') {
    objectPath = `${MUSIC_WEDDING_STORAGE_PREFIX}${safeSlug}/${Date.now()}.${effectiveExtension}`;
  } else {
    objectPath = `weddings/${safeSlug}/${
      options.mediaKind === 'video'
        ? 'video'
        : options.mediaKind === 'og'
          ? 'og'
          : 'photos'
    }/${fileName}`;
  }

  let supabaseNetworkFallback = false;
  if (isSupabaseStorageConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const bucketName = getSupabaseStorageBucket();
      await ensurePublicStorageBucket(client, bucketName);

      const uploadOptions = {
        contentType: effectiveMimeType,
        cacheControl: PUBLISHED_MEDIA_CACHE_CONTROL,
        upsert: options.mediaKind === 'og',
      };

      let uploadRes = await client.storage.from(bucketName).upload(objectPath, fileBuffer, uploadOptions);

      if (uploadRes.error && /bucket/i.test(uploadRes.error.message)) {
        await ensurePublicStorageBucket(client, bucketName);
        uploadRes = await client.storage.from(bucketName).upload(objectPath, fileBuffer, uploadOptions);
      }

      if (uploadRes.error) {
        if (
          process.env.NODE_ENV !== 'production' &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(uploadRes.error.message)
        ) {
          supabaseNetworkFallback = true;
        } else {
          throw new Error(`Không thể tải tệp lên Supabase Storage: ${uploadRes.error.message}`);
        }
      }

      if (!supabaseNetworkFallback) {
        const { data: urlData } = client.storage.from(bucketName).getPublicUrl(objectPath);
        const publicUrl = urlData.publicUrl;

        if (
          options.mediaKind === 'photo' ||
          options.mediaKind === 'og' ||
          options.mediaKind === 'template_background'
        ) {
          return {
            source: 'supabase-storage',
            media_kind: options.mediaKind,
            storage_path: objectPath,
            url: publicUrl,
            thumb_url: publicUrl,
            full_url: publicUrl,
            format: effectiveExtension,
            bytes: fileBuffer.byteLength,
          };
        }

        return {
          source: 'supabase-storage',
          media_kind: options.mediaKind,
          storage_path: objectPath,
          url: publicUrl,
          format: effectiveExtension,
          bytes: fileBuffer.byteLength,
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        process.env.NODE_ENV !== 'production' &&
        /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
      ) {
        supabaseNetworkFallback = true;
      } else {
        throw err;
      }
    }
  }

  // Chế độ chạy thử cục bộ khi chưa cấu hình khóa Supabase: lưu vào public/uploads/<objectPath> và đọc qua /api/media/local
  const diskTargetPath = path.join(process.cwd(), 'public', 'uploads', ...objectPath.split('/'));
  await fs.mkdir(path.dirname(diskTargetPath), { recursive: true });
  await fs.writeFile(diskTargetPath, fileBuffer);

  const localServeUrl = `/api/media/local/${objectPath}`;

  if (options.mediaKind === 'photo' || options.mediaKind === 'og' || options.mediaKind === 'template_background') {
    return {
      source: 'local',
      media_kind: options.mediaKind,
      storage_path: objectPath,
      url: localServeUrl,
      thumb_url: localServeUrl,
      full_url: localServeUrl,
      format: effectiveExtension,
      bytes: fileBuffer.byteLength,
    };
  }

  return {
    source: 'local',
    media_kind: options.mediaKind,
    storage_path: objectPath,
    url: localServeUrl,
    format: effectiveExtension,
    bytes: fileBuffer.byteLength,
  };
}

/**
 * Thu thập toàn bộ đường dẫn ảnh/video đang được sử dụng trong hồ sơ thiệp cưới.
 */
export function collectWeddingMediaUrls(
  coverImageUrl: string | null | undefined,
  albumPhotos: Array<{ url?: string | null; thumb_url?: string | null; full_url?: string | null }>,
  ogImageUrl?: string | null,
  videoUrl?: string | null,
): string[] {
  const urls = new Set<string>();
  if (coverImageUrl?.trim()) {
    urls.add(coverImageUrl.trim());
  }
  if (ogImageUrl?.trim()) {
    urls.add(ogImageUrl.trim());
  }
  if (videoUrl?.trim()) {
    urls.add(videoUrl.trim());
  }
  for (const photo of albumPhotos) {
    if (photo.url?.trim()) urls.add(photo.url.trim());
    if (photo.thumb_url?.trim()) urls.add(photo.thumb_url.trim());
    if (photo.full_url?.trim()) urls.add(photo.full_url.trim());
  }
  return Array.from(urls);
}

function resolveManagedObjectKey(
  rawUrl: string,
  bucketName: string,
): { storageObjectPath?: string; localDiskPath?: string } {
  const clean = rawUrl.trim().split('?')[0] ?? '';
  if (!clean) {
    return {};
  }

  const publicPrefix = `/storage/v1/object/public/${bucketName}/`;
  const markerIndex = clean.indexOf(publicPrefix);
  if (markerIndex !== -1) {
    const objectPath = decodeURIComponent(clean.slice(markerIndex + publicPrefix.length));
    if (objectPath && !objectPath.includes('..')) {
      return { storageObjectPath: objectPath };
    }
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  let localRelative: string | null = null;
  if (clean.startsWith('/api/media/local/')) {
    localRelative = clean.slice('/api/media/local/'.length);
  } else if (clean.startsWith('/uploads/')) {
    localRelative = clean.slice('/uploads/'.length);
  }

  if (localRelative) {
    const segments = localRelative.split('/').filter((s) => s && s !== '.' && s !== '..');
    const resolved = path.resolve(uploadsRoot, ...segments);
    if (resolved.startsWith(`${uploadsRoot}${path.sep}`)) {
      return { localDiskPath: resolved };
    }
  }

  return {};
}

/**
 * Xóa ngay các tệp ảnh dư thừa trên Supabase Storage hoặc bộ nhớ cục bộ khi chủ thiệp xóa ảnh khỏi album.
 */
export async function cleanupRemovedWeddingMedia(
  previousUrls: Array<string | null | undefined>,
  currentUrls: Array<string | null | undefined>,
): Promise<number> {
  const activeSet = new Set(
    currentUrls.map((u) => u?.trim()).filter((u): u is string => Boolean(u)),
  );
  const removedUrls = Array.from(
    new Set(
      previousUrls
        .map((u) => u?.trim())
        .filter((u): u is string => Boolean(u))
        .filter((u) => !activeSet.has(u)),
    ),
  );

  if (removedUrls.length === 0) {
    return 0;
  }

  const bucketName = getSupabaseStorageBucket();
  const storageKeys: string[] = [];
  const localPaths: string[] = [];

  for (const url of removedUrls) {
    const parsed = resolveManagedObjectKey(url, bucketName);
    if (parsed.storageObjectPath) {
      storageKeys.push(parsed.storageObjectPath);
    }
    if (parsed.localDiskPath) {
      localPaths.push(parsed.localDiskPath);
    }
  }

  let deletedCount = 0;

  if (storageKeys.length > 0 && isSupabaseStorageConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { error } = await client.storage.from(bucketName).remove(storageKeys);
      if (!error) {
        deletedCount += storageKeys.length;
      }
    } catch {
      // Không làm gián đoạn thao tác lưu của người dùng nếu dọn tệp lưu trữ gặp lỗi kết nối tạm thời
    }
  }

  for (const diskPath of localPaths) {
    try {
      await fs.unlink(diskPath);
      deletedCount += 1;
    } catch {
      // Tệp đã được xóa trước đó hoặc không tồn tại trên đĩa
    }
  }

  return deletedCount;
}

/**
 * Dọn sạch toàn bộ thư mục tệp ảnh/nhạc của một đám cưới (weddings/<slug>/...) trên Supabase Storage và thư mục cục bộ.
 */
export async function cleanupWeddingStorageFolder(slug: string): Promise<number> {
  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  if (!safeSlug) {
    return 0;
  }

  let deletedCount = 0;

  if (isSupabaseStorageConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const bucketName = getSupabaseStorageBucket();
      const candidatePrefixes = [
        `music/weddings/${safeSlug}`,
        `weddings/${safeSlug}/photos`,
        `weddings/${safeSlug}/audio`,
        `weddings/${safeSlug}/video`,
        `weddings/${safeSlug}/og`,
        `weddings/${safeSlug}`,
        `${safeSlug}/photos`,
        `${safeSlug}/audio`,
      ];

      const pathsToRemove: string[] = [];
      for (const prefix of candidatePrefixes) {
        const { data: items } = await client.storage.from(bucketName).list(prefix, { limit: 200 });
        if (Array.isArray(items)) {
          for (const item of items) {
            if (item.name && item.id) {
              pathsToRemove.push(`${prefix}/${item.name}`);
            }
          }
        }
      }

      if (pathsToRemove.length > 0) {
        const uniquePaths = Array.from(new Set(pathsToRemove));
        const { error } = await client.storage.from(bucketName).remove(uniquePaths);
        if (!error) {
          deletedCount += uniquePaths.length;
        }
      }
    } catch {
      // Bỏ qua lỗi kết nối khi quét thư mục từ xa
    }
  }

  const localDirs = [
    path.join(process.cwd(), 'public', 'uploads', 'weddings', safeSlug),
    path.join(process.cwd(), 'public', 'uploads', safeSlug),
  ];

  for (const dir of localDirs) {
    try {
      const stat = await fs.stat(dir);
      if (stat.isDirectory()) {
        const entries = await fs.readdir(dir);
        await fs.rm(dir, { recursive: true, force: true });
        deletedCount += entries.length;
      }
    } catch {
      // Thư mục không tồn tại
    }
  }

  return deletedCount;
}

function buildPublishedTemplateObjectPath(draftPath: string, templateSlug: string): string {
  const safeSlug = templateSlug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'template';
  const fileName = path.posix.basename(draftPath) || `${crypto.randomUUID()}.webp`;
  return `${TEMPLATE_PUBLISHED_PREFIX}${safeSlug}/${fileName}`;
}

/**
 * Di chuyển một tệp nền mẫu từ thư mục nháp (templates/drafts/...) sang thư mục chính thức (templates/published/...).
 * Gắn cacheControl dài hạn 31536000 để tối ưu băng thông CDN/Storage khi mẫu đã xuất bản.
 */
export async function promoteTemplateAssetToPublished(
  relativePath: string,
  templateSlug: string,
): Promise<string> {
  const clean = relativePath.trim().replace(/^\/+/, '');
  if (!clean || !clean.startsWith(TEMPLATE_DRAFT_PREFIX)) {
    return relativePath;
  }

  if (clean.includes('..')) {
    throw new Error('Đường dẫn tệp nền mẫu không hợp lệ.');
  }

  const destinationPath = buildPublishedTemplateObjectPath(clean, templateSlug);

  if (isSupabaseStorageConfigured()) {
    const client = createSupabaseAdminClient();
    const bucketName = getSupabaseStorageBucket();

    const moveRes = await client.storage.from(bucketName).move(clean, destinationPath);
    if (moveRes.error) {
      throw new Error(`Không thể chuyển ảnh mẫu sang thư mục chính thức: ${moveRes.error.message}`);
    }

    // Đảm bảo tệp sau khi xuất bản có cacheControl: '31536000'
    const downloadRes = await client.storage.from(bucketName).download(destinationPath);
    if (!downloadRes.error && downloadRes.data) {
      const arrayBuffer = await downloadRes.data.arrayBuffer();
      await client.storage.from(bucketName).upload(destinationPath, Buffer.from(arrayBuffer), {
        contentType: downloadRes.data.type || 'application/octet-stream',
        cacheControl: PUBLISHED_MEDIA_CACHE_CONTROL,
        upsert: true,
      });
    }

    return destinationPath;
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const sourceDisk = path.resolve(uploadsRoot, ...clean.split('/'));
  const destDisk = path.resolve(uploadsRoot, ...destinationPath.split('/'));

  if (!sourceDisk.startsWith(`${uploadsRoot}${path.sep}`) || !destDisk.startsWith(`${uploadsRoot}${path.sep}`)) {
    throw new Error('Đường dẫn tệp nền cục bộ không hợp lệ.');
  }

  try {
    await fs.mkdir(path.dirname(destDisk), { recursive: true });
    await fs.rename(sourceDisk, destDisk);
  } catch (err) {
    throw new Error(
      `Không thể di chuyển tệp nền mẫu sang thư mục chính thức: ${
        err instanceof Error ? err.message : 'Lỗi đọc/ghi tệp'
      }`,
    );
  }

  return destinationPath;
}

async function promoteConfigPathsRecursively(
  value: unknown,
  templateSlug: string,
  movedCache: Map<string, string>,
): Promise<unknown> {
  if (typeof value === 'string') {
    const clean = value.trim().replace(/^\/+/, '');
    if (clean.startsWith(TEMPLATE_DRAFT_PREFIX)) {
      const cached = movedCache.get(clean);
      if (cached) {
        return cached;
      }
      const nextPath = await promoteTemplateAssetToPublished(clean, templateSlug);
      movedCache.set(clean, nextPath);
      return nextPath;
    }
    return value;
  }

  if (Array.isArray(value)) {
    const nextList: unknown[] = [];
    for (const item of value) {
      nextList.push(await promoteConfigPathsRecursively(item, templateSlug, movedCache));
    }
    return nextList;
  }

  if (value !== null && typeof value === 'object') {
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      nextObj[k] = await promoteConfigPathsRecursively(v, templateSlug, movedCache);
    }
    return nextObj;
  }

  return value;
}

/**
 * Di chuyển toàn bộ tệp nền nháp (từ background_path và mọi đường dẫn nền tương đối trong config)
 * sang templates/published/... trước khi cập nhật mẫu thành status = 'published'.
 */
export async function promoteTemplateAssetsOnPublish(
  templateSlug: string,
  backgroundPath: string | null | undefined,
  config: TemplateDynamicConfig | Record<string, unknown> | undefined,
): Promise<{
  background_path: string | null;
  config: TemplateDynamicConfig;
}> {
  const movedCache = new Map<string, string>();
  let nextBackgroundPath = backgroundPath ?? null;

  if (nextBackgroundPath) {
    const cleanBg = nextBackgroundPath.trim().replace(/^\/+/, '');
    if (cleanBg.startsWith(TEMPLATE_DRAFT_PREFIX)) {
      const moved = await promoteTemplateAssetToPublished(cleanBg, templateSlug);
      movedCache.set(cleanBg, moved);
      nextBackgroundPath = moved;
    }
  }

  const nextConfig =
    config && typeof config === 'object'
      ? ((await promoteConfigPathsRecursively(config, templateSlug, movedCache)) as TemplateDynamicConfig)
      : ({} as TemplateDynamicConfig);

  return {
    background_path: nextBackgroundPath,
    config: nextConfig,
  };
}

/**
 * Quét dọn các tệp phông nền nháp quá hạn chỉ trong tiền tố templates/drafts/
 * (tuyệt đối không chạm vào thư mục templates/published/ của các mẫu đang bán).
 */
export async function cleanupExpiredDraftTemplateAssets(maxAgeHours = 24): Promise<number> {
  const cutoffMs = Date.now() - Math.max(1, maxAgeHours) * 60 * 60 * 1000;
  let deletedCount = 0;

  if (isSupabaseStorageConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const bucketName = getSupabaseStorageBucket();
      const draftRoot = TEMPLATE_DRAFT_PREFIX.replace(/\/+$/, '');
      const { data: entries } = await client.storage.from(bucketName).list(draftRoot, { limit: 200 });

      const expiredPaths: string[] = [];
      if (Array.isArray(entries)) {
        for (const entry of entries) {
          if (!entry.name) continue;
          const entryPath = `${draftRoot}/${entry.name}`;
          if (entry.id) {
            const updatedAt = entry.updated_at ? Date.parse(entry.updated_at) : 0;
            if (updatedAt > 0 && updatedAt < cutoffMs) {
              expiredPaths.push(entryPath);
            }
          } else {
            const { data: subFiles } = await client.storage
              .from(bucketName)
              .list(entryPath, { limit: 200 });
            if (Array.isArray(subFiles)) {
              for (const sub of subFiles) {
                if (sub.id && sub.name) {
                  const updatedAt = sub.updated_at ? Date.parse(sub.updated_at) : 0;
                  if (updatedAt > 0 && updatedAt < cutoffMs) {
                    expiredPaths.push(`${entryPath}/${sub.name}`);
                  }
                }
              }
            }
          }
        }
      }

      if (expiredPaths.length > 0) {
        const { error } = await client.storage.from(bucketName).remove(expiredPaths);
        if (!error) {
          deletedCount += expiredPaths.length;
        }
      }
    } catch {
      // Bỏ qua lỗi kết nối khi quét dọn định kỳ
    }
    return deletedCount;
  }

  const localDraftRoot = path.join(process.cwd(), 'public', 'uploads', 'templates', 'drafts');
  async function walkAndClean(dir: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walkAndClean(fullPath);
      } else if (entry.isFile()) {
        const stat = await fs.stat(fullPath);
        if (stat.mtimeMs < cutoffMs) {
          await fs.unlink(fullPath);
          deletedCount += 1;
        }
      }
    }
  }

  await walkAndClean(localDraftRoot);
  return deletedCount;
}

const TEMPLATE_BG_ALLOWED_EXT_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
};

const SAFE_TEMPLATE_BG_PATH_REGEX = /^templates\/(?:drafts|published)\/[a-zA-Z0-9._/-]+$/;

/**
 * Kiểm tra chặt chẽ đường dẫn ảnh nền mẫu chỉ được phép nằm trong kho mẫu hợp lệ
 * (templates/drafts/... hoặc templates/published/...) để ngăn chặn tấn công SSRF và truy cập trái phép.
 */
export function validateSafeTemplateBackgroundPath(
  rawPath: string,
): { ok: true; path: TemplateRelativeAssetPath } | { ok: false; error: string } {
  if (typeof rawPath !== 'string') {
    return { ok: false, error: 'Đường dẫn ảnh nền mẫu không hợp lệ.' };
  }

  const normalized = rawPath.trim().replace(/^\/+/, '');
  if (!normalized || normalized.length > 500) {
    return { ok: false, error: 'Đường dẫn ảnh nền mẫu bị trống hoặc vượt quá độ dài cho phép.' };
  }

  if (
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/i.test(normalized) ||
    normalized.includes('..') ||
    normalized.includes('\\') ||
    normalized.includes('?') ||
    normalized.includes('#') ||
    normalized.includes('\0') ||
    normalized.includes('//')
  ) {
    return {
      ok: false,
      error: 'Từ chối đường dẫn ảnh nền: chỉ chấp nhận đường dẫn lưu trữ nội bộ trong thư mục mẫu hợp lệ.',
    };
  }

  if (!SAFE_TEMPLATE_BG_PATH_REGEX.test(normalized)) {
    return {
      ok: false,
      error: 'Ảnh nền mẫu bắt buộc phải nằm trong thư mục templates/drafts/ hoặc templates/published/.',
    };
  }

  const ext = path.posix.extname(normalized).toLowerCase();
  if (!TEMPLATE_BG_ALLOWED_EXT_MIME[ext]) {
    return {
      ok: false,
      error: 'Định dạng tệp ảnh nền chưa hỗ trợ (chỉ chấp nhận JPG, PNG, WebP, HEIC).',
    };
  }

  return { ok: true, path: normalized as TemplateRelativeAssetPath };
}

function detectTemplateImageMimeType(buffer: Buffer, storagePath: string): string | null {
  if (buffer.byteLength >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.byteLength >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  if (
    buffer.byteLength >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // Từ chối nếu phát hiện nội dung văn bản đánh dấu (SVG, HTML, XML) giả mạo đuôi ảnh raster
  const headText = buffer.subarray(0, 128).toString('utf8').trimStart().toLowerCase();
  if (
    headText.startsWith('<svg') ||
    headText.startsWith('<html') ||
    headText.startsWith('<!doctype') ||
    headText.startsWith('<?xml') ||
    headText.startsWith('<script')
  ) {
    return null;
  }

  const ext = path.posix.extname(storagePath).toLowerCase();
  return TEMPLATE_BG_ALLOWED_EXT_MIME[ext] ?? null;
}

export interface DownloadedTemplateBackground {
  storagePath: TemplateRelativeAssetPath;
  buffer: Buffer;
  mimeType: string;
  bytes: number;
}

/**
 * Tải trực tiếp dữ liệu nhị phân ảnh nền mẫu từ Supabase Storage SDK (hoặc thư mục cục bộ khi chạy thử),
 * tuyệt đối không tải URL tự do từ trình duyệt để ngăn SSRF.
 */
export async function downloadTemplateBackgroundFromStorage(
  rawBackgroundPath: string,
): Promise<DownloadedTemplateBackground> {
  const pathCheck = validateSafeTemplateBackgroundPath(rawBackgroundPath);
  if (!pathCheck.ok) {
    throw new Error(pathCheck.error);
  }

  const cleanPath = pathCheck.path;
  let buffer: Buffer;

  if (isSupabaseStorageConfigured()) {
    const client = createSupabaseAdminClient();
    const bucketName = getSupabaseStorageBucket();
    const { data, error } = await client.storage.from(bucketName).download(cleanPath);

    if (error || !data) {
      throw new Error(
        `Không thể tải ảnh nền mẫu từ kho lưu trữ: ${error?.message || 'Tệp không tồn tại.'}`,
      );
    }

    const arrayBuffer = await data.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
  } else {
    const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
    const diskPath = path.resolve(uploadsRoot, ...cleanPath.split('/'));
    if (!diskPath.startsWith(`${uploadsRoot}${path.sep}`)) {
      throw new Error('Đường dẫn tệp ảnh nền cục bộ vượt quá phạm vi cho phép.');
    }

    let fileStat;
    try {
      fileStat = await fs.stat(diskPath);
    } catch {
      throw new Error('Không tìm thấy tệp ảnh nền mẫu trong kho lưu trữ cục bộ.');
    }

    if (!fileStat.isFile()) {
      throw new Error('Đường dẫn ảnh nền không phải là tệp hợp lệ.');
    }

    buffer = await fs.readFile(diskPath);
  }

  if (buffer.byteLength <= 0 || buffer.byteLength > MAX_PHOTO_BYTES) {
    throw new Error('Dung lượng ảnh nền mẫu rỗng hoặc vượt quá giới hạn tối đa 5 MB.');
  }

  const detectedMime = detectTemplateImageMimeType(buffer, cleanPath);
  if (!detectedMime) {
    throw new Error('Tệp ảnh nền không đúng định dạng ảnh hợp lệ.');
  }

  return {
    storagePath: cleanPath,
    buffer,
    mimeType: detectedMime,
    bytes: buffer.byteLength,
  };
}

/**
 * Khóa chặt quyền xóa ảnh nền mẫu: chỉ chấp nhận tệp nằm trong tiền tố thư mục ảnh nền mẫu hợp lệ
 * (templates/drafts/ hoặc templates/published/ khi có cờ allowPublished).
 * Chặn tuyệt đối ký tự "..", thư mục weddings/ của khách hàng và mọi đường dẫn ngoài phạm vi.
 */
export function validateDeletableTemplateBackgroundPath(
  rawPath: string,
  options: { allowPublished?: boolean } = {},
): { ok: true; path: TemplateRelativeAssetPath } | { ok: false; error: string } {
  const pathCheck = validateSafeTemplateBackgroundPath(rawPath);
  if (!pathCheck.ok) {
    return pathCheck;
  }

  const allowPublished = Boolean(options.allowPublished);
  if (!allowPublished && !pathCheck.path.startsWith(TEMPLATE_DRAFT_PREFIX)) {
    return {
      ok: false,
      error: 'Chỉ được phép xóa trực tiếp ảnh phông nền tạm nằm trong thư mục templates/drafts/.',
    };
  }

  return pathCheck;
}

/**
 * Xóa an toàn một tệp ảnh phông nền mẫu khỏi Supabase Storage hoặc thư mục cục bộ.
 * Ném lỗi bảo mật ngay nếu đường dẫn nằm ngoài tiền tố thư mục ảnh nền mẫu.
 */
export async function deleteTemplateBackgroundAssetSafely(
  rawPath: string,
  options: { allowPublished?: boolean } = {},
): Promise<boolean> {
  const pathCheck = validateDeletableTemplateBackgroundPath(rawPath, options);
  if (!pathCheck.ok) {
    throw new Error(pathCheck.error);
  }

  const cleanPath = pathCheck.path;

  if (isSupabaseStorageConfigured()) {
    const client = createSupabaseAdminClient();
    const bucketName = getSupabaseStorageBucket();
    const { error } = await client.storage.from(bucketName).remove([cleanPath]);
    if (error) {
      throw new Error(`Không thể xóa ảnh phông nền mẫu: ${error.message}`);
    }
    return true;
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const diskPath = path.resolve(uploadsRoot, ...cleanPath.split('/'));
  if (!diskPath.startsWith(`${uploadsRoot}${path.sep}`)) {
    throw new Error('Đường dẫn tệp xóa vượt quá phạm vi thư mục lưu trữ cục bộ.');
  }

  try {
    await fs.unlink(diskPath);
    return true;
  } catch (err) {
    if (err && typeof err === 'object' && (err as { code?: string }).code === 'ENOENT') {
      return false;
    }
    throw err;
  }
}

export interface CreateMusicSignedUploadUrlParams {
  scope: 'library' | 'wedding';
  weddingSlug?: string | null;
  fileSize: number;
  contentType: string;
}

export interface CreateMusicSignedUploadUrlResult {
  signedUrl: string;
  token: string;
  storagePath: string;
  publicUrl: string;
}

/**
 * Cấp quyền tải tệp âm thanh trực tiếp (Direct Upload) lên Supabase Storage qua Signed URL.
 * Giúp trình duyệt đẩy thẳng file .mp3 lên Storage mà không cần qua tầng trung chuyển máy chủ.
 */
export async function createMusicSignedUploadUrl(
  params: CreateMusicSignedUploadUrlParams,
): Promise<CreateMusicSignedUploadUrlResult> {
  const { scope, weddingSlug, fileSize, contentType } = params;

  // 1. Kiểm duyệt nghiêm ngặt định dạng và dung lượng
  if (contentType !== 'audio/mpeg' && contentType !== 'audio/mp3') {
    throw new Error('Chỉ chấp nhận tệp âm thanh định dạng .mp3 (audio/mpeg).');
  }

  if (fileSize > 5 * 1024 * 1024) {
    throw new Error('Dung lượng tệp nhạc vượt quá giới hạn tối đa 5MB.');
  }

  // 2. Quy hoạch đường dẫn lưu trữ tuyệt đối an toàn
  let storagePath: string;
  if (scope === 'library') {
    const trackId = crypto.randomUUID();
    storagePath = buildMusicLibraryStoragePath(trackId, 'mp3');
  } else {
    const safeSlug = weddingSlug?.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'general';
    storagePath = buildWeddingCustomMusicStoragePath(safeSlug, Date.now(), 'mp3');
  }

  if (!isSupabaseStorageConfigured()) {
    throw new Error('Dịch vụ lưu trữ Supabase Storage chưa được cấu hình trên máy chủ.');
  }

  const client = createSupabaseAdminClient();
  const bucketName = getSupabaseStorageBucket();
  await ensurePublicStorageBucket(client, bucketName);

  const { data, error } = await client.storage
    .from(bucketName)
    .createSignedUploadUrl(storagePath, { upsert: false });

  if (error || !data) {
    throw new Error(`Không thể khởi tạo đường dẫn tải nhạc trực tiếp: ${error?.message || 'Lỗi kết nối'}`);
  }

  const { data: urlData } = client.storage.from(bucketName).getPublicUrl(storagePath);

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    storagePath,
    publicUrl: urlData.publicUrl,
  };
}

/**
 * Dọn rác an toàn khi khách đổi nhạc riêng:
 * Bắt buộc kiểm tra tiền tố music/weddings/ để tuyệt đối không bao giờ xóa nhầm bài hát trong music/library/
 */
export async function cleanupReplacedWeddingCustomMusic(
  oldStoragePath: string | null | undefined,
  newStoragePath: string | null | undefined,
): Promise<{ deleted: boolean; reason?: string }> {
  const cleanOldPath = oldStoragePath?.trim() || null;
  const cleanNewPath = newStoragePath?.trim() || null;

  if (!cleanOldPath || cleanOldPath === cleanNewPath) {
    return { deleted: false, reason: 'Đường dẫn không thay đổi' };
  }

  // Quy tắc ranh giới cốt tử: Chỉ xóa tệp thuộc nhánh music/weddings/
  if (!cleanOldPath.startsWith(MUSIC_WEDDING_STORAGE_PREFIX)) {
    return {
      deleted: false,
      reason: 'Bỏ qua vì tệp không thuộc nhánh nhạc riêng của khách, bảo vệ kho dùng chung.',
    };
  }

  if (!isSupabaseStorageConfigured()) {
    return { deleted: false, reason: 'Supabase Storage chưa được cấu hình' };
  }

  try {
    const client = createSupabaseAdminClient();
    const bucketName = getSupabaseStorageBucket();
    const { error } = await client.storage.from(bucketName).remove([cleanOldPath]);
    if (error) {
      console.error(`[cleanupReplacedWeddingCustomMusic] Xóa tệp ${cleanOldPath} thất bại:`, error.message);
      return { deleted: false, reason: error.message };
    }
    return { deleted: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Lỗi xóa tệp từ xa';
    console.error(`[cleanupReplacedWeddingCustomMusic] Lỗi ngoại lệ khi xóa tệp ${cleanOldPath}:`, err);
    return {
      deleted: false,
      reason: message,
    };
  }
}
