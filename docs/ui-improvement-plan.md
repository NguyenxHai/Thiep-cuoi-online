# Kế hoạch cải thiện giao diện (tài liệu giao việc)

- Người thực hiện: agy
- Ngày lập: 27/11/2026
- Tài liệu chuẩn đi kèm: [Quy chuẩn giao diện](design-system.md). Mọi quyết định về màu, chữ, khoảng cách, thành phần và giọng văn đều lấy theo tài liệu đó. Kế hoạch này chỉ nói **làm gì, ở đâu, theo thứ tự nào và nghiệm thu ra sao**.

---

## 0. Cách dùng tài liệu này

1. Đọc theo thứ tự trước khi sửa bất kỳ tệp nào:
   - `GEMINI.md` và `.agents/rules/code-vuong.md` (quy tắc dự án).
   - `docs/design-system.md` (quy chuẩn giao diện).
   - `docs/architecture.md` (kiến trúc Một mẫu giao diện, nhiều đám cưới).
   - README.md của thư mục sắp sửa (mỗi thư mục trong `src/` đều có).
2. Làm **tuần tự theo giai đoạn** (mục 5). Trong một giai đoạn có thể làm theo thứ tự mã nhiệm vụ.
3. Cả 8 quyết định ở mục 4 đã được chủ dự án chốt (xem cột "Kết luận"). Nhiệm vụ liên quan làm theo đúng kết luận đó; gặp tình huống kết luận không bao quát thì dừng lại và hỏi.
4. Mỗi nhiệm vụ xong phải gửi báo cáo theo mẫu ở mục 7. Không gộp nhiều giai đoạn vào một lần bàn giao.
5. Gặp chỗ tài liệu không nói rõ, hoặc thấy mã thực tế khác mô tả ở đây: **dừng lại và hỏi**, không tự đoán.

---

## 1. Quy tắc bắt buộc

### 1.1. Quy tắc dự án (nguyên văn)

1. Luôn phản hồi bằng tiếng việt
2. Không ghi lại đoạn code đã viết mà chỉ cần tóm tắt ngắn những gì bạn đã làm
3. Nếu chưa hiểu rõ có thể dừng phản hồi và đưa ra câu hỏi để tôi trả lời
4. Không giới thiệu mà đi thẳng vấn đề
5. Cấm tự bịa ra cái bạn không biết (đoán)
6. Cấm sử dụng icon cho phản hồi lẫn viết giao diện (chỉ sử dụng cho các nút)
7. Luôn sử dụng từ ngữ chuyên nghiệp, không sử dụng thuật ngữ chỉ dev hiểu hoặc lộ database, không nói về dữ liệu (ví dụ "Uy tín doanh nghiệp (Trust score hoặc trust_score)" => Uy tín doanh nghiệp)
8. Cấm tự tiện xóa comment
9. Dự án chỉ sử dụng Supabase và Supabase Storage, tuyệt đối không thêm bất kỳ cơ sở dữ liệu hoặc dịch vụ lưu trữ bên thứ ba nào khác

### 1.2. Vùng không được sửa (trừ khi nhiệm vụ ghi rõ)

- `src/app/api/**`, `src/services/**`, `src/repositories/**`, `src/validators/**`, `src/security/**`, `src/storage/**`, `supabase/**`.
- Dữ liệu mock và cấu hình giá (`src/config/pricing-packages.ts`): chỉ đọc, không sửa nội dung.
- Không đổi đường dẫn trang, tham số trên đường dẫn, tên trường dữ liệu, hình dạng props đang được trang khác dùng.

### 1.3. Ràng buộc kỹ thuật

- Không thêm thư viện mới (kể cả thư viện hộp thoại, biểu tượng, font). Mọi thành phần dựng bằng React, Tailwind và framer-motion đang có.
- Không thay đổi **nghệ thuật của mẫu thiệp** (bố cục, hoa văn, bảng màu, font trang trí của từng mẫu trong `src/templates/**`). Lớp thiệp chỉ áp dụng "Quy ước cho lớp thiệp" ở mục 11 của quy chuẩn.
- Khi tách tệp lớn: chuyển **toàn bộ chú thích** đi theo đoạn mã tương ứng, không được làm rơi chú thích (quy tắc 8).
- Giữ nguyên `MotionConfig reducedMotion="never"` trong `src/components/shared/ScrollReveal.tsx` (lý do ghi trong chú thích tại tệp; xem QĐ-05).
- Mỗi lần sửa phải chạy `npm run typecheck` và `npm run build` không lỗi.

### 1.4. Quản lý thay đổi

Thư mục dự án đã có git, nối với kho gốc trên GitHub `NguyenxHai/Thiep-cuoi-online` (nhánh `main`, gọi là `origin`). Kho gốc do người khác sở hữu và chia sẻ cho chủ dự án. Mốc so sánh là `origin/main`: mã trong thư mục trùng khớp với bản mới nhất trên GitHub, chỉ khác ở các tài liệu trong `docs/` được thêm cho kế hoạch này.

- Nhánh làm việc `cai-thien-giao-dien` đã được tạo từ `main` và chứa sẵn tài liệu quy chuẩn cùng kế hoạch này. Toàn bộ nhiệm vụ làm trên nhánh này, không làm trực tiếp trên `main`.
- Mỗi nhiệm vụ xong lưu một bản riêng (commit). Nội dung bản lưu viết bằng tiếng Việt, bắt đầu bằng mã nhiệm vụ, ví dụ `NV-1.1: Khai báo token màu cho lớp nền tảng`. Không gộp nhiều nhiệm vụ vào một bản lưu.
- Báo cáo dùng `git status` và `git diff --stat` để liệt kê đầy đủ tệp đã tạo, sửa, xóa.
- Không được: đẩy lên GitHub (`git push`), đổi địa chỉ `origin`, sửa lịch sử đã có, dùng lệnh xóa thay đổi chưa lưu (`git reset --hard`, `git checkout -- .`, `git clean`). Đẩy lên đâu và khi nào do chủ dự án quyết định.
- Không đưa vào bản lưu: tệp biến môi trường `.env*` (đã có trong `.gitignore`) và thư mục `.claude/` (đã loại trừ riêng trên máy này).
- Kho gốc có cập nhật mới: không tự kéo về hay gộp, báo chủ dự án.

---

## 2. Môi trường và cách kiểm tra

### 2.1. Chạy dự án

```
npm install
npm run dev
```

- Trang chạy ở `http://localhost:3000`. Khi chưa cấu hình Supabase, hệ thống tự dùng dữ liệu mock, đủ để kiểm tra giao diện.
- Kiểm tra mã: `npm run typecheck`. Kiểm tra bản dựng: `npm run build`. Dự án không có lint và không có kiểm thử tự động.

### 2.2. Các trang phải kiểm tra

| Trang | Đường dẫn |
|---|---|
| Trang chủ | `/` |
| Chi tiết mẫu (ba mẫu khác phong cách) | `/templates/modern-elegant-rose`, `/templates/crimson-double-happiness`, `/templates/chibi-sweet-memory` |
| Thiệp mẫu | `/phuong-huan-wedding` |
| Thiệp mẫu, đổi mẫu | `/phuong-huan-wedding?template=baroque-crimson-gold` |
| Trang quản lý của cặp đôi | `/quan-ly/phuong-huan-wedding` |
| Trang không tồn tại | `/khong-ton-tai-abc` |
| Quản trị | `/admin`, `/admin/studio` |

Cách vào hai trang cần mã khi chạy trên máy (chỉ dùng ở `http://localhost:3000`, không dùng cho môi trường thật):

