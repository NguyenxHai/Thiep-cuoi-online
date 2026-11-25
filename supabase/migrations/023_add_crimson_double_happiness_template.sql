-- Bổ sung mẫu Đỏ Vàng Chữ Hỷ Song Long lên kho mẫu công khai (khởi đầu với like_count = 0)
INSERT INTO public.templates (
  id,
  name,
  slug,
  description,
  thumbnail_url,
  demo_url,
  style_category,
  features,
  default_config,
  is_active,
  sort_order
)
VALUES (
  '11111111-1111-4111-8111-111111111112',
  'Đỏ Vàng Chữ Hỷ - Song Long',
  'crimson-double-happiness',
  'Thiệp cưới truyền thống nền lụa kem dập nổi họa tiết song long vân mây, khung ảnh tròn Song Hỷ, thông tin hai họ trang trọng, lịch tháng đánh dấu trái tim, lịch trình nghi lễ và phong bì sáp niêm phong mừng cưới.',
  '/assets/templates/crimson-double-happiness-thumb.svg',
  '/phuong-huan-wedding?template=crimson-double-happiness',
  'traditional',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#882925","secondary_color":"#ECDFD6","background_color":"#FDFCFC","text_color":"#680E0E","heading_font":"Playfair Display","body_font":"Lora","layout_variant":"crimson-double-happiness"}'::jsonb,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  demo_url = EXCLUDED.demo_url,
  style_category = EXCLUDED.style_category,
  default_config = EXCLUDED.default_config,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;
