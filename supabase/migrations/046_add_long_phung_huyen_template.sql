-- Migration 046: Thêm mẫu thiệp Long Phụng - Huyền Hoàng Gia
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
  '11111111-1111-4111-8111-111111111129',
  'Long Phụng - Huyền Hoàng Gia',
  'long-phung-huyen',
  'Phong cách hoàng gia đen huyền bí kết hợp vàng kim sang trọng, họa tiết Rồng Phượng uốn lượn chầu chữ Hỷ, hiệu ứng phong bì mở đầu và bụi vàng hoàng kim lấp lánh.',
  '/templates/long-phung-huyen/thumb.webp',
  '/phuong-huan-wedding?template=long-phung-huyen',
  'traditional',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#FFC662",
    "secondary_color": "#1A1712",
    "background_color": "#050505",
    "text_color": "#FFC662",
    "heading_font": "Cormorant Garamond",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "long-phung-huyen"
  }'::jsonb,
  12,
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
