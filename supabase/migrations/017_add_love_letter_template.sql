-- Bổ sung mẫu Thiệp Thư Tình Đôi Ta lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111106',
  'Thiệp Thư Tình Đôi Ta - Kem Ấm',
  'love-letter-toast',
  'Thiệp cưới nền kem ấm áp với cánh cửa mở đôi dấu sáp, minh họa cô dâu chú rể rót rượu vui nhộn, lịch dấu vân tay trái tim và hiệu ứng bắn tim.',
  '/assets/templates/love-letter-thumb.svg',
  '/phuong-huan-wedding?template=love-letter-toast',
  'chibi',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#980404","secondary_color":"#EDEAD8","background_color":"#F8EFE8","text_color":"#424242","heading_font":"Cormorant Garamond","body_font":"Be Vietnam Pro","layout_variant":"love-letter-toast"}'::jsonb,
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
