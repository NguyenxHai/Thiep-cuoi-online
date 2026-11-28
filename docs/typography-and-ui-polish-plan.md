# Kế hoạch nâng cấp kiểu chữ và tạo điểm nhấn giao diện

- Trạng thái: Đã hoàn thiện mã nguồn theo Phương án A (Fraunces + Charm + Be Vietnam Pro, NV-8.1 đến NV-8.5); đã biên dịch thành công, còn chờ đồng bộ phiên bản Next.js của môi trường để chạy kiểm tra kiểu dữ liệu trọn gói và nghiệm thu trực quan trên trình duyệt (NV-8.6)
- Ngày lập: 28/11/2026
- Tài liệu liên quan: [Quy chuẩn giao diện](design-system.md), [Kế hoạch cải thiện giao diện](ui-improvement-plan.md)

---

## 1. Bối cảnh và mục tiêu

Các nhiệm vụ chuẩn hóa nền móng (NV-1.1 đến NV-7.2) đã giúp lớp nền tảng có hệ token màu, thành phần dùng chung và bố cục gọn gàng trên nhiều kích thước màn hình. Tuy nhiên, khi rà soát phần kiểu chữ và điểm nhấn thị giác trên mã nguồn hiện tại (`src/app/layout.tsx`, `src/app/page.tsx`, `src/components/gallery/DynamicShowcaseHero.tsx`, `src/components/ui/SectionHeading.tsx`, `src/components/ui/PriceTag.tsx`), giao diện vẫn còn phẳng ở các điểm sau:

1. **Đơn điệu về kiểu chữ**: Toàn bộ lớp nền tảng chỉ dùng hai biến thể đứng của `Playfair Display` (tiêu đề) và `Be Vietnam Pro` (nội dung). Các tiêu đề lớn chưa có nhịp điệu nhấn giữa nét đứng và nét nghiêng mềm hoặc chữ viết tay cảm xúc.
2. **Độ chênh kích thước giữa các cấp tiêu đề chưa đủ mạnh**: Tiêu đề mục H2 (`24-30px`) chưa tách biệt rõ rệt với tiêu đề thẻ H3 (`18-20px`); giá tiền trong thẻ gói dịch vụ đang dùng `size="sm"` (`text-xl`, `20px`), gần bằng cỡ tên gói nên chưa tạo được điểm neo thị giác.
3. **Thiếu điểm nhấn ở các vùng trọng tâm**: Khối 3 ưu điểm nổi bật ở trang chủ chỉ có tiêu đề và đoạn mô tả thuần văn bản; tên cặp đôi mẫu trên thẻ trình diễn dùng chung font tiêu đề thay vì chữ viết tay mềm mại mang không khí thiệp cưới.

Mục tiêu của kế hoạch này là:
- Chọn và kết hợp các font chữ **hỗ trợ đầy đủ tiếng Việt**, **đều nét, mềm mại, thẩm mỹ cao**.
- Áp dụng kỹ thuật phân cấp kích thước, đổi font có chủ đích và tạo điểm nhấn thị giác đúng phong cách trang trọng, ấm áp của thương hiệu.
- Giữ nguyên nghệ thuật riêng của từng mẫu trong lớp thiệp (`src/templates/**`, `src/components/wedding/**`).

---

## 2. Kết quả xác minh font tiếng Việt trong dữ liệu Next.js

Đã kiểm tra trực tiếp trên tệp `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json` của dự án:

### 2.1. Nhóm có chân (Serif) — Tiêu đề và từ khóa nhấn

