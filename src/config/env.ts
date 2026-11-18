/**
 * Đọc và kiểm tra biến môi trường bắt buộc cho kết nối Supabase và Cloudinary.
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

export interface CloudinaryEnv {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  uploadFolder: string;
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
 * Lấy cấu hình kết nối công khai (dùng cho trang hiển thị thiệp và biểu mẫu lời chúc).
 */
export function getPublicEnv(customEnv?: Record<string, string | undefined>): SupabasePublicEnv {
  const supabaseUrl = requireFirstEnvValue(
    ['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL'],
    customEnv,
  );
  const supabaseAnonKey = requireFirstEnvValue(
    ['SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'],
    customEnv,
  );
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
  const supabaseServiceRoleKey = requireFirstEnvValue(['SUPABASE_SERVICE_ROLE_KEY'], customEnv);

  return {
    ...publicEnv,
    supabaseServiceRoleKey,
  };
}

/**
 * Kiểm tra xem cấu hình Cloudinary đã được cung cấp đầy đủ với giá trị thực tế hay chưa.
 */
export function isCloudinaryConfigured(customEnv?: Record<string, string | undefined>): boolean {
  const cloudName = readEnvValue('CLOUDINARY_CLOUD_NAME', customEnv);
  const apiKey = readEnvValue('CLOUDINARY_API_KEY', customEnv);
  const apiSecret = readEnvValue('CLOUDINARY_API_SECRET', customEnv);

  if (!cloudName || !apiKey || !apiSecret) {
    return false;
  }

  if (
    cloudName.includes('your-cloudinary') ||
    apiKey.includes('your-cloudinary') ||
    apiSecret.includes('your-cloudinary')
  ) {
    return false;
  }

  return true;
}

/**
 * Lấy cấu hình kết nối Cloudinary phía máy chủ.
 */
export function getCloudinaryEnv(customEnv?: Record<string, string | undefined>): CloudinaryEnv {
  return {
    cloudName: requireFirstEnvValue(['CLOUDINARY_CLOUD_NAME'], customEnv),
    apiKey: requireFirstEnvValue(['CLOUDINARY_API_KEY'], customEnv),
    apiSecret: requireFirstEnvValue(['CLOUDINARY_API_SECRET'], customEnv),
    uploadFolder: readEnvValue('CLOUDINARY_UPLOAD_FOLDER', customEnv) || 'online-wedding-platform',
  };
}
