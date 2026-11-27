# Thư mục Thành phần Quản trị (`src/components/admin/`)

Tập hợp toàn bộ giao diện bảng điều khiển quản trị và xưởng thiết kế mẫu thiệp, được tách mô-đun theo từng phân hệ chức năng để bảo trì gọn nhẹ:

## Bảng điều khiển (`/admin`)
- `AdminLoginScreen.tsx`: Màn hình đăng nhập vào khu vực quản trị.
- `AdminPanelShell.tsx`: Thanh điều hướng đầu trang quản trị và nút đăng xuất an toàn.
- `AdminDashboardClient.tsx`: Vỏ điều phối 5 phân hệ (Tabs) và thông báo trạng thái chung.
- `AdminCreateWeddingTab.tsx` & `AdminCreateWeddingDetails.tsx`: Phân hệ khởi tạo và xuất bản thiệp cưới mới kèm tùy chọn gia đình, sự kiện, nhạc nền, hộp mừng cưới, ảnh bìa và album.
- `AdminTemplatesTab.tsx`: Phân hệ khai báo mẫu, nhân bản và bật/tắt trạng thái hiển thị mẫu trên trang chủ.
- `AdminPricingTab.tsx`: Phân hệ cấu hình bảng giá gói dịch vụ chung.
- `AdminWeddingsListTab.tsx`: Phân hệ quản lý thiệp đã xuất bản, hộp thoại gắn video dưới 30s và hộp thoại xác nhận dọn ảnh dư thừa.
- `AdminOrdersListTab.tsx`: Phân hệ theo dõi yêu cầu đặt thiệp và chuyển nhanh dữ liệu sang phân hệ khởi tạo.

## Xưởng thiết kế mẫu thiệp (`/admin/studio`)
- `TemplateStudioClient.tsx`: Giao diện chính của Xưởng thiết kế.
- `useTemplateStudioController.ts` & `useStudioActions.ts`: Bộ hook quản lý state, xác thực hợp lệ, gọi sinh cấu hình tự động, lưu nháp/xuất bản và QR xem thử.
- `studio-constants.ts`: Hằng số mặc định, nhãn hiển thị, sắp xếp thứ tự khối và đóng gói payload lưu mẫu.
- `studio-api.ts`: Các hàm gọi API đồng bộ bảng giá, kiểm tra trùng đường dẫn, tạo mã QR xem thử, gợi ý bố cục và lưu mẫu.
- `useStudioPreviewSync.ts`: Hook đồng bộ cấu hình trực tiếp giữa Xưởng và khung xem trước qua `postMessage` + `requestAnimationFrame`.
- `StudioDeclarationSection.tsx`: Mục khai báo thông tin cửa hàng và chọn gói giá tham chiếu.
- `StudioAiGeneratorSection.tsx`: Mục sinh cấu hình gợi ý tự động từ ảnh phông nền.
- `StudioManualControlsSection.tsx` & `StudioSortableBlocksPanel.tsx`: Mục chỉnh tay bảng màu, kiểm tra độ tương phản 4.5:1, phông chữ, hiệu ứng và kéo thả thứ tự khối.
- `StudioDialogs.tsx`: Các hộp thoại xác nhận ghi đè cấu hình, rời trang khi chưa lưu và xem thử QR trên điện thoại.
- `StudioPhonePreviewPane.tsx` & `StudioPreviewFrameClient.tsx`: Khung điện thoại giả lập và trang đích nhận dữ liệu xem trước trực tiếp.
