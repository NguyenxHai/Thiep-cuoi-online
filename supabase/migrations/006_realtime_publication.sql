-- Bước 6: Kích hoạt Supabase Realtime cho bảng Sổ lưu bút (Wishes)
-- Cho phép trình duyệt nhận tức thời các lời chúc mới hoặc cập nhật ẩn/hiện khi kiểm duyệt

ALTER TABLE public.wishes REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'wishes'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.wishes;
    END IF;
  END IF;
END $$;
