-- Bước 1: Kích hoạt tiện ích mở rộng, tạo các kiểu phân loại và hàm tự động cập nhật thời gian

-- Kích hoạt pgcrypto để sử dụng hàm sinh UUID ngẫu nhiên chuẩn gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Phong cách thiết kế của mẫu thiệp
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'template_style') THEN
    CREATE TYPE public.template_style AS ENUM (
      'modern',       -- Hiện đại
      'traditional',  -- Truyền thống
      'chibi',        -- Chibi minh họa dễ thương
      'minimalist'    -- Tối giản tinh tế
    );
  END IF;
END $$;

-- Vòng đời trạng thái của một hồ sơ thiệp cưới
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wedding_status') THEN
    CREATE TYPE public.wedding_status AS ENUM (
      'draft',      -- Bản nháp đang chỉnh sửa nội bộ
      'published',  -- Đã phát hành công khai cho khách mời
      'archived'    -- Đã lưu trữ sau lễ cưới, khóa tiếp nhận phản hồi mới
    );
  END IF;
END $$;

-- Trạng thái xác nhận tham dự của khách mời
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'attendance_status') THEN
    CREATE TYPE public.attendance_status AS ENUM (
      'attending',      -- Có tham dự
      'not_attending',  -- Không thể tham dự
      'maybe'           -- Chưa chắc chắn
    );
  END IF;
END $$;

-- Phân nhóm khách mời hoặc sự kiện theo hai bên gia đình
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_side') THEN
    CREATE TYPE public.event_side AS ENUM (
      'groom',  -- Khách phía Nhà Trai
      'bride',  -- Khách phía Nhà Gái
      'both'    -- Khách chung của cả hai bên
    );
  END IF;
END $$;

-- Hai gói dịch vụ đồng giá áp dụng chung cho mọi mẫu thiệp
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pricing_package') THEN
    CREATE TYPE public.pricing_package AS ENUM (
      'basic',    -- Gói Cơ bản (199k): đầy đủ tính năng, tối đa 10 ảnh, giữ link 3 tháng
      'premium'   -- Gói Nâng cao (399k): đầy đủ tính năng, không giới hạn ảnh, giữ link vĩnh viễn
    );
  END IF;
END $$;

-- Hàm trigger dùng chung tự động cập nhật trường updated_at khi bản ghi thay đổi
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
