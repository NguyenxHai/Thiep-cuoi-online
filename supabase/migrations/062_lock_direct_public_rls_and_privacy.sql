-- Bước 62: Thu hồi triệt để toàn bộ quyền đọc/ghi trực tiếp qua khóa công khai (anon / authenticated)
-- Buộc mọi thao tác truy xuất dữ liệu phải đi qua lớp kiểm duyệt trung tâm trên máy chủ (service_role).
-- Giữ nguyên quyền đọc công khai của bucket wedding-media để ảnh, nhạc và video thiệp vĩnh viễn hiển thị ổn định.

DO $$
DECLARE
  target_tables TEXT[] := ARRAY[
    'templates',
    'weddings',
    'wishes',
    'orders',
    'pricing_settings',
    'music_tracks',
    'site_stats',
    'admin_login_challenges',
    'security_rate_limits',
    'admin_audit_logs'
  ];
  tbl TEXT;
  pol RECORD;
  service_policy_name TEXT;
BEGIN
  FOREACH tbl IN ARRAY target_tables LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);

      -- Gỡ bỏ toàn bộ chính sách RLS cũ từng cấp cho anon, authenticated hoặc public
      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = tbl
          AND roles::text[] && ARRAY['anon', 'authenticated', 'public']
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;

      -- Thu hồi quyền đọc/ghi/thực thi cấp bảng khỏi vai trò công khai
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', tbl);
      EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', tbl);

      -- Đảm bảo máy chủ trung tâm (service_role) luôn có đầy đủ quyền thao tác
      service_policy_name := format('Service role full access on %s', tbl);
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', service_policy_name, tbl);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
        service_policy_name,
        tbl
      );
    END IF;
  END LOOP;
END $$;
