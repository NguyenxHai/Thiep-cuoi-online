-- Migration 031: Thêm mẫu thiệp cưới Phông Đỏ - I Love You vào cơ sở dữ liệu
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
  '4c3b201a-a302-4bd0-7ea4-066a02f56d05',
  'Phông Đỏ - I Love You',
  'phong-do-i-love-you',
  'Thiệp cưới tông đỏ rực rỡ lãng mạn đậm chất điện ảnh, chữ vàng gold sang trọng, tuyên ngôn tình yêu I Love You ngọt ngào và bố cục tạp chí hiện đại.',
  '/templates/phong-do-i-love-you/thumb.webp',
  '/phuong-huan-wedding?template=phong-do-i-love-you',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#FFD54F",
    "secondary_color": "#B71C1C",
    "background_color": "#900C3F",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "phong-do-i-love-you"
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
