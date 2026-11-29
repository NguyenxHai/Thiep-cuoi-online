-- Migration 039: Thêm mẫu thiệp cưới Ren Thêu - Trắng vào cơ sở dữ liệu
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
  '11111111-1111-4111-8111-111111111125',
  'Ren Thêu - Trắng',
  'ren-theu-trang',
  'Thiệp cưới quý phái trên nền lụa satin đen huyền bí, phong bì ren thêu trắng ôm trọn ảnh cưới nghệ thuật, khung ren đăng-ten và album 3D sang trọng.',
  '/templates/ren-theu-trang/thumb.webp',
  '/phuong-huan-wedding?template=ren-theu-trang',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#FFFFFF",
    "secondary_color": "#D4AF37",
    "background_color": "#0D0E10",
    "text_color": "#FFFFFF",
    "heading_font": "Cormorant Garamond",
    "body_font": "Lora",
    "layout_variant": "ren-theu-trang"
  }'::jsonb,
  true,
  2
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
