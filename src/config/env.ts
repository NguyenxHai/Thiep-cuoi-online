/**
 * Đọc và kiểm tra biến môi trường bắt buộc cho kết nối Supabase và Supabase Storage.
 * Không lưu trữ khóa bí mật trực tiếp trong mã nguồn.
 */

import { SITE_CONTACT_INFO } from './site-contact';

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
 * Lấy đường dẫn liên hệ Zalo dùng trên giao diện sau khi khách gửi yêu cầu đặt làm thiệp.
 */
export function getZaloConsultUrl(customEnv?: Record<string, string | undefined>): string {
  const configured = readEnvValue('NEXT_PUBLIC_ZALO_URL', customEnv);
  if (!configured || configured.includes('0900000000')) {
    return SITE_CONTACT_INFO.zaloHref;
  }
  return configured;
}

/**
 * Đọc mật khẩu quản trị và khóa ký phiên đăng nhập Trang Admin từ biến môi trường.
 */
export function getAdminAccessConfig(
  customEnv?: Record<string, string | undefined>,
): { accessPassword: string; sessionSecret: string; isUsingDefaultDevPassword: boolean } {
  const rawPassword = readEnvValue('ADMIN_ACCESS_PASSWORD', customEnv);
  const hasRealPassword = Boolean(
    rawPassword && !rawPassword.includes('change-this-admin-password'),
  );
  const accessPassword = hasRealPassword ? rawPassword! : 'admin123456';

  const rawSecret = readEnvValue('ADMIN_SESSION_SECRET', customEnv);
  const hasRealSecret = Boolean(
    rawSecret && !rawSecret.includes('change-this-session-secret'),
  );
  const sessionSecret = hasRealSecret
    ? rawSecret!
    : `local-admin-secret::${accessPassword}`;

  return {
    accessPassword,
    sessionSecret,
    isUsingDefaultDevPassword: !hasRealPassword,
  };
}
