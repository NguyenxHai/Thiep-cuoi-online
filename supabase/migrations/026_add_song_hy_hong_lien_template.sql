-- Migration 026: Bổ sung mẫu Song Hỷ - Hồng Liên (Á Đông hiện đại) lên kho mẫu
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
  '448f3260-a1a5-45f2-8ade-86a2065a1888',
  'Song Hỷ - Hồng Liên',
  'song-hy-hong-lien',
  'Thiệp cưới phong cách Á Đông hiện đại với tông đỏ son nổi bật, kết hợp ảnh cưới studio sang trọng và họa tiết chữ Hỷ truyền thống.',
  '/templates/song-hy-hong-lien/thumb.jpg',
  '/phuong-huan-wedding?template=song-hy-hong-lien',
  'traditional',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#800001","secondary_color":"#FAF4EE","background_color":"#FFFDF9","text_color":"#2C2320","heading_font":"Cormorant Garamond","body_font":"Lora","layout_variant":"song-hy-hong-lien"}'::jsonb,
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
