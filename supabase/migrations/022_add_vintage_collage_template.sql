-- Bổ sung mẫu Cắt Dán Cổ Điển Đỏ Son lên kho mẫu công khai (khởi đầu với like_count = 0)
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
  '11111111-1111-4111-8111-111111111111',
  'Cắt Dán Cổ Điển - Đỏ Son',
  'vintage-crimson-collage',
  'Thiệp cưới phong cách cắt dán giấy kraft cổ điển kết hợp sắc đỏ son trầm, mép giấy xé, ảnh dán viền trắng, tờ lịch đánh dấu trái tim, đồng hồ đếm ngược, bản đồ và thanh tương tác thả tim rực rỡ.',
  '/assets/templates/vintage-collage-thumb.svg',
  '/phuong-huan-wedding?template=vintage-crimson-collage',
  'modern',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#913636","secondary_color":"#E6D9C7","background_color":"#913636","text_color":"#7A2929","heading_font":"Cormorant Garamond","body_font":"Be Vietnam Pro","layout_variant":"vintage-collage"}'::jsonb,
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
