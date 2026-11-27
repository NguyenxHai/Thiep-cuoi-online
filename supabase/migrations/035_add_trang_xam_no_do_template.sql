-- Migration 035: Thêm mẫu thiệp cưới Trắng Xám - Nơ Đỏ vào cơ sở dữ liệu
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
  '6e5d423c-c524-5df2-9ac6-288c02f56d09',
  'Trắng Xám - Nơ Đỏ',
  'trang-xam-no-do',
  'Thiệp cưới phong cách studio Hàn Quốc nền trắng xám thanh lịch, điểm nhấn nơ đỏ ruy băng xinh xắn, khung vòm cổ điển và bố cục tạp chí hiện đại.',
  '/templates/trang-xam-no-do/thumb.webp',
  '/phuong-huan-wedding?template=trang-xam-no-do',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#D32F2F",
    "secondary_color": "#F8F9FA",
    "background_color": "#F8F9FA",
    "text_color": "#212529",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "trang-xam-no-do"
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
