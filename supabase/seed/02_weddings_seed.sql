-- Dữ liệu mẫu: Hồ sơ đám cưới mẫu chuẩn thực tế Việt Nam (phuong-huan-wedding)

INSERT INTO public.weddings (
  id,
  slug,
  template_id,
  package_type,
  passcode,
  is_active,
  status,
  groom_info,
  bride_info,
  groom_event,
  bride_event,
  cover_image_url,
  album_urls,
  music_url,
  music_title,
  love_story,
  timeline,
  bank_info,
  custom_config,
  published_at
)
VALUES (
  '22222222-2222-4222-8222-222222222201',
  'phuong-huan-wedding',
  '11111111-1111-4111-8111-111111111101',
  'premium',
  '201226',
  true,
  'published',
  '{
    "full_name": "Nguyễn Đức Huấn",
    "short_name": "Đức Huấn",
    "avatar_url": "https://cdn.example.com/weddings/phuong-huan/groom.jpg",
    "bio": "Trưởng nam trong gia đình truyền thống tại Hà Nội, làm việc trong lĩnh vực kỹ thuật phần mềm.",
    "birth_order": "Trưởng nam",
    "father_name": "Ông Nguyễn Văn Minh",
    "mother_name": "Bà Trần Thị Lan",
    "family_address": "Số 18 Ngõ 102 Hoàng Quốc Việt, Cầu Giấy, Hà Nội"
  }'::jsonb,
  '{
    "full_name": "Lê Minh Phương",
    "short_name": "Minh Phương",
    "avatar_url": "https://cdn.example.com/weddings/phuong-huan/bride.jpg",
    "bio": "Ái nữ gia đình tại Ninh Bình, hiện là kiến trúc sư nội thất yêu thích thiên nhiên và nghệ thuật.",
    "birth_order": "Trưởng nữ",
    "father_name": "Ông Lê Quang Huy",
    "mother_name": "Bà Phạm Thị Hương",
    "family_address": "Số 45 Đường Tràng An, Thành phố Ninh Bình, Ninh Bình"
  }'::jsonb,
  '{
    "ceremony_name": "Lễ Thành Hôn (Nhà Trai)",
    "solar_date": "2026-12-20",
    "lunar_date": "Ngày 12 tháng 11 năm Bính Ngọ",
    "time_range": "10:30 - 13:30",
    "venue_name": "Trung tâm Tiệc cưới Trống Đồng Palace - Hoàng Quốc Việt",
    "address": "489 Hoàng Quốc Việt, Cổ Nhuế 1, Bắc Từ Liêm, Hà Nội",
    "coordinates": { "lat": 21.0468, "lng": 105.7849 },
    "map_url": "https://maps.google.com/?q=21.0468,105.7849"
  }'::jsonb,
  '{
    "ceremony_name": "Lễ Vu Quy (Nhà Gái)",
    "solar_date": "2026-12-19",
    "lunar_date": "Ngày 11 tháng 11 năm Bính Ngọ",
    "time_range": "09:00 - 12:30",
    "venue_name": "Nhà hàng Tiệc cưới Hoàng Sơn Peace",
    "address": "Đường Trịnh Tú, Ninh Khánh, Thành phố Ninh Bình, Ninh Bình",
    "coordinates": { "lat": 20.2647, "lng": 105.9718 },
    "map_url": "https://maps.google.com/?q=20.2647,105.9718"
  }'::jsonb,
  'https://cdn.example.com/weddings/phuong-huan/cover.jpg',
  '[
    {
      "thumb_url": "https://cdn.example.com/weddings/phuong-huan/album-01-thumb.jpg",
      "full_url": "https://cdn.example.com/weddings/phuong-huan/album-01-full.jpg",
      "caption": "Khoảnh khắc bình minh tại Đà Lạt",
      "order": 1,
      "type": "gallery"
    },
    {
      "thumb_url": "https://cdn.example.com/weddings/phuong-huan/album-02-thumb.jpg",
      "full_url": "https://cdn.example.com/weddings/phuong-huan/album-02-full.jpg",
      "caption": "Nắm tay nhau đi qua những mùa thu Hà Nội",
      "order": 2,
      "type": "gallery"
    },
    {
      "thumb_url": "https://cdn.example.com/weddings/phuong-huan/album-03-thumb.jpg",
      "full_url": "https://cdn.example.com/weddings/phuong-huan/album-03-full.jpg",
      "caption": "Lời hứa trăm năm",
      "order": 3,
      "type": "gallery"
    },
    {
      "thumb_url": "https://cdn.example.com/weddings/phuong-huan/album-04-thumb.jpg",
      "full_url": "https://cdn.example.com/weddings/phuong-huan/album-04-full.jpg",
      "caption": "Trang phục truyền thống áo dài cưới",
      "order": 4,
      "type": "gallery"
    }
  ]'::jsonb,
  'https://cdn.example.com/weddings/phuong-huan/bgm-beautiful-in-white.mp3',
  'Beautiful In White (Acoustic Piano)',
  '[
    {
      "date": "Tháng 09/2021",
      "title": "Lần đầu gặp gỡ",
      "description": "Gặp nhau tình cờ trong một buổi triển lãm kiến trúc và công nghệ tại Hà Nội.",
      "image_url": "https://cdn.example.com/weddings/phuong-huan/story-01.jpg"
    },
    {
      "date": "Tháng 03/2022",
      "title": "Chính thức hẹn hò",
      "description": "Chuyến đi đầu tiên lên Tam Đảo đã gắn kết hai tâm hồn đồng điệu.",
      "image_url": "https://cdn.example.com/weddings/phuong-huan/story-02.jpg"
    },
    {
      "date": "Tháng 06/2026",
      "title": "Lời cầu hôn dưới ánh hoàng hôn",
      "description": "Khoảnh khắc xúc động khi cùng nhau viết tiếp chương mới mang tên gia đình.",
      "image_url": "https://cdn.example.com/weddings/phuong-huan/story-03.jpg"
    }
  ]'::jsonb,
  '[
    {
      "time": "10:30",
      "title": "Đón khách và chụp ảnh lưu niệm",
      "description": "Gia đình hai bên đón tiếp người thân, bạn bè tại sảnh chính.",
      "side": "groom"
    },
    {
      "time": "11:15",
      "title": "Nghi lễ Thành Hôn",
      "description": "Cô dâu chú rể tiến vào lễ đường, trao nhẫn cưới và dâng rượu tri ân song thân.",
      "side": "groom"
    },
    {
      "time": "11:45",
      "title": "Khai tiệc chung vui",
      "description": "Gia đình nâng ly cảm ơn và mời quý khách dùng bữa tiệc thân mật.",
      "side": "groom"
    },
    {
      "time": "12:45",
      "title": "Giao lưu văn nghệ và tung hoa cưới",
      "description": "Cùng lưu giữ những khoảnh khắc rực rỡ nhất bên bạn bè.",
      "side": "both"
    }
  ]'::jsonb,
  '[
    {
      "side": "groom",
      "bank_name": "Vietcombank",
      "account_number": "1029384756",
      "account_holder": "NGUYEN DUC HUAN",
      "branch": "Chi nhánh Thành Công",
      "qr_image_url": "https://cdn.example.com/weddings/phuong-huan/qr-groom.png"
    },
    {
      "side": "bride",
      "bank_name": "Techcombank",
      "account_number": "19038475628391",
      "account_holder": "LE MINH PHUONG",
      "branch": "Chi nhánh Ninh Bình",
      "qr_image_url": "https://cdn.example.com/weddings/phuong-huan/qr-bride.png"
    }
  ]'::jsonb,
  '{
    "invitation_quote": "Hạnh phúc lớn nhất của chúng mình là được đón tiếp những người thân thương trong ngày trọng đại.",
    "primary_color_override": null,
    "countdown_target_side": "groom",
    "dresscode": {
      "title": "Trang phục gợi ý",
      "note": "Trân trọng gợi ý quý khách diện trang phục mang sắc thái nhẹ nhàng, thanh lịch để cùng lưu giữ những bức ảnh kỷ niệm hài hòa.",
      "colors": [
        { "name": "Trắng ngà", "hex": "#F7F3EE" },
        { "name": "Hồng tro", "hex": "#C98A92" },
        { "name": "Kem be", "hex": "#DFCBB8" },
        { "name": "Xanh rêu nhạt", "hex": "#8D9B87" }
      ]
    },
    "show_love_story": true,
    "show_timeline": true,
    "show_bank_info": true,
    "show_rsvp": true,
    "show_music": true,
    "autoplay_music": false,
    "show_map": true
  }'::jsonb,
  now()
)
ON CONFLICT (slug) DO UPDATE SET
  template_id = EXCLUDED.template_id,
  package_type = EXCLUDED.package_type,
  passcode = EXCLUDED.passcode,
  is_active = EXCLUDED.is_active,
  status = EXCLUDED.status,
  groom_info = EXCLUDED.groom_info,
  bride_info = EXCLUDED.bride_info,
  groom_event = EXCLUDED.groom_event,
  bride_event = EXCLUDED.bride_event,
  cover_image_url = EXCLUDED.cover_image_url,
  album_urls = EXCLUDED.album_urls,
  music_url = EXCLUDED.music_url,
  music_title = EXCLUDED.music_title,
  love_story = EXCLUDED.love_story,
  timeline = EXCLUDED.timeline,
  bank_info = EXCLUDED.bank_info,
  custom_config = EXCLUDED.custom_config;
