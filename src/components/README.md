# Yêu cầu đối với Thư viện Khối Thành phần Thiệp cưới

Thư mục này chứa các khối giao diện tái sử dụng dùng chung cho mọi mẫu thiệp, chỉ tiếp nhận thông tin động và cấu hình thẩm mỹ của từng mẫu.

## Danh sách các khối thành phần bắt buộc

1. **Màn hình chờ và Nút mở thiệp**: Hiển thị phong bì hoặc con dấu sáp kèm tên khách mời được cá nhân hóa; khi người dùng chạm vào nút mở thiệp sẽ mở ngay nội dung thiệp mà không chờ tệp âm thanh tải xong, đồng thời kích hoạt phát nhạc nền an toàn tránh treo giao diện trên trình duyệt tích hợp trong ứng dụng nhắn tin.
2. **Nút điều khiển nhạc nền**: Luôn hiển thị cố định ở góc màn hình để khách mời chủ động bật hoặc tắt nhạc bất kỳ lúc nào ở nơi công cộng; tự động tạm dừng nhạc khi khách ẩn trình duyệt hoặc thoát khỏi màn hình xem thiệp.
3. **Đồng hồ đếm ngược**: Đếm ngược theo từng giây tới giờ làm lễ với bốn đơn vị Ngày, Giờ, Phút, Giây theo giờ Việt Nam; khi chạm hoặc qua mốc giờ tổ chức sẽ dừng ở mức không và hiển thị thông báo Đám cưới đã diễn ra tốt đẹp.
4. **Lịch tháng cưới**: Hiển thị tờ lịch của tháng diễn ra hôn lễ cố định theo múi giờ Việt Nam với vòng tròn hoặc đường viền đánh dấu nổi bật ngày trọng đại.
5. **Lịch trình sự kiện và Trang phục gợi ý**: Trình bày các mốc giờ (Đón khách, Làm lễ, Khai tiệc) kèm bảng màu trang phục gợi ý.
6. **Thư viện ảnh cưới phóng to**: Lưới ảnh cưới hiển thị phiên bản ảnh thu nhỏ dung lượng nhẹ kèm cơ chế tải trì hoãn để lướt mượt trên mạng di động, chỉ tải ảnh gốc độ nét cao khi khách bấm phóng to toàn màn hình và hỗ trợ chuyển ảnh bằng nút hoặc thao tác vuốt cảm ứng.
7. **Hộp mừng cưới**: Hộp thoại hoặc khu vực hiển thị thông tin ngân hàng và ảnh mã chuyển khoản thuần (hỗ trợ nhấn giữ để lưu trên điện thoại) của Nhà Trai và Nhà Gái, kèm cả nút sao chép số tài khoản có cơ chế dự phòng cho trình duyệt tích hợp và nút tải mã chuyển khoản về máy.
8. **Thông tin hai lễ và Chỉ đường**: Trình bày tách biệt nghi lễ Nhà Trai và Nhà Gái cùng nút mở bản đồ chỉ đường.
9. **Sổ lưu bút và Xác nhận tham dự**: Biểu mẫu cho phép khách gửi xác nhận tham dự theo từng bên gia đình kèm lời chúc tùy chọn và xem danh sách lời chúc đã duyệt.

## Thư viện Thành phần Dùng chung cho Lớp Nền tảng (`src/components/ui`)

Thư mục `src/components/ui/` cung cấp bộ thành phần chuẩn hóa (nút bấm, trường nhập liệu, thẻ nội dung, nhãn trạng thái, hộp thoại, thẻ chuyển mục, thông báo, hiển thị giá và khung điện thoại) áp dụng cho trang chủ, chi tiết mẫu, cổng khách hàng, quản trị và trang lỗi theo [Quy chuẩn giao diện](../../docs/design-system.md). Xem chi tiết tại `src/components/ui/README.md`.
