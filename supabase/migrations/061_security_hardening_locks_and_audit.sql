-- Bước 61: Lưu trữ tập trung giới hạn thử sai mật khẩu/PIN, nhật ký thao tác quản trị
-- và khóa quyền gọi trực tiếp hàm cập nhật số liệu mẫu thiệp từ bên ngoài.

-- 1. Bảng lưu tập trung trạng thái thử sai và thời gian khóa tạm thời
CREATE TABLE IF NOT EXISTS public.security_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  attempts_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  cooldown_until TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_rate_limits_updated_at
  ON public.security_rate_limits(updated_at);

ALTER TABLE public.security_rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role only for security_rate_limits" ON public.security_rate_limits;
CREATE POLICY "Service role only for security_rate_limits"
  ON public.security_rate_limits
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 2. Bảng lưu nhật ký thao tác quản trị nhạy cảm và thiết bị đăng nhập thành công
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  target_type TEXT NULL,
  target_id TEXT NULL,
  summary TEXT NOT NULL,
  client_ip TEXT NOT NULL DEFAULT '',
  ua_binding TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_action_created
  ON public.admin_audit_logs(action, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_device_ip
  ON public.admin_audit_logs(ua_binding, client_ip);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role only for admin_audit_logs" ON public.admin_audit_logs;
CREATE POLICY "Service role only for admin_audit_logs"
  ON public.admin_audit_logs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Khóa quyền gọi trực tiếp hàm cộng lượt xem/thích/chia sẻ từ khóa công khai (anon/authenticated)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'increment_template_metric'
  ) THEN
    ALTER FUNCTION public.increment_template_metric(UUID, TEXT, INTEGER) SET search_path = public;
    REVOKE ALL ON FUNCTION public.increment_template_metric(UUID, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
    GRANT EXECUTE ON FUNCTION public.increment_template_metric(UUID, TEXT, INTEGER) TO service_role;
  END IF;
END $$;
