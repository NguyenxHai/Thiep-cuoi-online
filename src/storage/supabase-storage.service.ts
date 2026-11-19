import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSupabaseStorageBucket, isSupabaseStorageConfigured } from '../config/env';
import { createSupabaseAdminClient } from '../config/supabase-client';

export type WeddingMediaKind = 'photo' | 'audio' | 'og';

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
export const MAX_OG_BYTES = 300 * 1024; // 300 KB tối đa cho ảnh bìa chia sẻ Zalo / Messenger (1200x630 JPG)
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB tối đa cho tệp nhạc nền

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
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
      : mediaKind === 'og'
        ? MAX_OG_BYTES
        : MAX_PHOTO_BYTES;

  if (sizeBytes > maxBytes) {
    return {
      ok: false,
      error:
        mediaKind === 'audio'
          ? 'Dung lượng nhạc nền vượt quá giới hạn tối đa 15 MB.'
          : mediaKind === 'og'
            ? 'Ảnh bìa chia sẻ OpenGraph phải nhỏ hơn 300 KB để bot Zalo và Messenger quét kịp.'
            : 'Dung lượng ảnh cưới vượt quá giới hạn tối đa 5 MB mỗi tấm. Vui lòng nén nhẹ ảnh trước khi tải lên.',
    };
  }

  const allowedMap =
    mediaKind === 'audio'
      ? ALLOWED_AUDIO_TYPES
      : mediaKind === 'og'
        ? ALLOWED_OG_TYPES
        : ALLOWED_IMAGE_TYPES;
  const extension = allowedMap[mimeType.toLowerCase()];

  if (!extension) {
    return {
      ok: false,
      error:
        mediaKind === 'audio'
          ? 'Định dạng nhạc nền chưa hỗ trợ (chấp nhận MP3, WAV, M4A, OGG).'
          : mediaKind === 'og'
            ? 'Ảnh bìa chia sẻ Zalo / Messenger bắt buộc sử dụng định dạng JPG.'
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
  if (!error && Array.isArray(buckets) && buckets.some((b) => b.name === bucketName)) {
    return;
  }

  await client.storage.createBucket(bucketName, {
    public: true,
    fileSizeLimit: MAX_AUDIO_BYTES,
  });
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

  const safeSlug = options.weddingSlug?.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'general';
  const fileName =
    options.mediaKind === 'og'
      ? normalizeSeoMediaFileName(options.customFilename || `og-${safeSlug}`, validation.extension)
      : `${crypto.randomUUID()}.${validation.extension}`;
  const subFolder =
    options.mediaKind === 'audio' ? 'audio' : options.mediaKind === 'og' ? 'og' : 'photos';
  // Gom toàn bộ tệp của từng đám cưới vào thư mục riêng weddings/<slug>/... để dễ dàng dọn dẹp khi xóa ảnh hoặc đóng thiệp
  const objectPath = `weddings/${safeSlug}/${subFolder}/${fileName}`;

  if (isSupabaseStorageConfigured()) {
    const client = createSupabaseAdminClient();
    const bucketName = getSupabaseStorageBucket();

    const uploadOptions = {
      contentType: options.mimeType || 'application/octet-stream',
      cacheControl: '31536000',
      upsert: options.mediaKind === 'og',
    };

    let uploadRes = await client.storage.from(bucketName).upload(objectPath, fileBuffer, uploadOptions);

    if (uploadRes.error && /bucket/i.test(uploadRes.error.message)) {
      await ensurePublicStorageBucket(client, bucketName);
      uploadRes = await client.storage.from(bucketName).upload(objectPath, fileBuffer, uploadOptions);
    }

    if (uploadRes.error) {
      throw new Error(`Không thể tải tệp lên Supabase Storage: ${uploadRes.error.message}`);
    }

    const { data: urlData } = client.storage.from(bucketName).getPublicUrl(objectPath);
    const publicUrl = urlData.publicUrl;

    if (options.mediaKind === 'photo' || options.mediaKind === 'og') {
      return {
        source: 'supabase-storage',
        media_kind: options.mediaKind,
        storage_path: objectPath,
        url: publicUrl,
        thumb_url: publicUrl,
        full_url: publicUrl,
        format: validation.extension,
        bytes: fileBuffer.byteLength,
      };
    }

    return {
      source: 'supabase-storage',
      media_kind: 'audio',
      storage_path: objectPath,
      url: publicUrl,
      format: validation.extension,
      bytes: fileBuffer.byteLength,
    };
  }

  // Chế độ chạy thử cục bộ khi chưa cấu hình khóa Supabase: lưu vào public/uploads/weddings/<slug> và đọc qua /api/media/local
  const diskDir = path.join(process.cwd(), 'public', 'uploads', 'weddings', safeSlug);
  await fs.mkdir(diskDir, { recursive: true });
  await fs.writeFile(path.join(diskDir, fileName), fileBuffer);

  const localServeUrl = `/api/media/local/weddings/${safeSlug}/${fileName}`;

  if (options.mediaKind === 'photo' || options.mediaKind === 'og') {
    return {
      source: 'local',
      media_kind: options.mediaKind,
      storage_path: `weddings/${safeSlug}/${fileName}`,
      url: localServeUrl,
      thumb_url: localServeUrl,
      full_url: localServeUrl,
      format: validation.extension,
      bytes: fileBuffer.byteLength,
    };
  }

  return {
    source: 'local',
    media_kind: 'audio',
    storage_path: `weddings/${safeSlug}/${fileName}`,
    url: localServeUrl,
    format: validation.extension,
    bytes: fileBuffer.byteLength,
  };
}

/**
 * Thu thập toàn bộ đường dẫn ảnh đang được sử dụng trong hồ sơ thiệp cưới.
 */
export function collectWeddingMediaUrls(
  coverImageUrl: string | null | undefined,
  albumPhotos: Array<{ url?: string | null; thumb_url?: string | null; full_url?: string | null }>,
  ogImageUrl?: string | null,
): string[] {
  const urls = new Set<string>();
  if (coverImageUrl?.trim()) {
    urls.add(coverImageUrl.trim());
  }
  if (ogImageUrl?.trim()) {
    urls.add(ogImageUrl.trim());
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
        `weddings/${safeSlug}/photos`,
        `weddings/${safeSlug}/audio`,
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
