-- Migration 027: Thêm mẫu thiệp cưới Tơ Duyên - Xanh vào cơ sở dữ liệu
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
  '8f9b621e-c124-4ad1-9ef5-188b02f56d01',
  'Tơ Duyên - Xanh',
  'to-duyen-xanh',
  'Thiệp cưới phong cách tạp chí thời trang hiện đại với dải lụa xanh rêu uốn lượn, hoa rum trắng ngà tinh khôi, bố cục ảnh đôi polaroid nghệ thuật và gam màu xanh rêu thiên nhiên thanh lịch.',
  '/templates/to-duyen-xanh/thumb.webp',
  '/phuong-huan-wedding?template=to-duyen-xanh',
  'modern',
  ARRAY['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp']::text[],
  '{
    "primary_color": "#5E813C",
    "secondary_color": "#A9BE86",
    "background_color": "#FFFFFF",
    "text_color": "#1A3500",
    "heading_font": "Playfair Display",
    "body_font": "Be Vietnam Pro",
    "layout_variant": "to-duyen-xanh"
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