- **Trang quản lý của cặp đôi**: mã PIN của thiệp mẫu `phuong-huan-wedding` được đặt sẵn trong dữ liệu mock, xem `src/data/mock-admin-store.ts:51`. Nhập sai 5 lần trong 15 phút sẽ bị khóa tạm (`src/security/portal-passcode-guard.ts:17-20`); khi đó khởi động lại `npm run dev`.
- **Quản trị**: khi máy chưa có tệp `.env.local` khai báo `ADMIN_ACCESS_PASSWORD` hoặc `ADMIN_ACCESS_PIN`, hệ thống dùng mật khẩu mặc định cho môi trường máy cục bộ, xem `src/config/env.ts:312-319`. Không tự tạo `.env.local` có các biến này, vì khi đó mật khẩu mặc định không còn tác dụng.
- Dữ liệu mock chỉ nằm trong bộ nhớ: mọi thay đổi lưu khi kiểm tra (lời chúc, cấu hình thiệp, mẫu) mất sau khi khởi động lại `npm run dev`. Không cần dọn dữ liệu sau khi kiểm tra.

### 2.3. Kích thước màn hình bắt buộc

375 px (điện thoại), 768 px (máy tính bảng), 1280 px (máy tính). Mỗi nhiệm vụ có thay đổi hiển thị phải chụp ảnh **trước và sau** ở cả ba kích thước cho các trang bị ảnh hưởng.

### 2.4. Kiểm tra bàn phím (với nhiệm vụ có phần tử tương tác)

- Dùng Tab và Shift+Tab đi qua toàn trang: mọi phần tử bấm được phải có vòng focus nhìn thấy rõ.
- Hộp thoại: Tab không thoát ra ngoài, Escape đóng, đóng xong focus quay lại nút đã mở.
- Thanh tab: mũi tên trái/phải chuyển tab, Home/End về đầu/cuối.

---

## 3. Hiện trạng (đã khảo sát)

Cột "Bằng chứng" là vị trí trong mã hoặc quan sát thực tế trên trình duyệt ở 375 px và 1280 px. Số dòng có thể lệch vài dòng nếu tệp đã đổi; khi đó tìm theo chuỗi được trích.

### 3.1. Nền tảng chung

| Mã | Vấn đề | Bằng chứng | Xử lý tại |
|---|---|---|---|
| HT-01 | Lớp nền tảng không có token màu, màu viết cứng bằng mã hex | Số chỗ viết hex trong className: `app` 43, `components/gallery` 145, `components/portal` 90, `components/admin` 266, `components/shared` 68. `#8C3B4A` xuất hiện 254 lần, `#2D2426` 210 lần | NV-1.1, mọi giai đoạn sau |
| HT-02 | Hai hệ màu song song: trang nền tảng dùng hex, thiệp dùng `--t-*` | `globals.css`, `tailwind.config.ts` chỉ khai báo nhóm `t*` | NV-1.1 |
| HT-03 | Nút chính màu `#E35B77` chữ trắng có tỉ lệ tương phản 3,48:1, không đạt mức 4,5:1 | `DynamicShowcaseHero.tsx:146` và `:229`, `TemplateCatalogSection.tsx:128`, `TemplateShowcaseActions.tsx:72`, `app/page.tsx:170`; nhãn nổi bật gói tại `app/page.tsx:129` cũng dùng cặp màu này | NV-2.3 |
| HT-04 | Font tiêu đề viết inline `style={{ fontFamily: 'var(--font-playfair)...' }}` | 61 chỗ trong 23 tệp (Cormorant 68 chỗ và Lora 36 chỗ thuộc lớp thiệp, không xử lý ở lớp nền tảng) | Mọi nhiệm vụ lớp nền tảng |
| HT-05 | Chữ quá nhỏ | `text-[9px]` 5 chỗ, `text-[10px]` 28 chỗ, `text-[11px]` 177 chỗ | Mọi nhiệm vụ, NV-6.6 |
| HT-06 | Xóa viền focus mà không thay thế | `outline-none` 102 chỗ, chỉ 21 chỗ có `focus-visible` | NV-1.3, NV-1.4, mọi nhiệm vụ |
| HT-07 | Nhãn ô nhập không gắn với ô nhập | 86 trên 98 thẻ `<label>` không có `htmlFor` (đếm theo chuỗi, cần xác nhận từng chỗ) | NV-1.4, các giai đoạn 2 đến 6 |
| HT-08 | Hộp thoại đặt hàng thiếu bẫy focus, khóa cuộn, trả focus | `components/gallery/TemplateOrderModal.tsx` | NV-1.6, NV-3.7 |
| HT-09 | Thanh tab trang quản lý dùng `aria-pressed` thay vì vai trò tab | `components/portal/ClientPortalView.tsx` | NV-4.2 |
| HT-28 | Tệp quá lớn, khó bảo trì | `AdminDashboardClient.tsx` 1999 dòng, `TemplateStudioClient.tsx` 2106, `ClientPortalView.tsx` 1000, `VintageCollageTemplate.tsx` 1268, `SplashEnvelope.tsx` 1141 | NV-4.4, NV-5.4 |
| HT-29 | Tên biến font sai nên chữ viết tay đang hiển thị bằng Georgia | Dùng `--font-dancing` (không tồn tại, tên đúng là `--font-dancing-script`) tại `SplashEnvelope.tsx:365`, `VintageCollageTemplate.tsx:436, 471, 504, 750` | NV-6.5 (theo QĐ-06) |

### 3.2. Trang chủ

| Mã | Vấn đề | Bằng chứng | Xử lý tại |
|---|---|---|---|
| HT-10 | Ở 375 px header chật: tên thương hiệu xuống 2 dòng, các nút bị đẩy xuống dòng; không có menu điều hướng trên điện thoại | `DynamicShowcaseHero.tsx:126` dùng `hidden ... md:flex` cho nav | NV-2.1 |
| HT-11 | Tiêu đề chính ngắt dòng cứng, ở 375 px còn một chữ lẻ trên dòng ("Trọn / Vẹn") | `DynamicShowcaseHero.tsx:214-220`, dòng thứ hai bọc bằng `<span className="mt-1 block">` | NV-2.2 |
| HT-12 | Danh mục mẫu ở điện thoại chỉ có một cột, mỗi thẻ cao khoảng 450 px, cả danh sách dài hơn 5.000 px | Quan sát `/` ở 375 px | NV-2.4 |
| HT-13 | Nút "Xem chi tiết" của mỗi thẻ mang màu riêng theo mẫu, không thống nhất | `TemplateCatalogSection.tsx`, màu lấy từ màu chủ đạo của mẫu | NV-2.4 |
| HT-14 | Thẻ mẫu hiển thị "0 thích" | Quan sát `/` | NV-2.6 (theo QĐ-07) |
| HT-15 | Ngày thiệp mẫu hiển thị dạng năm-tháng-ngày | `app/page.tsx:86` (biến `eventDateDisplay`) | NV-2.7 |
| HT-16 | Nút trong bảng giá trang chủ dẫn tới thiệp mẫu thay vì chọn mẫu; tên gói viết cứng | `app/page.tsx:107` ("Riêng Gói Premium..."), nút tại `:129`, `:170` | NV-2.7 (theo QĐ-03) |
| HT-17 | Khối số liệu 188+, 280+, 50.000+ ghi chú "minh họa"; kho mẫu mock hiện có 12 mẫu; số thật chưa được kiểm chứng | Quan sát `/`, tệp `DynamicShowcaseHero.tsx` | NV-2.8 (theo QĐ-01) |
| HT-18 | Tab "Hiện đại" hiển thị cả mẫu Tối giản (có chủ ý, theo chú thích tại mã); không có tab "Tối giản" riêng | `TemplateCatalogSection.tsx:103-111` | NV-2.5 (theo QĐ-08) |
| HT-19 | Khối chia sẻ hiển thị đường dẫn thô; nhãn không gắn `htmlFor` | `components/gallery/TemplateShowcaseActions.tsx` | NV-2.9 |
| HT-30 | Ảnh thẻ danh mục không tải trễ và không đi qua hàm chuẩn hóa đường dẫn ảnh | `TemplateCatalogSection.tsx`, hàm chuẩn là `resolveTemplateAssetPublicUrl` | NV-2.4 |
| HT-31 | Tiêu đề và mô tả trang mang tính kỹ thuật ("Nền tảng Thiệp cưới Trực tuyến Đa mẫu") | `app/layout.tsx` | NV-2.11 |
| HT-32 | Nút "Đăng nhập" ở header là lối vào quản trị, cô dâu chú rể dễ hiểu nhầm là đăng nhập của họ | `DynamicShowcaseHero.tsx:143` (`AdminAccessTrigger variant="header-dark" label="Đăng nhập"`) | NV-2.1 (theo QĐ-04) |
| HT-33 | Liên kết thiệp mẫu viết cứng ở chân trang | `SiteFooter.tsx:135` (`href="/phuong-huan-wedding"`) | NV-2.10 |
| HT-25 | Nút Zalo nổi che nội dung cuối trang trên điện thoại, chưa tính vùng an toàn | `SiteFooter.tsx:166` (`fixed bottom-4 right-4`) | NV-2.10 |

