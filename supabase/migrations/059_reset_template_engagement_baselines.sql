-- Bước 59: Điều chỉnh lại số liệu khởi tạo ban đầu cho toàn bộ mẫu thiệp về mức tự nhiên:
-- Lượt xem: 300 - 500 | Lượt thích: 5 - 20 | Lượt chia sẻ: 10 - 60

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'templates'
      AND column_name = 'view_count'
  ) THEN
    UPDATE public.templates
    SET
      view_count = 300 + (abs(hashtext('view:' || slug)) % 201),
      like_count = 5 + (abs(hashtext('like:' || slug)) % 16),
      share_count = 10 + (abs(hashtext('share:' || slug)) % 51);
  END IF;
END $$;
