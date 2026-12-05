import { headers } from 'next/headers';

/**
 * Xác định địa chỉ tên miền công khai của trang web phía máy chủ để sinh liên kết chia sẻ chuẩn.
 */
export async function resolvePublicSiteOrigin(): Promise<string> {
  const configured = process.env.APP_BASE_URL?.trim().replace(/\/+$/, '');
  if (configured && !configured.includes('localhost') && !configured.includes('127.0.0.1')) {
    return configured;
  }

  try {
    const reqHeaders = await headers();
    const forwardedHost = reqHeaders.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || reqHeaders.get('host')?.trim();
    if (host) {
      const forwardedProto = reqHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim();
      const proto =
        forwardedProto ||
        (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
      return `${proto}://${host}`;
    }
  } catch {
    // Dự phòng khi không có ngữ cảnh yêu cầu HTTP
  }

  return configured || 'http://localhost:3000';
}

/**
 * Ghép đường dẫn tương đối thành liên kết đầy đủ theo tên miền gốc.
 */
export function toAbsoluteUrl(origin: string, urlOrPath: string): string {
  if (/^https?:\/\/.+/i.test(urlOrPath)) {
    return urlOrPath;
  }
  const normalizedPath = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${origin}${normalizedPath}`;
}

