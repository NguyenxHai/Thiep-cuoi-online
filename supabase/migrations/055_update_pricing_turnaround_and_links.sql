-- Migration 055: Bổ sung thời gian hoàn thành và quy định số link Nhà trai / Nhà gái cho các gói dịch vụ
UPDATE public.pricing_settings
SET
  highlights = '[
    "Áp dụng cho mọi mẫu giao diện trong kho",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect",
    "Tối đa 10 ảnh cưới trong thư viện ảnh",
    "Chỉ có 1 link cho Nhà trai hoặc Nhà gái",
    "Hoàn thành thiệp từ 2-3 ngày",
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
    "Xuất 2 link cho Nhà trai và Nhà gái",
    "Hoàn thành thiệp từ 2-3 ngày",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần",
    "Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"
  ]'::jsonb,
  updated_at = now()
WHERE package_type = 'premium';

UPDATE public.pricing_settings
SET
  highlights = '[
    "Đưa ra ý tưởng làm thiệp riêng theo phong cách mong muốn của bạn",
    "Số lượng ảnh cưới tùy chọn theo yêu cầu, không giới hạn cứng",
    "Thêm 1 video kỷ niệm dưới 30s",
    "Đầy đủ tính năng: Nhạc nền, Mã chuyển khoản mừng cưới, Sổ lưu bút, Lịch tháng, Đếm ngược, Animation effect",
    "Xuất link cho cả Nhà trai và Nhà gái",
    "Hoàn thành thiệp từ 7-10 ngày",
    "Hỗ trợ chỉnh sửa thiệp sau khi hoàn thành 3 lần",
    "Giữ liên kết hoạt động vĩnh viễn làm kỷ niệm"
  ]'::jsonb,
  updated_at = now()
WHERE package_type::text = 'vip';
