-- TỆP KHỞI TẠO TOÀN BỘ HỆ THỐNG SUPABASE (CHẠY 1 LẦN DUY NHẤT TRONG SUPABASE SQL EDITOR)
-- An toàn khi chạy lại nhiều lần (không ghi đè cấu hình bảng giá hoặc mẫu thiệp bạn đã sửa).

-- 1. Tiện ích mở rộng & Kiểu phân loại
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'template_style') THEN
    CREATE TYPE public.template_style AS ENUM ('modern', 'traditional', 'chibi', 'minimalist');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wedding_status') THEN
    CREATE TYPE public.wedding_status AS ENUM ('draft', 'published', 'archived');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'attendance_status') THEN
    CREATE TYPE public.attendance_status AS ENUM ('attending', 'not_attending', 'maybe');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_side') THEN
    CREATE TYPE public.event_side AS ENUM ('groom', 'bride', 'both');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pricing_package') THEN
    CREATE TYPE public.pricing_package AS ENUM ('basic', 'premium', 'vip');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
    CREATE TYPE public.order_status AS ENUM ('pending', 'contacted', 'completed', 'cancelled');
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Bảng Kho mẫu thiệp (Templates)
CREATE TABLE IF NOT EXISTS public.templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description TEXT,
  thumbnail_url TEXT NOT NULL,
  demo_url TEXT NOT NULL,
  style_category public.template_style NOT NULL,
  features JSONB NOT NULL DEFAULT '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  default_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  render_mode TEXT NOT NULL DEFAULT 'static' CHECK (render_mode IN ('static', 'ai_dynamic')),
  schema_version INTEGER NOT NULL DEFAULT 1,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  background_path TEXT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_templates_ai_dynamic_published_config CHECK (
    render_mode <> 'ai_dynamic'
    OR status <> 'published'
    OR (jsonb_typeof(config) = 'object' AND config <> '{}'::jsonb)
  )
);

-- Nâng cấp đồng bộ nếu bảng templates cũ đã tồn tại với cột is_active
DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can read active templates" ON public.templates;

ALTER TABLE public.templates
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS render_mode TEXT NOT NULL DEFAULT 'static',
  ADD COLUMN IF NOT EXISTS schema_version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS background_path TEXT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'templates'
      AND column_name = 'is_active'
  ) THEN
    UPDATE public.templates
    SET status = CASE WHEN is_active THEN 'published' ELSE 'archived' END;
  END IF;
END $$;

DROP INDEX IF EXISTS public.idx_templates_active_sort;
ALTER TABLE public.templates DROP COLUMN IF EXISTS is_active;

ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_status;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_status CHECK (status IN ('draft', 'published', 'archived'));

ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_render_mode;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_render_mode CHECK (render_mode IN ('static', 'ai_dynamic'));

ALTER TABLE public.templates DROP CONSTRAINT IF EXISTS chk_templates_ai_dynamic_published_config;
ALTER TABLE public.templates
  ADD CONSTRAINT chk_templates_ai_dynamic_published_config CHECK (
    render_mode <> 'ai_dynamic'
    OR status <> 'published'
    OR (jsonb_typeof(config) = 'object' AND config <> '{}'::jsonb)
  );

CREATE INDEX IF NOT EXISTS idx_templates_style_category ON public.templates (style_category);
CREATE INDEX IF NOT EXISTS idx_templates_status_sort ON public.templates (status, sort_order ASC, created_at DESC);

DROP TRIGGER IF EXISTS trg_templates_updated_at ON public.templates;
CREATE TRIGGER trg_templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Bảng Hồ sơ đám cưới (Weddings)
CREATE TABLE IF NOT EXISTS public.weddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  template_id UUID NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT,
  package_type public.pricing_package NOT NULL DEFAULT 'basic',
  passcode TEXT NOT NULL CHECK (char_length(trim(passcode)) >= 4),
  is_active BOOLEAN NOT NULL DEFAULT true,
  status public.wedding_status NOT NULL DEFAULT 'draft',
  groom_info JSONB NOT NULL,
  bride_info JSONB NOT NULL,
  groom_event JSONB NOT NULL,
  bride_event JSONB NOT NULL,
  cover_image_url TEXT,
  og_image_url TEXT NULL,
  album_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  music_url TEXT,
  music_title TEXT,
  love_story JSONB NOT NULL DEFAULT '[]'::jsonb,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  bank_info JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  template_config_snapshot JSONB NULL,
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_weddings_bank_info_array CHECK (jsonb_typeof(bank_info) = 'array'),
  CONSTRAINT chk_weddings_album_array CHECK (jsonb_typeof(album_urls) = 'array'),
  CONSTRAINT chk_weddings_basic_max_10_photos CHECK (package_type <> 'basic' OR jsonb_array_length(album_urls) <= 10),
  CONSTRAINT chk_weddings_premium_max_30_photos CHECK (package_type <> 'premium' OR jsonb_array_length(album_urls) <= 30),
  CONSTRAINT chk_weddings_premium_no_expiry CHECK (package_type NOT IN ('premium', 'vip') OR expires_at IS NULL)
);

