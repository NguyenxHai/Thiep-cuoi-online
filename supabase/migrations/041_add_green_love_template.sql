-- Migration 041: Thêm mẫu thiệp cưới Green Love vào cơ sở dữ liệu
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
  '11111111-1111-4111-8111-111111111126',
  'Green Love - Olive Mộc Mạc',
  'green-love',
  'Phong cách tối giản xanh olive hiện đại với hiệu ứng lá rơi bay bổng, bảng lịch 3 cột độc đáo và album ảnh cưới đồi cỏ thiên nhiên.',
  '/templates/green-love/thumb.webp',
  '/phuong-huan-wedding?template=green-love',
  'minimalist',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#5B6E47",
    "secondary_color": "#EEF2E8",
    "background_color": "#F7F6F2",
    "text_color": "#2C3527",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "green-love"
  }'::jsonb,
  true,
  9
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
