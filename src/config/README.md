# Yêu cầu đối với Lớp Cấu hình Kết nối

Thư mục này chịu trách nhiệm quản lý an toàn các tham số môi trường và khởi tạo cổng giao tiếp với dịch vụ lưu trữ.

## Yêu cầu bắt buộc

1. **Kiểm tra biến môi trường chặt chẽ**:
   - Đọc đường dẫn dự án và các khóa truy cập từ biến môi trường của hệ thống thay vì ghi cứng trong mã nguồn.
   - Cảnh báo và dừng thực thi ngay nếu thiếu thông số bắt buộc khi khởi động kết nối.
2. **Tách biệt hai mức quyền truy cập**:
   - Kết nối công khai: Dùng cho trang hiển thị thiệp của khách mời và biểu mẫu gửi lời chúc, chịu sự kiểm soát hoàn toàn của chính sách phân quyền công khai.
   - Kết nối quản trị: Chỉ dùng tại môi trường máy chủ an toàn cho các tác vụ tạo thiệp, đổi mẫu, ẩn lời chúc không phù hợp hoặc xem thống kê nội bộ. Tuyệt đối không gọi hàm khởi tạo kết nối quản trị ở phía trình duyệt khách mời.
