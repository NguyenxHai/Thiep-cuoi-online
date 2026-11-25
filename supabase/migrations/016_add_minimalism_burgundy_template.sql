-- Bổ sung mẫu Minimalism Đỏ Đậm - Nhung Son lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111105',
  'Minimalism Đỏ Đậm - Nhung Son',
  'minimalism-burgundy-velvet',
  'Phong cách tối giản sang trọng với dấu sáp phong bì bay, hoa nổi chuyển động theo cuộn trang và Album ảnh 3D Coverflow.',
  '/assets/templates/minimalism-burgundy.svg',
  '/phuong-huan-wedding?template=minimalism-burgundy-velvet',
  'minimalist',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#511419","secondary_color":"#ECE4D8","background_color":"#FFF7EB","text_color":"#511419","heading_font":"Cormorant Garamond","body_font":"Lora","layout_variant":"burgundy-editorial"}'::jsonb,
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
