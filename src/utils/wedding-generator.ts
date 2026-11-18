import { randomInt } from 'node:crypto';

/**
 * Tiện ích sinh đường dẫn thiệp cưới (slug) chuẩn tiếng Việt không trùng lặp
 * và mã PIN bảo mật gồm 6 chữ số ngẫu nhiên.
 */

/**
 * Chuyển chuỗi tiếng Việt có dấu thành đường dẫn chữ thường không dấu nối bằng dấu gạch ngang.
 */
export function toVietnameseSlug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Sinh đường dẫn riêng duy nhất từ tên chú rể, tên cô dâu và ngày cưới.
 * Nếu bị trùng với danh sách đường dẫn đã tồn tại, tự động nối thêm ngày cưới hoặc hậu tố số (-2, -3...).
 */
export function generateUniqueWeddingSlug(
  groomShortName: string,
  brideShortName: string,
  solarDate: string,
  existingSlugs: Iterable<string>,
): string {
  const existingSet = new Set(Array.from(existingSlugs, (s) => s.toLowerCase().trim()));
  const basePair = toVietnameseSlug(`${groomShortName} ${brideShortName}`) || 'thiep-cuoi';
  const normalizedBase = basePair.slice(0, 56).replace(/-+$/g, '');

  if (!existingSet.has(normalizedBase)) {
    return normalizedBase;
  }

  // Nếu trùng tên cặp đôi, ưu tiên thử nối thêm ngày cưới (VD: 20-12-2026 -> 2012 hoặc 2026-12-20)
  const cleanDate = toVietnameseSlug(solarDate);
  if (cleanDate) {
    const withDate = `${normalizedBase}-${cleanDate}`.slice(0, 75).replace(/-+$/g, '');
    if (!existingSet.has(withDate)) {
      return withDate;
    }
  }

  // Nếu vẫn trùng, nối thêm hậu tố số tăng dần (-2, -3...)
  let counter = 2;
  while (counter < 10000) {
    const candidate = `${normalizedBase}-${counter}`.slice(0, 80);
    if (!existingSet.has(candidate)) {
      return candidate;
    }
    counter += 1;
  }

  return `${normalizedBase}-${Date.now()}`.slice(0, 80);
}

/**
 * Sinh mã PIN bảo mật gồm 6 chữ số ngẫu nhiên an toàn để bàn giao cho chủ thiệp.
 */
export function generateSixDigitPasscode(): string {
  return String(randomInt(100000, 1000000));
}
