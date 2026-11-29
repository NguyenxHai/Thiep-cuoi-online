-- Migration 047: Thêm mẫu thiệp Phong Bì Kem Hoa Cúc (thiep-cuoi-44)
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
  '11111111-1111-4111-8111-111111111130',
  'Phong Bì Kem Hoa Cúc',
  'thiep-cuoi-44',
  'Phong cách phong bì kem trang nhã với hoa cúc họa mi dịu dàng, con dấu sáp cổ điển, hiệu ứng cánh hoa cúc rơi bay bổng và trích dẫn tình yêu ngọt ngào.',
  '/templates/thiep-cuoi-44/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-44',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#B89B72",
    "secondary_color": "#F1ECE1",
    "background_color": "#F8F5EE",
    "text_color": "#3C3630",
    "heading_font": "Playfair Display",
    "body_font": "Lora",
    "layout_variant": "thiep-cuoi-44"
  }'::jsonb,
  13,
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
