# Yêu cầu đối với Phân hệ Nền tảng Lưu trữ

Thư mục này chứa toàn bộ cấu hình khởi tạo cấu trúc lưu trữ, chính sách bảo mật phân quyền và bộ dữ liệu mẫu trên nền tảng Supabase.

## Nguyên tắc thiết kế và tổ chức tệp

1. **Chia nhỏ theo từng bước phụ thuộc**: Không gộp toàn bộ vào một tệp duy nhất. Mỗi thành phần được tách thành một tệp đánh số thứ tự để dễ kiểm soát, nâng cấp và bảo trì về sau:
   - Bước 1: Kích hoạt bộ sinh mã định danh tự động, định nghĩa các danh mục phân loại dùng chung và hàm tự động ghi nhận mốc thời gian cập nhật.
   - Bước 2: Khởi tạo nơi lưu trữ Kho mẫu thiệp (tất cả mẫu đều sở hữu đầy đủ bộ tính năng tương tác) cùng chỉ mục tìm kiếm theo phong cách, đường dẫn mẫu.
   - Bước 3: Khởi tạo nơi lưu trữ Hồ sơ đám cưới kèm lựa chọn gói dịch vụ (Gói Cơ bản giới hạn tối đa 10 ảnh cưới và thời hạn liên kết 3 tháng; Gói Nâng cao không giới hạn ảnh cưới và lưu giữ vĩnh viễn), thiết lập liên kết chặt chẽ tới mẫu thiệp đã chọn (ngăn xóa nhầm mẫu khi đang có đám cưới sử dụng) và chỉ mục tìm kiếm nhanh theo đường dẫn riêng.
   - Bước 4: Khởi tạo nơi lưu trữ Sổ lưu bút và Xác nhận tham dự, gắn chặt với từng hồ sơ đám cưới (tự động dọn dẹp đồng bộ khi hồ sơ đám cưới bị xóa) và chỉ mục sắp xếp theo thời gian gửi mới nhất.
   - Bước 5: Thiết lập chính sách phân quyền truy cập chi tiết cho từng đối tượng người dùng.
   - Bước 6: Kích hoạt kênh phát sóng thay đổi theo thời gian thực cho Sổ lưu bút để khách mời cùng xem thiệp nhận được lời chúc mới ngay lập tức.

2. **Ràng buộc toàn vẹn nghiệp vụ**:
   - Đường dẫn mẫu thiệp và đường dẫn riêng của từng đám cưới phải đảm bảo tính duy nhất trên toàn hệ thống.
   - Số lượng người đi cùng phải là giá trị không âm; Gói Cơ bản giới hạn tối đa 10 ảnh cưới và bắt buộc có thời hạn liên kết; Gói Nâng cao lưu giữ vĩnh viễn không đặt ngày hết hạn.
   - Không cho phép xóa một mẫu thiệp đang có đám cưới sử dụng nhằm bảo vệ trải nghiệm của khách hàng.

3. **Yêu cầu chính sách phân quyền**:
   - Khách truy cập công khai chỉ được phép xem các mẫu thiệp đang mở, xem các hồ sơ đám cưới đang ở trạng thái đã phát hành và còn hiệu lực thời hạn gói dịch vụ, xem các lời chúc đã được duyệt hiển thị và gửi lời chúc mới cho các thiệp đang phát hành còn hạn.
   - Mọi thao tác quản trị, thêm sửa mẫu hoặc kiểm duyệt nội dung nhạy cảm phải thông qua quyền quản trị viên phía máy chủ.

4. **Bộ dữ liệu mẫu**:
   - Tách riêng trong thư mục dữ liệu mẫu theo ba phần tương ứng: bốn mẫu thiệp thuộc bốn phong cách thiết kế, một hồ sơ đám cưới mẫu đầy đủ nghi lễ Việt Nam, và các lượt lời chúc kèm xác nhận tham dự mẫu.
