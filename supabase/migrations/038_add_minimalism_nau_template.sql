-- Migration 038: Thêm mẫu thiệp cưới Minimalism Nâu - Trà Khô & Kem Ngà vào cơ sở dữ liệu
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
  '11111111-1111-4111-8111-111111111124',
  'Minimalism Nâu - Trà Khô & Kem Ngà',
  'minimalism-nau',
  'Phong cách tối giản tông nâu ấm áp với nhành hoa khô cổ điển nghệ thuật, phông nền kiến trúc cung điện hoàng gia và bố cục sang trọng.',
  '/templates/minimalism-nau/thumb.webp',
  '/phuong-huan-wedding?template=minimalism-nau',
  'minimalist',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#3E2723",
    "secondary_color": "#ECE4D8",
    "background_color": "#F8F3EC",
    "text_color": "#3E2723",
    "heading_font": "Cormorant Garamond",
    "body_font": "Lora",
    "layout_variant": "brown-editorial"
  }'::jsonb,
  true,
  8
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