| Tên font | Hỗ trợ tiếng Việt | Độ đậm sẵn có | Kiểu nét | Nhận xét thẩm mỹ |
| --- | --- | --- | --- | --- |
| **Fraunces** | Có (`vietnamese`) | `100` đến `900`, `variable` | `normal`, `italic` (có trục `SOFT`, `opsz`) | Trục `SOFT` giúp bo mềm đầu nét, đều nét hơn ở cỡ lớn, rất ấm áp và sang trọng |
| **Cormorant Garamond** | Có (`vietnamese`) | `300` đến `700`, `variable` | `normal`, `italic` | Đã có trong dự án; dáng cổ điển, thanh mảnh, bản nghiêng rất hợp nhấn từ khóa trong tiêu đề |
| **Playfair Display** | Có (`vietnamese`) | `400` đến `900`, `variable` | `normal`, `italic` | Đang dùng làm font tiêu đề chính; tương phản nét dày-mảnh cao, mang chất tạp chí cổ điển |
| **Lora** | Có (`vietnamese`) | `400` đến `700`, `variable` | `normal`, `italic` | Đã có trong dự án; đều nét, mềm mại, đọc tốt ở cả tiêu đề vừa và đoạn trích dẫn |
| **EB Garamond** | Có (`vietnamese`) | `400` đến `800`, `variable` | `normal`, `italic` | Cổ điển, cân đối, dấu tiếng Việt gọn gàng |
| **Noto Serif Display** | Có (`vietnamese`) | `100` đến `900`, `variable` | `normal`, `italic` | Hiện đại, sắc nét, phù hợp tiêu đề lớn nhưng ít chất mềm lãng mạn bằng Fraunces |
| **Prata** | Có (`vietnamese`) | Chỉ có `400` | `normal` | Thiếu độ đậm và kiểu nghiêng, hạn chế khi cần phân cấp |

### 2.2. Nhóm không chân (Sans-serif) — Thân bài, nhãn, nút bấm

| Tên font | Hỗ trợ tiếng Việt | Độ đậm sẵn có | Kiểu nét | Nhận xét thẩm mỹ |
| --- | --- | --- | --- | --- |
| **Be Vietnam Pro** | Có (`vietnamese`) | `100` đến `900` | `normal`, `italic` | Đang dùng làm font chính; tối ưu riêng cho dấu tiếng Việt, đều nét, rất dễ đọc trên điện thoại |
| **Mulish** | Có (`vietnamese`) | `200` đến `1000`, `variable` | `normal`, `italic` | Đầu nét hơi bo tròn, mềm mại và thân thiện |
| **Nunito Sans** | Có (`vietnamese`) | `200` đến `1000`, `variable` | `normal`, `italic` | Tròn nhẹ, thoáng, phù hợp giao diện thân thiện |
| **Plus Jakarta Sans** | Có (`vietnamese`) | `200` đến `800`, `variable` | `normal`, `italic` | Đã có trong dự án; hiện đại, cân đối |
| **Manrope** | Có (`vietnamese`) | `200` đến `800`, `variable` | `normal` | Gọn, trung tính, không có kiểu nghiêng |
| **Quicksand** | Có (`vietnamese`) | `300` đến `700`, `variable` | `normal` | Đã có trong dự án; bo tròn rõ, hợp phong cách trẻ trung/chibi |
| **Inter** | Có (`vietnamese`) | `100` đến `900`, `variable` | `normal`, `italic` | Chuẩn mực nhưng hơi kỹ thuật, ít cảm giác ấm áp của thiệp cưới |

### 2.3. Nhóm chữ viết tay (Script) — Điểm nhấn cảm xúc

| Tên font | Hỗ trợ tiếng Việt | Độ đậm sẵn có | Đánh giá sử dụng |
| --- | --- | --- | --- |
| **Dancing Script** | Có (`vietnamese`) | `400`, `500`, `600`, `700`, `variable` | Đã có trong dự án; nét đều, mềm, dễ đọc dấu tiếng Việt nhất trong nhóm viết tay |
| **Charm** | Có (`vietnamese`) | `400`, `700` | Nét thư pháp mềm, đều nét, dấu tiếng Việt rõ ràng; có độ đậm `700` nên nổi tốt trên nền tối |
| **Corinthia** | Có (`vietnamese`) | `400`, `700` | Bay bổng, mềm mại, hợp làm chữ ký hoặc tên cặp đôi cỡ lớn |
| **Great Vibes**, **Allura**, **Pinyon Script**, **Alex Brush**, **Italianno**, **Ephesis**, **Imperial Script**, **Pacifico** | Có (`vietnamese`) | Chỉ có `400` | Nét thanh mảnh (trừ Pacifico); chỉ dùng ở cỡ lớn từ `32px` trở lên để không bị mảnh dấu |
| **Sacramento**, **Parisienne**, **Marck Script**, **Caveat** | **Không** (`NO-VI`) | - | **Loại trừ**, không dùng cho nội dung tiếng Việt |

---

