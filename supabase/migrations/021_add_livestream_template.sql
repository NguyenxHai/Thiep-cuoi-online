-- Bổ sung mẫu Cưới Lên Sóng Studio ON AIR lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111110',
  'Cưới Lên Sóng - Studio ON AIR',
  'livestream-on-air',
  'Thiệp cưới ý tưởng trường quay phát sóng trực tiếp với màn hình ON AIR góc máy quay, khung ảnh TRỰC TIẾP, xấp ảnh hậu trường xòe quạt, đồng hồ đếm ngược 4 ô và Hỏi đáp khách mời.',
  '/assets/templates/livestream-on-air-thumb.svg',
  '/phuong-huan-wedding?template=livestream-on-air',
  'modern',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#FF4D8D","secondary_color":"#1C1540","background_color":"#140F2D","text_color":"#F4EFFF","heading_font":"Be Vietnam Pro","body_font":"Be Vietnam Pro","layout_variant":"livestream-on-air"}'::jsonb,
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
