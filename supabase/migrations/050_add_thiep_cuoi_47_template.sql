-- Migration 050: Thêm mẫu thiệp Minh Họa Xe Hoa Đỏ Rượu (thiep-cuoi-47)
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
  '11111111-1111-4111-8111-111111111133',
  'Minh Họa Xe Hoa Đỏ Rượu',
  'thiep-cuoi-47',
  'Phong cách minh họa xe hoa rước dâu lãng mạn kết hợp tông đỏ rượu sang trọng, con dấu Song Hỷ mạ vàng, hiệu ứng cánh hoa hồng rơi bồng bềnh và bố cục hôn lễ tinh tế.',
  '/templates/thiep-cuoi-47/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-47',
  'traditional',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#8A0D0D",
    "secondary_color": "#FDE8E8",
    "background_color": "#FCF6F6",
    "text_color": "#331A1A",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "thiep-cuoi-47"
  }'::jsonb,
  16,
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
