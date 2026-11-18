# Đặc tả Nghiệp vụ Đám cưới Thực tế tại Việt Nam

Tài liệu này phân tích các tình huống thực tế của một lễ cưới truyền thống và hiện đại tại Việt Nam, làm cơ sở chuẩn hóa cho toàn bộ cấu trúc lưu trữ và tầng xử lý nghiệp vụ.

## 1. Tách biệt Thông tin Nhà Trai và Nhà Gái

Khác với thiệp cưới phương Tây chỉ có một buổi lễ chung, đám cưới Việt Nam thường có hai nghi lễ chính tại hai địa điểm và khung giờ khác nhau, thậm chí ở hai tỉnh thành khác nhau. Vì vậy hệ thống tách thành hai cụm sự kiện độc lập hoàn toàn thay vì dùng chung một mốc thời gian hay một vị trí bản đồ đơn lẻ:

- **Lễ Thành Hôn (Nhà Trai)**: Gồm tên buổi lễ, ngày dương lịch, ngày âm lịch tương ứng, khung giờ đón khách và khai tiệc, tên nhà hàng hoặc tư gia, địa chỉ chi tiết và tọa độ bản đồ chỉ đường riêng.
- **Lễ Vu Quy (Nhà Gái)**: Gồm đầy đủ bộ thông tin ngày dương lịch, ngày âm lịch, khung giờ, địa điểm, địa chỉ và tọa độ bản đồ riêng biệt với Nhà Trai.

Cách tách biệt này giúp khách mời của mỗi gia đình tra cứu chính xác thời gian và chỉ đường tới đúng địa điểm tổ chức.

## 2. Thông tin Đại diện Gia đình Hai bên (Phụ huynh)

Trên thiệp cưới Việt Nam, tên song thân hai bên là thông tin trang trọng bắt buộc:

- **Phía Nhà Trai**: Họ tên ông (thân phụ chú rể), họ tên bà (thân mẫu chú rể), địa chỉ gia đình và vai vế chú rể trong gia đình (ví dụ: Trưởng nam, Thứ nam).
- **Phía Nhà Gái**: Họ tên ông (thân phụ cô dâu), họ tên bà (thân mẫu cô dâu), địa chỉ gia đình và vai vế cô dâu trong gia đình (ví dụ: Trưởng nữ, Ái nữ, Út nữ).

Thông tin phụ huynh được cấu trúc riêng biệt với thông tin cá nhân của cô dâu chú rể để mọi mẫu giao diện truyền thống lẫn hiện đại đều trình bày trang trọng và đồng nhất.

## 3. Chuẩn hóa Thời gian Dương lịch và Âm lịch

- **Theo từng bên gia đình**: Cả Nhà Trai và Nhà Gái đều có ngày dương lịch và ngày âm lịch hiển thị truyền thống (ví dụ: Ngày 12 tháng 11 năm Bính Ngọ) đi kèm khung giờ tổ chức riêng, phục vụ đúng tập quán ghi thiệp của người Việt và hiển thị bộ đếm ngược tương ứng.

## 4. Thông tin Mừng cưới và Mã chuyển khoản Hai bên

Khi nhận quà mừng từ xa qua chuyển khoản, bạn bè và người thân phía chú rể thường gửi vào tài khoản của chú rể, trong khi khách phía cô dâu gửi vào tài khoản của cô dâu. Thông tin mừng cưới được tổ chức thành một danh sách gồm hai phần tử rõ ràng:

- **Phần tử 1 - Tài khoản phía Chú rể**: Tên ngân hàng, số tài khoản, tên chủ tài khoản, chi nhánh (tùy chọn) và đường dẫn ảnh mã chuyển khoản.
- **Phần tử 2 - Tài khoản phía Cô dâu**: Tên ngân hàng, số tài khoản, tên chủ tài khoản, chi nhánh (tùy chọn) và đường dẫn ảnh mã chuyển khoản.

Ngoài ra, cặp đôi có thể bật hoặc tắt tính năng hộp mừng cưới tùy theo nhu cầu riêng tư.

## 5. Bộ ảnh cưới, Nhạc nền, Lịch trình và Câu chuyện Tình yêu

- **Bộ ảnh cưới**: Mỗi bức ảnh tách riêng đường dẫn ảnh thu nhỏ dung lượng nhẹ (hiển thị trên lưới ảnh để mở thiệp nhanh trên mạng di động) và đường dẫn ảnh gốc độ nét cao (chỉ tải khi khách bấm phóng to), đi kèm thứ tự sắp xếp, mô tả chú thích và loại khung hình (ảnh bìa, ảnh thư viện).
- **Nhạc nền**: Lưu đường dẫn tệp âm thanh kèm tên bài hát và tùy chọn tự động phát hoặc hiển thị nút bật/tắt lịch sự trên giao diện.
- **Lịch trình sự kiện**: Danh sách các mốc thời gian trong ngày cưới (đón khách, làm lễ, khai tiệc, tung hoa, chụp ảnh lưu niệm) kèm mô tả ngắn.
- **Câu chuyện tình yêu**: Chuỗi các cột mốc đáng nhớ (lần đầu gặp gỡ, ngày hẹn hò, ngày cầu hôn) kèm mốc thời gian, tiêu đề, nội dung kể chuyện và ảnh minh họa.

