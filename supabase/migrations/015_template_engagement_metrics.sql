-- Bước 15: Bổ sung các cột theo dõi lượt xem, lượt thích (tim khởi tạo bằng 0) và lượt chia sẻ cho từng mẫu thiệp.

ALTER TABLE public.templates
  ADD COLUMN IF NOT EXISTS view_count BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS like_count BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS share_count BIGINT NOT NULL DEFAULT 0;

-- Khởi tạo số liệu ban đầu cho 4 mẫu sẵn có (riêng lượt thích/tim giữ nguyên bằng 0)
UPDATE public.templates
SET
  view_count = CASE slug
    WHEN 'modern-elegant-rose' THEN 24372
    WHEN 'traditional-crimson-lotus' THEN 18640
    WHEN 'minimalist-ivory-silk' THEN 14890
    WHEN 'chibi-sweet-memory' THEN 21150
    ELSE 5420
  END,
  share_count = CASE slug
    WHEN 'modern-elegant-rose' THEN 1248
    WHEN 'traditional-crimson-lotus' THEN 964
    WHEN 'minimalist-ivory-silk' THEN 782
    WHEN 'chibi-sweet-memory' THEN 1105
    ELSE 315
  END,
  like_count = 0
WHERE view_count = 0 AND share_count = 0;

-- Hàm cập nhật nguyên tử lượt xem, lượt thích và lượt chia sẻ từ tương tác thật của khách truy cập
CREATE OR REPLACE FUNCTION public.increment_template_metric(
  p_template_id UUID,
  p_metric TEXT,
  p_delta INTEGER DEFAULT 1
)
RETURNS TABLE (
  view_count BIGINT,
  like_count BIGINT,
  share_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF p_metric = 'view' THEN
    RETURN QUERY
    UPDATE public.templates t
    SET view_count = GREATEST(0, t.view_count + p_delta)
    WHERE t.id = p_template_id
    RETURNING t.view_count, t.like_count, t.share_count;
  ELSIF p_metric = 'like' THEN
    RETURN QUERY
    UPDATE public.templates t
    SET like_count = GREATEST(0, t.like_count + p_delta)
    WHERE t.id = p_template_id
    RETURNING t.view_count, t.like_count, t.share_count;
  ELSIF p_metric = 'share' THEN
    RETURN QUERY
    UPDATE public.templates t
    SET share_count = GREATEST(0, t.share_count + p_delta)
    WHERE t.id = p_template_id
    RETURNING t.view_count, t.like_count, t.share_count;
  ELSE
    RETURN QUERY
    SELECT t.view_count, t.like_count, t.share_count
    FROM public.templates t
    WHERE t.id = p_template_id;
  END IF;
END;
$$;