### 3.3. Trang chi tiết mẫu

| Mã | Vấn đề | Bằng chứng | Xử lý tại |
|---|---|---|---|
| HT-20 | H1 chung chung ("Xem Thử Thực Tế & Lựa Chọn Gói Dịch Vụ"), tên mẫu không nằm trong tiêu đề; có nhãn "Phần 1", "Phần 2"; tiêu đề viết hoa mọi chữ đầu | `app/templates/[slug]/page.tsx:67-72`; `TemplateDetailSectionClient.tsx:93`, `:116` | NV-3.1 |
| HT-21 | Quá nhiều nút kêu gọi hành động cùng lúc; ba nút Zalo xuất hiện trong cùng một màn hình; mã QR vẫn hiện trên điện thoại (không có tác dụng vì người dùng đang ở chính điện thoại đó); nút "BẤM ĐỂ XEM THỬ TOÀN MÀN HÌNH" xuống 2 dòng ở 375 px | `TemplateLivePreview.tsx` (QR sinh ở dòng 149-155, khối QR ở dòng 400-414) | NV-3.2, NV-3.3 |
| HT-22 | Khung điện thoại trắng trơn trong lúc thiệp đang tải | `TemplateLivePreview.tsx` | NV-3.4 |
| HT-23 | Bảng so sánh có `min-w-[680px]`, ở 375 px chỉ thấy cột đầu, phải cuộn ngang mà không có gợi ý | `TemplateDetailSectionClient.tsx:204` | NV-3.5 |
| HT-24 | Giá bị tách dòng ("399.000" và "đ" ở hai dòng); tên gói viết cứng trong đoạn mô tả | Quan sát ở 375 px; `TemplateDetailSectionClient.tsx` đoạn "Gói Premium bổ sung..." | NV-3.6 |

### 3.4. Trang quản lý của cặp đôi

| Mã | Vấn đề | Bằng chứng | Xử lý tại |
|---|---|---|---|
| HT-26 | Gợi ý trong ô PIN bị cắt do giãn chữ; tiêu đề tab trình duyệt lộ đường dẫn riêng "(phuong-huan-wedding)"; dòng chữ nhỏ phía trên tiêu đề xuống dòng | `ClientPortalView.tsx:393-399` (`tracking-[0.35em]`, gợi ý "Nhập mã PIN 6 chữ số"); `app/quan-ly/[slug]/page.tsx:29` | NV-4.1 |

### 3.5. Quản trị

| Mã | Vấn đề | Bằng chứng | Xử lý tại |
|---|---|---|---|
| HT-27 | Giao diện dùng thuật ngữ kỹ thuật (OpenGraph, Supabase Storage, slug, template, RSVP...) | `AdminDashboardClient.tsx`, `TemplateStudioClient.tsx` | NV-5.1 |

---

## 4. Quyết định của chủ dự án

Ngày 27/11/2026 chủ dự án đã chốt cả 8 quyết định theo phương án đề xuất. Cột "Kết luận" là căn cứ để làm; muốn đổi kết luận phải được chủ dự án xác nhận lại.

| Mã | Câu hỏi | Phương án | Đề xuất | Nhiệm vụ bị ảnh hưởng | Kết luận |
|---|---|---|---|---|---|
| QĐ-01 | Khối số liệu 188+, 280+, 50.000+ (đang ghi "minh họa") | A. Bỏ khối này. B. Thay bằng số thật do chủ dự án cung cấp. C. Giữ nguyên | A, hoặc B nếu có số thật | NV-2.8 | A. Bỏ khối số liệu. Khi chủ dự án có số thật thì làm lại theo B |
| QĐ-02 | Tông nền trang chủ | A. Giữ nền tối như hiện tại. B. Chuyển sang nền sáng | A | NV-2.1 đến NV-2.10 (chỉ ảnh hưởng chọn token, token đã hỗ trợ cả hai tông) | A. Giữ nền tối |
| QĐ-03 | Nút trong bảng giá trang chủ | A. Đổi thành "Chọn mẫu thiệp", cuộn tới `#danh-sach-mau`, kèm liên kết phụ "Xem thiệp mẫu". B. Giữ dẫn tới thiệp mẫu | A | NV-2.7 | A. Nút chính "Chọn mẫu thiệp", liên kết phụ "Xem thiệp mẫu" |
| QĐ-04 | Nút "Đăng nhập" (lối vào quản trị) ở header | A. Bỏ khỏi header, chỉ giữ ở chân trang. B. Giữ nhưng đổi nhãn thành "Quản trị". C. Giữ nguyên | A | NV-2.1 | A. Bỏ khỏi header, chỉ giữ ở chân trang |
| QĐ-05 | Giảm chuyển động khi máy bật chế độ giảm chuyển động | A. Giữ như hiện tại (luôn chạy chuyển động, theo chú thích trong `ScrollReveal.tsx`). B. Riêng lớp nền tảng tôn trọng cài đặt giảm chuyển động | A | Không có nhiệm vụ riêng; nếu chọn B sẽ bổ sung | A. Giữ như hiện tại |
| QĐ-06 | Sửa tên biến font chữ viết tay | A. Sửa thành `--font-dancing-script`, gửi ảnh trước/sau để duyệt vì giao diện mẫu sẽ thay đổi. B. Không sửa mà khai báo rõ Georgia để giữ nguyên hình hiện tại | A | NV-6.5 | A. Sửa tên biến, gửi ảnh trước/sau để chủ dự án duyệt |
| QĐ-07 | Chỉ số lượt thích, lượt xem trên thẻ mẫu | A. Ẩn khi bằng 0. B. Bỏ khỏi thẻ danh mục. C. Giữ nguyên | A | NV-2.6 | A. Ẩn khi bằng 0 |
| QĐ-08 | Thêm tab "Tối giản" vào danh mục | A. Thêm tab "Tối giản"; tab "Hiện đại" vẫn giữ cách gộp hiện tại. B. Thêm tab và tách hẳn, "Hiện đại" chỉ hiện mẫu Hiện đại. C. Không thêm | A | NV-2.5 | A. Thêm "Tối giản", "Hiện đại" giữ cách gộp |

Ghi chú QĐ-08: việc một mẫu được xếp vào phong cách nào (ví dụ mẫu Baroque) là dữ liệu, chủ dự án tự điều chỉnh trong trang quản trị. agy không sửa dữ liệu phân loại.

---

