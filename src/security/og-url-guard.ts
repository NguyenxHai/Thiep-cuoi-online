import { isIP } from 'node:net';

const PRIVATE_HOST_SUFFIXES = ['.local', '.internal', '.localhost', '.home', '.lan'];
const SUPABASE_PUBLIC_STORAGE_PREFIX = '/storage/v1/object/public/';

function normalizeHostname(raw: string): string {
  return raw.trim().toLowerCase().replace(/^www\./, '');
}

function getConfiguredAllowedHosts(): Set<string> {
  const allowed = new Set<string>();
  const envCandidates = [
    process.env.SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.APP_BASE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
  ];

  for (const candidate of envCandidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) {
      continue;
    }
    try {
      const parsed = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
      const host = parsed.hostname.trim().toLowerCase();
      if (host) {
        allowed.add(host);
        allowed.add(normalizeHostname(host));
      }
    } catch {
      // Bỏ qua giá trị cấu hình URL không hợp lệ
    }
  }

  return allowed;
}

/**
 * Kiểm tra đường dẫn ảnh từ xa có thuộc kho lưu trữ chính thức hoặc tên miền tin cậy của website không,
 * ngăn máy chủ bị lợi dụng tải dữ liệu từ địa chỉ nội bộ hoặc tên miền lạ (chống SSRF).
 */
export function isTrustedOgImageUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') {
    return false;
  }

  if (parsed.username || parsed.password) {
    return false;
  }

  if (parsed.port && parsed.port !== '443') {
    return false;
  }

  const host = parsed.hostname.trim().toLowerCase();
  if (!host) {
    return false;
  }

  // Chặn mọi địa chỉ IP trực tiếp (IPv4 / IPv6), localhost và tên miền nội bộ
  if (
    isIP(host) !== 0 ||
    host === 'localhost' ||
    PRIVATE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    return false;
  }

  const configuredHosts = getConfiguredAllowedHosts();
  if (configuredHosts.has(host) || configuredHosts.has(normalizeHostname(host))) {
    return true;
  }

  if (
    host.endsWith('.supabase.co') &&
    parsed.pathname.startsWith(SUPABASE_PUBLIC_STORAGE_PREFIX)
  ) {
    return true;
  }

  return false;
}
