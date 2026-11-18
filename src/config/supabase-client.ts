import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types.js';
import { getAdminEnv } from './env.js';

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Khởi tạo kết nối Supabase quyền quản trị.
 * CHỈ sử dụng ở máy chủ hoặc dịch vụ nội bộ, tuyệt đối không gọi tại trình duyệt khách mời.
 */
export function createSupabaseAdminClient(
  customEnv?: Record<string, string | undefined>,
): TypedSupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error(
      'Không được phép khởi tạo kết nối quản trị trên trình duyệt khách mời.',
    );
  }

  const { supabaseUrl, supabaseServiceRoleKey } = getAdminEnv(customEnv);

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
