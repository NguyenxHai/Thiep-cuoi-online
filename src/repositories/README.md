# Yêu cầu đối với Lớp Truy xuất Dịch vụ Lưu trữ

Thư mục này đóng gói toàn bộ thao tác đọc, ghi và cập nhật thông tin cho từng phân hệ, tách biệt hoàn toàn cách thức giao tiếp với dịch vụ lưu trữ khỏi phần giao diện.

## Yêu cầu theo từng phân hệ

1. **Truy xuất Kho mẫu thiệp**:
   - Lấy danh sách các mẫu thiệp đang hoạt động, hỗ trợ lọc theo phong cách thiết kế.
   - Lấy chi tiết một mẫu thiệp theo đường dẫn định danh mẫu hoặc mã định danh.

2. **Truy xuất Hồ sơ đám cưới**:
   - Tìm kiếm hồ sơ đám cưới đang bật theo đường dẫn riêng kèm đầy đủ thông tin của mẫu thiệp đang liên kết, tự động loại bỏ mã bảo mật khỏi kết quả công khai.
   - Hỗ trợ lọc theo trạng thái phát hành và trạng thái bật/tắt để ngăn khách công khai xem các bản nháp hoặc thiệp đã đóng.
   - Hỗ trợ tạo mới hồ sơ đám cưới, xác thực mã bảo mật của chủ thiệp để chỉnh sửa thông tin, bật/tắt thiệp và chuyển đổi sang mẫu thiệp khác mà không ảnh hưởng tới nội dung hiện có.

3. **Truy xuất Sổ lưu bút và Xác nhận tham dự**:
   - Thêm mới lời chúc (cho phép để trống) kèm phản hồi xác nhận tham dự theo từng bên gia đình sau khi đã kiểm tra tính hợp lệ đầu vào.
   - Khi phục vụ giao diện công khai: chỉ truy xuất đúng các trường hiển thị (tên khách, bên gia đình, nội dung lời chúc khác rỗng và thời gian gửi) theo từng trang (mặc định 20 lời chúc mỗi trang); tuyệt đối không để lộ số điện thoại hay thông tin điểm danh của khách mời ra ngoài.
   - Cập nhật trạng thái ẩn hoặc hiện lời chúc cho mục đích kiểm duyệt (hỗ trợ xác thực qua mã bảo mật chủ thiệp).
   - Lấy toàn bộ bản ghi xác nhận tham dự (chỉ dành cho chủ thiệp xác thực qua mã bảo mật hoặc quản trị viên) phục vụ tổng hợp số lượng khách và đặt cỗ từng bên.
