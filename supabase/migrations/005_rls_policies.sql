-- Bước 5: Kích hoạt bảo mật cấp dòng (Row Level Security) và các chính sách phân quyền

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;

-- 1. Kho mẫu thiệp: Khách truy cập công khai chỉ được xem các mẫu đang hoạt động
DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
CREATE POLICY "Public can view active templates"
  ON public.templates
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- 2. Hồ sơ đám cưới: Khách truy cập công khai chỉ xem được thiệp đang bật, còn hạn lưu trữ và đã phát hành hoặc lưu trữ kỷ niệm
-- Các bản nháp (draft), thiệp đã tắt hoặc đã hết hạn 3 tháng của gói Cơ bản không còn truy cập công khai
DROP POLICY IF EXISTS "Public can view published or archived weddings" ON public.weddings;
CREATE POLICY "Public can view published or archived weddings"
  ON public.weddings
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    AND status IN ('published', 'archived')
    AND (expires_at IS NULL OR expires_at > now())
  );

-- 3. Sổ lưu bút: Khách truy cập chỉ xem được lời chúc đã duyệt của các thiệp đang bật, còn hạn công khai
DROP POLICY IF EXISTS "Public can view approved wishes of public weddings" ON public.wishes;
CREATE POLICY "Public can view approved wishes of public weddings"
  ON public.wishes
  FOR SELECT
  TO anon, authenticated
  USING (
    is_approved = true
    AND EXISTS (
      SELECT 1
      FROM public.weddings w
      WHERE w.id = wishes.wedding_id
        AND w.is_active = true
        AND w.status IN ('published', 'archived')
        AND (w.expires_at IS NULL OR w.expires_at > now())
    )
  );

-- 4. Gửi lời chúc mới: Chỉ cho phép gửi tới các đám cưới đang bật, còn hạn và ở trạng thái phát hành (published)
DROP POLICY IF EXISTS "Public can submit wishes to published weddings" ON public.wishes;
CREATE POLICY "Public can submit wishes to published weddings"
  ON public.wishes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.weddings w
      WHERE w.id = wishes.wedding_id
        AND w.is_active = true
        AND w.status = 'published'
        AND (w.expires_at IS NULL OR w.expires_at > now())
    )
  );
