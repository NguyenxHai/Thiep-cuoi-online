# Cổng Tự Quản lý Thiệp cưới cho Cặp đôi (`src/components/portal`)

## Mục đích

Cung cấp không gian để cô dâu và chú rể tự cập nhật thông tin đám cưới, tạo danh sách liên kết mời cá nhân hóa và quản lý xác nhận tham dự cùng sổ lưu bút thông qua mã PIN 6 chữ số mà không cần tạo tài khoản.

## Danh sách thành phần

1. **`ClientPortalView`**: Điều phối xác thực mã PIN, lưu thay đổi hồ sơ, duyệt lời chúc và chuyển thẻ nội dung.
2. **`PortalLockScreen`**: Màn hình nhập mã PIN 6 chữ số bảo vệ cổng quản lý.
3. **`PortalEditWeddingTab`**: Biểu mẫu bật/tắt trạng thái thiệp, chọn nhạc nền, tải ảnh bìa chia sẻ, quản lý album ảnh và xem thông tin video.
4. **`PortalWeddingFormSections`**: Các khối nhập thông tin gia đình hai họ, thời gian/địa điểm và tài khoản mừng cưới.
5. **`PersonalizedInviteGenerator`**: Công cụ dán danh sách khách mời để tạo và sao chép nhanh lời mời cá nhân hóa.
6. **`RsvpWishesManager`**: Thống kê số lượng khách tham dự theo từng họ, lọc phản hồi, ẩn/hiện lời chúc và xuất danh sách `.csv`.
