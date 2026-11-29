-- Migration 042: Thêm mẫu thiệp cưới Thiệp Cưới 110 Pre vào cơ sở dữ liệu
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
  '11111111-1111-4111-8111-111111111127',
  'Thiệp Cưới 110 Pre - Sao Đêm Lãng Mạn',
  'thiep-cuoi-110-pre',
  'Thiệp cưới phong cách Hàn Quốc nhẹ nhàng với tông trắng kem chủ đạo, hiệu ứng bao thư mở nắp lãng mạn và những ngôi sao lấp lánh lung linh.',
  '/templates/thiep-cuoi-110-pre/thumb.webp',
  '/phuong-huan-wedding?template=thiep-cuoi-110-pre',
  'minimalist',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#8A7B65",
    "secondary_color": "#F4EFE6",
    "background_color": "#FAF8F5",
    "text_color": "#736652",
    "heading_font": "Quicksand",
    "body_font": "Quicksand",
    "layout_variant": "thiep-cuoi-110-pre"
  }'::jsonb,
  true,
  10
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