## 5. Nhiệm vụ theo giai đoạn

Quy ước mỗi nhiệm vụ:

- **Tệp**: tệp được phép tạo hoặc sửa. Sửa tệp ngoài danh sách phải hỏi trước.
- **Làm**: các việc cần làm.
- **Không làm**: giới hạn rõ.
- **Nghiệm thu**: điều kiện để coi là xong. Tất cả nhiệm vụ đều ngầm có thêm: `npm run typecheck` và `npm run build` không lỗi; không có icon hay emoji ngoài nút; không còn chữ tiếng Anh hay thuật ngữ kỹ thuật lộ ra giao diện ở phần đã sửa.
- **Kiểm tra**: cách tự kiểm tra trước khi báo cáo.
- **Phụ thuộc**: nhiệm vụ phải xong trước.

Quy tắc chung khi chạm vào bất kỳ tệp lớp nền tảng nào trong các giai đoạn 2 đến 5 và 7: trong **phần đã sửa** phải đổi hex sang token `site-*`/`brand-*`, đổi `fontFamily` inline sang `font-serifEditorial`/`font-sansModern`, nâng chữ dưới 12 px lên tối thiểu 12 px, thay `outline-none` trơn bằng vòng focus chuẩn, đổi cặp màu emerald/red/amber sang `success`/`danger`/`warning`. Không mở rộng sang phần không liên quan của tệp nếu nhiệm vụ không yêu cầu.

---

### Giai đoạn 1. Nền móng (token, hook, thành phần dùng chung)

Mục tiêu: có đủ công cụ để các giai đoạn sau chỉ việc lắp ráp. Giai đoạn này **không được làm thay đổi hình ảnh** của bất kỳ trang nào đang có.

#### NV-1.1. Khai báo token màu cho lớp nền tảng

- **Tệp**: `src/app/globals.css`, `tailwind.config.ts`.
- **Làm**:
  - Thêm nhóm biến `--site-*` dạng kênh RGB vào `:root` (tông sáng) và khối `[data-tone='dark']` (tông tối), giá trị đúng bảng ở mục 3.4 của quy chuẩn, cú pháp theo mục 4. Thuộc tính `data-tone="dark"` là thuộc tính mới, hiện chưa có trong mã.
  - Trong Tailwind thêm: `site.*` dạng `rgb(var(--site-...) / <alpha-value>)`; thang `brand.50` đến `brand.800`; `paper`, `paper-soft`, `ink`, `ink-muted`, `line`, `line-strong`; nhóm `night`; `zalo`; `success`, `danger`, `warning` (mỗi màu có `DEFAULT` và `soft`).
- **Không làm**: không sửa hay đổi tên biến `--t-*` và các class `t*` đang có; không thêm font mới; không áp token vào trang nào.
- **Nghiệm thu**: tạo tạm một phần tử dùng `bg-site-accent text-site-on-accent` và `bg-site-accent/50`, hiển thị đúng ở cả `data-tone` sáng và tối, rồi xóa phần tử tạm; ảnh chụp trang chủ, chi tiết mẫu, thiệp mẫu trước và sau giống hệt nhau.
- **Kiểm tra**: so sánh ảnh chụp ba trang ở 1280 px.
- **Phụ thuộc**: không.

#### NV-1.2. Hook bẫy focus và khóa cuộn

- **Tệp**: tạo `src/hooks/useFocusTrap.ts`, `src/hooks/useBodyScrollLock.ts`; sửa `src/hooks/index.ts`, `src/hooks/README.md`.
- **Làm**:
  - `useFocusTrap(ref, active)`: khi bật, đưa focus vào phần tử đầu tiên bấm được (hoặc phần tử có `data-autofocus`); Tab và Shift+Tab xoay vòng trong vùng; khi tắt, trả focus về phần tử đã có focus trước khi bật.
  - `useBodyScrollLock(active)`: khóa cuộn trang nền, có **bộ đếm** để nhiều hộp thoại lồng nhau không mở khóa sớm; bù độ rộng thanh cuộn để trang không giật ngang.
  - Xuất qua `src/hooks/index.ts`, mô tả trong README của thư mục.
- **Không làm**: không thêm thư viện; chưa áp vào hộp thoại nào.
- **Nghiệm thu**: hai hook có chú thích tiếng Việt mô tả cách dùng; typecheck đạt.
- **Phụ thuộc**: không.

#### NV-1.3. Thành phần Button và ButtonLink

- **Tệp**: tạo `src/components/ui/Button.tsx`.
- **Làm**: đúng đặc tả mục 8.1 quy chuẩn: biến thể `primary`, `secondary`, `ghost`, `danger`, `zalo`; kích thước `sm` (h-9), `md` (h-11), `lg` (h-12); trạng thái `loading` có `aria-busy` và khóa bấm; `ButtonLink` dùng `next/link` với cùng giao diện; vòng focus chuẩn mục 9.1 quy chuẩn.
- **Không làm**: không dùng `#E35B77` làm nền cho chữ trắng.
- **Nghiệm thu**: mọi biến thể đạt tương phản tối thiểu 4,5:1 cho chữ (tra bảng mục 3.5 quy chuẩn); vùng chạm tối thiểu 44 px ở `md` và `lg`; dùng được bàn phím.
- **Phụ thuộc**: NV-1.1.

#### NV-1.4. Nhóm thành phần ô nhập

- **Tệp**: tạo `src/components/ui/Field.tsx` (gồm `Field`, `Label`, `Input`, `Select`, `Textarea`, `FieldHint`, `FieldError`).
- **Làm**: đúng mục 8.2 quy chuẩn: tự sinh `id` bằng `useId`, `Label` gắn `htmlFor`; `aria-describedby` trỏ tới gợi ý và lỗi; `aria-invalid` khi có lỗi; trường bắt buộc ghi chữ "(bắt buộc)"; cỡ chữ ô nhập `text-base sm:text-sm`; lỗi dùng `border-danger`, `text-danger`.
- **Nghiệm thu**: trình đọc màn hình đọc được nhãn, gợi ý và lỗi của một ô thử; bấm vào nhãn thì focus vào ô.
- **Phụ thuộc**: NV-1.1.

#### NV-1.5. Thành phần trình bày

- **Tệp**: tạo `src/components/ui/Card.tsx`, `Badge.tsx`, `SectionHeading.tsx` (gồm `Eyebrow` và `SectionHeading`), `Notice.tsx`, `PriceTag.tsx`.
- **Làm**: đúng các mục 8.3, 8.4, 8.5, 8.8, 8.9 quy chuẩn. `PriceTag` dùng `whitespace-nowrap tabular-nums`, nhận chuỗi giá đã định dạng sẵn từ cấu hình, không tự tính giá. `Notice` dùng `role="status"` cho thông báo thường và `role="alert"` cho lỗi.
- **Không làm**: không đưa nhãn kiểu "Phần 1", "Phần 2" vào `Eyebrow`.
- **Phụ thuộc**: NV-1.1.

#### NV-1.6. Thành phần Dialog

