-- Bước 2: Khởi tạo bảng Kho mẫu thiệp (Templates)
-- Lưu trữ giao diện mẫu độc lập hoàn toàn với dữ liệu đám cưới của từng cặp đôi
-- Tất cả mẫu bán đồng giá theo 2 gói dịch vụ và hỗ trợ đầy đủ mọi tính năng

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
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chỉ mục tối ưu tìm kiếm mẫu theo phong cách và trạng thái hiển thị
CREATE INDEX IF NOT EXISTS idx_templates_style_category
  ON public.templates (style_category);

CREATE INDEX IF NOT EXISTS idx_templates_active_sort
  ON public.templates (is_active, sort_order ASC, created_at DESC);

-- Trigger tự động cập nhật thời gian chỉnh sửa mẫu thiệp
DROP TRIGGER IF EXISTS trg_templates_updated_at ON public.templates;
CREATE TRIGGER trg_templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

COMMENT ON TABLE public.templates IS 'Kho mẫu thiệp cưới đồng giá dùng chung cho mô hình 1 Mẫu - Nhiều Đám cưới';
