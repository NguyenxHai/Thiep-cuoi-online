-- Bước 4: Khởi tạo bảng Sổ lưu bút và Xác nhận tham dự (Wishes)
-- Lưu trữ lời chúc và thông tin phản hồi tham dự của khách mời gắn với từng đám cưới

CREATE TABLE IF NOT EXISTS public.wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wedding_id UUID NOT NULL REFERENCES public.weddings(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL CHECK (char_length(trim(guest_name)) BETWEEN 1 AND 120),
  guest_phone TEXT,
  event_side public.event_side NOT NULL DEFAULT 'both',
  message TEXT CHECK (message IS NULL OR char_length(trim(message)) <= 1000),
  attendance_status public.attendance_status NOT NULL DEFAULT 'attending',
  number_of_guests INTEGER NOT NULL DEFAULT 1 CHECK (number_of_guests >= 0 AND number_of_guests <= 20),
  is_approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Nếu khách chọn Không thể tham dự thì số lượng người tham dự bắt buộc bằng 0
  CONSTRAINT chk_wishes_not_attending_zero_guests CHECK (
    attendance_status <> 'not_attending' OR number_of_guests = 0
  )
);

-- Chỉ mục tối ưu hiển thị danh sách lời chúc mới nhất và thống kê tham dự theo từng bên gia đình
CREATE INDEX IF NOT EXISTS idx_wishes_wedding_created_at
  ON public.wishes (wedding_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wishes_wedding_attendance
  ON public.wishes (wedding_id, attendance_status, event_side);

CREATE INDEX IF NOT EXISTS idx_wishes_wedding_approved
  ON public.wishes (wedding_id, is_approved);

COMMENT ON TABLE public.wishes IS 'Sổ lưu bút và phản hồi xác nhận tham dự của khách mời theo từng đám cưới';
