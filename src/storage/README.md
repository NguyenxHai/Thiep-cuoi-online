# Yêu cầu đối với Phân hệ Lưu trữ Ảnh cưới và Nhạc nền Đám mây

Thư mục này kết nối cố định với dịch vụ lưu trữ đám mây Cloudinary để tối ưu tốc độ tải ảnh cưới độ phân giải cao và nhạc nền cho thiệp cưới trực tuyến.

## Yêu cầu chức năng

1. **Tự động nén, chuyển định dạng tối ưu và thu gọn kích thước ảnh**:
   - Khi tải hoặc xử lý ảnh cưới độ phân giải lớn trên Cloudinary, tự động chèn tham số chuyển đổi định dạng ảnh nhẹ hiện đại và tối ưu chất lượng miễn phí ngay trên đường dẫn.
   - Bắt buộc giới hạn chiều rộng ảnh ở mức 800 điểm ảnh cho ảnh thu nhỏ ở lưới ngoài và 1600 điểm ảnh cho ảnh phóng to toàn màn hình để giữ dung lượng tải mỗi tấm chỉ còn khoảng 50 KB đến 150 KB, giúp thiệp tải xong trong một đến hai giây.

2. **Lưu trữ nhạc nền và hỗ trợ chế độ xem thử cục bộ**:
   - Hỗ trợ tiếp nhận và lưu trữ tệp âm thanh nhạc nền kèm kiểm tra định dạng và dung lượng tối đa hợp lệ.
   - Tự động chuyển sang lưu tệp mẫu nội bộ khi chưa cấu hình thông số kết nối dịch vụ đám mây để thuận tiện kiểm thử trên máy cá nhân.
