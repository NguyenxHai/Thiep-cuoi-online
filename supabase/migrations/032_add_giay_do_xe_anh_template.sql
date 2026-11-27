-- Migration 032: Thêm mẫu thiệp cưới Giấy Đỏ - Xé Ảnh Đen Trắng vào cơ sở dữ liệu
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
  '3b2a1909-92f1-4ac9-6da3-955902f56d06',
  'Giấy Đỏ - Xé Ảnh Đen Trắng',
  'giay-do-xe-anh',
  'Thiệp cưới Indie nghệ thuật phong cách tạp chí hoài niệm, viền xé giấy thủ công độc bản, ảnh cưới film đen trắng cổ điển và sắc đỏ son trầm ấm sâu lắng.',
  '/templates/giay-do-xe-anh/thumb.webp',
  '/phuong-huan-wedding?template=giay-do-xe-anh',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#F5C26B",
    "secondary_color": "#801825",
    "background_color": "#801825",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "giay-do-xe-anh"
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
