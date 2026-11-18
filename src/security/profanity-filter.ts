/**
 * Bộ lọc từ khóa nhạy cảm, liên kết quảng cáo rác và nội dung thiếu tôn trọng lễ cưới.
 * Thiết kế cẩn trọng theo dấu thanh tiếng Việt và ranh giới từ để không chặn nhầm lời chúc lịch sự.
 */

export interface SensitiveContentCheckResult {
  isClean: boolean;
  reason: string | null;
}

// Các từ thô tục tiếng Việt có dấu rõ ràng (không trùng với từ thông dụng như "lớn", "buổi", "các")
const ACCENTED_PROFANE_WORDS = [
  'địt',
  'đụ',
  'đéo',
  'lồn',
  'buồi',
  'cặc',
  'dái',
  'đĩ',
  'điếm',
  'phò',
  'chó đẻ',
  'mất dạy',
  'khốn nạn',
  'ngu xuẩn',
  'óc chó',
  'súc vật',
  'đồ chó',
  'thằng chó',
  'con chó',
  'vãi lồn',
  'vãi cứt',
  'địt mẹ',
  'đụ má',
  'đéo mẹ',
  'con đĩ',
];

// Các từ viết tắt / tiếng lóng / tiếng Anh thô tục không gây nhầm lẫn
const UNAMBIGUOUS_SLANG_WORDS = [
  'dm',
  'dmm',
  'dkm',
  'vcl',
  'vl',
  'clm',
  'clgt',
  'cc',
  'cmm',
  'vkl',
  'fuck',
  'fucker',
  'fucking',
  'shit',
  'bullshit',
  'bitch',
  'asshole',
  'motherfucker',
  'dickhead',
  'whore',
  'slut',
];

// Các cụm từ spam, lừa đảo hoặc trêu đùa ác ý phá đám cưới
const SPAM_OR_MALICIOUS_PHRASES = [
  'nổ hũ',
  'no hu',
  'tài xỉu',
  'tai xiu',
  'cá độ',
  'ca do',
  'soi cầu',
  'soi cau',
  'lô đề',
  'lo de',
  'nhà cái',
  'nha cai',
  'cho vay nặng lãi',
  'hủy cưới',
  'huy cuoi',
  'ly hôn',
  'ly hon',
  'ly dị',
  'ly di',
  'cắm sừng',
  'cam sung',
  'đám ma',
  'dam ma',
  'chia tay sớm',
  'bỏ nhau',
];

const URL_SPAM_REGEX = /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|vn|xyz|vip|win|club|top|info|me|ly)\b)/i;
const REPEATED_CHAR_SPAM_REGEX = /(.)\1{9,}/;

function removeVietnameseDiacritics(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholePhrase(haystack: string, phrase: string): boolean {
  const escaped = escapeRegExp(phrase).replace(/\s+/g, '\\s+');
  const pattern = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'iu');
  return pattern.test(haystack);
}

/**
 * Kiểm tra một chuỗi văn bản có chứa liên kết rác, từ ngữ thô tục hay nội dung phá hoại lễ cưới hay không.
 */
export function checkSensitiveContent(text: string | null | undefined): SensitiveContentCheckResult {
  if (!text || !text.trim()) {
    return { isClean: true, reason: null };
  }

  const trimmed = text.trim();

  if (URL_SPAM_REGEX.test(trimmed)) {
    return {
      isClean: false,
      reason: 'Không được phép chèn liên kết website hoặc đường dẫn quảng cáo vào sổ lưu bút.',
    };
  }

  if (REPEATED_CHAR_SPAM_REGEX.test(trimmed)) {
    return {
      isClean: false,
      reason: 'Nội dung chứa chuỗi ký tự lặp lại bất thường. Vui lòng nhập lời chúc tự nhiên.',
    };
  }

  const lowerText = trimmed.toLowerCase();
  // Tạo hai biến thể: giữ khoảng trắng khi thay dấu câu và gộp ký tự ngắt bên trong một từ (ví dụ v.c.l -> vcl)
  const normalizedPunctuation = lowerText.replace(/[._*\-|]+/g, ' ');
  const collapsedIntraWord = lowerText.replace(/[._*\-|]+/g, '');
  const asciiSpaced = removeVietnameseDiacritics(normalizedPunctuation).toLowerCase();
  const asciiCollapsed = removeVietnameseDiacritics(collapsedIntraWord).toLowerCase();

  for (const word of ACCENTED_PROFANE_WORDS) {
    if (
      containsWholePhrase(normalizedPunctuation, word) ||
      containsWholePhrase(collapsedIntraWord, word)
    ) {
      return {
        isClean: false,
        reason: 'Nội dung chứa từ ngữ chưa phù hợp với không khí trang trọng của lễ cưới.',
      };
    }
  }

  for (const slang of UNAMBIGUOUS_SLANG_WORDS) {
    if (
      containsWholePhrase(asciiSpaced, slang) ||
      containsWholePhrase(asciiCollapsed, slang)
    ) {
      return {
        isClean: false,
        reason: 'Nội dung chứa từ ngữ chưa phù hợp với không khí trang trọng của lễ cưới.',
      };
    }
  }

  for (const phrase of SPAM_OR_MALICIOUS_PHRASES) {
    if (
      containsWholePhrase(normalizedPunctuation, phrase) ||
      containsWholePhrase(asciiSpaced, phrase) ||
      containsWholePhrase(asciiCollapsed, phrase)
    ) {
      return {
        isClean: false,
        reason: 'Nội dung chứa cụm từ không phù hợp hoặc mang tính quấy rối lễ cưới.',
      };
    }
  }

  return { isClean: true, reason: null };
}

/**
 * Kiểm tra đồng thời tên khách mời và nội dung lời chúc trước khi lưu trữ.
 */
export function validateWishContentSafety(
  guestName: string,
  message?: string | null,
): SensitiveContentCheckResult {
  const nameCheck = checkSensitiveContent(guestName);
  if (!nameCheck.isClean) {
    return {
      isClean: false,
      reason: nameCheck.reason ?? 'Tên khách mời chứa nội dung không phù hợp.',
    };
  }

  const messageCheck = checkSensitiveContent(message);
  if (!messageCheck.isClean) {
    return messageCheck;
  }

  return { isClean: true, reason: null };
}
