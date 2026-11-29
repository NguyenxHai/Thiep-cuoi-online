-- Migration 040: Thêm mẫu thiệp cưới Hoàng Kim II - Đỏ vào cơ sở dữ liệu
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
  '2a190808-81e0-49b8-5c92-844802f56d08',
  'Hoàng Kim II - Đỏ',
  'hoang-kim-ii-do',
  'Thiệp cưới hoàng gia đỏ nhung quý tộc: khung hoa văn vàng ôm tên viết tay, hoa mẫu đơn lá vàng ánh kim, album ảnh lãng mạn, lịch cưới và hộp mừng cưới trực tuyến.',
  '/templates/hoang-kim-ii-do/thumb.webp',
  '/phuong-huan-wedding?template=hoang-kim-ii-do',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#D4AF37",
    "secondary_color": "#240204",
    "background_color": "#240204",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "hoang-kim-ii-do"
  }'::jsonb,
  true,
  2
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
