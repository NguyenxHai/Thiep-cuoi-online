-- Cập nhật đồ họa mẫu thiệp Minimalism Đỏ Đậm: cành hoa mẫu đơn cổ điển nghệ thuật và phông nền kiến trúc cung điện châu Âu
UPDATE public.templates
SET
  name = 'Minimalism Đỏ Đậm - Nhung Son',
  description = 'Phong cách tối giản sang trọng với cành hoa mẫu đơn cổ điển nghệ thuật, phông nền kiến trúc hoàng gia châu Âu và bố cục hoàng gia.',
  thumbnail_url = '/templates/minimalism-burgundy/thumb.webp',
  updated_at = NOW()
WHERE slug = 'minimalism-burgundy-velvet';