- **Tệp**: tạo `src/components/ui/Dialog.tsx`.
- **Làm**: đúng mục 8.6 quy chuẩn: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` trỏ tới tiêu đề; dùng `useFocusTrap` và `useBodyScrollLock`; Escape và bấm lớp phủ để đóng (cho phép tắt bấm lớp phủ qua prop); nút đóng có `aria-label="Đóng"`; trên điện thoại hiển thị dạng tấm trượt từ dưới lên, trên máy tính hiển thị giữa màn hình; chiều cao tối đa `max-h-[90dvh]`, nội dung bên trong tự cuộn; tôn trọng vùng an toàn phía dưới.
- **Nghiệm thu**: đạt toàn bộ mục 2.4 (phần hộp thoại); mở hai hộp thoại lồng nhau rồi đóng hộp trong, trang nền vẫn bị khóa cuộn.
- **Phụ thuộc**: NV-1.2, NV-1.3.

#### NV-1.7. Thành phần Tabs

- **Tệp**: tạo `src/components/ui/Tabs.tsx`.
- **Làm**: đúng mục 8.7 quy chuẩn: `role="tablist"`, `role="tab"` có `aria-selected` và `aria-controls`, `role="tabpanel"` có `aria-labelledby`; chỉ tab đang chọn có `tabIndex=0`; mũi tên trái/phải, Home, End; trên điện thoại thanh tab cuộn ngang được và tab đang chọn tự cuộn vào tầm nhìn.
- **Phụ thuộc**: NV-1.1.

#### NV-1.8. Thành phần PhoneFrame

- **Tệp**: tạo `src/components/ui/PhoneFrame.tsx`.
- **Làm**: khung điện thoại dùng chung (màu khung `#251E20` khai báo thành token, không viết hex trong className) có vùng hiển thị con và **trạng thái chờ** (nền `site-surface-soft`, dòng chữ "Đang tải thiệp..." và hiệu ứng nhấp nháy nhẹ) để dùng ở NV-3.4.
- **Phụ thuộc**: NV-1.1.

#### NV-1.9. Xuất và mô tả thư mục ui

- **Tệp**: tạo `src/components/ui/index.ts`, `src/components/ui/README.md`; sửa `src/components/README.md`.
- **Làm**: xuất toàn bộ thành phần giai đoạn 1; README của `ui` viết theo văn phong README các thư mục khác (mục đích, danh sách thành phần, khi nào dùng), liên kết tới `docs/design-system.md`.
- **Nghiệm thu**: các thành phần nhập được bằng `@/components/ui`.
- **Phụ thuộc**: NV-1.3 đến NV-1.8.

---

### Giai đoạn 2. Trang chủ

Tệp chính: `src/app/page.tsx`, `src/components/gallery/DynamicShowcaseHero.tsx`, `TemplateCatalogSection.tsx`, `TemplateShowcaseActions.tsx`, `SiteFooter.tsx`, `src/app/layout.tsx`, `src/components/shared/AdminAccessTrigger.tsx`.

Trang chủ giữ nền tối (QĐ-02, phương án A). Việc đầu tiên của giai đoạn là gắn `data-tone="dark"` lên phần tử bao ngoài cùng của trang chủ trong `app/page.tsx`; sau đó mọi màu trong trang chỉ dùng token `site-*`.

#### NV-2.1. Header và menu điện thoại

- **Tệp**: `DynamicShowcaseHero.tsx`, `AdminAccessTrigger.tsx` (chỉ nếu cần đổi biến thể hiển thị).
- **Làm**:
  - Ở 375 px: tên thương hiệu nằm trên một dòng; bên phải chỉ còn **một** nút chính và một nút mở menu (nút được phép có biểu tượng, phải có `aria-label="Mở menu"`, `aria-expanded`, `aria-controls`).
  - Menu điện thoại hiển thị các liên kết đang có ở nav máy tính, đóng bằng Escape, bấm ra ngoài hoặc khi chọn một liên kết; focus quay về nút menu khi đóng.
  - Bỏ nút "Đăng nhập" (`AdminAccessTrigger`, dòng 143) khỏi header; menu điện thoại cũng không có mục này. Lối vào quản trị chỉ còn ở chân trang (`SiteFooter.tsx:157-159`) (QĐ-04, phương án A).
  - Nút chính dùng `Button`/`ButtonLink` biến thể `primary`.
- **Không làm**: không đổi đích của các liên kết đang có; không xóa thành phần `AdminAccessTrigger` vì chân trang vẫn dùng; không xóa chú thích đi kèm đoạn bị bỏ.
- **Nghiệm thu**: ở 375 px header cao không quá 64 px, không phần tử nào xuống dòng; menu dùng được bằng bàn phím.
- **Phụ thuộc**: NV-1.3.

#### NV-2.2. Tiêu đề chính

- **Tệp**: `DynamicShowcaseHero.tsx` (dòng 214-220).
- **Làm**: bỏ ngắt dòng cứng `block` ở điện thoại (chỉ giữ ngắt dòng từ `md` trở lên nếu muốn giữ bố cục máy tính); thêm `text-balance`; cỡ chữ theo thang mục 5.2 quy chuẩn; font qua class `font-serifEditorial`.
- **Nghiệm thu**: ở 375 px không có dòng nào chỉ chứa một chữ; ở 1280 px bố cục như cũ.
- **Phụ thuộc**: không.

#### NV-2.3. Đổi màu nút chính

- **Tệp**: `DynamicShowcaseHero.tsx:146`, `:229`; `TemplateCatalogSection.tsx:128`; `TemplateShowcaseActions.tsx:72`; `app/page.tsx:129`, `:170`.
- **Làm**: thay toàn bộ nút nền `#E35B77` chữ trắng bằng `Button`/`ButtonLink` biến thể `primary` (trên nền tối dùng `brand-600`, trên nền sáng dùng `brand-700`, theo token `site-accent`). Nhãn nổi bật gói tại `app/page.tsx:129` không phải nút: đổi sang `Badge`, cỡ chữ tối thiểu 12 px.
- **Nghiệm thu**: tìm chuỗi `bg-[#E35B77]` trong `src/app` và `src/components/gallery` không còn kết quả; tương phản nút đạt từ 4,5:1.
- **Phụ thuộc**: NV-1.3.

#### NV-2.4. Danh mục mẫu

- **Tệp**: `TemplateCatalogSection.tsx`.
- **Làm**:
  - Ở dưới 640 px hiển thị **2 cột**, thẻ gọn: ảnh tỉ lệ cố định, tên mẫu, phong cách, một nút "Xem chi tiết". Từ 768 px trở lên giữ số cột hiện tại hoặc 3 cột.
  - Nút "Xem chi tiết" ở mọi thẻ **cùng một kiểu** (`secondary` hoặc `primary` cỡ `sm`), không lấy màu chủ đạo của mẫu.
  - Ảnh: `loading="lazy"` (trừ hàng đầu tiên), `alt` là tên mẫu, đường dẫn đi qua `resolveTemplateAssetPublicUrl`.
  - Thanh lọc phong cách **giữ dạng nút lọc** với `aria-pressed` như hiện tại (`TemplateCatalogSection.tsx:125`, đúng nghĩa vì đây là bộ lọc trên cùng một danh sách, không dùng `Tabs`); đổi giao diện nút sang token và vòng focus chuẩn; cuộn ngang được trên điện thoại, không xuống dòng.
- **Không làm**: không đổi logic lọc (`TemplateCatalogSection.tsx:103-111`) ngoài phạm vi QĐ-08; không xóa chú thích giải thích việc gộp.
- **Nghiệm thu**: ở 375 px chiều cao toàn bộ khu danh mục (tab "Tất cả") giảm ít nhất một nửa so với ảnh đo trước khi sửa; tên mẫu dài không bị tràn thẻ; mọi nút cùng kiểu.
- **Phụ thuộc**: NV-1.3, NV-1.5.

#### NV-2.5. Tab "Tối giản"

- **Tệp**: `TemplateCatalogSection.tsx`.
- **Làm** (QĐ-08, phương án A): thêm nút lọc "Tối giản" chỉ hiển thị mẫu thuộc phong cách Tối giản; nút "Hiện đại" giữ cách gộp Hiện đại và Tối giản như hiện tại; giữ nguyên chú thích giải thích việc gộp. Khi một nhóm không có mẫu nào, xử lý giống các nút lọc đang có.
- **Phụ thuộc**: NV-2.4.

#### NV-2.6. Chỉ số tương tác trên thẻ

