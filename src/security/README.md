# Yêu cầu đối với Phân hệ Bảo vệ Chống Spam và Kiểm soát Nội dung

Thư mục này bảo vệ hệ thống thiệp cưới trước tình trạng gửi phản hồi hàng loạt gây quá tải hoặc phá hoại nội dung sổ lưu bút bằng từ ngữ phản cảm, đồng thời tránh chặn nhầm các khách mời dùng chung mạng Wi-Fi tại sảnh tiệc.

## Yêu cầu chức năng

1. **Giới hạn tần suất gửi phản hồi chống chặn nhầm mạng dùng chung**:
   - Xác định địa chỉ mạng gốc của khách mời khi hệ thống vận hành sau máy chủ trung gian tin cậy.
   - Nới lỏng giới hạn theo địa chỉ mạng lên tối đa 20 lượt gửi trong vòng 10 phút cho mỗi thiệp cưới nhằm bảo đảm nhiều khách tại cùng nhà hàng hoặc văn phòng vẫn gửi lời chúc bình thường; kết hợp với cơ chế đếm ngược 90 giây trên trình duyệt từng thiết bị để ngăn thao tác gửi liên tục.
   - Trả về thông báo lịch sự kèm thời gian chờ còn lại khi vượt quá giới hạn cho phép.

2. **Bộ lọc từ khóa nhạy cảm và liên kết rác**:
   - Khớp theo từ nguyên vẹn kết hợp xử lý các dạng viết tắt chèn dấu chấm ngăn cách hoặc liên kết quảng cáo rác để ngăn phá hoại sổ lưu bút.
   - Bảo đảm không chặn nhầm tên riêng tiếng Việt hay các cụm từ lịch sự thông dụng trong hôn lễ.
