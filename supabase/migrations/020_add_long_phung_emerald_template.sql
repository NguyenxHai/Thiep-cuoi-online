-- Bổ sung mẫu Long Phụng Sum Vầy Xanh Ngọc lên kho mẫu công khai (khởi đầu với like_count = 0)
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
)
VALUES (
  '11111111-1111-4111-8111-111111111109',
  'Long Phụng Sum Vầy - Xanh Ngọc',
  'long-phung-emerald',
  'Thiệp cưới truyền thống sắc xanh lục bảo thẫm kết hợp họa tiết Rồng Phượng khắc nét vàng cổ, chữ thư pháp, Album 3D Coverflow và cặp bao lì xì ánh kim.',
  '/assets/templates/long-phung-emerald-thumb.svg',
  '/phuong-huan-wedding?template=long-phung-emerald',
  'traditional',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#E9CE9E","secondary_color":"#2B4427","background_color":"#162614","text_color":"#E9CE9E","heading_font":"Cormorant Garamond","body_font":"Lora","layout_variant":"long-phung-green"}'::jsonb,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  demo_url = EXCLUDED.demo_url,
  style_category = EXCLUDED.style_category,
  default_config = EXCLUDED.default_config,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;
