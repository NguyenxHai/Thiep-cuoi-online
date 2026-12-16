-- Bước 10: Khóa toàn bộ quyền truy cập trực tiếp các bảng dữ liệu từ trình duyệt (anon/authenticated)
-- Chỉ cho phép máy chủ Backend kết nối thông qua khóa quản trị (service_role) để ngăn lộ dữ liệu hoặc mã quản lý thiệp.

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_settings ENABLE ROW LEVEL SECURITY;

-- Gỡ bỏ toàn bộ chính sách truy cập công khai trực tiếp vào bảng dữ liệu
DROP POLICY IF EXISTS "Public can read active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can view active templates" ON public.templates;
DROP POLICY IF EXISTS "Public can read active weddings" ON public.weddings;
DROP POLICY IF EXISTS "Public can view published or archived weddings" ON public.weddings;
DROP POLICY IF EXISTS "Public can update wedding config or photos" ON public.weddings;
DROP POLICY IF EXISTS "Public can read approved wishes" ON public.wishes;
DROP POLICY IF EXISTS "Public can view approved wishes of public weddings" ON public.wishes;
DROP POLICY IF EXISTS "Public can submit new wishes" ON public.wishes;
DROP POLICY IF EXISTS "Public can submit wishes to published weddings" ON public.wishes;
DROP POLICY IF EXISTS "Public can create new template orders" ON public.orders;
DROP POLICY IF EXISTS "Public can view pricing settings" ON public.pricing_settings;

-- Lưu ý: Bucket lưu trữ tệp ảnh cưới và nhạc nền (storage.objects -> wedding-media)
-- vẫn giữ quyền đọc công khai ở Bước 9 để trình duyệt tải ảnh trực tiếp qua đường dẫn URL.
