-- Bước 14: Chốt phân quyền Upload và quản lý tệp trên Supabase Storage (bucket wedding-media)
-- - Quyền đọc (SELECT): công khai cho toàn bộ tệp trong bucket wedding-media (cả ảnh mẫu và ảnh cưới).
-- - Quyền ghi/sửa/xóa (INSERT, UPDATE, DELETE) trực tiếp qua Supabase Auth: bắt buộc kiểm tra cờ vai trò Admin
--   trong auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', tuyệt đối không mở rộng cho toàn bộ authenticated.

DROP POLICY IF EXISTS "Public can view wedding media" ON storage.objects;
CREATE POLICY "Public can view wedding media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'wedding-media');

DROP POLICY IF EXISTS "Admin can insert wedding media" ON storage.objects;
CREATE POLICY "Admin can insert wedding media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'wedding-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Admin can update wedding media" ON storage.objects;
CREATE POLICY "Admin can update wedding media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'wedding-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    bucket_id = 'wedding-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Admin can delete wedding media" ON storage.objects;
CREATE POLICY "Admin can delete wedding media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'wedding-media'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
