-- Bước 3: Khởi tạo bảng Hồ sơ đám cưới (Weddings)
-- Mỗi bản ghi đại diện cho một cặp đôi và liên kết tới một mẫu thiệp trong Kho mẫu

CREATE TABLE IF NOT EXISTS public.weddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  template_id UUID NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT,
  package_type public.pricing_package NOT NULL DEFAULT 'basic',
  passcode TEXT NOT NULL CHECK (char_length(trim(passcode)) >= 4),
  is_active BOOLEAN NOT NULL DEFAULT true,
  status public.wedding_status NOT NULL DEFAULT 'draft',

  -- Thông tin chi tiết Chú rể, Cô dâu và phụ huynh hai bên
  groom_info JSONB NOT NULL,
  bride_info JSONB NOT NULL,

  -- Chi tiết sự kiện Nhà Trai và Nhà Gái (mỗi bên gồm ngày dương lịch, âm lịch, giờ, địa chỉ và tọa độ Google Maps riêng)
  groom_event JSONB NOT NULL,
  bride_event JSONB NOT NULL,

  -- Nội dung đa phương tiện và lịch trình
  cover_image_url TEXT,
  album_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  music_url TEXT,
  music_title TEXT,
  love_story JSONB NOT NULL DEFAULT '[]'::jsonb,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Thông tin chuyển khoản và mã QR mừng cưới dạng mảng chứa 2 phần tử (Chú rể và Cô dâu)
  bank_info JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Tùy chỉnh giao diện của cặp đôi
  custom_config JSONB NOT NULL DEFAULT '{}'::jsonb,

  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT chk_weddings_bank_info_array CHECK (jsonb_typeof(bank_info) = 'array'),
  CONSTRAINT chk_weddings_album_array CHECK (jsonb_typeof(album_urls) = 'array'),
  -- Gói Cơ bản chỉ được phép tối đa 10 ảnh cưới
  CONSTRAINT chk_weddings_basic_max_10_photos CHECK (
    package_type <> 'basic' OR jsonb_array_length(album_urls) <= 10
  ),
  -- Gói Nâng cao cho phép tối đa 30 ảnh cưới
  CONSTRAINT chk_weddings_premium_max_30_photos CHECK (
    package_type <> 'premium' OR jsonb_array_length(album_urls) <= 30
  ),
  -- Gói Nâng cao giữ link sống vĩnh viễn (expires_at IS NULL)
  CONSTRAINT chk_weddings_premium_no_expiry CHECK (
    package_type <> 'premium' OR expires_at IS NULL
  )
);

-- Chỉ mục tối ưu tra cứu thiệp cưới theo mẫu thiệp, gói dịch vụ và trạng thái hoạt động
CREATE INDEX IF NOT EXISTS idx_weddings_template_id
  ON public.weddings (template_id);

CREATE INDEX IF NOT EXISTS idx_weddings_is_active_status
  ON public.weddings (is_active, status);

CREATE INDEX IF NOT EXISTS idx_weddings_expires_at
  ON public.weddings (expires_at)
  WHERE expires_at IS NOT NULL;

-- Trigger tự động cập nhật thời gian chỉnh sửa hồ sơ đám cưới
DROP TRIGGER IF EXISTS trg_weddings_updated_at ON public.weddings;
CREATE TRIGGER trg_weddings_updated_at
  BEFORE UPDATE ON public.weddings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.weddings IS 'Hồ sơ thiệp cưới riêng của từng cặp đôi, tách biệt nội dung khỏi giao diện mẫu';
