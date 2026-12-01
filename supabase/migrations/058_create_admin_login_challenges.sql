-- Bước 58: Bảng lưu trữ mã PIN đăng nhập quản trị dùng 1 lần (hiệu lực 5 phút, gắn thiết bị)

CREATE TABLE IF NOT EXISTS public.admin_login_challenges (
  id UUID PRIMARY KEY,
  pin_hash TEXT NOT NULL,
  ua_binding TEXT NOT NULL,
  client_ip TEXT NOT NULL DEFAULT '',
  failed_attempts INTEGER NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  max_attempts INTEGER NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_login_challenges_expires_at
  ON public.admin_login_challenges(expires_at);

ALTER TABLE public.admin_login_challenges ENABLE ROW LEVEL SECURITY;

-- Khóa chặt toàn bộ quyền truy cập công khai, chỉ service_role ở máy chủ được thao tác
DROP POLICY IF EXISTS "Service role only for admin_login_challenges" ON public.admin_login_challenges;
CREATE POLICY "Service role only for admin_login_challenges"
  ON public.admin_login_challenges
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
