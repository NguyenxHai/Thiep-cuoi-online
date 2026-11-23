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
