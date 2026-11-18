-- Dữ liệu mẫu: Lời chúc và xác nhận tham dự từ khách mời hai bên

INSERT INTO public.wishes (
  id,
  wedding_id,
  guest_name,
  guest_phone,
  event_side,
  message,
  attendance_status,
  number_of_guests,
  is_approved
)
VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '22222222-2222-4222-8222-222222222201',
    'Trần Hoàng Nam',
    '0912345678',
    'groom',
    'Chúc hai bạn Huấn và Phương trăm năm hạnh phúc, sớm đón tin vui nhé.',
    'attending',
    2,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '22222222-2222-4222-8222-222222222201',
    'Nguyễn Thu Thảo',
    '0987654321',
    'bride',
    'Chúc cô dâu xinh đẹp nhất ngày hôm đó và luôn giữ mãi nụ cười rạng rỡ bên chú rể.',
    'attending',
    1,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '22222222-2222-4222-8222-222222222201',
    'Phạm Minh Tuấn',
    NULL,
    'both',
    'Xin chúc mừng ngày trọng đại của đôi bạn trẻ. Đáng tiếc mình đang công tác xa không kịp về dự, xin gửi lời chúc mừng nồng nhiệt nhất.',
    'not_attending',
    0,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    '22222222-2222-4222-8222-222222222201',
    'Vũ Ngọc Anh',
    '0909112233',
    'bride',
    'Chúc mừng Phương và anh Huấn. Mình đang sắp xếp lịch công việc để về Ninh Bình chung vui cùng gia đình.',
    'maybe',
    2,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '22222222-2222-4222-8222-222222222201',
    'Đỗ Quang Minh',
    '0933445566',
    'groom',
    NULL,
    'attending',
    2,
    true
  )
ON CONFLICT (id) DO NOTHING;
