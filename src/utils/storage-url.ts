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
 * Kiểm tra đường dẫn ảnh có phải ảnh cưới thật của cặp đôi hay chỉ là ảnh minh họa vector (.svg) mặc định.
 */
export function isCustomCouplePhotoUrl(url?: string | null): url is string {
  return Boolean(url && url.trim().length > 0 && !url.trim().toLowerCase().endsWith('.svg'));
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
 * Lấy danh sách ảnh album thật của cặp đôi; nếu là bộ dữ liệu xem thử (.svg) hoặc trống thì giữ bộ ảnh chuẩn của mẫu.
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
  const trimmedCover = coverImageUrl?.trim() ?? '';
  if (trimmedCover.toLowerCase().endsWith('.svg')) {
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
  if (urls.some((u) => u.toLowerCase().endsWith('.svg'))) {
    return fallbackAlbum;
  }
  const realUrls = urls.filter((url) => isCustomCouplePhotoUrl(url));
  return realUrls.length > 0 ? realUrls : fallbackAlbum;
}
