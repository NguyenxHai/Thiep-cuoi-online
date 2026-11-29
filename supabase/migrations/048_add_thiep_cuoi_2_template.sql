-- Migration 048: Thêm mẫu thiệp Đồng Cỏ Fall In Love (thiep-cuoi-2)
INSERT INTO templates (
  id,
  name,
  slug,
  description,
  thumbnail_url,
  demo_url,
  style_category,
  features,
  default_config,
  sort_order,
  is_active
) VALUES (
  '11111111-1111-4111-8111-111111111131',
  'Đồng Cỏ Fall In Love',
  'thiep-cuoi-2',
  'Phong cách đồng cỏ xanh tự nhiên lãng mạn như điện ảnh Hàn Quốc, hiệu ứng lá cỏ bay bổng, con dấu Hỷ đỏ may mắn cùng trích dẫn tình yêu ngọt ngào.',
  '/templates/thiep-cuoi-2/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-2',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#4E6E56",
    "secondary_color": "#E8EFE9",
    "background_color": "#F4F6F3",
    "text_color": "#26322A",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "thiep-cuoi-2"
  }'::jsonb,
  14,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  demo_url = EXCLUDED.demo_url,
  style_category = EXCLUDED.style_category,
  features = EXCLUDED.features,
  default_config = EXCLUDED.default_config,
  sort_order = EXCLUDED.sort_order,
  is_active = EXCLUDED.is_active;
