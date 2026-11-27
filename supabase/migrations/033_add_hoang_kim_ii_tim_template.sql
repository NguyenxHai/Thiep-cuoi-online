-- Migration 033: Thêm mẫu thiệp cưới Hoàng Kim II - Tím vào cơ sở dữ liệu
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
) VALUES (
  '2a190808-81e0-49b8-5c92-844802f56d07',
  'Hoàng Kim II - Tím',
  'hoang-kim-ii-tim',
  'Thiệp cưới hoàng gia nền tím than quý tộc: khung hoa văn vàng ôm tên viết tay, mẫu đơn tím lá vàng, album ảnh lãng mạn, lịch cưới và hộp mừng cưới trực tuyến.',
  '/templates/hoang-kim-ii-tim/thumb.webp',
  '/phuong-huan-wedding?template=hoang-kim-ii-tim',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#B1804C",
    "secondary_color": "#190C1F",
    "background_color": "#190C1F",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "hoang-kim-ii-tim"
  }'::jsonb,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  demo_url = EXCLUDED.demo_url,
  style_category = EXCLUDED.style_category,
  features = EXCLUDED.features,
  default_config = EXCLUDED.default_config,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;
