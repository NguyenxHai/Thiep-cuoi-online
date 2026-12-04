/**
 * Chuyển đổi đường dẫn tương đối lưu trong bucket Supabase Storage (ví dụ: templates/published/...)
 * thành đường dẫn công khai dùng cho giao diện (không kéo module fs/node để dùng được trên cả Server lẫn Client).
 */
export function resolveTemplateAssetPublicUrl(rawPathOrUrl: string | null | undefined): string | null {
  const trimmed = rawPathOrUrl?.trim();
  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\/.+/i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }

  const cleanPath = trimmed.replace(/^\/+/, '');
  if (!cleanPath || cleanPath.includes('..')) {
    return null;
  }

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const isRealSupabase =
    Boolean(supabaseUrl && serviceKey) &&
    !supabaseUrl.includes('your-project-ref') &&
    !serviceKey.includes('your-supabase');

  if (isRealSupabase) {
    const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'wedding-media').trim() || 'wedding-media';
    const encodedPath = cleanPath
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    return `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
  }

  return `/api/media/local/${cleanPath}`;
}

/**
 * Kiểm tra đường dẫn ảnh có phải ảnh mẫu mặc định dựng sẵn của hệ thống xem thử hay không.
 */
export function isSampleDemoWeddingPhoto(url?: string | null): boolean {
  const trimmed = url?.trim().toLowerCase() ?? '';
  return trimmed.startsWith('/assets/weddings/phuong-huan/');
}

/**
 * Kiểm tra đường dẫn ảnh có phải ảnh cưới thật của cặp đôi hay chỉ là ảnh minh họa vector (.svg) / ảnh mẫu mặc định.
 */
export function isCustomCouplePhotoUrl(url?: string | null): url is string {
  const trimmed = url?.trim() ?? '';
  if (!trimmed) {
    return false;
  }
  const lower = trimmed.toLowerCase();
  if (lower.endsWith('.svg') || isSampleDemoWeddingPhoto(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Ưu tiên ảnh bìa thật của cặp đôi, tự động giữ ảnh mẫu nghệ thuật nếu đang dùng dữ liệu minh họa (.svg).
 */
export function resolveCuratedHeroPhoto(
  coverImageUrl: string | null | undefined,
  fallbackPhoto: string,
): string {
  return isCustomCouplePhotoUrl(coverImageUrl) ? coverImageUrl.trim() : fallbackPhoto;
}

/**
 * Lấy danh sách ảnh album thật của cặp đôi; nếu là bộ dữ liệu xem thử (.svg / ảnh mẫu) hoặc trống thì giữ bộ ảnh chuẩn của mẫu.
 */
export function resolveCuratedAlbumPhotos(
  coverImageUrl: string | null | undefined,
  rawAlbum: ReadonlyArray<
    | string
    | {
        url?: string | null;
        full_url?: string | null;
        thumb_url?: string | null;
        photo_url?: string | null;
      }
  >,
  fallbackAlbum: string[],
): string[] {
  if (!isCustomCouplePhotoUrl(coverImageUrl)) {
    return fallbackAlbum;
  }
  const urls = rawAlbum
    .map((item) =>
      typeof item === 'string'
        ? item
        : item?.full_url || item?.photo_url || item?.url || item?.thumb_url || '',
    )
    .map((u) => u.trim())
    .filter((u) => u.length > 0);
  if (urls.some((u) => !isCustomCouplePhotoUrl(u))) {
    return fallbackAlbum;
  }
  return urls.length > 0 ? urls : fallbackAlbum;
}

/**
 * Trả về danh sách AlbumPhoto đầy đủ metadata cho Gallery 3D / Lightbox:
 * ưu tiên album thật của khách hàng, ngược lại dùng album chuẩn của đúng mẫu đang hiển thị.
 */
export function resolveCuratedAlbumRecords<
  T extends {
    url?: string | null;
    full_url?: string | null;
    thumb_url?: string | null;
    photo_url?: string | null;
  },
>(
  coverImageUrl: string | null | undefined,
  rawAlbum: ReadonlyArray<T>,
  fallbackAlbum: T[],
): T[] {
  if (!isCustomCouplePhotoUrl(coverImageUrl)) {
    return fallbackAlbum;
  }
  const customOnly = rawAlbum.filter((item) =>
    isCustomCouplePhotoUrl(item?.full_url || item?.photo_url || item?.url || item?.thumb_url),
  );
  return customOnly.length > 0 ? customOnly : fallbackAlbum;
}
