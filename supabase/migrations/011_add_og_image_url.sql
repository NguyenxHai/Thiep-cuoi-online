-- Bước 11: Bổ sung trường ảnh bìa chia sẻ riêng biệt (og_image_url) kích thước 1200x630 định dạng JPG (< 300KB)
-- Tránh dùng chung ảnh dọc trong album hoặc định dạng .webp khi chia sẻ liên kết qua Zalo / Messenger.

ALTER TABLE public.weddings
  ADD COLUMN IF NOT EXISTS og_image_url TEXT NULL;

COMMENT ON COLUMN public.weddings.og_image_url IS
  'Đường dẫn công khai ảnh bìa chia sẻ OpenGraph chuẩn 1200x630 (.jpg, < 300KB) lưu trên Supabase Storage';
