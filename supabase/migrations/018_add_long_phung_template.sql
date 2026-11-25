-- Bổ sung mẫu Long Phụng Sum Vầy Đỏ Thẫm lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111107',
  'Long Phụng Sum Vầy - Đỏ Thẫm',
  'long-phung-red',
  'Thiệp cưới truyền thống nền đỏ thẫm khắc mây rồng phụng ánh kim vàng đào, khung ảnh vòm chim én chầu, Album 3D Coverflow, lịch hồi văn và hộp quà mừng.',
  '/assets/templates/long-phung-thumb.svg',
  '/phuong-huan-wedding?template=long-phung-red',
  'traditional',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#FFBE89","secondary_color":"#991529","background_color":"#7A0014","text_color":"#FFBE89","heading_font":"Cormorant Garamond","body_font":"Lora","layout_variant":"long-phung-red"}'::jsonb,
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
