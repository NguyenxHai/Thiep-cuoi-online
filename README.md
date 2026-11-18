# Nền tảng Thiệp cưới Trực tuyến - Kiến trúc Đa mẫu

Tài liệu tổng quan định nghĩa nền tảng kiến trúc tách biệt hoàn toàn giữa Giao diện mẫu và Nội dung khách hàng, phục vụ mô hình Một Mẫu giao diện - Nhiều Đám cưới.

## Mục tiêu kiến trúc

Thay vì sao chép toàn bộ mã nguồn giao diện cho từng khách hàng, hệ thống tách làm ba phần độc lập xoay quanh ba phân hệ lưu trữ cốt lõi:

1. **Kho mẫu thiệp**: Lưu trữ danh mục các mẫu thiết kế, hình ảnh xem trước, đường dẫn trình diễn, phân loại phong cách (Hiện đại, Truyền thống, Chibi, Tối giản) và bảng phối màu mặc định. Toàn bộ mẫu đều sở hữu đầy đủ mọi tính năng tương tác và áp dụng đồng giá theo hai gói dịch vụ thống nhất.
2. **Hồ sơ đám cưới**: Lưu trữ thông tin riêng của từng cặp đôi gắn với một đường dẫn riêng duy nhất, gói dịch vụ lựa chọn (Gói Cơ bản giới hạn tối đa 10 ảnh cưới và lưu giữ liên kết 3 tháng; Gói Nâng cao không giới hạn ảnh cưới và lưu giữ liên kết vĩnh viễn) cùng liên kết tới mẫu thiệp đã chọn. Bao gồm đầy đủ thông tin hai gia đình Nhà Trai - Nhà Gái, thời gian tổ chức dương lịch và âm lịch, vị trí bản đồ, bộ ảnh cưới, nhạc nền, thông tin mừng cưới kèm mã chuyển khoản và lịch trình sự kiện.
3. **Sổ lưu bút và Xác nhận tham dự**: Lưu trữ lời chúc của khách mời kèm trạng thái xác nhận tham dự, số lượng người đi cùng, nhóm khách mời theo bên gia đình và trạng thái kiểm duyệt hiển thị.

## Sơ đồ cấu trúc dự án

- **Thư mục tài liệu kiến trúc và nghiệp vụ**: Chứa toàn bộ phân tích kiến trúc tách biệt giao diện với nội dung và đặc tả nghiệp vụ đám cưới Việt Nam.
- **Thư mục cấu hình nền tảng lưu trữ**: Chứa các tệp khởi tạo cấu trúc lưu trữ theo từng bước phụ thuộc, chính sách phân quyền và bộ dữ liệu mẫu.
- **Thư mục mã nguồn tích hợp**: Đóng gói sẵn các lớp kiểm tra biến môi trường, định nghĩa mô hình thông tin, kiểm tra tính hợp lệ đầu vào, truy xuất dịch vụ và xử lý nghiệp vụ hiển thị.

## Quy tắc bảo mật biến môi trường

Toàn bộ khóa kết nối dịch vụ và thông tin nhạy cảm được tách khỏi mã nguồn:

1. Tệp mẫu tham khảo biến môi trường cung cấp danh sách các tham số cần thiết để thiết lập hệ thống.
2. Tệp cấu hình loại trừ của hệ thống quản lý phiên bản đã chặn toàn bộ các tệp môi trường chứa khóa thực tế để ngăn rủi ro rò rỉ thông tin kết nối.
3. Khi triển khai thực tế, sao chép tệp mẫu tham khảo thành tệp môi trường cục bộ và điền giá trị lấy từ bảng điều khiển quản trị dự án.

## Yêu cầu từng phân hệ

- **Phân hệ tài liệu**: Xem yêu cầu chi tiết tại [Tài liệu kiến trúc và nghiệp vụ](docs/README.md).
- **Phân hệ lưu trữ**: Xem yêu cầu chi tiết tại [Nền tảng lưu trữ](supabase/README.md).
- **Phân hệ mã nguồn tích hợp**: Xem yêu cầu chi tiết tại [Mã nguồn tích hợp](src/README.md).

## Hướng dẫn tích hợp nhanh vào ứng dụng giao diện

1. Thiết lập dự án trên nền tảng lưu trữ và chạy lần lượt các tệp khởi tạo cấu trúc theo đúng thứ tự đánh số.
2. Nạp bộ dữ liệu mẫu để kiểm thử ngay với các mẫu thiệp thuộc bốn phong cách và hồ sơ đám cưới mẫu.
3. Cài đặt các gói phụ thuộc và thiết lập biến môi trường cục bộ dựa trên tệp mẫu tham khảo.
4. Nhập các hàm xử lý từ điểm xuất trung tâm của mã nguồn tích hợp vào trang hiển thị thiệp hoặc trang quản trị khách hàng.
