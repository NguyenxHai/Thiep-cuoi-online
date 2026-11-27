# Yêu cầu đối với Thư mục Quản lý Trạng thái Tương tác Dùng chung

Thư mục này tập hợp toàn bộ logic tương tác của thiệp cưới tách riêng khỏi phần trình bày giao diện, giúp ba mẫu thiệp dùng chung một nguồn xử lý duy nhất và sửa lỗi đồng bộ một lần cho tất cả mẫu.

## Danh sách các khối xử lý dùng chung

1. **Xử lý màn hình chờ và nhạc nền**: Quản lý trạng thái mở phong bì, phát nhạc an toàn trên trình duyệt tích hợp ứng dụng nhắn tin, bật tắt nút nhạc nổi và tự động tạm dừng khi người dùng thoát màn hình.
2. **Xử lý cá nhân hóa tên khách mời**: Đọc và làm sạch tên khách mời từ địa chỉ truy cập, hỗ trợ cả giá trị truyền từ máy chủ lẫn trình duyệt.
3. **Xử lý đồng hồ đếm ngược**: Tính toán thời gian còn lại tới giờ làm lễ theo múi giờ Việt Nam, tự động dừng ở mức không khi đã qua ngày cưới.
4. **Xử lý lịch tháng cưới**: Dựng lưới ngày trong tháng cưới cố định theo múi giờ Việt Nam để đánh dấu đúng ngày trọng đại.
5. **Xử lý sao chép số tài khoản**: Thực hiện sao chép số tài khoản kèm cơ chế dự phòng cho trình duyệt cũ hoặc chưa có chứng chỉ bảo mật và trả về thông báo xác nhận.
6. **Xử lý thư viện ảnh phóng to**: Điều khiển đóng mở hộp xem ảnh, chuyển ảnh trước sau, lắng nghe phím điều hướng và vuốt cảm ứng.
7. **Xử lý biểu mẫu xác nhận tham dự và đồng bộ thời gian thực**: Quản lý trạng thái nhập liệu, đồng bộ số người đi cùng theo lựa chọn tham dự, gửi phản hồi tới cổng tiếp nhận và tự động cập nhật ngay các lời chúc mới hoặc trạng thái kiểm duyệt theo thời gian thực mà không cần tải lại trang.
8. **Xử lý bẫy tiêu điểm bàn phím (`useFocusTrap`)**: Giữ điều hướng phím Tab và Shift+Tab xoay vòng bên trong hộp thoại hoặc trình xem ảnh đang mở, đồng thời trả tiêu điểm về phần tử đã mở khi đóng.
9. **Xử lý khóa cuộn trang nền (`useBodyScrollLock`)**: Khóa cuộn trang nền theo cơ chế đếm số hộp thoại đang mở lồng nhau và tự động bù độ rộng thanh cuộn dọc để tránh giật bố cục.