ALTER TABLE public.weddings ADD COLUMN IF NOT EXISTS og_image_url TEXT NULL;
ALTER TABLE public.weddings ADD COLUMN IF NOT EXISTS template_config_snapshot JSONB NULL;

CREATE INDEX IF NOT EXISTS idx_weddings_template_id ON public.weddings (template_id);
CREATE INDEX IF NOT EXISTS idx_weddings_is_active_status ON public.weddings (is_active, status);
CREATE INDEX IF NOT EXISTS idx_weddings_expires_at ON public.weddings (expires_at) WHERE expires_at IS NOT NULL;

DROP TRIGGER IF EXISTS trg_weddings_updated_at ON public.weddings;
CREATE TRIGGER trg_weddings_updated_at
  BEFORE UPDATE ON public.weddings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Bảng Sổ lưu bút & Xác nhận tham dự (Wishes)
CREATE TABLE IF NOT EXISTS public.wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL CHECK (char_length(trim(guest_name)) BETWEEN 1 AND 50),
  guest_phone TEXT,
  event_side public.event_side NOT NULL DEFAULT 'both',
  message TEXT CHECK (message IS NULL OR char_length(trim(message)) <= 500),
  attendance_status public.attendance_status NOT NULL DEFAULT 'attending',
  number_of_guests INTEGER NOT NULL DEFAULT 1 CHECK (number_of_guests >= 0 AND number_of_guests <= 20),
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_wishes_not_attending_zero_guests CHECK (attendance_status <> 'not_attending' OR number_of_guests = 0)
);