- **Tệp**: `TemplateCatalogSection.tsx` (và thành phần thẻ nếu tách riêng).
- **Làm** (QĐ-07, phương án A): chỉ số nào bằng 0 thì không hiển thị (ví dụ không còn "0 thích", "0 lượt xem"); chỉ số lớn hơn 0 vẫn hiển thị, định dạng dấu chấm phân cách hàng nghìn.
- **Phụ thuộc**: NV-2.4.

#### NV-2.7. Bảng giá trang chủ và ngày thiệp mẫu

- **Tệp**: `app/page.tsx`.
- **Làm**:
  - Ngày ở `app/page.tsx:86`: hiển thị qua `formatVietnamSolarDateDisplay` (`src/utils/date-calendar.ts`), kết quả dạng DD/MM/YYYY.
  - Đoạn "Riêng Gói Premium..." (`:107`): lấy tên gói từ danh sách gói trong cấu hình (tên gói sửa được trong quản trị), không viết cứng.
  - Giá dùng `PriceTag`.
  - Nút trong bảng giá (QĐ-03, phương án A): nút hiện tại "Trải nghiệm thiệp mẫu với {tên gói}" (`app/page.tsx:166-175`, dẫn tới thiệp mẫu) đổi thành nút chính "Chọn mẫu thiệp", cuộn tới `#danh-sach-mau` bằng `SmoothScrollLink` đang dùng ở header (`DynamicShowcaseHero.tsx:128`); bên dưới thêm liên kết phụ "Xem thiệp mẫu" dẫn tới thiệp mẫu như cũ.
- **Phụ thuộc**: NV-1.3, NV-1.5.

#### NV-2.8. Khối số liệu

- **Tệp**: `DynamicShowcaseHero.tsx` (hoặc tệp chứa khối 188+, 280+, 50.000+).
- **Làm** (QĐ-01, phương án A): bỏ khối số liệu (bắt đầu từ chú thích tại `DynamicShowcaseHero.tsx:243`, gồm cả dòng "Số liệu minh họa cập nhật 11/2026." tại `:306`); chỉnh lại khoảng cách phần xung quanh. Chú thích tại dòng 243 không được tự xóa: giữ lại và ghi thêm rằng khối đã bỏ theo QĐ-01, hoặc hỏi chủ dự án trước khi xóa. Khi chủ dự án có số thật thì làm lại theo phương án B (thay số, bỏ chữ "minh họa").
- **Không làm**: không tự nghĩ ra số liệu.
- **Phụ thuộc**: không.

#### NV-2.9. Khối chia sẻ thiệp mẫu

- **Tệp**: `TemplateShowcaseActions.tsx`.
- **Làm**: thay phần hiển thị đường dẫn thô bằng nút "Sao chép liên kết" dùng hook có sẵn `useClipboardCopy` (`src/hooks/useClipboardCopy.ts`), sau khi sao chép hiển thị "Đã sao chép" bằng `Notice`/`role="status"`; nhãn gắn `htmlFor` nếu còn ô nhập.
- **Phụ thuộc**: NV-1.3, NV-1.4.

#### NV-2.10. Chân trang và nút Zalo nổi

- **Tệp**: `SiteFooter.tsx`, `app/page.tsx` (nếu cần truyền dữ liệu).
- **Làm**:
  - Liên kết thiệp mẫu ở `SiteFooter.tsx:135` lấy từ cùng nguồn với `sampleSlug` (`app/page.tsx:34`, `app/templates/[slug]/page.tsx:48` đang dùng `MOCK_WEDDING_PHUONG_HUAN.slug`), không viết cứng chuỗi.
  - Nút Zalo nổi (`:166`): vị trí `bottom` có tính vùng an toàn (`max(1rem, env(safe-area-inset-bottom))`); các trang có nút nổi thêm khoảng đệm dưới `pb-24` trên điện thoại để nội dung cuối không bị che; nút có `aria-label` rõ nghĩa.
  - Liên kết quản trị ở chân trang (`:157-159`) giữ nguyên chức năng, chữ tối thiểu 12 px.
- **Phụ thuộc**: NV-1.3.

#### NV-2.11. Tiêu đề và mô tả trang

- **Tệp**: `src/app/layout.tsx`.
- **Làm**: đổi tiêu đề và mô tả mặc định sang ngôn ngữ của khách hàng (ví dụ hướng: "Thiệp cưới online" kèm tên thương hiệu đang hiển thị ở header). Đưa 2 đến 3 phương án để chủ dự án chọn trong báo cáo, **không tự chốt**.
- **Phụ thuộc**: không.

---

### Giai đoạn 3. Trang chi tiết mẫu

Tệp chính: `src/app/templates/[slug]/page.tsx`, `src/components/gallery/TemplateDetailSectionClient.tsx`, `TemplateLivePreview.tsx`, `TemplateOrderModal.tsx`.

#### NV-3.1. Tiêu đề và cấu trúc

- **Tệp**: `app/templates/[slug]/page.tsx`, `TemplateDetailSectionClient.tsx`.
- **Làm**:
  - H1 là **tên mẫu** (`template.name`); dòng chữ nhỏ phía trên là phong cách của mẫu hoặc "Mẫu thiệp cưới".
  - Bỏ nhãn "Phần 1", "Phần 2" (`TemplateDetailSectionClient.tsx:93`, `:116`); dùng `SectionHeading` với tiêu đề viết hoa đầu câu: "Xem thử thiệp", "Bảng giá".
  - Nút "Quay lại danh mục mẫu thiệp" dùng `ButtonLink` biến thể `ghost`, dẫn về `/#danh-sach-mau`.
- **Không làm**: không xóa chú thích khối `{/* PHẦN 1: ... */}`, `{/* PHẦN 2: ... */}`.
- **Phụ thuộc**: NV-1.3, NV-1.5.

#### NV-3.2. Gom nút kêu gọi hành động

- **Tệp**: `TemplateLivePreview.tsx`, `TemplateDetailSectionClient.tsx`.
- **Làm**:
  - Mỗi khu vực chỉ có **một** nút chính. Khu xem thử: nút chính "Xem toàn màn hình"; nút phụ "Đặt làm mẫu này".
  - Chỉ giữ **một** nút Zalo trong vùng nhìn thấy cùng lúc (nút nổi ở chân trang hoặc nút trong khu đặt hàng, không cả hai cùng hiện).
  - Nhãn nút viết hoa đầu câu, ngắn, không xuống dòng ở 375 px.
- **Nghiệm thu**: ở 375 px và 1280 px, trong một màn hình không có quá một nút Zalo.
- **Phụ thuộc**: NV-1.3.

#### NV-3.3. Mã QR chỉ hiện trên máy tính

- **Tệp**: `TemplateLivePreview.tsx` (khối dòng 400-414).
- **Làm**: ẩn khối QR dưới 1024 px; trên điện thoại thay bằng nút "Mở thiệp mẫu" và nút "Sao chép liên kết". Chỉ sinh mã QR khi khối đó hiển thị để không tốn xử lý trên điện thoại.
- **Không làm**: không xóa chú thích dòng 282 ("chỉ số tương tác thật").
- **Phụ thuộc**: NV-2.9 (dùng lại cách sao chép).

#### NV-3.4. Trạng thái chờ của khung điện thoại

- **Tệp**: `TemplateLivePreview.tsx`.
- **Làm**: thay khung tự dựng bằng `PhoneFrame`; hiển thị trạng thái chờ cho tới khi khung xem thử báo tải xong.
- **Phụ thuộc**: NV-1.8.

#### NV-3.5. Bảng so sánh gói trên điện thoại

