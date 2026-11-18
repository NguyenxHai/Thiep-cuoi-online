/**
 * Đọc và kiểm tra biến môi trường bắt buộc cho kết nối Supabase.
 * Không lưu trữ khóa bí mật trực tiếp trong mã nguồn.
 */

export interface SupabasePublicEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
  appBaseUrl: string;
}

export interface SupabaseAdminEnv extends SupabasePublicEnv {
  supabaseServiceRoleKey: string;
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

function requireEnvValue(key: string, customEnv?: Record<string, string | undefined>): string {
  const value = readEnvValue(key, customEnv);
  if (!value) {
    throw new Error(
      `Thiếu biến môi trường bắt buộc "${key}". Vui lòng kiểm tra tệp cấu hình môi trường cục bộ dựa theo .env.example.`,
    );
  }
  return value;
}

/**
 * Lấy cấu hình kết nối công khai (dùng cho trang hiển thị thiệp và biểu mẫu lời chúc).
 */
export function getPublicEnv(customEnv?: Record<string, string | undefined>): SupabasePublicEnv {
  const supabaseUrl = requireEnvValue('SUPABASE_URL', customEnv);
  const supabaseAnonKey = requireEnvValue('SUPABASE_ANON_KEY', customEnv);
  const appBaseUrl = readEnvValue('APP_BASE_URL', customEnv) || 'http://localhost:3000';

  return {
    supabaseUrl,
    supabaseAnonKey,
    appBaseUrl,
  };
}

/**
 * Lấy cấu hình kết nối quản trị (chỉ sử dụng ở môi trường máy chủ an toàn).
 */
export function getAdminEnv(customEnv?: Record<string, string | undefined>): SupabaseAdminEnv {
  const publicEnv = getPublicEnv(customEnv);
  const supabaseServiceRoleKey = requireEnvValue('SUPABASE_SERVICE_ROLE_KEY', customEnv);

  return {
    ...publicEnv,
    supabaseServiceRoleKey,
  };
}
