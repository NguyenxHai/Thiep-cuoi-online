# Yêu cầu đối với Phân hệ Mã nguồn Tích hợp

Thư mục này đóng gói toàn bộ lớp giao tiếp với dịch vụ lưu trữ, chuẩn hóa cấu trúc thông tin, kiểm tra tính hợp lệ đầu vào và xử lý nghiệp vụ hiển thị thiệp cưới.

## Mục tiêu thiết kế mô-đun

- Không dồn toàn bộ xử lý vào một tệp duy nhất; mỗi nhóm trách nhiệm nằm ở một thư mục riêng biệt.
- Độc lập với thư viện giao diện: có thể tích hợp trực tiếp vào ứng dụng web hiện đại bất kỳ (như Next.js, Vite, Express hoặc giao diện quản trị nội bộ).
- Mọi thành phần đều được xuất tập trung qua điểm xuất trung tâm để bên ngoài sử dụng đồng nhất.

## Phân chia năm lớp trách nhiệm

1. **Lớp cấu hình kết nối**: Xem yêu cầu tại [Cấu hình kết nối](config/README.md).
2. **Lớp định nghĩa cấu trúc thông tin**: Xem yêu cầu tại [Định nghĩa cấu trúc thông tin](types/README.md).
3. **Lớp kiểm tra tính hợp lệ đầu vào**: Xem yêu cầu tại [Kiểm tra đầu vào](validators/README.md).
4. **Lớp truy xuất dịch vụ lưu trữ**: Xem yêu cầu tại [Truy xuất dịch vụ](repositories/README.md).
5. **Lớp xử lý nghiệp vụ**: Xem yêu cầu tại [Xử lý nghiệp vụ](services/README.md).
