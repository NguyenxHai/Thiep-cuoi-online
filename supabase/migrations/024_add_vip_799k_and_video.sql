-- Migration 024: Bổ sung Gói Premium (799k), ý tưởng làm thiệp theo yêu cầu, ảnh tùy chọn và video <30s
-- An toàn chạy lại nhiều lần trong Supabase SQL Editor.

-- 1. Mở rộng enum pricing_package thêm giá trị 'vip' (chạy an toàn trong 1 transaction)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'pricing_package'
      AND e.enumlabel = 'vip'
  ) THEN
    ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_basic_max_10_photos;
    ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_premium_max_30_photos;
    ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_premium_no_expiry;

    ALTER TABLE public.weddings ALTER COLUMN package_type DROP DEFAULT;
    ALTER TABLE public.orders ALTER COLUMN package_type DROP DEFAULT;

    ALTER TABLE public.weddings ALTER COLUMN package_type TYPE TEXT USING package_type::text;
    ALTER TABLE public.orders ALTER COLUMN package_type TYPE TEXT USING package_type::text;
    ALTER TABLE public.pricing_settings ALTER COLUMN package_type TYPE TEXT USING package_type::text;

    DROP TYPE public.pricing_package;
    CREATE TYPE public.pricing_package AS ENUM ('basic', 'premium', 'vip');

    ALTER TABLE public.weddings ALTER COLUMN package_type TYPE public.pricing_package USING package_type::public.pricing_package;
    ALTER TABLE public.orders ALTER COLUMN package_type TYPE public.pricing_package USING package_type::public.pricing_package;
    ALTER TABLE public.pricing_settings ALTER COLUMN package_type TYPE public.pricing_package USING package_type::public.pricing_package;

    ALTER TABLE public.weddings ALTER COLUMN package_type SET DEFAULT 'basic'::public.pricing_package;
    ALTER TABLE public.orders ALTER COLUMN package_type SET DEFAULT 'basic'::public.pricing_package;
  END IF;
END $$;

-- 2. Ràng buộc giới hạn ảnh và thời hạn lưu trữ cho từng gói ('vip' không giới hạn ảnh & vĩnh viễn)
ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_basic_max_10_photos;
ALTER TABLE public.weddings
  ADD CONSTRAINT chk_weddings_basic_max_10_photos CHECK (package_type <> 'basic' OR jsonb_array_length(album_urls) <= 10);

ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_premium_max_30_photos;
ALTER TABLE public.weddings
  ADD CONSTRAINT chk_weddings_premium_max_30_photos CHECK (package_type <> 'premium' OR jsonb_array_length(album_urls) <= 30);

ALTER TABLE public.weddings DROP CONSTRAINT IF EXISTS chk_weddings_premium_no_expiry;
ALTER TABLE public.weddings
  ADD CONSTRAINT chk_weddings_premium_no_expiry CHECK (package_type NOT IN ('premium', 'vip') OR expires_at IS NULL);

-- 3. Bổ sung cột còn thiếu cho weddings & orders nếu khởi tạo từ phiên bản cũ
ALTER TABLE public.weddings
  ADD COLUMN IF NOT EXISTS template_config_snapshot JSONB NULL;

ALTER TABLE public.weddings
  ADD COLUMN IF NOT EXISTS og_image_url TEXT NULL;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS custom_idea TEXT NULL;

-- 4. Bổ sung cấu hình mặc định Gói Premium (799.000 đ) vào pricing_settings (không ghi đè gói đã chỉnh trước đó)
INSERT INTO public.pricing_settings (package_type, name, price_vnd, max_album_photos, retention_months, summary, highlights)
VALUES (
  'vip',
  'Gói Premium',
  799000,
  NULL,
  NULL,
  'Tùy biến thiết kế & số lượng ảnh theo ý tưởng riêng, tặng kèm 1 video kỷ niệm dưới 30 giây.',
  '["Thiết kế & tùy chỉnh bố cục theo ý tưởng riêng của hai bạn","Số lượng ảnh cưới trong album tùy chọn không giới hạn","Thêm 1 video kỷ niệm dưới 30 giây ngay trên phần lời chúc","Đội ngũ hỗ trợ dựng và gắn video trực tiếp khi nhận video từ bạn","Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược","Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"]'::jsonb
)
ON CONFLICT (package_type) DO NOTHING;

-- 5. Cập nhật bucket Supabase Storage wedding-media hỗ trợ công khai ảnh, nhạc và video (< 35 MB)
UPDATE storage.buckets
SET
  public = true,
  file_size_limit = 36700160,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'audio/mpeg',
    'audio/wav',
    'audio/x-wav',
    'audio/mp4',
    'audio/m4a',
    'audio/ogg',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ]
WHERE id = 'wedding-media';
