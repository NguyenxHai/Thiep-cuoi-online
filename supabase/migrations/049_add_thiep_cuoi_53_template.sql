-- Migration 049: Thêm mẫu thiệp Phong Bì Xanh Dương Timeline (thiep-cuoi-53)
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
  '11111111-1111-4111-8111-111111111132',
  'Phong Bì Xanh Dương Timeline',
  'thiep-cuoi-53',
  'Phong cách phong bì mở nắp xanh dương hoàng gia sang trọng, hiệu ứng bụi sao lấp lánh, lịch trình ngày cưới timeline chuyên nghiệp và gợi ý dresscode trang phục.',
  '/templates/thiep-cuoi-53/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-53',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#325C93",
    "secondary_color": "#EBF1F8",
    "background_color": "#F4F7FB",
    "text_color": "#1C2C42",
    "heading_font": "Cinzel",
    "body_font": "Montserrat",
    "layout_variant": "thiep-cuoi-53"
  }'::jsonb,
  15,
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