- **Tệp**: `TemplateDetailSectionClient.tsx` (bảng tại dòng 204).
- **Làm**: dưới 768 px hiển thị so sánh dạng **thẻ theo từng gói** (mỗi thẻ liệt kê tính năng có/không), từ 768 px trở lên giữ bảng. Dữ liệu dùng chung một nguồn, không nhân đôi nội dung trong mã.
- **Nghiệm thu**: ở 375 px không còn cuộn ngang; đọc được đủ tính năng của cả ba gói.
- **Phụ thuộc**: NV-1.5.

#### NV-3.6. Thẻ giá

- **Tệp**: `TemplateDetailSectionClient.tsx`.
- **Làm**: giá dùng `PriceTag` (không tách "399.000" và "đ"); nút "Đặt làm mẫu này - {tên gói}" dùng `Button`; đoạn mô tả "Gói Premium bổ sung..." lấy tên gói từ cấu hình; thẻ nổi bật dùng `Card` biến thể `highlight`.
- **Phụ thuộc**: NV-1.3, NV-1.5.

#### NV-3.7. Hộp thoại đặt hàng

- **Tệp**: `TemplateOrderModal.tsx`.
- **Làm**: dựng lại trên `Dialog`; các ô nhập dùng nhóm `Field`; thông báo lỗi và thành công dùng `Notice`; nút gửi có trạng thái `loading`.
- **Không làm**: không đổi dữ liệu gửi đi, không đổi cách gọi dịch vụ, không đổi kiểm tra hợp lệ.
- **Nghiệm thu**: đạt toàn bộ mục 2.4 (phần hộp thoại); ở 375 px hộp thoại là tấm trượt từ dưới, bàn phím ảo không che ô đang nhập.
- **Phụ thuộc**: NV-1.4, NV-1.6.

---

### Giai đoạn 4. Trang quản lý của cặp đôi

Tệp chính: `src/components/portal/ClientPortalView.tsx`, `src/app/quan-ly/[slug]/page.tsx`.

Lưu ý: phần sau khi mở khóa bằng PIN **chưa được khảo sát trực tiếp** (dữ liệu mock không có PIN thử). agy cần xin chủ dự án một PIN thử trên dữ liệu mock hoặc cách mở khóa trong môi trường phát triển; không đoán PIN.

#### NV-4.1. Màn hình nhập PIN và tiêu đề tab

- **Tệp**: `ClientPortalView.tsx` (dòng 393-399 và khu vực màn hình khóa), `app/quan-ly/[slug]/page.tsx:29`.
- **Làm**:
  - Ô PIN dùng `Input` với `inputMode="numeric"`, `maxLength={6}`, `autoComplete="one-time-code"`; chỉ giãn chữ cho **giá trị đã nhập**, gợi ý (placeholder) không giãn chữ để không bị cắt; nhãn hiển thị "Mã PIN (6 chữ số)".
  - Tiêu đề tab bỏ phần đường dẫn riêng trong ngoặc; dùng tên cặp đôi nếu đã có trong dữ liệu trang, nếu không thì "Quản lý thiệp cưới".
  - Dòng chữ nhỏ phía trên tiêu đề không xuống dòng ở 375 px.
- **Phụ thuộc**: NV-1.4.

#### NV-4.2. Thanh tab

- **Tệp**: `ClientPortalView.tsx`.
- **Làm**: thay thanh tab dùng `aria-pressed` bằng `Tabs`.
- **Phụ thuộc**: NV-1.7.

#### NV-4.3. Biểu mẫu chỉnh sửa

- **Tệp**: `ClientPortalView.tsx`.
- **Làm**: các ô nhập dùng nhóm `Field`; nút gửi (dòng 411, 978) dùng `Button` có trạng thái `loading` (giữ nhãn "Đang lưu thay đổi..." khi đang lưu, đổi nhãn nút thường từ "Lưu" thành "Lưu thay đổi"); thông báo kết quả dùng `Notice`.
- **Không làm**: không đổi dữ liệu gửi đi và kiểm tra hợp lệ.
- **Phụ thuộc**: NV-1.3, NV-1.4, NV-1.5.

#### NV-4.4. Tách tệp

- **Tệp**: `ClientPortalView.tsx` và các tệp mới trong `src/components/portal/`.
- **Làm**: tách mỗi tab thành một thành phần riêng; màn hình khóa thành một thành phần riêng; mang theo toàn bộ chú thích; cập nhật `src/components/portal/README.md` nếu có.
- **Nghiệm thu**: không tệp nào trong thư mục vượt 400 dòng; hành vi không đổi.
- **Phụ thuộc**: NV-4.1 đến NV-4.3.

---

### Giai đoạn 5. Quản trị

Tệp chính: `src/components/admin/AdminDashboardClient.tsx`, `src/components/admin/TemplateStudioClient.tsx`.

Lưu ý: khu quản trị **chưa được khảo sát trực tiếp** (cần mật khẩu). agy cần chủ dự án cung cấp cách đăng nhập trong môi trường phát triển; không dùng mật khẩu thật của hệ thống đang chạy.

#### NV-5.1. Thay thuật ngữ

- **Tệp**: hai tệp chính ở trên.
- **Làm**: thay toàn bộ chữ hiển thị theo bảng mục 10.2 quy chuẩn (OpenGraph thành "Ảnh hiển thị khi chia sẻ liên kết", Supabase Storage thành "Kho lưu trữ ảnh", slug thành "Đường dẫn riêng", template thành "Mẫu thiệp", RSVP thành "Xác nhận tham dự", "(Chỉ Hỗ Trợ Gạt Ẩn / Hiện)" thành "Bật hoặc tắt hiển thị từng mẫu"); đường dẫn thô thay bằng nút "Sao chép liên kết".
- **Không làm**: không đổi tên biến, tên trường dữ liệu, chỉ đổi chữ hiển thị. Không sửa chú thích (chú thích được phép dùng thuật ngữ kỹ thuật).
- **Nghiệm thu**: liệt kê trong báo cáo từng chuỗi cũ và chuỗi mới.
- **Phụ thuộc**: không.

#### NV-5.2. Thanh tab và biểu mẫu

- **Làm**: thanh tab dùng `Tabs`; ô nhập dùng `Field`; nút dùng `Button`; hộp thoại dùng `Dialog`; xác nhận xóa dùng `Button` biến thể `danger` và có bước xác nhận.
- **Phụ thuộc**: NV-1.3, NV-1.4, NV-1.6, NV-1.7.

#### NV-5.3. Màu và chữ

- **Làm**: áp quy tắc chung của mục 5 cho toàn bộ hai tệp (đây là nơi có nhiều hex nhất: 266 chỗ trong `components/admin`).
- **Phụ thuộc**: NV-1.1.

#### NV-5.4. Tách tệp

- **Làm**: tách `AdminDashboardClient.tsx` (1999 dòng) và `TemplateStudioClient.tsx` (2106 dòng) theo khu vực chức năng; mang theo toàn bộ chú thích; mỗi tệp mới không quá 500 dòng.
- **Phụ thuộc**: NV-5.1 đến NV-5.3. Làm sau cùng trong giai đoạn để dễ so sánh.

---

### Giai đoạn 6. Quy ước tối thiểu cho lớp thiệp

Phạm vi: `src/components/wedding/**`, `src/templates/**`. Chỉ áp dụng mục 11 quy chuẩn. Mọi thay đổi phải chụp ảnh trước/sau **từng mẫu bị ảnh hưởng** và hình ảnh tổng thể không được khác ngoài điểm đã sửa.

#### NV-6.1. Định dạng ngày