## 3. Đề xuất phương án kết hợp font chữ

### Phương án A (Khuyến nghị): Mềm mại và giàu điểm nhấn

- **Chữ nội dung, nút, nhãn**: Giữ `Be Vietnam Pro` (`400, 500, 600, 700`). Lý do: đã chứng minh độ đều nét và khả năng đọc dấu tiếng Việt vượt trội trên điện thoại.
- **Tiêu đề chính & tiêu đề mục**: Dùng **Fraunces** (bật trục `SOFT` ở mức cao, dùng cả `normal` và `italic`) thay thế hoặc song hành cùng `Playfair Display` ở lớp nền tảng. `Fraunces` giữ được sự trang trọng của chữ có chân nhưng đầu nét bo tròn mềm hơn, không bị sắc cạnh như `Playfair Display`.
- **Từ khóa nhấn trong tiêu đề**: Dùng kiểu nghiêng (`italic`) của `Fraunces` hoặc `Cormorant Garamond` (đã có sẵn) kết hợp màu nhấn để tạo nhịp điệu mềm mại giữa một câu tiêu đề đứng.
- **Chữ viết tay điểm nhấn**: Bổ sung **Charm** (`400, 700`) cho tên cặp đôi mẫu, dòng mở đầu cảm xúc hoặc chữ trang trí ngắn ở cỡ lớn (`>= 22px`).

### Phương án B (Tối giản tải trang): Tận dụng 100% kho font hiện có

- **Chữ nội dung**: Giữ `Be Vietnam Pro`.
- **Tiêu đề chính**: Giữ `Playfair Display`.
- **Từ khóa nhấn trong tiêu đề**: Kích hoạt `Cormorant Garamond` (`italic`, weight `500/600`) vốn đã khai báo trong `src/config/font-registry.ts` lên lớp nền tảng.
- **Chữ viết tay điểm nhấn**: Kích hoạt `Dancing Script` (`600, 700`) vốn đã có trong `src/config/font-registry.ts` cho tên cặp đôi mẫu ở thẻ trình diễn và lời chào mẫu.
- **Ưu điểm**: Không tải thêm font mới ngoài hệ thống hiện tại, chỉ mở rộng phạm vi gắn biến CSS ở `DEFAULT_SITE_FONT_CLASSES`.

> **Lưu ý quy chuẩn**: Dù chọn Phương án A hay B, cần cập nhật lại mục 4 và mục 5.1, 5.2 trong `docs/design-system.md` (hiện đang giới hạn lớp nền tảng chỉ dùng `font-serifEditorial` và `font-sansModern`) trước khi sửa mã.

---

## 4. Kỹ thuật UI/UX tạo điểm nhấn và phân cấp thị giác

### 4.1. Nới rộng thang kích thước chữ (Typographic Scale)

| Cấp độ | Hiện tại | Đề xuất nâng cấp | Mục đích |
| --- | --- | --- | --- |
| Tiêu đề Hero (H1 trang chủ) | `text-4xl sm:text-5xl lg:text-6xl` (`36-60px`) | `text-4xl sm:text-5xl lg:text-6xl xl:text-[4rem]` (`leading-[1.12]`, `tracking-[-0.015em]`) | Tăng uy thế và khoảng thở thị giác ngay khung nhìn đầu tiên |
| Tiêu đề mục (H2) | `text-2xl md:text-3xl` (`24-30px`) | `text-3xl md:text-4xl` (`30-36px`, `leading-[1.2]`) | Tách biệt rõ ràng với H3 (`18-20px`), tạo cấu trúc phân tầng mạch lạc |
| Giá tiền (`PriceTag`) | `text-xl` (`20px`, đang truyền `size="sm"` ở thẻ gói) | `text-2xl md:text-3xl` (`24-30px`, dùng `size="md"`) | Biến mức giá thành điểm neo thị giác chính trong thẻ bảng giá |
| Số thứ tự ưu điểm | Chưa có | `text-3xl md:text-4xl` (serif nghiêng, màu nhấn dịu) | Tạo điểm tựa cho mắt đọc lướt 3 giá trị cốt lõi trên trang chủ |

### 4.2. Đổi font có chủ đích tại 4 vùng phù hợp

