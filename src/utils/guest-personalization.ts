/**
 * Các hàm tiện ích cá nhân hóa tên khách mời từ chuỗi truy vấn trên đường dẫn.
 */

export const DEFAULT_GUEST_DISPLAY_NAME = 'Quý khách';
export const MAX_GUEST_NAME_LENGTH = 40;

/**
 * Giải mã an toàn chuỗi tham số URL (bao gồm cả ký tự dấu '+' đại diện cho khoảng trắng).
 */
export function safeDecodeQueryParam(rawValue: string): string {
  const normalized = rawValue.replace(/\+/g, ' ').trim();
  if (!normalized) {
    return '';
  }

  try {
    return decodeURIComponent(normalized).trim();
  } catch {
    return normalized;
  }
}

/**
 * Làm sạch chuỗi tên khách mời để ngăn chèn mã HTML/script và cắt gọn độ dài tối đa 40 ký tự.
 */
export function sanitizeGuestName(rawText: string): string {
  // Loại bỏ hoàn toàn khối script/style, thẻ HTML và ký tự điều khiển nguy hiểm
  const withoutScripts = rawText
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '');

  const cleaned = withoutScripts
    .replace(/[<>`"\\{}\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return '';
  }

  const chars = Array.from(cleaned);
  if (chars.length <= MAX_GUEST_NAME_LENGTH) {
    return cleaned;
  }

  return `${chars.slice(0, MAX_GUEST_NAME_LENGTH - 3).join('').trimEnd()}...`;
}

/**
 * Đọc, làm sạch và chuẩn hóa tên khách mời từ tham số `name` trên URL.
 * Nếu không có tham số `name` hoặc giá trị sau làm sạch rỗng, trả về giá trị mặc định.
 */
export function resolveGuestNameFromQuery(
  rawName: string | string[] | null | undefined,
  fallbackName: string = DEFAULT_GUEST_DISPLAY_NAME,
): string {
  const candidate = Array.isArray(rawName) ? rawName[0] : rawName;
  if (!candidate) {
    return fallbackName;
  }

  const decoded = safeDecodeQueryParam(candidate);
  if (!decoded) {
    return fallbackName;
  }

  const sanitized = sanitizeGuestName(decoded);
  return sanitized || fallbackName;
}

/**
 * Đọc trực tiếp tham số `name` từ chuỗi query string (ví dụ: "?name=Anh%20Tu%E1%BA%A5n").
 */
export function parseGuestNameFromSearchString(
  search: string,
  fallbackName: string = DEFAULT_GUEST_DISPLAY_NAME,
): string {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  if (!cleanSearch) {
    return fallbackName;
  }

  const pairs = cleanSearch.split('&');
  for (const pair of pairs) {
    const [rawKey, rawVal = ''] = pair.split('=');
    if (rawKey === 'name') {
      return resolveGuestNameFromQuery(rawVal, fallbackName);
    }
  }

  return fallbackName;
}
