-- Migration 025: Bổ sung mẫu Ngày Thành Đôi (Hàn Quốc tối giản) lên kho mẫu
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
  '24e50f79-9eaa-4d12-8716-8e9b5fd33db7',
  'Ngày Thành Đôi',
  'ngay-thanh-doi',
  'Thiệp cưới phong cách Hàn Quốc hiện đại thanh lịch với tông xám ấm tự nhiên, hiệu ứng chữ viết tay nghệ thuật, khung ảnh đôi bo tròn mềm mại và bố cục tối giản sang trọng.',
  '/templates/ngay-thanh-doi/thumb.webp',
  '/phuong-huan-wedding?template=ngay-thanh-doi',
  'modern',
  '["countdown","album","love_story","timeline","map","music","bank_qr","rsvp"]'::jsonb,
  '{"primary_color":"#687268","secondary_color":"#EBE9E3","background_color":"#F4F3EF","text_color":"#2C2E2B","heading_font":"Playfair Display","body_font":"Be Vietnam Pro","layout_variant":"ngay-thanh-doi"}'::jsonb,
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
