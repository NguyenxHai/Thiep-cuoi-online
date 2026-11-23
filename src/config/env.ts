/**
 * Đọc và kiểm tra biến môi trường bắt buộc cho kết nối Supabase và Supabase Storage.
 * Không lưu trữ khóa bí mật trực tiếp trong mã nguồn.
 */

import crypto from 'node:crypto';
import { SITE_CONTACT_INFO } from './site-contact';

const globalForAdminFallbackSecret = globalThis as unknown as {
  __weddingAdminRuntimeSecret?: string;
};

function getEphemeralRuntimeSecret(): string {
  if (!globalForAdminFallbackSecret.__weddingAdminRuntimeSecret) {
    globalForAdminFallbackSecret.__weddingAdminRuntimeSecret = crypto
      .randomBytes(32)
      .toString('hex');
  }
  return globalForAdminFallbackSecret.__weddingAdminRuntimeSecret;
}

function isLocalRuntimeEnv(customEnv?: Record<string, string | undefined>): boolean {
  const isCloudPlatform = Boolean(
    readEnvValue('VERCEL', customEnv) ||
      readEnvValue('RAILWAY_ENVIRONMENT', customEnv) ||
      readEnvValue('RENDER', customEnv) ||
      readEnvValue('FLY_APP_NAME', customEnv),
  );
  if (isCloudPlatform) {
    return false;
  }

  const baseUrl = readEnvValue('APP_BASE_URL', customEnv) || '';
  if (!baseUrl) {
    return true;
  }

  return (
    baseUrl.includes('localhost') ||
    baseUrl.includes('127.0.0.1') ||
    baseUrl.includes('192.168.')
  );
}

export interface SupabasePublicEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
  appBaseUrl: string;
}

export interface SupabaseAdminEnv extends SupabasePublicEnv {
  supabaseServiceRoleKey: string;
}

export interface TelegramBotEnv {
  botToken: string;
  chatId: string;
}

export interface GmailNotifierEnv {
  gmailUser: string;
  gmailAppPassword: string;
  receiverEmail: string;
}

export interface GeminiEnv {
  apiKey: string;
  model: string;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

function readEnvValue(key: string, customEnv?: Record<string, string | undefined>): string | undefined {
  if (customEnv && key in customEnv) {
    return customEnv[key]?.trim();
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key]?.trim();
  }
  return undefined;
}

function requireFirstEnvValue(
  keys: string[],
  customEnv?: Record<string, string | undefined>,
): string {
  for (const key of keys) {
    const value = readEnvValue(key, customEnv);
    if (value) {
      return value;
    }
  }

  throw new Error(
    `Thiếu biến môi trường bắt buộc "${keys[0]}". Vui lòng kiểm tra tệp cấu hình môi trường cục bộ dựa theo .env.example.`,
  );
}

/**
 * Lấy cấu hình kết nối máy chủ an toàn (chỉ sử dụng phía Backend với khóa service_role).
 * Khóa kết nối không bao giờ được truyền ra trình duyệt.
 */
export function getAdminEnv(customEnv?: Record<string, string | undefined>): SupabaseAdminEnv {
  const supabaseUrl = requireFirstEnvValue(
    ['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL'],
    customEnv,
  );
  const supabaseServiceRoleKey = requireFirstEnvValue(['SUPABASE_SERVICE_ROLE_KEY'], customEnv);
  const supabaseAnonKey =
    readEnvValue('SUPABASE_ANON_KEY', customEnv) ||
    readEnvValue('NEXT_PUBLIC_SUPABASE_ANON_KEY', customEnv) ||
    '';
  const appBaseUrl = readEnvValue('APP_BASE_URL', customEnv) || 'http://localhost:3000';

  return {
    supabaseUrl,
    supabaseAnonKey,
    appBaseUrl,
    supabaseServiceRoleKey,
  };
}

/**
 * Giữ tương thích ngược cho cấu hình tên miền gốc và kết nối máy chủ.
 */
export function getPublicEnv(customEnv?: Record<string, string | undefined>): SupabasePublicEnv {
  const adminEnv = getAdminEnv(customEnv);
  return {
    supabaseUrl: adminEnv.supabaseUrl,
    supabaseAnonKey: adminEnv.supabaseAnonKey,
    appBaseUrl: adminEnv.appBaseUrl,
  };
}