1. **Từ khóa cảm xúc bên trong Tiêu đề lớn (`DynamicShowcaseHero`, `SectionHeading`)**:
   - Không để cả tiêu đề cùng một độ đậm và một dáng đứng.
   - Ví dụ trên Hero: `"Trao lời mời "` (đứng, đậm `600/700`) + `"trọn vẹn"` (font nghiêng mềm `italic`, màu nhấn dịu `brand-300` trên nền tối hoặc `site-accent-text` trên nền sáng) + `" trên từng điểm chạm"`.
   - Áp dụng cơ chế tương tự qua prop tùy chọn `accentText` (hoặc truyền cụm nhấn) trong `SectionHeading` cho các tiêu đề mục như `"Danh sách mẫu thiệp cưới "` + `"tuyển chọn"`.
2. **Tên cặp đôi mẫu trên khu vực trình diễn (`MarqueeInvitationCard` & khối cá nhân hóa)**:
   - Đổi tên cặp đôi hiển thị trên thẻ mẫu (`coupleDisplay`) sang font viết tay mềm (`Charm` hoặc `Dancing Script`), tăng cỡ chữ từ `text-sm` (`14px`) lên `text-lg`–`text-xl` (`18-20px`) để tạo cảm giác thiệp cưới thật ngay trên dải trình diễn.
3. **Thẻ 3 ưu điểm nổi bật (`TOUCHPOINTS` ở `src/app/page.tsx`)**:
   - Bổ sung chỉ số `01`, `02`, `03` bằng font có chân nghiêng cỡ lớn (`text-3xl font-serifEditorial italic text-site-accent-text`) phía trên tiêu đề thẻ, kết hợp viền trên mảnh hoặc khoảng đệm thoáng hơn (`p-6`).
4. **Nhãn dẫn (Eyebrow) và gói nổi bật trong bảng giá**:
   - Eyebrow trên Hero (`DynamicShowcaseHero.tsx`): đổi từ `text-site-muted` (hơi chìm trên nền ảnh tối) sang `text-brand-300` kèm đường kẻ mảnh trang trí hai bên trên màn hình vừa và lớn.
   - Thẻ gói nổi bật (gói thiết kế riêng / đề xuất): giữ viền nhấn `site-accent`, bổ sung nền chuyển sắc rất nhẹ từ `site-accent-soft/45` vào `site-surface` và nâng nhẹ độ nổi khối (`md:-translate-y-1`) để thu hút ánh nhìn đầu tiên khi vào khu vực bảng giá.

### 4.3. Nguyên tắc giữ cân bằng, không rối mắt

- Mỗi màn hình chỉ có **tối đa 1 điểm nhấn viết tay** hoặc **1 cụm từ nghiêng đổi màu** trong mỗi tiêu đề; không lạm dụng nhiều font trong cùng một đoạn văn bản.
- Chữ viết tay chỉ dùng cho tên cặp đôi, chữ trang trí ngắn; **tuyệt đối không dùng** cho nút bấm, giá tiền, ngày giờ, địa chỉ, số tài khoản hay nội dung mô tả dài.
- Giữ chuẩn độ rộng dòng đọc `max-w-[58ch]` (`max-w-2xl`) và chiều cao dòng `leading-[1.65]` cho văn bản thân bài để người lớn tuổi dễ đọc.

---

## 5. Lộ trình thực hiện theo giai đoạn

### NV-8.1. Chốt phương án font và cập nhật quy chuẩn giao diện
- **Tệp**: `docs/design-system.md` (mục 4, 5.1, 5.2).
- **Làm**: Ghi nhận phương án font đã được chủ dự án chọn (Phương án A hoặc B), bổ sung tên class Tailwind mới (ví dụ `font-serifSoft` / `font-scriptAccent`), cập nhật thang cỡ chữ H2 mới (`30-36px`) và quy tắc nhấn từ khóa trong tiêu đề.
- **Phụ thuộc**: Chủ dự án duyệt mục 3 và mục 4 của kế hoạch này.

