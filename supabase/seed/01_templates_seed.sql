-- Dữ liệu mẫu: 4 mẫu thiệp đại diện cho 4 phong cách thiết kế chính

INSERT INTO public.templates (
  id,
  name,
  slug,
  description,
  thumbnail_url,
  demo_url,
  price,
  style_category,
  features,
  default_config,
  is_active,
  sort_order
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Hiện Đại Thanh Lịch - Rose Gold',
    'modern-elegant-rose',
    'Phong cách hiện đại sang trọng với bố cục tạp chí, hỗ trợ đầy đủ câu chuyện tình yêu, đếm ngược và bản đồ chỉ đường.',
    'https://cdn.example.com/templates/modern-elegant-rose/thumb.jpg',
    'https://demo.example.com/templates/modern-elegant-rose',
    299000,
    'modern',
    '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
    '{
      "primary_color": "#B76E79",
      "secondary_color": "#F8ECEE",
      "background_color": "#FFFDFD",
      "text_color": "#2D2426",
      "heading_font": "Playfair Display",
      "body_font": "Be Vietnam Pro",
      "layout_variant": "editorial"
    }'::jsonb,
    true,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Truyền Thống Son Sắc - Sen Đỏ',
    'traditional-crimson-lotus',
    'Mẫu thiệp mang đậm nét văn hóa truyền thống Việt Nam với họa tiết hoa sen, chữ Hỷ trang trọng và tách rõ nghi lễ Vu Quy - Thành Hôn.',
    'https://cdn.example.com/templates/traditional-crimson-lotus/thumb.jpg',
    'https://demo.example.com/templates/traditional-crimson-lotus',
    249000,
    'traditional',
    '["countdown", "album", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
    '{
      "primary_color": "#9E1B24",
      "secondary_color": "#D4AF37",
      "background_color": "#FFF9F2",
      "text_color": "#3A1C1A",
      "heading_font": "Cormorant Garamond",
      "body_font": "Be Vietnam Pro",
      "layout_variant": "classic-framed"
    }'::jsonb,
    true,
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Chibi Ngọt Ngào - Ký Ức Đôi Mình',
    'chibi-sweet-memory',
    'Thiết kế trẻ trung sinh động với khung ảnh minh họa Chibi, phù hợp với các cặp đôi năng động yêu thích sự vui tươi.',
    'https://cdn.example.com/templates/chibi-sweet-memory/thumb.jpg',
    'https://demo.example.com/templates/chibi-sweet-memory',
    349000,
    'chibi',
    '["countdown", "album", "love_story", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
    '{
      "primary_color": "#E07A5F",
      "secondary_color": "#F4F1DE",
      "background_color": "#FFFDF9",
      "text_color": "#3D405B",
      "heading_font": "Quicksand",
      "body_font": "Nunito",
      "layout_variant": "story-cards"
    }'::jsonb,
    true,
    3
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'Tối Giản Tinh Khôi - Lụa Ngà',
    'minimalist-ivory-silk',
    'Bố cục tinh giản tập trung vào typography và ảnh chân dung nghệ thuật, mang lại cảm giác nhẹ nhàng, hiện đại.',
    'https://cdn.example.com/templates/minimalist-ivory-silk/thumb.jpg',
    'https://demo.example.com/templates/minimalist-ivory-silk',
    199000,
    'minimalist',
    '["countdown", "album", "timeline", "map", "music", "bank_qr", "rsvp"]'::jsonb,
    '{
      "primary_color": "#5C635A",
      "secondary_color": "#EAE7E1",
      "background_color": "#FAFAF8",
      "text_color": "#222522",
      "heading_font": "Lora",
      "body_font": "Be Vietnam Pro",
      "layout_variant": "clean-grid"
    }'::jsonb,
    true,
    4
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  demo_url = EXCLUDED.demo_url,
  price = EXCLUDED.price,
  style_category = EXCLUDED.style_category,
  features = EXCLUDED.features,
  default_config = EXCLUDED.default_config,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;
