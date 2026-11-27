-- Migration 029: Thêm mẫu thiệp cưới Anh Đào - Hồng vào cơ sở dữ liệu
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
  '6b7c532d-e436-40f3-a0b7-399d02f56d03',
  'Anh Đào - Hồng',
  'anh-dao-hong',
  'Thiệp cưới hoa anh đào lãng mạn phong cách Nhật Bản tinh tế, khung ảnh polaroid nghiêng nghệ thuật, cánh hoa rơi bồng bềnh và sắc hồng phấn ngọt ngào.',
  '/templates/anh-dao-hong/thumb.webp',
  '/phuong-huan-wedding?template=anh-dao-hong',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#C96868",
    "secondary_color": "#AE4C51",
    "background_color": "#FFF8F8",
    "text_color": "#4A1D24",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "anh-dao-hong"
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
