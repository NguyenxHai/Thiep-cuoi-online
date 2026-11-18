-- Bước 9: Khởi tạo Bucket công khai trên Supabase Storage để lưu ảnh cưới và nhạc nền

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-media',
  'wedding-media',
  true,
  15728640,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'audio/mpeg',
    'audio/wav',
    'audio/x-wav',
    'audio/mp4',
    'audio/m4a',
    'audio/ogg'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Cho phép khách xem thiệp đọc công khai ảnh cưới và nhạc nền trong bucket wedding-media
DROP POLICY IF EXISTS "Public can view wedding media" ON storage.objects;
CREATE POLICY "Public can view wedding media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'wedding-media');
