-- Bước 7: Tạo bảng lưu trữ Đơn đặt làm thiệp cưới (Orders) và chính sách bảo mật thông tin khách hàng

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
    CREATE TYPE public.order_status AS ENUM (
      'pending',    -- Đơn mới gửi, chờ liên hệ Zalo
      'contacted',  -- Đã nhắn tư vấn qua Zalo
      'completed',  -- Đã bàn giao thiệp hoàn chỉnh
      'cancelled'   -- Khách hủy hoặc đơn trùng lặp
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES public.templates(id) ON DELETE SET NULL,
  template_slug VARCHAR(120) NOT NULL,
  template_name VARCHAR(200) NOT NULL,
  package_type public.pricing_package NOT NULL DEFAULT 'basic',
  package_price_vnd INTEGER NOT NULL CHECK (package_price_vnd >= 0),
  customer_name VARCHAR(120) NOT NULL,
  customer_zalo_phone VARCHAR(30) NOT NULL,
  clipboard_message TEXT NOT NULL,
  status public.order_status NOT NULL DEFAULT 'pending',
  telegram_notified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_status_created_at
  ON public.orders (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_created_at_desc
  ON public.orders (created_at DESC);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Chỉ cho phép khách gửi đơn hàng mới từ biểu mẫu công khai; không cho phép đọc danh sách đơn công khai để bảo vệ số điện thoại Zalo của khách
DROP POLICY IF EXISTS "Public can create new template orders" ON public.orders;
CREATE POLICY "Public can create new template orders"
  ON public.orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
