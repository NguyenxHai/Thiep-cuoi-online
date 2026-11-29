-- Migration 053: Thêm mẫu thiệp Nắng Xanh Chữ Vàng (thiep-cuoi-68)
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
  '11111111-1111-4111-8111-111111111136',
  'Nắng Xanh Chữ Vàng',
  'thiep-cuoi-68',
  'Phong cách nắng xanh chữ vàng rực rỡ lãng mạn như biển trời bao la, hiệu ứng tia nắng và bụi sao vàng lấp lánh, phong bì mở nắp thanh nhã và bố cục ấm áp ngọt ngào.',
  '/templates/thiep-cuoi-68/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-68',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#D4AF37",
    "secondary_color": "#E0F1F4",
    "background_color": "#F0F7F9",
    "text_color": "#14373E",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "thiep-cuoi-68"
  }'::jsonb,
  19,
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
