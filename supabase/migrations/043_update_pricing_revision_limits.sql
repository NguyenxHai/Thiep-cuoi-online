-- Migration 043: Thêm quyền lợi số lần chỉnh sửa thiệp sau khi hoàn thành vào các gói dịch vụ
UPDATE public.pricing_settings
SET
  highlights = '[
    "Áp dụng cho mọi mẫu giao diện trong kho",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược",
    "Tối đa 10 ảnh cưới trong thư viện ảnh",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 2 lần",
    "Giữ liên kết hoạt động vĩnh viễn"
  ]'::jsonb,
  updated_at = now()
WHERE package_type = 'basic';

UPDATE public.pricing_settings
SET
  max_album_photos = 30,
  summary = 'Lưu giữ trọn vẹn bộ ảnh cưới chất lượng cao lên tới 30 tấm và bảo toàn kỷ niệm vĩnh viễn.',
  highlights = '[
    "Áp dụng cho mọi mẫu giao diện trong kho",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược",
    "Tối đa 30 ảnh cưới trong thư viện ảnh",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần",
    "Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"
  ]'::jsonb,
  updated_at = now()
WHERE package_type = 'premium';
