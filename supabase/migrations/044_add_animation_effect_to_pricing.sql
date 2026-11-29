-- Migration 044: Bổ sung Animation effect vào danh sách tính năng đầy đủ của các gói dịch vụ
UPDATE public.pricing_settings
SET
  highlights = '[
    "Áp dụng cho mọi mẫu giao diện trong kho",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect",
    "Tối đa 10 ảnh cưới trong thư viện ảnh",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 2 lần",
    "Giữ liên kết hoạt động vĩnh viễn"
  ]'::jsonb,
  updated_at = now()
WHERE package_type = 'basic';

UPDATE public.pricing_settings
SET
  highlights = '[
    "Áp dụng cho mọi mẫu giao diện trong kho",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect",
    "Tối đa 30 ảnh cưới trong thư viện ảnh",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần",
    "Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"
  ]'::jsonb,
  updated_at = now()
WHERE package_type = 'premium';
