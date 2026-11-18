# Yêu cầu đối với Phân hệ Lưu trữ Ảnh cưới và Nhạc nền

Thư mục này kết nối cố định với hệ thống lưu trữ **Supabase Storage** (thống nhất duy nhất một nền tảng lưu trữ cùng cơ sở dữ liệu chính), hỗ trợ cả ảnh cưới và tệp nhạc nền cho thiệp cưới trực tuyến.

## Yêu cầu chức năng

1. **Kiểm soát định dạng và giới hạn dung lượng chặt chẽ**:
   - Ảnh cưới chấp nhận định dạng phổ biến (JPG, PNG, WebP, HEIC) với dung lượng tối đa **5 MB mỗi tấm** để thiệp tải nhanh trên mạng di động và tiết kiệm dung lượng lưu trữ.
   - Nhạc nền chấp nhận định dạng âm thanh phổ biến (MP3, WAV, M4A, OGG) với dung lượng tối đa **15 MB**.

2. **Lưu trữ công khai qua Supabase Storage và chế độ chạy thử cục bộ**:
   - Khi đã thiết lập kết nối dự án Supabase, toàn bộ tệp tải lên được đưa trực tiếp vào kho lưu trữ riêng trên Supabase Storage ở chế độ đọc công khai.
   - Khi chưa thiết lập khóa kết nối trên máy cá nhân, hệ thống tự động lưu tạm vào thư mục cục bộ và phục vụ trực tiếp qua cổng đọc ảnh động để xem được ngay lập tức trên trình duyệt.
