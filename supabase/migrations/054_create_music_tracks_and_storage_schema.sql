-- ============================================================================
-- Migration 054: Mở rộng Database và quy hoạch Supabase Storage cho Kho nhạc dùng chung (music_tracks)
-- ============================================================================
-- 1. Tạo bảng music_tracks (Kho nhạc dùng chung):
--    - id (uuid): Khóa chính tự sinh ngẫu nhiên
--    - title (text): Tiêu đề bản nhạc
--    - artist (text): Nghệ sĩ biểu diễn / tác giả
--    - mood_tag (text): Nhóm cảm xúc giai điệu ('romantic' | 'traditional' | 'modern' | 'cheerful' | 'instrumental')
--    - storage_path (text unique): Đường dẫn tệp trên Supabase Storage
--    - duration_seconds (integer): Thời lượng bản nhạc tính bằng giây
--    - default_start_time (integer default 0): Thời điểm bắt đầu phát mặc định (đã loại bỏ khoảng lặng đầu)
--    - file_size_bytes (integer): Dung lượng tệp tính bằng byte
--    - status (text default 'active'): Trạng thái bản nhạc ('active' | 'archived')
--    - sort_order (integer default 0): Thứ tự ưu tiên hiển thị trong danh mục
--    - created_at: Thời điểm thêm vào kho
--
-- 2. Thiết lập Row Level Security (RLS) cho music_tracks:
--    - Quyền công khai (anon & authenticated): Cho phép SELECT cả 'active' và 'archived'
--      (để thiệp khách cũ vẫn đọc được thông tin bài hát dù bài đó đã ẩn khỏi kho chọn mới).
--    - Quyền INSERT, UPDATE, DELETE: Chỉ cấp cho tài khoản Quản trị viên (Admin) và Service Role.
--
-- 3. Quy hoạch tiền tố thư mục trên Supabase Storage (Bucket Public 'wedding-media'):
--    Tách tuyệt đối 2 nhánh đường dẫn để tránh xóa nhầm khi dọn rác:
--    - Nhạc kho dùng chung: music/library/<track-id>.mp3
--    - Nhạc riêng của từng khách: music/weddings/<wedding-slug>/<timestamp>.mp3
--
-- 4. Kiến trúc lưu trữ không thêm cột thừa cho templates và weddings:
--    - Lưu trực tiếp đối tượng musicConfig vào templates.config (nhạc mặc định cho từng mẫu AI)
--    - Lưu trực tiếp đối tượng musicConfig vào weddings.couple_data (nhạc thực tế của đám cưới).
-- ============================================================================

-- 1. Bảng Kho nhạc dùng chung
CREATE TABLE IF NOT EXISTS public.music_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT,
  mood_tag TEXT CHECK (mood_tag IN ('romantic', 'traditional', 'modern', 'cheerful', 'instrumental')),
  storage_path TEXT UNIQUE NOT NULL,
  duration_seconds INTEGER,
  default_start_time INTEGER DEFAULT 0,
  file_size_bytes INTEGER,
  status TEXT DEFAULT 'active' NOT NULL CHECK (status IN ('active', 'archived')),
  sort_order INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Chỉ mục hỗ trợ sắp xếp và lọc nhanh theo trạng thái và giai điệu
CREATE INDEX IF NOT EXISTS idx_music_tracks_status_sort ON public.music_tracks(status, sort_order);
CREATE INDEX IF NOT EXISTS idx_music_tracks_mood_tag ON public.music_tracks(mood_tag);

-- 2. Kích hoạt Row Level Security (RLS) cho music_tracks
ALTER TABLE public.music_tracks ENABLE ROW LEVEL SECURITY;

-- Quyền công khai: anon và authenticated đọc được cả 'active' và 'archived'
DROP POLICY IF EXISTS "Public can view active or archived music tracks" ON public.music_tracks;
CREATE POLICY "Public can view active or archived music tracks"
  ON public.music_tracks
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('active', 'archived'));