CREATE INDEX IF NOT EXISTS idx_wishes_wedding_created_at ON public.wishes (wedding_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_wedding_attendance ON public.wishes (wedding_id, attendance_status, event_side);
CREATE INDEX IF NOT EXISTS idx_wishes_wedding_approved ON public.wishes (wedding_id, is_approved);

ALTER TABLE public.wishes REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'wishes'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.wishes;
    END IF;
  END IF;
END $$;

-- 5. Bảng Đơn đặt làm thiệp (Orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES public.templates(id) ON DELETE SET NULL,
  template_slug VARCHAR(120) NOT NULL,
  template_name VARCHAR(200) NOT NULL,
  package_type public.pricing_package NOT NULL DEFAULT 'basic',
  package_price_vnd INTEGER NOT NULL CHECK (package_price_vnd >= 0),
  customer_name VARCHAR(120) NOT NULL,
  customer_zalo_phone VARCHAR(30) NOT NULL,
  custom_idea TEXT NULL,
  clipboard_message TEXT NOT NULL,
  status public.order_status NOT NULL DEFAULT 'pending',
  telegram_notified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_status_created_at ON public.orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at_desc ON public.orders (created_at DESC);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Bảng Cấu hình Bảng giá chung (Pricing Settings)
CREATE TABLE IF NOT EXISTS public.pricing_settings (
  package_type public.pricing_package PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price_vnd INTEGER NOT NULL CHECK (price_vnd >= 0),
  max_album_photos INTEGER NULL CHECK (max_album_photos IS NULL OR max_album_photos > 0),
  retention_months INTEGER NULL CHECK (retention_months IS NULL OR retention_months > 0),
  summary TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_pricing_settings_updated_at ON public.pricing_settings;
CREATE TRIGGER trg_pricing_settings_updated_at
  BEFORE UPDATE ON public.pricing_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.pricing_settings (package_type, name, price_vnd, max_album_photos, retention_months, summary, highlights)
VALUES
  (
    'basic',
    'Gói Cơ bản',
    199000,
    10,
    NULL,
    'Phù hợp cho lễ cưới gọn gàng với đầy đủ mọi tính năng tương tác.',
    '["Áp dụng cho mọi mẫu giao diện trong kho","Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect","Tối đa 10 ảnh cưới trong thư viện ảnh","Chỉ có 1 link cho Nhà trai hoặc Nhà gái","Hoàn thành thiệp từ 2-3 ngày","Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 2 lần","Giữ liên kết hoạt động vĩnh viễn"]'::jsonb
  ),
  (
    'premium',
    'Gói Nâng cao',
    299000,
    30,
    NULL,
    'Lưu giữ trọn vẹn bộ ảnh cưới chất lượng cao lên tới 30 tấm và bảo toàn kỷ niệm vĩnh viễn.',
    '["Áp dụng cho mọi mẫu giao diện trong kho","Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect","Tối đa 30 ảnh cưới trong thư viện ảnh","Xuất 2 link cho Nhà trai và Nhà gái","Hoàn thành thiệp từ 2-3 ngày","Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần","Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"]'::jsonb
  ),
  (
    'vip',
    'Gói Premium',
    799000,
    NULL,
    NULL,
    'Gói thiết kế theo ý tưởng riêng của hai bạn: tùy chọn số lượng ảnh cưới và đính kèm thêm 1 video kỷ niệm dưới 30 giây.',
    '["Đưa ra ý tưởng làm thiệp riêng theo phong cách mong muốn của bạn","Số lượng ảnh cưới tùy chọn theo yêu cầu, không giới hạn cứng","Thêm 1 video kỷ niệm dưới 30s","Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect","Xuất link cho cả Nhà trai và Nhà gái","Hoàn thành thiệp từ 7-10 ngày","Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần","Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"]'::jsonb
  )
ON CONFLICT (package_type) DO NOTHING;

-- 6b. Bảng Kho nhạc dùng chung (Music Tracks)
CREATE TABLE IF NOT EXISTS public.music_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT,
  mood_tag TEXT CHECK (mood_tag IN ('romantic', 'traditional', 'modern', 'cheerful', 'instrumental')),
  storage_path TEXT UNIQUE NOT NULL,
  duration_seconds INTEGER,
  default_start_time INTEGER DEFAULT 0,
  file_size_bytes INTEGER,
  status TEXT DEFAULT 'active' NOT NULL CHECK (status IN ('active', 'archived')),
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_music_tracks_status_sort ON public.music_tracks(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_music_tracks_mood_tag ON public.music_tracks(mood_tag);

INSERT INTO public.music_tracks (
  id,
  title,
  artist,
  mood_tag,
  storage_path,
  duration_seconds,
  default_start_time,
  file_size_bytes,
  status,
  sort_order
)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Bản tình ca ngày cưới', 'Đoàn nhạc thính phòng', 'romantic', 'music/library/wedding-melody.mp3', 185, 0, 573440, 'active', 1),
  ('22222222-2222-4222-8222-222222222202', 'Beautiful In White (Piano Cover)', 'Shane Filan (Piano Tribute)', 'romantic', 'music/library/beautiful-in-white.mp3', 215, 0, 448512, 'active', 2),
  ('22222222-2222-4222-8222-222222222203', 'A Thousand Years (Harp & Piano)', 'Christina Perri (Acoustic Ensemble)', 'romantic', 'music/library/a-thousand-years.mp3', 260, 0, 448512, 'active', 3),
  ('22222222-2222-4222-8222-222222222204', 'Canon in D (Wedding Strings)', 'Johann Pachelbel', 'instrumental', 'music/library/canon-in-d.mp3', 240, 0, 448512, 'active', 4),
  ('22222222-2222-4222-8222-222222222205', 'Perfect (Soft Waltz Piano)', 'Ed Sheeran (Piano Waltz)', 'romantic', 'music/library/perfect-waltz.mp3', 230, 0, 448512, 'active', 5),
  ('22222222-2222-4222-8222-222222222206', 'Marry You (Acoustic Box)', 'Bruno Mars (Music Box)', 'cheerful', 'music/library/marry-you.mp3', 210, 0, 448512, 'active', 6),
  ('22222222-2222-4222-8222-222222222207', 'I Do (Music Box Ballad)', '911 (Music Box Cover)', 'romantic', 'music/library/i-do-ballad.mp3', 195, 0, 448512, 'active', 7),
  ('22222222-2222-4222-8222-222222222208', 'Ngày Đầu Tiên (Acoustic Chime)', 'Đức Phúc (Acoustic Chime)', 'modern', 'music/library/ngay-dau-tien.mp3', 205, 0, 448512, 'active', 8),
  ('22222222-2222-4222-8222-222222222209', 'Hơn Cả Yêu (Warm Piano)', 'Đức Phúc (Solo Piano)', 'romantic', 'music/library/hon-ca-yeu.mp3', 220, 0, 448512, 'active', 9),
  ('22222222-2222-4222-8222-222222222210', 'Giai Điệu Mộc Mạc (Guitar & Bell)', 'Acoustic Strings', 'instrumental', 'music/library/giai-dieu-moc-mac.mp3', 175, 0, 448512, 'active', 10),
  ('22222222-2222-4222-8222-222222222211', 'Trăm Năm Hạnh Phúc (Dàn Nhạc Lễ Cưới)', 'Nhạc lễ truyền thống', 'traditional', 'music/library/tram-nam-hanh-phuc.mp3', 200, 0, 448512, 'active', 11),
  ('22222222-2222-4222-8222-222222222212', 'Hoàng Hôn Bên Nhau (Lo-fi Piano)', 'Lo-fi Wedding Studio', 'modern', 'music/library/sunset-vows.mp3', 190, 0, 448512, 'active', 12)
ON CONFLICT (storage_path) DO NOTHING;

-- 7. Bucket công khai lưu ảnh cưới, nhạc nền & video (Supabase Storage)
-- Quy hoạch tiền tố thư mục trên Supabase Storage (Bucket Public 'wedding-media'):
-- Tách tuyệt đối 2 nhánh đường dẫn để tránh xóa nhầm khi dọn rác:
-- - Nhạc kho dùng chung: music/library/<track-id>.mp3
-- - Nhạc riêng của từng khách: music/weddings/<wedding-slug>/<timestamp>.mp3
--
-- Kiến trúc lưu trữ cấu hình nhạc (Không thêm cột thừa cho templates và weddings):
-- - Nhạc mặc định từng mẫu AI: Lưu trực tiếp đối tượng musicConfig vào templates.config
-- - Nhạc thực tế của đám cưới: Lưu trực tiếp đối tượng musicConfig vào weddings.couple_data (hoặc custom_config / couple fields)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-media',
  'wedding-media',
  true,
  36700160,
  ARRAY['image/jpeg','image/png','image/webp','image/heic','audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/m4a','audio/ogg','video/mp4','video/webm','video/quicktime']
)
ON CONFLICT (id) DO NOTHING;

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

-- 8. Khóa quyền truy cập bảng dữ liệu chỉ qua máy chủ (Service Role)
-- Chính sách RLS cho bảng Kho nhạc dùng chung (music_tracks):
-- - anon và authenticated đọc được cả 'active' và 'archived' (để thiệp cũ vẫn đọc được bài hát đã lưu)
-- - Chỉ tài khoản Admin và Service Role có quyền INSERT, UPDATE, DELETE
ALTER TABLE public.music_tracks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active or archived music tracks" ON public.music_tracks;
CREATE POLICY "Public can view active or archived music tracks"
  ON public.music_tracks
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('active', 'archived'));

DROP POLICY IF EXISTS "Admin has full access to music tracks" ON public.music_tracks;
CREATE POLICY "Admin has full access to music tracks"
  ON public.music_tracks
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Service role has full access to music tracks" ON public.music_tracks;
CREATE POLICY "Service role has full access to music tracks"
  ON public.music_tracks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can view published or archived weddings" ON public.weddings;
DROP POLICY IF EXISTS "Public can view approved wishes of public weddings" ON public.wishes;
DROP POLICY IF EXISTS "Public can submit wishes to published weddings" ON public.wishes;
DROP POLICY IF EXISTS "Public can read active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can read active weddings" ON public.weddings;
DROP POLICY IF EXISTS "Public can update wedding config or photos" ON public.weddings;
DROP POLICY IF EXISTS "Public can read approved wishes" ON public.wishes;
DROP POLICY IF EXISTS "Public can submit new wishes" ON public.wishes;
DROP POLICY IF EXISTS "Public can create new template orders" ON public.orders;
DROP POLICY IF EXISTS "Public can view pricing settings" ON public.pricing_settings;

-- Chính sách RLS riêng cho bảng templates:
-- - anon và người dùng thường chỉ đọc được status IN ('published', 'archived') (chặn draft)
-- - Chỉ tài khoản Admin mới đọc được draft và có quyền INSERT, UPDATE, DELETE
DROP POLICY IF EXISTS "Anon can view published or archived templates" ON public.templates;
DROP POLICY IF EXISTS "Authenticated can view published or archived templates" ON public.templates;
DROP POLICY IF EXISTS "Admin has full access to templates" ON public.templates;
DROP POLICY IF EXISTS "Service role has full access to templates" ON public.templates;

CREATE POLICY "Anon can view published or archived templates"
  ON public.templates
  FOR SELECT
  TO anon
  USING (status IN ('published', 'archived'));

CREATE POLICY "Authenticated can view published or archived templates"
  ON public.templates
  FOR SELECT
  TO authenticated
  USING (status IN ('published', 'archived'));

CREATE POLICY "Admin has full access to templates"
  ON public.templates
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Service role has full access to templates"
  ON public.templates
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 9. Nạp 4 mẫu thiệp chuẩn ban đầu (không ghi đè nếu đã tồn tại)
INSERT INTO public.templates (id, name, slug, description, thumbnail_url, demo_url, style_category, features, default_config, status, render_mode, schema_version, config, background_path, sort_order)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Hiện Đại Thanh Lịch - Rose Gold',
    'modern-elegant-rose',
    'Phong cách biên tập tạp chí đương đại với gam màu hồng tro và kem ngà, bố cục thoáng tinh tế.',
    '/templates/modern-elegant-rose/thumb.webp',
    '/phuong-huan-wedding?template=modern-elegant-rose',
    'modern',
    '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
    '{"primary_color":"#B76E79","secondary_color":"#F8ECEE","background_color":"#FFFDFD","text_color":"#2D2426","heading_font":"Playfair Display","body_font":"Be Vietnam Pro","layout_variant":"editorial"}'::jsonb,
    'published',
    'static',
    1,
    '{}'::jsonb,
    NULL,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Truyền Thống Son Sắc - Sen Đỏ',
    'traditional-crimson-lotus',
    'Mẫu thiệp đậm nét văn hóa cưới Việt Nam với sắc đỏ son, vàng đồng và khung viền trang trọng.',
    '/templates/traditional-crimson-lotus/thumb.webp',
    '/phuong-huan-wedding?template=traditional-crimson-lotus',
    'traditional',
    '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
    '{"primary_color":"#9E1B24","secondary_color":"#D4AF37","background_color":"#FFF9F2","text_color":"#3A1C1A","heading_font":"Cormorant Garamond","body_font":"Be Vietnam Pro","layout_variant":"classic-framed"}'::jsonb,
    'published',
    'static',
    1,
    '{}'::jsonb,
    NULL,
    2
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Tối Giản Tinh Khôi - Lụa Ngà',
    'minimalist-ivory-silk',
    'Bố cục tối giản thanh lịch tập trung vào nghệ thuật chữ và lưới ảnh cân đối trên nền lụa ngà.',
    '/templates/minimalist-ivory-silk/thumb.webp',
    '/phuong-huan-wedding?template=minimalist-ivory-silk',
    'minimalist',
    '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
    '{"primary_color":"#5C635A","secondary_color":"#EAE7E1","background_color":"#FAFAF8","text_color":"#222522","heading_font":"Lora","body_font":"Be Vietnam Pro","layout_variant":"clean-grid"}'::jsonb,
    'published',
    'static',
    1,
    '{}'::jsonb,
    NULL,
    3
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Chibi Ngọt Ngào - Ký Ức Đôi Mình',
    'chibi-sweet-memory',
    'Phong cách Chibi trẻ trung tươi sáng với gam màu cam san hô và kem dịu, phù hợp cặp đôi yêu thích sự ngọt ngào, gần gũi.',
    '/templates/chibi-sweet-memory/thumb.webp',
    '/phuong-huan-wedding?template=chibi-sweet-memory',
    'chibi',
    '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
    '{"primary_color":"#E07A5F","secondary_color":"#F4F1DE","background_color":"#FFFDF9","text_color":"#3D405B","heading_font":"Playfair Display","body_font":"Be Vietnam Pro","layout_variant":"story-cards"}'::jsonb,
    'published',
    'static',
    1,
    '{}'::jsonb,
    NULL,
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- Bước 61: Lưu trữ tập trung giới hạn thử sai mật khẩu/PIN, nhật ký thao tác quản trị
-- và khóa quyền gọi trực tiếp hàm cập nhật số liệu mẫu thiệp từ bên ngoài.
-- ============================================================================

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

-- ============================================================================
-- Bước 62: Thu hồi triệt để toàn bộ quyền đọc/ghi trực tiếp qua khóa công khai
-- Buộc mọi thao tác dữ liệu đi qua máy chủ trung tâm (service_role).
-- ============================================================================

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

      FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = tbl
          AND roles::text[] && ARRAY['anon', 'authenticated', 'public']
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;

      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', tbl);
      EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', tbl);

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
