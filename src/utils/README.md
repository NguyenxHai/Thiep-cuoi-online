# Yêu cầu đối với Lớp Tiện ích Hỗ trợ Giao diện

Thư mục này cung cấp các hàm xử lý thuần túy dùng chung giữa các mẫu thiệp cưới.

## Yêu cầu chức năng

1. **Cá nhân hóa tên khách mời từ đường dẫn truy cập**:
   - Đọc tham số tên khách mời từ chuỗi truy vấn trên đường dẫn truy cập và giải mã an toàn ký tự tiếng Việt có dấu.
   - Tự động làm sạch mã nhúng và ký tự đặc biệt nguy hiểm nhằm ngăn chặn hành vi phá hoại nội dung, đồng thời giới hạn độ dài tối đa bốn mươi ký tự để không làm vỡ bố cục thiệp.
   - Tự động trả về giá trị xưng hô mặc định trang trọng như Quý khách hoặc Bạn và Gia đình khi đường dẫn không truyền tên khách mời hoặc nội dung sau làm sạch bị rỗng.

2. **Xử lý ngày giờ và lịch tháng cưới**:
   - Tính toán khoảng thời gian đếm ngược gồm ngày, giờ, phút, giây tới thời khắc làm lễ theo đúng múi giờ Việt Nam, luôn dừng ở mức không khi đã chạm hoặc qua mốc tổ chức để không bao giờ hiển thị số âm.
   - Tạo cấu trúc các ngày trong tháng cưới theo đúng thứ tự các ngày trong tuần cố định theo múi giờ Việt Nam để khách mời ở nước ngoài mở thiệp vẫn thấy ngày cưới khớp chính xác, không bị lệch tiến hoặc lùi một ngày.

3. **Tiện ích sao chép và tải ảnh mã chuyển khoản**:
   - Cung cấp hàm sao chép văn bản an toàn hỗ trợ cơ chế dự phòng trên trình duyệt tích hợp trong ứng dụng nhắn tin hoặc môi trường chưa có chứng chỉ bảo mật.
   - Cung cấp hàm tải ảnh mã chuyển khoản về thiết bị (chuyển đổi sang định dạng ảnh phổ thông khi cần) để khách mời mở trực tiếp từ thư viện ảnh trong ứng dụng ngân hàng.