-- Quyền quản trị: Tài khoản Admin có toàn quyền INSERT, UPDATE, DELETE
DROP POLICY IF EXISTS "Admin has full access to music tracks" ON public.music_tracks;
CREATE POLICY "Admin has full access to music tracks"
  ON public.music_tracks
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Quyền phía máy chủ: Service Role có toàn quyền
DROP POLICY IF EXISTS "Service role has full access to music tracks" ON public.music_tracks;
CREATE POLICY "Service role has full access to music tracks"
  ON public.music_tracks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 3. Nạp 12 bản nhạc cưới tuyển chọn ban đầu vào Kho nhạc dùng chung
INSERT INTO public.music_tracks (
  id,
  title,
  artist,
  mood_tag,
  storage_path,
  duration_seconds,
  default_start_time,
  file_size_bytes,
  status,
  sort_order
)
VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    'Bản tình ca ngày cưới',
    'Đoàn nhạc thính phòng',
    'romantic',
    'music/library/wedding-melody.mp3',
    185,
    0,
    573440,
    'active',
    1
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'Beautiful In White (Piano Cover)',
    'Shane Filan (Piano Tribute)',
    'romantic',
    'music/library/beautiful-in-white.mp3',
    215,
    0,
    448512,
    'active',
    2
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'A Thousand Years (Harp & Piano)',
    'Christina Perri (Acoustic Ensemble)',
    'romantic',
    'music/library/a-thousand-years.mp3',
260,
    0,
    448512,
    'active',
    3
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'Canon in D (Wedding Strings)',
    'Johann Pachelbel',
    'instrumental',
    'music/library/canon-in-d.mp3',
    240,
    0,
    448512,
    'active',
    4
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    'Perfect (Soft Waltz Piano)',
    'Ed Sheeran (Piano Waltz)',
    'romantic',
    'music/library/perfect-waltz.mp3',
    230,
    0,
    448512,
    'active',
    5
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    'Marry You (Acoustic Box)',
    'Bruno Mars (Music Box)',
    'cheerful',
    'music/library/marry-you.mp3',
    210,
    0,
    448512,
    'active',
    6
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    'I Do (Music Box Ballad)',
    '911 (Music Box Cover)',
    'romantic',
    'music/library/i-do-ballad.mp3',
    195,
    0,
    448512,
    'active',
    7
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    'Ngày Đầu Tiên (Acoustic Chime)',
    'Đức Phúc (Acoustic Chime)',
    'modern',
    'music/library/ngay-dau-tien.mp3',
    205,
    0,
    448512,
    'active',
    8
  ),
  (
    '22222222-2222-4222-8222-222222222209',
    'Hơn Cả Yêu (Warm Piano)',
    'Đức Phúc (Solo Piano)',
    'romantic',
    'music/library/hon-ca-yeu.mp3',
    220,
    0,
    448512,
    'active',
    9
  ),
  (
    '22222222-2222-4222-8222-222222222210',
    'Giai Điệu Mộc Mạc (Guitar & Bell)',
    'Acoustic Strings',
    'instrumental',
    'music/library/giai-dieu-moc-mac.mp3',
    175,
    0,
    448512,
    'active',
    10
  ),
  (
    '22222222-2222-4222-8222-222222222211',
    'Trăm Năm Hạnh Phúc (Dàn Nhạc Lễ Cưới)',
    'Nhạc lễ truyền thống',
    'traditional',
    'music/library/tram-nam-hanh-phuc.mp3',
    200,
    0,
    448512,
    'active',
    11
  ),
  (
    '22222222-2222-4222-8222-222222222212',
    'Hoàng Hôn Bên Nhau (Lo-fi Piano)',
    'Lo-fi Wedding Studio',
    'modern',
    'music/library/sunset-vows.mp3',
    190,
    0,
    448512,
    'active',
    12
  )
ON CONFLICT (storage_path) DO NOTHING;
