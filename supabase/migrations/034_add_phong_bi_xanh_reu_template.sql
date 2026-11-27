-- Migration 034: Thêm mẫu thiệp cưới Phong Bì Xanh Rêu - Ảnh Polaroid vào cơ sở dữ liệu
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
  '5d4c312b-b413-4ce1-8fb5-177b02f56d08',
  'Phong Bì Xanh Rêu - Ảnh Polaroid',
  'phong-bi-xanh-reu',
  'Thiệp cưới phong bì xanh rêu cổ điển, dấu sáp niêm phong vàng đồng dập nổi, khung ảnh polaroid xoay nghiêng nghệ thuật và chất giấy ngà ấm áp hoài niệm.',
  '/templates/phong-bi-xanh-reu/thumb.webp',
  '/phuong-huan-wedding?template=phong-bi-xanh-reu',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#2E3D2E",
    "secondary_color": "#FAF7F2",
    "background_color": "#FAF7F2",
    "text_color": "#1C261C",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "phong-bi-xanh-reu"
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