### NV-8.2. Khai báo font và token kiểu chữ
- **Tệp**: `src/config/font-registry.ts`, `tailwind.config.ts`, `src/app/layout.tsx`.
- **Làm**: Khai báo font đã chọn qua `next/font/google` với `subsets: ['vietnamese', 'latin']`, `display: 'swap'`; ánh xạ biến CSS vào `tailwind.config.ts`; cập nhật `DEFAULT_SITE_FONT_CLASSES` trong `src/app/layout.tsx` (chỉ đặt `preload: true` cho font chính, `preload: false` cho font điểm nhấn để tối ưu tốc độ tải).
- **Không làm**: Không đổi tên hoặc xóa các biến `--font-*` đang được lớp thiệp (`src/templates/**`) sử dụng.
- **Phụ thuộc**: NV-8.1.

### NV-8.3. Nâng cấp thành phần `SectionHeading` và `PriceTag`
- **Tệp**: `src/components/ui/SectionHeading.tsx`, `src/components/ui/PriceTag.tsx`.
- **Làm**:
  - `SectionHeading`: nâng cỡ H2 lên `text-3xl md:text-4xl`; thêm prop tùy chọn để render cụm từ khóa nhấn bằng font nghiêng mềm + màu `site-accent-text` (hoặc màu nhấn tùy biến trên nền tối).
  - `PriceTag`: tinh chỉnh thang cỡ chữ và cập nhật các điểm gọi bảng giá dùng `size="md"` (`text-2xl md:text-3xl`).
- **Phụ thuộc**: NV-8.2.

### NV-8.4. Nâng cấp điểm nhấn trang chủ
- **Tệp**: `src/components/gallery/DynamicShowcaseHero.tsx`, `src/app/page.tsx`, `src/components/gallery/TemplateShowcaseActions.tsx`.
- **Làm**:
  - Hero: áp dụng nhấn từ khóa nghiêng mềm ở H1, nâng cỡ chữ `xl:text-[4rem]`, tăng độ nổi cho eyebrow (`text-brand-300`), đổi `coupleDisplay` trên `MarqueeInvitationCard` sang font viết tay mềm cỡ lớn hơn.
  - Khối 3 ưu điểm: bổ sung chỉ số `01`, `02`, `03` bằng serif nghiêng cỡ lớn.
  - Bảng giá trang chủ: dùng `PriceTag` cỡ `md`, tăng độ phân tách thị giác cho thẻ gói nổi bật.
- **Phụ thuộc**: NV-8.3.

### NV-8.5. Đồng bộ điểm nhấn trang chi tiết mẫu
- **Tệp**: `src/app/templates/[slug]/page.tsx`, `src/components/gallery/TemplateDetailSectionClient.tsx`.
- **Làm**: Áp dụng `SectionHeading` nâng cấp cho tiêu đề mẫu (H1) và các mục "Xem thử thiệp", "Bảng giá"; đồng bộ `PriceTag` cỡ `md` và hiệu ứng nổi bật thẻ gói tương ứng với trang chủ.
- **Phụ thuộc**: NV-8.3.

### NV-8.6. Kiểm tra chất lượng, độ tương phản và dựng bản
- **Làm**:
  - Kiểm tra hiển thị thực tế trên trình duyệt ở 3 kích thước: `375px`, `768px`, `1280px` cho Trang chủ (`/`) và Trang chi tiết mẫu (`/templates/modern-elegant-rose`).
  - Xác nhận dấu tiếng Việt hiển thị tròn trịa, không mất dấu, không gãy dòng chữ lẻ trên Hero ở `375px`.
  - Kiểm tra tương phản màu chữ nhấn mới đạt chuẩn WCAG 2.1 (tối thiểu `4,5:1` cho chữ thường, `3:1` cho chữ lớn).
  - Chạy `npm run typecheck` và `npm run build` đạt không lỗi.
- **Phụ thuộc**: NV-8.4, NV-8.5.

---

## 6. Câu hỏi cần chủ dự án quyết định trước khi triển khai

1. **Lựa chọn phương án font**: Chủ dự án chọn **Phương án A** (dùng `Fraunces` mềm mại + `Charm` viết tay + `Be Vietnam Pro`) hay **Phương án B** (giữ nguyên `Playfair Display` + kích hoạt `Cormorant Garamond` nghiêng và `Dancing Script` sẵn có)?
2. **Phạm vi dùng chữ viết tay**: Trên lớp nền tảng, chữ viết tay chỉ áp dụng cho tên cặp đôi mẫu trên dải trình diễn trang chủ, hay áp dụng thêm cho một dòng lời mời ngắn ở đầu trang?
