# Thư viện Thành phần Giao diện Lớp Nền tảng (`src/components/ui`)

## Mục đích

Thư mục này tập hợp các thành phần giao diện dùng chung cho toàn bộ lớp nền tảng (trang chủ, trang chi tiết mẫu, cổng quản lý cặp đôi, trang quản trị và các trang lỗi), giúp đồng bộ màu sắc theo tông sáng/tối, cỡ chữ, vòng tiêu điểm bàn phím và khả năng tiếp cận theo đúng [Quy chuẩn giao diện](../../../docs/design-system.md).

## Danh sách thành phần

1. **`Button` và `ButtonLink`**: Nút thao tác và liên kết dạng nút với các biến thể chuẩn (`primary`, `secondary`, `ghost`, `danger`, `danger-outline`, `zalo`), ba kích thước (`sm`, `md`, `lg`) và trạng thái đang xử lý giữ nguyên chiều rộng.
2. **Nhóm `Field` (`Field`, `Label`, `Input`, `Select`, `Textarea`, `FieldHint`, `FieldError`)**: Tổ hợp trường nhập liệu tự động gắn kết nhãn qua `htmlFor`, gợi ý và thông báo lỗi qua thuộc tính hỗ trợ đọc màn hình.
3. **`Card`**: Khung chứa nội dung hỗ trợ các biến thể bề mặt (`surface`, `soft`, `highlight`) tự chuyển màu theo tông nền sáng hoặc tối.
4. **`Badge`**: Nhãn gắn trạng thái hoặc phân loại ngắn (`neutral`, `accent`, `success`, `warning`, `danger`).
5. **`Eyebrow` và `SectionHeading`**: Đầu mục phân tách nội dung và tiêu đề phần/trang theo thang cỡ chữ chuẩn.
6. **`Notice`**: Hộp thông báo trạng thái thường và cảnh báo lỗi (`role="status"` / `role="alert"`).
7. **`PriceTag`**: Thành phần trình bày giá gói dịch vụ từ cấu hình, luôn giữ số và đơn vị tiền tệ trên cùng một dòng.
8. **`Dialog`**: Hộp thoại nổi bẫy tiêu điểm bàn phím, khóa cuộn trang nền và trả tiêu điểm khi đóng, tự chuyển dạng tấm trượt đáy trên điện thoại.
9. **`Tabs` và `TabPanel`**: Thanh chuyển mục chuẩn điều hướng bàn phím (mũi tên trái/phải, Home/End) và cuộn ngang mượt trên màn hình nhỏ.
10. **`PhoneFrame`**: Khung giả lập màn hình điện thoại dùng chung cho danh mục mẫu, khung xem thử và phòng dựng mẫu, có sẵn trạng thái chờ tải.

## Khi nào dùng

- **Luôn dùng** cho mọi giao diện mới hoặc phần giao diện được cải tiến thuộc lớp nền tảng, nhập qua đường dẫn `@/components/ui`.
- **Không dùng** cho các khối nghệ thuật bên trong lớp thiệp (`src/templates/*` và `src/components/wedding/*`), vì lớp thiệp giữ hệ màu và phông chữ riêng theo từng mẫu.