/**
 * Lấy tên bucket Supabase Storage dùng để lưu ảnh cưới và nhạc nền.
 */
export function getSupabaseStorageBucket(
  customEnv?: Record<string, string | undefined>,
): string {
  return readEnvValue('SUPABASE_STORAGE_BUCKET', customEnv) || 'wedding-media';
}

/**
 * Kiểm tra xem cấu hình Supabase và khóa quản trị phục vụ tải tệp lên Supabase Storage đã sẵn sàng hay chưa.
 */
export function isSupabaseStorageConfigured(
  customEnv?: Record<string, string | undefined>,
): boolean {
  const supabaseUrl =
    readEnvValue('SUPABASE_URL', customEnv) || readEnvValue('NEXT_PUBLIC_SUPABASE_URL', customEnv);
  const serviceKey = readEnvValue('SUPABASE_SERVICE_ROLE_KEY', customEnv);

  if (!supabaseUrl || !serviceKey) {
    return false;
  }

  if (supabaseUrl.includes('your-project-ref') || serviceKey.includes('your-supabase')) {
    return false;
  }

  return true;
}

/**
 * Lấy cấu hình Telegram Bot nếu đã được thiết lập thực tế (không chứa giá trị mẫu).
 */
export function getTelegramBotEnv(
  customEnv?: Record<string, string | undefined>,
): TelegramBotEnv | null {
  const botToken = readEnvValue('TELEGRAM_BOT_TOKEN', customEnv);
  const chatId = readEnvValue('TELEGRAM_CHAT_ID', customEnv);

  if (!botToken || !chatId) {
    return null;
  }

  if (botToken.includes('your-telegram') || chatId.includes('your-telegram')) {
    return null;
  }

  return { botToken, chatId };
}

/**
 * Lấy cấu hình Gmail (Mật khẩu ứng dụng Google) để gửi thông báo đơn hàng và cảnh báo hệ thống.
 */
export function getGmailNotifierEnv(
  customEnv?: Record<string, string | undefined>,
): GmailNotifierEnv | null {
  const gmailUser = readEnvValue('GMAIL_USER', customEnv);
  const rawAppPassword = readEnvValue('GMAIL_APP_PASSWORD', customEnv);
  const receiverInput = readEnvValue('ALERT_RECEIVER_EMAIL', customEnv);

  if (!gmailUser || !rawAppPassword) {
    return null;
  }

  if (
    gmailUser.includes('your-email') ||
    rawAppPassword.includes('your-gmail-app-password')
  ) {
    return null;
  }

  const gmailAppPassword = rawAppPassword.replace(/\s+/g, '');
  if (!gmailAppPassword) {
    return null;
  }

  const receiverEmail =
    receiverInput && !receiverInput.includes('your-email') ? receiverInput : gmailUser;

  return { gmailUser, gmailAppPassword, receiverEmail };
}

/**
 * Đọc khóa kết nối và tên mô hình AI ở tầng máy chủ.
 * Báo lỗi tường minh ngay khi thiếu khóa hoặc bị gọi nhầm phía trình duyệt,
 * tránh để thư viện gọi API phát sinh lỗi mơ hồ lúc vận hành.
 */
export function getGeminiEnv(
  customEnv?: Record<string, string | undefined>,
): GeminiEnv {
  if (typeof window !== 'undefined') {
    throw new Error(
      'Không được phép đọc cấu hình khóa kết nối AI trên trình duyệt khách mời.',
    );
  }

  const apiKey = readEnvValue('GEMINI_API_KEY', customEnv);
  if (
    !apiKey ||
    /^your[-_]/i.test(apiKey) ||
    apiKey.toLowerCase().includes('your-gemini') ||
    apiKey.toLowerCase().includes('change-this')
  ) {
    throw new Error(
      'Thiếu khóa kết nối GEMINI_API_KEY ở tầng máy chủ. Vui lòng khai báo GEMINI_API_KEY trong tệp .env.local (cục bộ) hoặc mục Environment Variables trên Vercel (không dùng tiền tố NEXT_PUBLIC_).',
    );
  }

  const configuredModel = readEnvValue('GEMINI_MODEL', customEnv);
  const model = configuredModel || DEFAULT_GEMINI_MODEL;

  return {
    apiKey,
    model,
  };
}

