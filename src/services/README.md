# Yêu cầu đối với Lớp Xử lý Nghiệp vụ

Thư mục này thực hiện các quy tắc nghiệp vụ kết hợp nhiều nguồn thông tin và tổng hợp kết quả sẵn sàng phục vụ giao diện hiển thị hoặc trang thống kê cho cặp đôi.

## Yêu cầu các dịch vụ nghiệp vụ

1. **Dịch vụ kết hợp hiển thị Thiệp cưới**:
   - Nhận đường dẫn riêng của một đám cưới, truy xuất đồng thời hồ sơ cặp đôi, mẫu thiệp liên kết và danh sách lời chúc đã duyệt, đồng thời kiểm tra thời hạn hiệu lực liên kết theo gói dịch vụ.
   - Hợp nhất cấu hình thẩm mỹ mặc định của mẫu thiệp với tùy chỉnh riêng của cặp đôi.
   - Kiểm tra dữ liệu thực tế cặp đôi đã cung cấp và tùy chọn bật/tắt nội dung để trả về bộ trạng thái hiển thị chính xác cho từng khối giao diện (câu chuyện tình yêu, bản đồ, bộ đếm ngược, nhạc nền, hộp mừng cưới, sổ lưu bút), bảo toàn đầy đủ toàn bộ tính năng trên mọi mẫu thiệp và mọi gói dịch vụ.

2. **Dịch vụ thống kê Xác nhận tham dự**:
   - Tổng hợp toàn bộ phản hồi của khách mời theo từng đám cưới.
   - Phân tích chi tiết số lượng lượt phản hồi theo ba trạng thái (Có tham dự, Không thể tham dự, Chưa chắc chắn).
   - Tính tổng số lượng người thực tế sẽ đến chung vui, tách riêng theo Nhà Trai, Nhà Gái và Khách chung để hai gia đình chủ động sắp xếp số lượng mâm cỗ chính xác.
