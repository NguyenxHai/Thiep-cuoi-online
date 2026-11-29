-- Migration 052: Thêm mẫu thiệp Be Kem Khung Vòm (thiep-cuoi-14)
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
  '11111111-1111-4111-8111-111111111135',
  'Be Kem Khung Vòm',
  'thiep-cuoi-14',
  'Phong cách be kem khung vòm cổ điển phương Tây thanh lịch, hiệu ứng hạt bụi sáng champagne lấp lánh, phong bì mở nắp trang nhã và bố cục hình ảnh ngọt ngào.',
  '/templates/thiep-cuoi-14/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-14',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#C5A880",
    "secondary_color": "#F5EFE6",
    "background_color": "#FAF6F0",
    "text_color": "#3D2E26",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "thiep-cuoi-14"
  }'::jsonb,
  18,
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
