-- Migration 030: Thêm mẫu thiệp cưới Chibi - Chữ Hỷ Cam vào cơ sở dữ liệu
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
  '5a4b312c-b413-4ce1-8fa5-177b02f56d04',
  'Chibi - Chữ Hỷ Cam',
  'chibi-chu-hy-cam',
  'Thiệp cưới Chibi phong cách vui tươi ngọt ngào, họa tiết chữ Hỷ cam nổi bật, sticker chibi đôi lứa rực rỡ, bố cục hiện đại tràn đầy năng lượng hạnh phúc.',
  '/templates/chibi-chu-hy-cam/thumb.webp',
  '/phuong-huan-wedding?template=chibi-chu-hy-cam',
  'chibi',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#FF7A30",
    "secondary_color": "#E64A19",
    "background_color": "#FFF9F2",
    "text_color": "#4A2810",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "chibi-chu-hy-cam"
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
