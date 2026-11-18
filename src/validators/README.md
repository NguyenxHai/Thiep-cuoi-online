# Yêu cầu đối với Lớp Kiểm tra Tính hợp lệ Đầu vào

Thư mục này bảo vệ hệ thống trước các thông tin nhập sai định dạng hoặc vi phạm quy tắc nghiệp vụ trước khi gửi yêu cầu lưu trữ.

## Yêu cầu kiểm tra chi tiết

1. **Đối với Hồ sơ đám cưới**:
   - Đường dẫn riêng chỉ chấp nhận chữ cái thường không dấu, chữ số và dấu gạch ngang nối từ, độ dài hợp lý để đường dẫn thiệp đẹp và thân thiện.
   - Mã bảo mật quản lý thiệp phải đạt độ dài tối thiểu quy định.
   - Thông tin sự kiện Nhà Trai và Nhà Gái phải đầy đủ ngày dương lịch, âm lịch, khung giờ, địa điểm, địa chỉ và tọa độ hợp lệ trên bản đồ.
   - Danh sách thông tin mừng cưới tối đa hai tài khoản đại diện cho phía Chú rể và phía Cô dâu, không trùng lặp bên đại diện.
   - Kiểm tra hạn mức số lượng ảnh cưới theo gói dịch vụ: tối đa 10 ảnh đối với Gói Cơ bản và không giới hạn đối với Gói Nâng cao.
   - Đường dẫn ảnh cưới, nhạc nền và ảnh mã chuyển khoản phải là địa chỉ hợp lệ.

2. **Đối với Sổ lưu bút và Xác nhận tham dự**:
   - Tên người gửi không được để trống và tối đa 50 ký tự; số điện thoại không bắt buộc nhập.
   - Nội dung lời chúc cho phép để trống khi khách chỉ xác nhận tham dự; nếu có nội dung thì tối đa 500 ký tự.
   - Bên tham dự tiệc phải thuộc một trong ba nhóm (Nhà Trai, Nhà Gái, Cả hai).
   - Trạng thái xác nhận tham dự phải thuộc một trong ba giá trị quy định (Có tham dự, Không thể tham dự, Chưa chắc chắn).
   - Số lượng người đi cùng phải là số nguyên không âm; tự động chuẩn hóa về không nếu khách chọn Không thể tham dự.
