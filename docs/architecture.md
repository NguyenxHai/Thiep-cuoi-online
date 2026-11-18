# Phân tích Kiến trúc Một Mẫu giao diện - Nhiều Đám cưới

## 1. Bối cảnh và vấn đề cần giải quyết

Nếu mỗi đám cưới tạo thành một bộ mã nguồn giao diện riêng biệt, hệ thống sẽ gặp ba giới hạn nghiêm trọng:

- **Khó bảo trì và nâng cấp**: Khi cần sửa một lỗi hiển thị hoặc bổ sung tính năng mới (như hiệu ứng pháo hoa, bộ đếm ngược, phát nhạc tự động), phải chỉnh sửa thủ công trên hàng trăm bản sao khác nhau.
- **Không thể đổi mẫu linh hoạt**: Khi khách hàng muốn đổi từ phong cách Truyền thống sang phong cách Tối giản, toàn bộ nội dung chữ, ảnh và thông tin gia đình phải nhập lại từ đầu.
- **Chi phí vận hành tăng theo số lượng khách**: Mỗi khách hàng đòi hỏi một quy trình triển khai riêng lẻ thay vì vận hành trên một nền tảng thống nhất.

## 2. Nguyên lý tách biệt Giao diện Mẫu và Nội dung Khách hàng

Hệ thống chia làm hai lớp độc lập hoàn toàn nhưng liên kết chặt chẽ thông qua định danh mẫu thiệp:

### Lớp 1: Kho mẫu thiệp (Lớp Trình bày)

Mỗi mẫu thiệp chỉ định nghĩa:
- Tên hiển thị, đường dẫn định danh mẫu, ảnh thu nhỏ và đường dẫn xem thử.
- Nhóm phong cách thiết kế: Hiện đại, Truyền thống, Chibi hoặc Tối giản.
- Bộ tính năng tương tác đầy đủ áp dụng đồng nhất cho mọi mẫu (Nhạc nền phong bì, Hộp mừng cưới trực tuyến, Sổ lưu bút, Lịch tháng, Đếm ngược ngày cưới, Câu chuyện tình yêu, Lịch trình sự kiện và Bản đồ hai họ), không phân cấp tính năng theo từng mẫu hay theo giá tiền.
- Cấu hình thẩm mỹ mặc định (tông màu chủ đạo, tông màu nhấn, cặp phông chữ tiêu đề và nội dung).

Mẫu thiệp tuyệt đối không chứa tên cô dâu chú rể thật, ảnh cưới thật hay thông tin gia đình của bất kỳ khách hàng nào.

### Lớp 2: Hồ sơ đám cưới (Lớp Nội dung)

Mỗi đám cưới được cấp một đường dẫn riêng duy nhất (ví dụ: duong-dan-cap-doi) và liên kết tới một mẫu thiệp trong Kho mẫu thiệp. Hồ sơ này chỉ chứa:
- Thông tin nhân vật chính, thông tin gia đình hai bên và các nghi lễ tổ chức.
- Gói dịch vụ đồng giá đã đăng ký (Gói Cơ bản 199.000 đ giới hạn tối đa 10 ảnh cưới với thời hạn liên kết 3 tháng, hoặc Gói Nâng cao 399.000 đ không giới hạn ảnh cưới với thời hạn vĩnh viễn).
- Bộ ảnh cưới, đường dẫn nhạc nền, lịch trình sự kiện, câu chuyện tình yêu và thông tin nhận quà mừng cưới.
- Tùy chỉnh giao diện riêng của cặp đôi (như ghi đè tông màu chủ đạo hoặc chủ động ẩn/hiện một số khối nội dung không dùng tới).

### Lớp 3: Sổ lưu bút và Xác nhận tham dự (Lớp Tương tác Khách mời)

Tất cả lời chúc và phản hồi tham dự của khách mời đều gắn trực tiếp với định danh của Hồ sơ đám cưới cụ thể. Khi cặp đôi thay đổi mẫu thiệp, toàn bộ lịch sử lời chúc và danh sách xác nhận tham dự vẫn được giữ nguyên vẹn.

## 3. Cơ chế kết hợp hiển thị theo Thời gian thực

Khi khách mời mở liên kết của một đám cưới:

1. Hệ thống tiếp nhận đường dẫn riêng từ địa chỉ truy cập.
2. Lớp truy xuất tìm kiếm Hồ sơ đám cưới đang ở trạng thái đã phát hành khớp với đường dẫn đó, đồng thời lấy thông tin của Mẫu thiệp đang được liên kết.
3. Lớp xử lý nghiệp vụ tiến hành hợp nhất Mẫu thiệp và Hồ sơ đám cưới:
   - Xác định bảng màu và phông chữ cuối cùng (ưu tiên tùy chỉnh của cặp đôi nếu có, nếu không dùng cấu hình mặc định của mẫu).
   - Kiểm tra thời hạn hiệu lực liên kết theo gói dịch vụ và đối chiếu dữ liệu thực tế cặp đôi đã nhập cùng tùy chọn bật/tắt nội dung, giữ nguyên toàn bộ trải nghiệm tính năng ở cả hai gói dịch vụ mà không ẩn/hiện tính năng theo mức giá.
   - Đảm bảo an toàn giao diện: nếu một mục chưa được cặp đôi nhập thông tin (ví dụ chưa có câu chuyện tình yêu), khối đó tự động ẩn đi mà không gây lỗi hay khoảng trắng trên thiệp.
4. Danh sách lời chúc đã được duyệt của đám cưới đó được tải song song để hiển thị tại khu vực Sổ lưu bút.

## 4. Cơ chế đổi mẫu giao diện không mất nội dung

Khi cặp đôi muốn thay đổi diện mạo thiệp cưới:

- Thao tác duy nhất trên hệ thống là cập nhật liên kết mẫu thiệp trên Hồ sơ đám cưới sang định danh của mẫu mới.
- Toàn bộ ảnh cưới, thông tin phụ huynh, địa điểm hai họ, lịch trình, mã QR ngân hàng và sổ lưu bút của khách mời đều giữ nguyên 100 phần trăm.
- Quá trình đổi mẫu diễn ra tức thì, không yêu cầu triển khai lại mã nguồn hay sao chép lại thông tin.

## 5. Khả năng mở rộng của kiến trúc

- **Mở rộng số lượng mẫu**: Chỉ cần thiết kế thành phần giao diện mới và đăng ký thêm một bản ghi vào Kho mẫu thiệp, toàn bộ khách hàng cũ và mới đều có thể chọn dùng ngay.
- **Mở rộng đa người dùng và quản trị**: Cấu trúc liên kết rõ ràng giúp dễ dàng bổ sung tài khoản cặp đôi ở các giai đoạn sau để khách hàng tự đăng nhập chỉnh sửa nội dung, xem thống kê số lượng bàn tiệc và duyệt lời chúc mà không ảnh hưởng đến phần lõi hiện tại.
- **Tối ưu hiệu năng truy cập**: Đường dẫn riêng của mẫu thiệp và hồ sơ đám cưới đều được đánh dấu chỉ mục tìm kiếm nhanh, đảm bảo phản hồi tức thì ngay cả khi có hàng chục nghìn thiệp hoạt động đồng thời.
