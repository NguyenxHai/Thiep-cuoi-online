-- Bước 13: Chính sách RLS cho bảng templates
-- - Quyền công khai (anon): chỉ SELECT các mẫu có status IN ('published', 'archived') để thiệp cũ dùng mẫu ngừng bán vẫn mở được; chặn tuyệt đối trạng thái draft.
-- - Quyền SELECT bản draft và toàn bộ quyền INSERT, UPDATE, DELETE: chỉ cấp cho tài khoản Admin.

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can read active templates" ON public.templates;
DROP POLICY IF EXISTS "Anon can view published or archived templates" ON public.templates;
DROP POLICY IF EXISTS "Authenticated can view published or archived templates" ON public.templates;
DROP POLICY IF EXISTS "Admin has full access to templates" ON public.templates;
DROP POLICY IF EXISTS "Service role has full access to templates" ON public.templates;

-- Khách truy cập công khai (anon) chỉ được đọc mẫu đã xuất bản hoặc đã lưu trữ (ẩn tuyệt đối bản nháp)
CREATE POLICY "Anon can view published or archived templates"
  ON public.templates
  FOR SELECT
  TO anon
  USING (status IN ('published', 'archived'));

-- Người dùng đăng nhập thông thường chỉ được đọc mẫu published / archived (không xem được draft và không được sửa/xóa)
CREATE POLICY "Authenticated can view published or archived templates"
  ON public.templates
  FOR SELECT
  TO authenticated
  USING (status IN ('published', 'archived'));

-- Tài khoản Admin (claim app_metadata.role = 'admin') có toàn quyền SELECT cả draft và INSERT/UPDATE/DELETE
CREATE POLICY "Admin has full access to templates"
  ON public.templates
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Máy chủ Backend (service_role) có toàn quyền thao tác trên templates
CREATE POLICY "Service role has full access to templates"
  ON public.templates
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
