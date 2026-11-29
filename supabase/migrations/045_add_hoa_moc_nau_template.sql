-- Migration 045: Bổ sung mẫu thiệp cưới "Hoa Mộc - Nâu Vintage Boho" (hoa-moc-nau)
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
  '11111111-1111-4111-8111-111111111128',
  'Hoa Mộc - Nâu Vintage Boho',
  'hoa-moc-nau',
  'Phong cách hoa mộc nâu vintage boho với hiệu ứng bao thư phong bì mở nắp, dải băng hoa mộc lãng mạn, cặp ảnh nghiêng nghệ thuật và cánh hoa bay bổng.',
  '/templates/hoa-moc-nau/thumb.webp',
  '/phuong-huan-wedding?template=hoa-moc-nau',
  'minimalist',
  '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
  '{
    "primary_color": "#A9553D",
    "secondary_color": "#FCF0E7",
    "background_color": "#FFFAF7",
    "text_color": "#4A2816",
    "heading_font": "Playfair Display",
    "body_font": "Lora",
    "layout_variant": "hoa-moc-nau"
  }'::jsonb,
  true,
  11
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
  sort_order = EXCLUDED.sort_order,
  updated_at = now();