## 6. Quản lý, Mã bảo mật và Vòng đời Thiệp cưới

Để cặp đôi dễ dàng tự quản lý thiệp cưới mà chưa cần xây dựng hệ thống tài khoản đăng nhập phức tạp, mỗi hồ sơ đám cưới tích hợp hai cơ chế quản lý bắt buộc:

- **Mã bảo mật quản lý thiệp**: Mã xác thực gắn trực tiếp vào từng đám cưới giúp chủ thiệp xem danh sách khách xác nhận tham dự, kiểm duyệt lời chúc hoặc tự cập nhật thông tin thiệp và bật/tắt thiệp an toàn. Mã bảo mật này luôn được tách bỏ trước khi trả thông tin thiệp ra giao diện khách mời.
- **Trạng thái Bật/Tắt thiệp**: Công tắc kích hoạt nhanh để đóng thiệp sau khi đám cưới kết thúc mà không làm mất kỷ niệm lưu trữ.
- **Vòng đời phát hành ba bước**:
  1. **Bản nháp**: Cặp đôi đang nhập thông tin và xem trước nội bộ; khách truy cập công khai chưa thể mở xem đường dẫn này.
  2. **Đang phát hành**: Thiệp đã hoàn thiện, đang bật và mở công khai cho toàn bộ khách mời truy cập, xem thông tin và gửi xác nhận tham dự.
  3. **Đã lưu trữ**: Đám cưới đã diễn ra xong; thiệp giữ làm kỷ niệm nhưng khóa tiếp nhận phản hồi xác nhận tham dự mới.

## 7. Sổ lưu bút, Phân loại Khách mời và Kiểm duyệt Lời chúc

Để giúp gia đình hai bên chốt số lượng bàn tiệc chính xác trước ngày cưới và giữ không gian sổ lưu bút văn minh, mỗi phản hồi của khách mời bao gồm:

- **Tên khách mời** và **số điện thoại liên hệ** (không bắt buộc nhập, dùng để phân biệt những khách mời trùng tên nhau).
- **Xác nhận bên tham dự tiệc**: Khách dự tiệc bên Nhà Trai, bên Nhà Gái hoặc Cả hai bên để cô dâu chú rể đếm số lượng đặt cỗ từng bên chính xác.
- **Trạng thái xác nhận tham dự**: Có tham dự, Không thể tham dự hoặc Chưa chắc chắn.
- **Số người đi cùng**: Số lượng người tham dự tổng cộng hoặc đi kèm, đảm bảo không âm; riêng khi khách chọn không thể tham dự thì hệ thống chuẩn hóa số người tham dự về không.
- **Nội dung lời chúc (cho phép để trống)**: Khách mời chỉ muốn xác nhận tham dự mà không viết lời chúc vẫn gửi biểu mẫu bình thường; các phản hồi có viết lời chúc và được duyệt sẽ hiển thị trên sổ lưu bút công khai.
- **Trạng thái kiểm duyệt hiển thị**: Mặc định là hiển thị; chủ thiệp có thể chuyển sang ẩn nhằm loại bỏ các lời chúc rác hoặc trêu đùa quá trớn khỏi giao diện thiệp mà không ảnh hưởng tới thống kê tham dự.

## 8. Chính sách Gói dịch vụ Đồng giá và Toàn vẹn Thiết kế

Hệ thống áp dụng chính sách đồng giá toàn bộ Kho mẫu thiệp theo hai gói dịch vụ thống nhất nhằm giữ trọn vẹn vẻ đẹp thiết kế và trải nghiệm khách mời, không chia giá riêng theo từng mẫu hay cắt giảm tính năng ở gói tiết kiệm:

- **Gói Cơ bản (199.000 đ)**: Bao gồm đầy đủ 100 phần trăm tính năng tương tác (Nhạc nền, Hộp mừng cưới chuyển khoản, Sổ lưu bút, Lịch tháng cưới, Đếm ngược, Bản đồ hai họ, Lịch trình sự kiện), giới hạn tối đa 10 ảnh cưới trong thư viện ảnh và duy trì liên kết hoạt động trong 3 tháng.
- **Gói Nâng cao (399.000 đ)**: Bao gồm đầy đủ 100 phần trăm tính năng tương tác, không giới hạn số lượng ảnh cưới tải lên và duy trì liên kết hoạt động vĩnh viễn để cặp đôi lưu giữ kỷ niệm lâu dài.
