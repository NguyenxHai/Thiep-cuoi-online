-- Migration 028: Thêm mẫu thiệp cưới Hoa Lụa - Nâu vào cơ sở dữ liệu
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
  '7a8b421c-d325-4fe2-9fa6-288c02f56d02',
  'Hoa Lụa - Nâu',
  'hoa-lua-nau',
  'Thiệp cưới phong cách lụa mềm quý phái với dải lụa nâu óng ả uốn lượn, đóa hoa lụa thanh tao, sắc nâu ấm thượng lưu và bố cục tạp chí sang trọng.',
  '/templates/hoa-lua-nau/thumb.webp',
  '/phuong-huan-wedding?template=hoa-lua-nau',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#7A4A33",
    "secondary_color": "#996247",
    "background_color": "#FAF3EA",
    "text_color": "#3E271D",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "hoa-lua-nau"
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
