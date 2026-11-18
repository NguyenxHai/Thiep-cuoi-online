-- Bước 8: Bảng cấu hình Bảng giá chung cho hai gói dịch vụ đồng nhất toàn bộ mẫu thiệp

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

ALTER TABLE public.pricing_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view pricing settings" ON public.pricing_settings;
CREATE POLICY "Public can view pricing settings"
  ON public.pricing_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

INSERT INTO public.pricing_settings (
  package_type,
  name,
  price_vnd,
  max_album_photos,
  retention_months,
  summary,
  highlights
)
VALUES
  (
    'basic',
    'Gói Cơ bản',
    199000,
    10,
    NULL,
    'Phù hợp cho lễ cưới gọn gàng với đầy đủ mọi tính năng tương tác.',
    '[
      "Áp dụng cho mọi mẫu giao diện trong kho",
      "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược",
      "Tối đa 10 ảnh cưới trong thư viện ảnh",
      "Giữ liên kết hoạt động vĩnh viễn"
    ]'::jsonb
  ),
  (
    'premium',
    'Gói Nâng cao',
    399000,
    30,
    NULL,
    'Lưu giữ trọn vẹn bộ ảnh cưới chất lượng cao lên tới 30 tấm và bảo toàn kỷ niệm vĩnh viễn.',
    '[
      "Áp dụng cho mọi mẫu giao diện trong kho",
      "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược",
      "Tối đa 30 ảnh cưới trong thư viện ảnh",
      "Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"
    ]'::jsonb
  )
ON CONFLICT (package_type) DO NOTHING;
