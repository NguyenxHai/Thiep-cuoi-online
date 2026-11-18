# Yêu cầu đối với Lớp Định nghĩa Cấu trúc Thông tin

Thư mục này định nghĩa toàn bộ khuôn mẫu thông tin chuẩn hóa cho toàn hệ thống, giúp đảm bảo tính nhất quán tuyệt đối giữa tầng lưu trữ và tầng hiển thị giao diện.

## Yêu cầu phân tách theo nhóm

1. **Thành phần dùng chung**: Định nghĩa tọa độ địa lý trên bản đồ, phân nhóm bên tham dự tiệc (Nhà Trai, Nhà Gái, Cả hai) và cấu trúc kết quả trả về chuẩn.
2. **Kho mẫu thiệp**: Định nghĩa bốn phong cách thiết kế (Hiện đại, Truyền thống, Chibi, Tối giản), bộ tính năng đầy đủ thống nhất trên mọi mẫu và cấu hình thẩm mỹ mặc định.
3. **Hồ sơ đám cưới**: Định nghĩa đầy đủ thông tin chú rể, cô dâu, phụ huynh hai bên, hai cụm nghi lễ độc lập của Nhà Trai và Nhà Gái (ngày dương lịch, âm lịch, giờ, địa chỉ, tọa độ bản đồ), gói dịch vụ đồng giá đã chọn (Gói Cơ bản hoặc Gói Nâng cao), thời hạn hiệu lực liên kết, câu chuyện tình yêu, lịch trình sự kiện, bộ ảnh cưới, nhạc nền, danh sách thông tin ngân hàng kèm mã chuyển khoản của Chú rể và Cô dâu, mã bảo mật quản lý, trạng thái bật/tắt thiệp và phiên bản thông tin công khai đã loại bỏ mã bảo mật.
4. **Sổ lưu bút và Xác nhận tham dự**: Định nghĩa thông tin phản hồi gồm tên khách mời, số điện thoại tùy chọn, bên tham dự tiệc, lời chúc cho phép để trống, ba trạng thái xác nhận tham dự, số người đi cùng, trạng thái kiểm duyệt hiển thị và cấu trúc tổng hợp thống kê khách mời theo từng bên gia đình.
5. **Ánh xạ tổng hợp dịch vụ**: Kết nối đồng bộ toàn bộ cấu trúc giữa ba phân hệ lưu trữ với công cụ giao tiếp dịch vụ.
