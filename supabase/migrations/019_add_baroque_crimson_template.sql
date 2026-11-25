-- Bổ sung mẫu Baroque Hoàng Gia Đỏ Đậm lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111108',
  'Baroque Hoàng Gia - Đỏ Đậm',
  'baroque-crimson-gold',
  'Thiệp cưới phong cách Baroque sang trọng trên nền nhung đỏ thẫm Damask, khung ảnh mạ vàng hoa mẫu đơn, Album 3D Coverflow, đếm ngược trực tiếp và bao lì xì gấm đỏ.',
  '/assets/templates/baroque-crimson-thumb.svg',
  '/phuong-huan-wedding?template=baroque-crimson-gold',
  'modern',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#FFDFAF","secondary_color":"#511419","background_color":"#2B0303","text_color":"#FFEFD6","heading_font":"Cormorant Garamond","body_font":"Lora","layout_variant":"baroque-crimson"}'::jsonb,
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