/**
 * Kiểm tra xem cấu hình kết nối dịch vụ AI ở tầng máy chủ đã sẵn sàng hay chưa.
 */
export function isGeminiConfigured(
  customEnv?: Record<string, string | undefined>,
): boolean {
  try {
    getGeminiEnv(customEnv);
    return true;
  } catch {
    return false;
  }
}

/**
 * Lấy đường dẫn liên hệ Zalo dùng trên giao diện sau khi khách gửi yêu cầu đặt làm thiệp.
 */
export function getZaloConsultUrl(customEnv?: Record<string, string | undefined>): string {
  const configured = readEnvValue('NEXT_PUBLIC_ZALO_URL', customEnv);
  if (!configured || configured.includes('0900000000')) {
    return SITE_CONTACT_INFO.zaloHref;
  }
  return configured;
}

export interface AdminAccessConfig {
  accessPassword: string;
  accessPin: string;
  accessPasswordHash: string;
  accessPinHash: string;
  sessionSecret: string;
  isUsingDefaultDevPassword: boolean;
  hasConfiguredCredentials: boolean;
  isAdminLoginReady: boolean;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

/**
 * Đọc mật khẩu quản trị, mã PIN quản trị và khóa ký phiên đăng nhập Trang Admin từ biến môi trường.
 * Khi triển khai lên mạng thực tế, bắt buộc phải thiết lập ít nhất mật khẩu hoặc mã PIN riêng.
 */
export function getAdminAccessConfig(
  customEnv?: Record<string, string | undefined>,
): AdminAccessConfig {
  const rawPassword = readEnvValue('ADMIN_ACCESS_PASSWORD', customEnv);
  const rawPasswordHash = readEnvValue('ADMIN_ACCESS_PASSWORD_HASH', customEnv)?.toLowerCase();
  const hasRealPassword = Boolean(
    rawPassword && !rawPassword.includes('change-this-admin-password'),
  );
  const hasPasswordHash = Boolean(rawPasswordHash && /^[a-f0-9]{64}$/.test(rawPasswordHash));

  const rawPin = readEnvValue('ADMIN_ACCESS_PIN', customEnv);
  const rawPinHash = readEnvValue('ADMIN_ACCESS_PIN_HASH', customEnv)?.toLowerCase();
  const hasRealPin = Boolean(rawPin && !rawPin.includes('change-this-admin-pin'));
  const hasPinHash = Boolean(rawPinHash && /^[a-f0-9]{64}$/.test(rawPinHash));

  const hasConfiguredCredentials = hasRealPassword || hasPasswordHash || hasRealPin || hasPinHash;
  const isLocal = isLocalRuntimeEnv(customEnv);

  const accessPassword = hasRealPassword
    ? rawPassword!
    : !hasConfiguredCredentials && isLocal
      ? 'admin123456'
      : '';
  const accessPin = hasRealPin ? rawPin! : '';

  const accessPasswordHash = hasPasswordHash
    ? rawPasswordHash!
    : accessPassword
      ? sha256Hex(accessPassword)
      : '';
  const accessPinHash = hasPinHash
    ? rawPinHash!
    : accessPin
      ? sha256Hex(accessPin)
      : '';

  const rawSecret = readEnvValue('ADMIN_SESSION_SECRET', customEnv);
  const hasRealSecret = Boolean(
    rawSecret && !rawSecret.includes('change-this-session-secret'),
  );
  const sessionSecret = hasRealSecret
    ? rawSecret!
    : isLocal && (accessPassword || accessPin)
      ? `local-admin-secret::${accessPasswordHash || accessPinHash}`
      : getEphemeralRuntimeSecret();

  return {
    accessPassword,
    accessPin,
    accessPasswordHash,
    accessPinHash,
    sessionSecret,
    isUsingDefaultDevPassword: !hasConfiguredCredentials && isLocal,
    hasConfiguredCredentials,
    isAdminLoginReady: Boolean(accessPasswordHash || accessPinHash),
  };
}
