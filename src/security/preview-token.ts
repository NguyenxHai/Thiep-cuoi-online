import crypto from 'node:crypto';
import { getAdminAccessConfig } from '@/config/env';

export const TEMPLATE_PREVIEW_TOKEN_TTL_MS = 30 * 60 * 1000;

interface ScopedPreviewPayload {
  tid: string;
  tslug: string;
  iat: number;
  exp: number;
  nonce: string;
}

export interface VerifiedTemplatePreviewToken {
  valid: boolean;
  templateId?: string;
  templateSlug?: string;
  expiresAt?: number;
  reason?: string;
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`tpl-preview:${encodedPayload}`).digest('hex');
}

/**
 * Ký mã xem thử bản nháp ngắn hạn (mặc định 30 phút) giới hạn chặt theo đúng mẫu (templateId + templateSlug).
 * Không gắn User-Agent để Admin có thể quét QR mở trực tiếp từ Zalo / Messenger / Safari trên điện thoại
 * mà không cấp quyền quản trị hay đọc được bất kỳ bản nháp nào khác.
 */
export function createTemplatePreviewToken(options: {
  templateId: string;
  templateSlug: string;
  nowMs?: number;
  ttlMs?: number;
}): {
  token: string;
  expiresAtMs: number;
  expiresAtIso: string;
  expiresInSeconds: number;
} {
  const nowMs = options.nowMs ?? Date.now();
  const ttlMs = Math.min(TEMPLATE_PREVIEW_TOKEN_TTL_MS, Math.max(60_000, options.ttlMs ?? TEMPLATE_PREVIEW_TOKEN_TTL_MS));
  const expiresAtMs = nowMs + ttlMs;
  const { sessionSecret } = getAdminAccessConfig();

  const payloadObj: ScopedPreviewPayload = {
    tid: options.templateId.trim(),
    tslug: options.templateSlug.trim().toLowerCase(),
    iat: nowMs,
    exp: expiresAtMs,
    nonce: crypto.randomBytes(6).toString('hex'),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const signature = signPayload(encodedPayload, sessionSecret);

  return {
    token: `pt1.${encodedPayload}.${signature}`,
    expiresAtMs,
    expiresAtIso: new Date(expiresAtMs).toISOString(),
    expiresInSeconds: Math.floor(ttlMs / 1000),
  };
}

/**
 * Xác thực mã xem thử ngắn hạn từ URL điện thoại và đối chiếu đúng đường dẫn mẫu đang yêu cầu.
 */
export function verifyTemplatePreviewToken(
  rawToken: string | null | undefined,
  expected: { templateSlug: string; nowMs?: number },
): VerifiedTemplatePreviewToken {
  const cleanToken = rawToken?.trim() || '';
  if (!cleanToken) {
    return { valid: false, reason: 'Thiếu mã xác thực xem thử.' };
  }

  const parts = cleanToken.split('.');
  if (parts.length !== 3 || parts[0] !== 'pt1') {
    return { valid: false, reason: 'Định dạng liên kết xem thử không hợp lệ.' };
  }

  const encodedPayload = parts[1];
  const providedSig = parts[2];
  if (!encodedPayload || !providedSig) {
    return { valid: false, reason: 'Liên kết xem thử bị thiếu dữ liệu xác thực.' };
  }

  const { sessionSecret } = getAdminAccessConfig();
  const expectedSig = signPayload(encodedPayload, sessionSecret);
  if (!timingSafeCompareStrings(providedSig, expectedSig)) {
    return { valid: false, reason: 'Chữ ký liên kết xem thử không hợp lệ.' };
  }

  let parsed: ScopedPreviewPayload;
  try {
    parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as ScopedPreviewPayload;
  } catch {
    return { valid: false, reason: 'Không thể giải mã liên kết xem thử.' };
  }

  const nowMs = expected.nowMs ?? Date.now();
  if (
    !parsed ||
    typeof parsed.tid !== 'string' ||
    !parsed.tid ||
    typeof parsed.tslug !== 'string' ||
    !parsed.tslug ||
    !Number.isFinite(parsed.iat) ||
    !Number.isFinite(parsed.exp)
  ) {
    return { valid: false, reason: 'Nội dung mã xem thử không hợp lệ.' };
  }

  if (parsed.iat > nowMs + 60_000 || parsed.exp - parsed.iat > TEMPLATE_PREVIEW_TOKEN_TTL_MS + 60_000) {
    return { valid: false, reason: 'Thời hạn mã xem thử không hợp lệ.' };
  }

  if (parsed.exp <= nowMs) {
    return { valid: false, reason: 'Liên kết xem thử đã hết hạn sau 30 phút.' };
  }

  const expectedSlug = expected.templateSlug.trim().toLowerCase();
  if (parsed.tslug !== expectedSlug) {
    return { valid: false, reason: 'Mã xem thử không thuộc mẫu thiệp này.' };
  }

  return {
    valid: true,
    templateId: parsed.tid,
    templateSlug: parsed.tslug,
    expiresAt: parsed.exp,
  };
}
