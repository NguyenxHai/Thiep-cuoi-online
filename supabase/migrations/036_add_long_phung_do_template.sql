-- Migration 036: Thêm mẫu thiệp cưới Long Phụng - Đỏ vào cơ sở dữ liệu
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
  '7f6e534d-d635-6ef3-0bd7-399d02f56d10',
  'Long Phụng - Đỏ',
  'long-phung-do',
  'Thiệp cưới truyền thống hoàng gia Á Đông, biểu tượng Long Phụng hòa minh và chữ Song Hỷ dát vàng cung đình, sắc đỏ son nhung quý phái, song ngữ Việt - Hoa trang trọng.',
  '/templates/long-phung-do/thumb.webp',
  '/phuong-huan-wedding?template=long-phung-do',
  'traditional',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#E9CE9E",
    "secondary_color": "#680E0E",
    "background_color": "#680E0E",
    "text_color": "#FFFFFF",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "long-phung-do"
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
