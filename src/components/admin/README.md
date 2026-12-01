# Thư mục Thành phần Quản trị (`src/components/admin/`)

Tập hợp toàn bộ giao diện bảng điều khiển quản trị, được tách mô-đun theo từng phân hệ chức năng để bảo trì gọn nhẹ:

## Bảng điều khiển (`/admin`)
- `AdminLoginScreen.tsx`: Màn hình đăng nhập vào khu vực quản trị.
- `AdminPanelShell.tsx`: Thanh điều hướng đầu trang quản trị và nút đăng xuất an toàn.
- `AdminDashboardClient.tsx`: Vỏ điều phối 5 phân hệ (Tabs) và thông báo trạng thái chung.
- `AdminCreateWeddingTab.tsx` & `AdminCreateWeddingDetails.tsx`: Phân hệ khởi tạo và xuất bản thiệp cưới mới kèm tùy chọn gia đình, sự kiện, nhạc nền, hộp mừng cưới, ảnh bìa và album.
- `AdminTemplatesTab.tsx`: Phân hệ khai báo mẫu, nhân bản và bật/tắt trạng thái hiển thị mẫu trên trang chủ.
- `AdminPricingTab.tsx`: Phân hệ cấu hình bảng giá gói dịch vụ chung.
- `AdminWeddingsListTab.tsx`: Phân hệ quản lý thiệp đã xuất bản, hộp thoại gắn video dưới 30s và hộp thoại xác nhận dọn ảnh dư thừa.
- `AdminOrdersListTab.tsx`: Phân hệ theo dõi yêu cầu đặt thiệp và chuyển nhanh dữ liệu sang phân hệ khởi tạo.