- **Tệp**: `EventsAndMapSection.tsx:127`, `WeddingInvitationShell.tsx:252`, `ChibiSweetTemplate.tsx:68`, `:162`, `MinimalistIvoryTemplate.tsx:57`, và các mẫu khác đang hiển thị trực tiếp ngày dương lịch thô.
- **Làm**: hiển thị qua `formatVietnamSolarDateDisplay` (DD/MM/YYYY). Nếu mẫu cố ý trình bày ngày theo kiểu nghệ thuật riêng (tách ngày, tháng, năm ra từng khối), giữ nguyên và ghi vào báo cáo.
- **Không làm**: không sửa `src/app/api/og/route.tsx:265` (thuộc vùng không được sửa); ghi lại trong báo cáo để chủ dự án quyết định.
- **Phụ thuộc**: không.

#### NV-6.2. Nhãn biểu mẫu xác nhận tham dự và lời chúc

- **Làm**: mọi `<label>` gắn `htmlFor`; lỗi có `aria-describedby`; dùng token `--t-*` của mẫu, không dùng token `site-*`.
- **Phụ thuộc**: không.

#### NV-6.3. Vòng focus

- **Làm**: phần tử bấm được trong lớp thiệp có `focus-visible` dùng `--t-ring-accent` (biến đã có, khai báo trong `src/components/wedding/theme-css-vars.ts`, mỗi mẫu có giá trị riêng); thay `outline-none` trơn.
- **Phụ thuộc**: không.

#### NV-6.4. Hộp quà mừng cưới và album ảnh

- **Tệp**: `GiftBoxModal.tsx`, `AlbumLightboxGallery.tsx`, `BurgundyCoverflowAlbum.tsx`.
- **Làm**: đạt hành vi của `Dialog` (bẫy focus, khóa cuộn, trả focus, Escape, nút đóng có nhãn) bằng cách dùng hai hook ở NV-1.2. Giữ nguyên giao diện riêng của từng hộp; không bắt buộc dùng thành phần `Dialog`. Số tài khoản và tên ngân hàng tối thiểu 14 px.
- **Phụ thuộc**: NV-1.2.

#### NV-6.5. Font chữ viết tay

- **Tệp**: `SplashEnvelope.tsx:365`, `VintageCollageTemplate.tsx:436, 471, 504, 750`.
- **Làm** (QĐ-06, phương án A): đổi `--font-dancing` thành `--font-dancing-script` ở 5 vị trí trên. Font này đã được khai báo trong `src/config/font-registry.ts` và đang được dùng đúng tên ở chỗ khác trong `SplashEnvelope.tsx` (dòng 467, 473, 479, 962). Chụp ảnh trước/sau màn hình phong bì mở thiệp và mẫu Vintage Collage ở 375 px và 1280 px, gửi chủ dự án duyệt.
- **Phụ thuộc**: không. Chỉ coi là xong khi chủ dự án duyệt ảnh.

#### NV-6.6. Chữ nhỏ ở các khối dùng chung

- **Tệp**: `src/components/wedding/**` (không gồm phần nghệ thuật riêng trong `src/templates/**`).
- **Làm**: chữ thông tin tối thiểu 12 px; ngày, giờ, địa chỉ, số tài khoản tối thiểu 14 px. Chữ trang trí (hoa văn chữ, chữ nền) không bắt buộc.
- **Phụ thuộc**: không.

#### NV-6.7. Vùng an toàn

- **Làm**: các phần tử cố định trong thiệp (nút nhạc, thanh điều hướng dưới) tính `env(safe-area-inset-bottom)`. Tham khảo cách làm đang có ở `MusicPlayerButton.tsx:33`.
- **Phụ thuộc**: không.

---

### Giai đoạn 7. Trang lỗi và rà soát cuối

#### NV-7.1. Trang không tồn tại và trang lỗi

- **Tệp**: `src/app/not-found.tsx`, `src/app/error.tsx`.
- **Làm**: dùng `SectionHeading`, `ButtonLink` (về trang chủ, xem danh mục mẫu), `Button` ("Thử lại" ở trang lỗi); màu token; lời văn gọi khách là "bạn", không lộ chi tiết lỗi kỹ thuật.
- **Phụ thuộc**: NV-1.3, NV-1.5.

#### NV-7.2. Rà soát toàn bộ

- **Làm**: chạy danh sách kiểm tra ở mục 12 quy chuẩn trên tất cả trang ở mục 2.2, ba kích thước ở mục 2.3; đếm lại các chỉ số của mục 3.1 và đưa vào báo cáo so sánh trước/sau:
  - số chỗ viết hex trong className ở lớp nền tảng;
  - số chỗ `fontFamily` inline ở lớp nền tảng;
  - số chỗ `text-[9px]`, `text-[10px]`, `text-[11px]`;
  - số chỗ `outline-none` không đi kèm `focus-visible`;
  - số thẻ `<label>` thiếu `htmlFor`.
- **Phụ thuộc**: tất cả nhiệm vụ trước.

---

## 6. Thứ tự và phụ thuộc

```
Giai đoạn 1: NV-1.1 -> (NV-1.3, NV-1.4, NV-1.5, NV-1.7, NV-1.8)
             NV-1.2 -> NV-1.6 (cần thêm NV-1.3)
             tất cả -> NV-1.9

Giai đoạn 2: NV-2.2, NV-2.8, NV-2.11 làm được ngay
             NV-2.3, NV-2.1, NV-2.4, NV-2.7, NV-2.9, NV-2.10 sau giai đoạn 1
             NV-2.5, NV-2.6 sau NV-2.4

Giai đoạn 3: NV-3.1 -> NV-3.2 -> NV-3.3 (cần NV-2.9) -> NV-3.4 -> NV-3.5 -> NV-3.6 -> NV-3.7

Giai đoạn 4: NV-4.1 -> NV-4.2 -> NV-4.3 -> NV-4.4

Giai đoạn 5: NV-5.1 -> NV-5.2 -> NV-5.3 -> NV-5.4

Giai đoạn 6: độc lập với giai đoạn 2 đến 5, chỉ cần NV-1.2; NV-6.5 cần chủ dự án duyệt ảnh trước/sau

Giai đoạn 7: sau cùng
```

Các giai đoạn 2, 3, 4, 5, 6 không sửa chung tệp nên có thể giao song song cho nhiều người sau khi giai đoạn 1 xong, ngoại trừ: NV-3.3 dùng lại cách làm của NV-2.9; `SiteFooter.tsx` dùng ở cả trang chủ và trang chi tiết (chỉ sửa ở NV-2.10).

---

## 7. Mẫu báo cáo sau mỗi nhiệm vụ

```
Mã nhiệm vụ: NV-x.y
Tệp đã tạo:
Tệp đã sửa:
Tệp đã xóa:
Đã làm: (tóm tắt ngắn, không dán mã)
Ảnh trước/sau: (375, 768, 1280 cho từng trang bị ảnh hưởng)
Kiểm tra bàn phím: đạt / không đạt (nêu chỗ chưa đạt)
npm run typecheck: đạt / lỗi (dán thông báo lỗi nếu có)
npm run build: đạt / lỗi
Điểm lệch so với kế hoạch: (nếu có, nêu lý do)
Câu hỏi cần chủ dự án trả lời:
```

---

## 8. Phần chưa khảo sát trực tiếp

Các phần dưới đây mới chỉ được xem qua mã nguồn, chưa xem trên trình duyệt. Trước khi làm nhiệm vụ liên quan, agy cần xem trực tiếp, chụp ảnh hiện trạng và bổ sung vấn đề phát hiện thêm vào báo cáo (đặt mã tiếp theo HT-34, HT-35...):

- Khu quản trị `/admin` và `/admin/studio` (cách đăng nhập khi chạy trên máy: mục 2.2).
- Trang quản lý của cặp đôi sau khi mở khóa bằng PIN (mã PIN thử: mục 2.2).
- Toàn bộ 12 mẫu thiệp ở 375 px (mới xem một phần).
