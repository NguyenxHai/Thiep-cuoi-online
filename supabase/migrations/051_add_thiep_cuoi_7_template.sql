-- Migration 051: Thêm mẫu thiệp Giấy Đỏ Xé Ảnh Đen Trắng (thiep-cuoi-7)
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
  '11111111-1111-4111-8111-111111111134',
  'Giấy Đỏ Xé Ảnh Đen Trắng',
  'thiep-cuoi-7',
  'Thiệp cưới Indie nghệ thuật phong cách tạp chí hoài niệm, viền xé giấy thủ công độc bản, phong bì mở nắp, ảnh cưới film đen trắng cổ điển và sắc đỏ son trầm ấm sâu lắng.',
  '/templates/giay-do-xe-anh/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-7',
  'modern',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#F5C26B",
    "secondary_color": "#801825",
    "background_color": "#801825",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "giay-do-xe-anh"
  }'::jsonb,
  17,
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
