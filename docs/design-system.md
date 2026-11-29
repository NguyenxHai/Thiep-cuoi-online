# Quy chuẩn phong cách giao diện - Tiệm Thiệp Cưới Trực Tuyến Mộc An

Tài liệu này là chuẩn bắt buộc cho mọi thay đổi giao diện của dự án. Khi có mâu thuẫn giữa mã hiện tại và tài liệu này, làm theo tài liệu này. Khi tài liệu chưa quy định, giữ nguyên cách làm hiện tại và ghi lại câu hỏi để chủ dự án quyết định, không tự suy đoán.

Tài liệu đi kèm: [Kế hoạch cải thiện giao diện](ui-improvement-plan.md).

---

## 1. Phạm vi áp dụng

Dự án có hai lớp giao diện với mức áp dụng khác nhau.

| Lớp | Đường dẫn và tệp | Mức áp dụng |
| --- | --- | --- |
| Lớp nền tảng | Trang chủ `/` (`src/app/page.tsx`, `src/components/gallery/*`), chi tiết mẫu `/templates/[slug]`, cổng khách hàng `/quan-ly/[slug]` (`src/components/portal/*`), quản trị `/admin` và `/admin/studio` (`src/components/admin/*`), trang 404 và trang lỗi, các thành phần trong `src/components/shared/*` | Áp dụng toàn bộ tài liệu |
| Lớp thiệp | Trang thiệp `/[slug]`, `/thiep/[slug]`, các mẫu trong `src/templates/*`, các khối thiệp trong `src/components/wedding/*` | Chỉ áp dụng mục 11 "Quy ước bắt buộc cho lớp thiệp". Không áp bảng màu và phông chữ của lớp nền tảng lên thiệp |

Lý do: mỗi mẫu thiệp có phong cách nghệ thuật riêng (Song Hỷ, Long Phụng, Baroque, Chibi, Tối giản...). Đồng nhất hóa chúng sẽ phá giá trị sản phẩm. Lớp nền tảng thì phải đồng nhất để khách hàng tin tưởng thương hiệu.

---

## 2. Nguyên tắc thiết kế

1. **Trang trọng và ấm áp.** Đây là sản phẩm gắn với ngày trọng đại. Ưu tiên khoảng trắng rộng, tiêu đề có chân, màu đỏ rượu ấm, chuyển động nhẹ nhàng. Tránh màu chói, hiệu ứng giật.
2. **Dễ đọc trên điện thoại, kể cả với người lớn tuổi.** Phần lớn khách mời mở thiệp qua Zalo hoặc Messenger trên điện thoại. Chữ thông tin không nhỏ hơn 12px, thông tin quan trọng không nhỏ hơn 14px, ô nhập liệu 16px.
3. **Mỗi khu vực chỉ có một hành động chính.** Các hành động khác hiển thị ở mức phụ (viền hoặc chữ). Không đặt nhiều nút cùng màu nền đậm cạnh nhau.
4. **Nhất quán qua token.** Lớp nền tảng không viết mã màu trực tiếp trong className. Mọi màu, cỡ chữ, bo góc, đổ bóng lấy từ token trong tài liệu này.
5. **Trung thực.** Không hiển thị số liệu, đánh giá, lời chứng thực chưa được chủ dự án xác nhận. Không hiển thị chỉ số bằng 0 làm giảm uy tín.

---

## 3. Màu sắc

### 3.1 Thang màu thương hiệu `brand`

Tất cả giá trị dưới đây đều đang có trong mã nguồn hiện tại, được gom lại thành một thang thống nhất (cùng sắc đỏ hồng, khác độ sáng).

| Token | Mã màu | Vai trò |
| --- | --- | --- |
| `brand-50` | `#FFF5F7` | Nền rất nhạt cho khối nổi bật trên nền sáng |
| `brand-100` | `#F8ECEE` | Nền nhấn nhẹ (badge, khối gói được đề xuất) trên nền sáng |
| `brand-300` | `#FF9FB3` | Chữ nhấn trên nền nhấn tối, vòng focus trên nền tối |
| `brand-400` | `#F06C88` | Chữ nhấn, liên kết trên nền tối |
| `brand-500` | `#E35B77` | Chỉ dùng cho mảng trang trí, viền, chấm màu. **Không dùng làm nền cho chữ trắng** (tỉ lệ tương phản 3,48:1, không đạt) |
| `brand-600` | `#B83B58` | Nền nút chính trên nền tối |
| `brand-700` | `#8C3B4A` | Màu thương hiệu chính: nền nút chính, liên kết, chữ nhấn trên nền sáng |
| `brand-800` | `#6E2332` | Trạng thái di chuột hoặc nhấn của `brand-700` |

### 3.2 Màu trung tính

| Token | Mã màu | Vai trò |
| --- | --- | --- |
| `paper` | `#FAF8F5` | Nền trang sáng |
| `paper-soft` | `#F5F0EB` | Nền khối phụ, hàng xen kẽ trong bảng |
| `white` | `#FFFFFF` | Nền thẻ trên nền sáng |
| `ink` | `#2D2426` | Chữ chính trên nền sáng |
| `ink-muted` | `#6A5C5F` | Chữ phụ trên nền sáng |
| `line` | `#E8E1DD` | Đường kẻ, viền thẻ (chỉ mang tính trang trí) |
| `line-strong` | `#94827D` | Viền ô nhập liệu, viền nút phụ (cần đạt 3:1) |
| `night` | `#160F12` | Nền trang tối |
| `night-surface` | `#241A1D` | Nền thẻ trên nền tối |
| `night-raised` | `#2A1E22` | Khối nổi, trạng thái di chuột trên nền tối |
| `night-line` | `#3A2C31` | Đường kẻ trang trí trên nền tối |
| `night-line-strong` | `#7D6A71` | Viền ô nhập liệu, viền nút phụ trên nền tối |
| `night-muted` | `#BEB5B8` | Chữ phụ trên nền tối |

### 3.3 Màu trạng thái và màu kênh liên hệ

| Token | Chữ | Nền | Vai trò |
| --- | --- | --- | --- |
| `success` | `#047857` | `#ECFDF5` | Thông báo thành công |
| `danger` | `#B91C1C` | `#FEF2F2` | Lỗi, thao tác xóa, đăng xuất |
| `warning` | `#B45309` | `#FFFBEB` | Cảnh báo, trạng thái chờ |
| `zalo` | `#FFFFFF` | `#0068FF` | Chỉ dùng cho nút liên hệ Zalo |

Ba màu trạng thái trùng với cặp `emerald-700`/`emerald-50`, `red-700`/`red-50`, `amber-700`/`amber-50` mặc định của Tailwind mà dự án đang dùng. Khi sửa tệp, đổi sang token `success`, `danger`, `warning` (khai báo ở mục 4).

### 3.4 Token ngữ nghĩa theo tông nền `site-*`

Lớp nền tảng có hai tông: sáng (mặc định) và tối (trang chủ hiện tại). Thành phần giao diện chỉ dùng token `site-*`, không dùng trực tiếp `paper` hay `night`. Tông được chuyển bằng thuộc tính `data-tone="dark"` trên phần tử bao ngoài; mọi thành phần con tự đổi màu theo.

| Token | Tông sáng | Tông tối | Dùng cho |
| --- | --- | --- | --- |
| `site-bg` | `#FAF8F5` | `#160F12` | Nền trang |
| `site-surface` | `#FFFFFF` | `#241A1D` | Nền thẻ, hộp thoại |
| `site-surface-soft` | `#F5F0EB` | `#2A1E22` | Nền khối phụ |
| `site-ink` | `#2D2426` | `#FFFFFF` | Chữ chính |
| `site-muted` | `#6A5C5F` | `#BEB5B8` | Chữ phụ |
| `site-line` | `#E8E1DD` | `#3A2C31` | Đường kẻ, viền thẻ |
| `site-line-strong` | `#94827D` | `#7D6A71` | Viền ô nhập, viền nút phụ |
| `site-accent` | `#8C3B4A` | `#B83B58` | Nền nút chính |
| `site-accent-hover` | `#6E2332` | `#8C3B4A` | Nền nút chính khi di chuột hoặc nhấn |
| `site-on-accent` | `#FFFFFF` | `#FFFFFF` | Chữ trên nền nút chính |
| `site-accent-text` | `#8C3B4A` | `#F06C88` | Chữ nhấn, liên kết, eyebrow |
| `site-accent-soft` | `#F8ECEE` | `#43262D` | Nền badge nhấn, khối gói được đề xuất |
| `site-accent-soft-text` | `#8C3B4A` | `#FF9FB3` | Chữ trên `site-accent-soft` |
| `site-focus` | `#8C3B4A` | `#FF9FB3` | Vòng focus bàn phím |

### 3.5 Các cặp màu đã kiểm tra độ tương phản

Số liệu đo theo công thức WCAG 2.1. Chuẩn: chữ thường cần từ 4,5:1, viền thành phần tương tác cần từ 3:1.

| Cặp màu | Tỉ lệ | Kết luận |
| --- | --- | --- |
| `#2D2426` trên `#FAF8F5` | 14,23 | Đạt |
| `#6A5C5F` trên `#FAF8F5` | 5,99 | Đạt |
| `#8C3B4A` trên `#FAF8F5` | 6,98 | Đạt |
| Trắng trên `#8C3B4A` | 7,40 | Đạt |
| Trắng trên `#6E2332` | 10,77 | Đạt |
| Trắng trên `#B83B58` | 5,52 | Đạt |
| Trắng trên `#E35B77` | 3,48 | **Không đạt** (đang dùng cho các nút "Bắt đầu" ở trang chủ) |
| `#F06C88` trên `#160F12` | 6,48 | Đạt |
| `#F06C88` trên `#241A1D` | 5,81 | Đạt |
| `#BEB5B8` trên `#241A1D` | 8,46 | Đạt |
| `#FF9FB3` trên `#43262D` | 6,99 | Đạt |
| `#8C3B4A` trên `#F8ECEE` | 6,42 | Đạt |
| Trắng trên `#0068FF` | 4,75 | Đạt |
| `#2D2426` với độ mờ 60% trên `#FAF8F5` | 4,03 | **Không đạt** |
| `#2D2426` với độ mờ 70% trên `#FAF8F5` | 5,45 | Đạt |
| Viền `#94827D` trên `#FAF8F5` | 3,45 | Đạt (viền) |
| Viền `#7D6A71` trên `#241A1D` | 3,36 | Đạt (viền) |
| Nút `#B83B58` trên nền `#160F12` | 3,42 | Đạt (nhận diện nút) |

### 3.6 Quy tắc dùng màu

- Lớp nền tảng không viết `bg-[#...]`, `text-[#...]`, `border-[#...]`. Dùng token `site-*`, `brand-*` hoặc màu trạng thái.
- Chữ phụ dùng `text-site-muted`, không dùng độ mờ trên màu chữ chính. Nếu bắt buộc dùng độ mờ, trên nền sáng tối thiểu 70%, trên nền tối tối thiểu 60%.
- Màu riêng của từng mẫu (`primary_color` trong dữ liệu mẫu) không được dùng làm màu nút của lớp nền tảng. Chỉ được dùng cho chi tiết trang trí nhỏ như chấm màu, viền mảnh, dải màu trên ảnh xem trước.
- Màu `zalo` chỉ dùng cho nút Zalo. Màu `danger` chỉ dùng cho lỗi và thao tác phá hủy.

---

## 4. Cách khai báo token

Hai tệp cần sửa: `src/app/globals.css` và `tailwind.config.ts`. Giữ nguyên toàn bộ token `--t-*` và các màu `t*` hiện có của lớp thiệp.

**`src/app/globals.css`**: thêm vào khối `:root` hiện có các biến `--site-*` ở dạng kênh RGB cách nhau bằng dấu cách (ví dụ `--site-bg: 250 248 245;`), theo giá trị tông sáng ở mục 3.4. Thêm khối `[data-tone='dark']` ghi đè cùng danh sách biến với giá trị tông tối.

**`tailwind.config.ts`**: thêm vào `theme.extend.colors`:

| Khóa | Giá trị |
| --- | --- |
| `site.bg`, `site.surface`, `site['surface-soft']`, `site.ink`, `site.muted`, `site.line`, `site['line-strong']`, `site.accent`, `site['accent-hover']`, `site['on-accent']`, `site['accent-text']`, `site['accent-soft']`, `site['accent-soft-text']`, `site.focus` | `rgb(var(--site-...) / <alpha-value>)` tương ứng |
| `brand.50` đến `brand.800` | Mã màu cố định ở mục 3.1 |
| `paper`, `ink`, `night` | Mã màu cố định ở mục 3.2 (để dùng ở khung giả lập điện thoại, ảnh xem trước) |
| `zalo` | `#0068FF` |
| `success.DEFAULT`, `success.soft` | `#047857`, `#ECFDF5` |
| `danger.DEFAULT`, `danger.soft` | `#B91C1C`, `#FEF2F2` |
| `warning.DEFAULT`, `warning.soft` | `#B45309`, `#FFFBEB` |

Lớp nền tảng sử dụng bộ phông chữ đã kiểm tra hỗ trợ đầy đủ tiếng Việt: `font-serifSoft` (Fraunces) cho tiêu đề nổi bật mềm mại, `font-serifEditorial` (Playfair Display) cho tiêu đề phụ và giá tiền, `font-sansModern` (Be Vietnam Pro) cho nội dung, và `font-scriptAccent` (Charm) cho điểm nhấn viết tay chọn lọc.

---

## 5. Kiểu chữ

### 5.1 Phông chữ

| Vai trò | Phông | Class Tailwind |
| --- | --- | --- |
| Tiêu đề chính, tiêu đề mục, từ khóa nhấn nghiêng mềm | Fraunces (trục `SOFT`) | `font-serifSoft` |
| Tiêu đề thẻ, tên mẫu, giá tiền nổi bật | Playfair Display | `font-serifEditorial` |
| Nội dung, nút, nhãn, ô nhập | Be Vietnam Pro | `font-sansModern` (mặc định của trang) |
| Điểm nhấn viết tay tên cặp đôi mẫu (cỡ >= 18px) | Charm | `font-scriptAccent` |

- Cấm viết `style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}` ở lớp nền tảng. Hiện có 61 chỗ, phải thay bằng `font-serifEditorial` hoặc `font-serifSoft`.
- Không dùng `font-scriptAccent` cho nút bấm, giá tiền, ngày giờ, địa chỉ, số tài khoản hay đoạn văn dài; chỉ dùng tối đa một điểm nhấn viết tay trên mỗi vùng trình diễn.

### 5.2 Thang cỡ chữ

| Tên | Class | Cỡ / dòng | Độ đậm | Dùng cho |
| --- | --- | --- | --- | --- |
| Hiển thị lớn | `text-4xl sm:text-5xl lg:text-6xl xl:text-[4rem]` | 36-64px / 1.12 | 700 | Tiêu đề chính phần mở đầu trang chủ |
| Tiêu đề trang (H1) | `text-3xl md:text-4xl` | 30-36px / 1.2 | 700 | Tiêu đề trang chi tiết, cổng khách hàng, 404 |
| Tiêu đề mục (H2) | `text-3xl md:text-4xl` | 30-36px / 1.2 | 700 | Tiêu đề từng phần trên trang |
| Tiêu đề thẻ (H3) | `text-lg md:text-xl` | 18-20px / 1.3 | 600 | Tên mẫu trên thẻ, tên gói |
| Thân bài | `text-base` | 16px / 1.65 | 400 | Đoạn mô tả, nội dung chính |
| Thân bài nhỏ | `text-sm` | 14px / 1.6 | 400-500 | Nội dung phụ, danh sách tính năng, chữ trên nút |
| Chú thích | `text-xs` | 12px / 1.5 | 500 | Ghi chú phụ, thời gian, chỉ số. Không dùng cho nút và thông tin quan trọng |
| Eyebrow | `text-xs uppercase tracking-[0.18em] font-semibold text-site-accent-text` | 12px | 600 | Nhãn nhỏ phía trên tiêu đề |

Quy tắc:

- **Cấm** `text-[9px]`, `text-[10px]`, `text-[11px]` ở lớp nền tảng. Cỡ nhỏ nhất là `text-xs` (12px).
- Giá tiền, ngày cưới, số tài khoản, chữ trên nút: tối thiểu `text-sm` (14px).
- Ô nhập liệu dùng `text-base` (16px) trên điện thoại để trình duyệt iPhone không tự phóng to khi chạm vào ô; từ `sm:` trở lên được dùng `sm:text-sm`.
- Tiêu đề dùng `text-balance` để tránh xuống dòng lẻ một chữ. Không chèn ngắt dòng cứng (`<br>` hoặc `block`) áp dụng cho mọi kích thước; nếu cần ngắt, chỉ bật từ `sm:` trở lên.
- Giá tiền dùng `whitespace-nowrap tabular-nums` để "399.000 đ" không bị tách dòng.

### 5.3 Viết hoa và giãn chữ

- Chỉ eyebrow và badge ngắn (tối đa 3 từ) được viết hoa toàn bộ.
- Nút, tiêu đề, menu viết hoa chữ cái đầu câu và tên riêng, theo chuẩn chính tả tiếng Việt. Ví dụ: "Xem chi tiết", "Đặt làm mẫu này", "Danh sách mẫu thiệp cưới tuyển chọn". Lý do: chữ in hoa có dấu cộng giãn chữ khiến nút dài, dễ xuống dòng (đã thấy ở nút "BẤM ĐỂ XEM THỬ TOÀN MÀN HÌNH" trên điện thoại).
- Chỉ dùng hai mức giãn chữ: `tracking-[0.18em]` cho eyebrow và mặc định cho mọi chữ khác. Không áp giãn chữ lên `placeholder`.

---

## 6. Bố cục và khoảng cách

| Hạng mục | Chuẩn |
| --- | --- |
| Khung nội dung trang | `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8` |
| Khung đọc văn bản dài | `max-w-2xl` |
| Khung quản trị | `max-w-7xl`, thanh bên cố định từ `lg:` |
| Khoảng cách dọc giữa các phần lớn | `py-16 md:py-24` |
| Khoảng cách dọc phần gọn | `py-10 md:py-14` |
| Đệm trong thẻ | `p-5 md:p-6` |
| Khoảng cách lưới | `gap-4` trên điện thoại, `md:gap-6` |
| Đơn vị khoảng cách | Bội số của 4px theo thang Tailwind. Không dùng giá trị tùy ý như `mt-[13px]` |

Ba kích thước bắt buộc kiểm tra: **375px** (điện thoại), **768px** (máy tính bảng), **1280px** (máy tính).

Trang có nút nổi cố định ở góc dưới phải phải chừa khoảng trống cuối trang `pb-24` trên điện thoại để nút không che nội dung cuối. Mọi phần tử cố định ở cạnh dưới dùng `bottom-[max(1rem,env(safe-area-inset-bottom))]`.

---

## 7. Bo góc, viền, đổ bóng

| Thành phần | Bo góc |
| --- | --- |
| Nút, badge, ô tìm kiếm dạng viên thuốc | `rounded-full` |
| Ô nhập liệu, ô chọn, vùng nhập văn bản | `rounded-xl` |
| Thẻ, khối nội dung | `rounded-2xl` |
| Hộp thoại, thẻ lớn ở trang 404 và cổng khách hàng | `rounded-3xl` |
| Khung giả lập điện thoại | Được dùng giá trị tùy ý (ví dụ `rounded-[2.6rem]`), chỉ trong thành phần khung điện thoại |

| Mức đổ bóng | Class | Dùng cho |
| --- | --- | --- |
| Thấp | `shadow-sm` | Thẻ trên nền sáng |
| Trung bình | `shadow-lg` | Nút nổi, menu thả xuống |
| Cao | `shadow-2xl` | Hộp thoại |

Thẻ trên nền sáng dùng `border border-site-line`. Trên nền tối, thẻ dùng `bg-site-surface` và `border-site-line`, không đổ bóng.

---

## 8. Thành phần dùng chung

Tạo thư mục mới `src/components/ui/`, mỗi thành phần một tệp, xuất qua `src/components/ui/index.ts`. Bổ sung mục mô tả thư mục này vào `src/components/README.md`. Các thành phần chỉ dùng token `site-*`, nên tự đổi theo tông sáng hoặc tối mà không cần thêm thuộc tính.

### 8.1 Button và ButtonLink

- `Button` cho thao tác, `ButtonLink` cho điều hướng (bọc `next/link`, đường dẫn ngoài dùng thẻ `a` có `target="_blank" rel="noopener noreferrer"`).
- Thuộc tính: `variant`, `size`, `fullWidth`, `loading`, `disabled`, cùng mọi thuộc tính gốc của thẻ.

| Biến thể | Giao diện |
| --- | --- |
| `primary` | `bg-site-accent text-site-on-accent hover:bg-site-accent-hover` |
| `secondary` | Viền `border-site-line-strong`, chữ `text-site-ink`, nền trong suốt, di chuột đổi nền `bg-site-surface-soft` |
| `ghost` | Không viền, chữ `text-site-accent-text`, di chuột gạch chân |
| `danger` | `bg-danger text-white`; biến thể viền `border-danger text-danger` cho thao tác phụ như đăng xuất |
| `zalo` | Nền `zalo`, chữ trắng. Thay thế phần màu của `ZaloConsultButton`, giữ nguyên các biến thể và nhãn hiện có |

| Kích thước | Chiều cao | Đệm ngang | Cỡ chữ | Dùng cho |
| --- | --- | --- | --- | --- |
| `sm` | `h-9` | `px-4` | `text-sm` | Chỉ trong bảng và thanh công cụ của quản trị |
| `md` | `h-11` | `px-5` | `text-sm` | Mặc định |
| `lg` | `h-12` | `px-6` | `text-base` | Nút chính của phần mở đầu, nút chốt đơn |

- Chung: `rounded-full font-semibold inline-flex items-center justify-center gap-2 transition`, kèm vòng focus chuẩn ở mục 9.1.
- `loading`: vô hiệu hóa nút, giữ nguyên chiều rộng, đổi nhãn thành dạng "Đang gửi...", đặt `aria-busy="true"`.
- `disabled`: `opacity-50 cursor-not-allowed`, không đổi màu khi di chuột.
- Biểu tượng chỉ được đặt bên trong nút, gắn `aria-hidden="true"`. Nút chỉ có biểu tượng bắt buộc có `aria-label` tiếng Việt.

### 8.2 Field (nhãn, ô nhập, gợi ý, lỗi)

- Gồm `Field` (khung), `Label`, `Input`, `Select`, `Textarea`, `FieldHint`, `FieldError`.
- `Field` tự tạo `id` bằng `useId()` khi không truyền vào; `Label` luôn có `htmlFor` trỏ đúng ô; ô nhập có `aria-describedby` trỏ tới gợi ý và lỗi; khi có lỗi đặt `aria-invalid="true"`.
- Ô nhập: `h-11 w-full rounded-xl border border-site-line-strong bg-site-surface px-4 text-base sm:text-sm text-site-ink placeholder:text-site-muted`.
- Trạng thái lỗi: viền `border-danger`, dòng lỗi `text-sm text-danger` ngay dưới ô, mở đầu bằng chữ, không dùng biểu tượng.
- Trường bắt buộc: thêm chữ "(bắt buộc)" ở nhãn bằng `text-site-muted`, không chỉ dùng dấu sao.
- Ô mã PIN: `inputMode="numeric"`, `autoComplete="off"`, `maxLength={6}`, giãn chữ chỉ áp dụng cho giá trị đã nhập, không áp cho `placeholder`.

### 8.3 Card

| Biến thể | Giao diện |
| --- | --- |
| `surface` | `rounded-2xl border border-site-line bg-site-surface p-5 md:p-6 shadow-sm` (nền tối bỏ bóng) |
| `soft` | `rounded-2xl bg-site-surface-soft p-5 md:p-6` |
| `highlight` | Như `surface` cộng `border-site-accent ring-1 ring-site-accent`, dùng cho gói được đề xuất |

### 8.4 Badge

- `inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold`.
- Biến thể: `neutral` (`bg-site-surface-soft text-site-ink`), `accent` (`bg-site-accent-soft text-site-accent-soft-text`), `success`, `warning`, `danger` theo cặp màu ở mục 3.3.

### 8.5 Eyebrow và SectionHeading

- `Eyebrow`: thẻ `p`, kiểu eyebrow ở mục 5.2.
- `SectionHeading`: thuộc tính `eyebrow`, `title`, `description`, `as` (mặc định `h2`), `align` (`left` hoặc `center`). Tiêu đề dùng `font-serifEditorial text-balance`, mô tả dùng `text-base text-site-muted max-w-2xl`.
- Không dùng eyebrow mang tính đánh số như "Phần 1", "Phần 2".

### 8.6 Dialog (hộp thoại)

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` trỏ tới tiêu đề hộp thoại.
- Khi mở: khóa cuộn trang nền, đưa focus vào ô nhập đầu tiên hoặc nút đóng, giữ focus trong hộp thoại khi bấm Tab và Shift+Tab.
- Khi đóng: trả focus về nút đã mở hộp thoại.
- Đóng bằng phím Escape, nút đóng, bấm ra ngoài vùng hộp thoại. Nếu biểu mẫu đã nhập dở thì bấm ra ngoài không đóng.
- Giao diện: lớp phủ `bg-black/50`; trên điện thoại hộp thoại bám cạnh dưới, `rounded-t-3xl`, rộng toàn màn hình; từ `sm:` hộp thoại ở giữa, `max-w-lg rounded-3xl`. Chiều cao tối đa `max-h-[90dvh]`, phần thân tự cuộn.
- Nút đóng có `aria-label="Đóng"`.
- Hai hook mới trong `src/hooks/`: `useFocusTrap` và `useBodyScrollLock`. Khóa cuộn dùng bộ đếm để nhiều hộp thoại lồng nhau không mở khóa sai. Xuất qua `src/hooks/index.ts`. Không thêm thư viện ngoài.

### 8.7 Tabs

- Danh sách thẻ `role="tablist"`, mỗi thẻ `role="tab"` có `aria-selected`, `aria-controls`; vùng nội dung `role="tabpanel"` có `aria-labelledby`.
- Bàn phím: mũi tên trái phải chuyển thẻ, Home và End về đầu cuối; chỉ thẻ đang chọn có `tabIndex={0}`.
- Giao diện: dạng viên thuốc liền khối, thẻ chọn `bg-site-accent text-site-on-accent`, thẻ khác `text-site-ink`. Trên điện thoại cho cuộn ngang, không xuống dòng.

### 8.8 Notice (thông báo)

- Biến thể `success`, `danger`, `warning`, `info` theo mục 3.3 (`info` dùng `site-surface-soft` và `site-ink`).
- Thông báo thành công dùng `role="status"`, thông báo lỗi dùng `role="alert"`.
- Bố cục: `rounded-xl px-4 py-3 text-sm`, có thể có tiêu đề đậm một dòng.

### 8.9 PriceTag

- Hiển thị giá từ cấu hình gói, không viết cứng. `font-serifEditorial whitespace-nowrap tabular-nums`. Đơn vị "đ" đi liền sau số, cách một khoảng trắng không ngắt dòng.

### 8.10 PhoneFrame

- Gom khung giả lập điện thoại đang lặp lại ở `TemplateCatalogSection` và `TemplateLivePreview` thành một thành phần. Màu khung `#251E20` giữ nguyên, khai báo một lần trong thành phần này.

---

## 9. Trạng thái tương tác và khả năng tiếp cận

### 9.1 Vòng focus

- Mọi phần tử tương tác dùng chuẩn: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg`.
- **Cấm** dùng `outline-none` hoặc `focus:outline-none` mà không có vòng `focus-visible` thay thế. Hiện có 102 chỗ dùng `outline-none`, chỉ 21 chỗ có `focus-visible`.

### 9.2 Vùng chạm

- Trên điện thoại, mọi nút và liên kết dạng nút có vùng chạm tối thiểu 44 x 44px.

### 9.3 Biểu mẫu

- Mỗi ô nhập có nhãn hiển thị gắn bằng `htmlFor`. Không dùng `placeholder` thay cho nhãn.
- Kết quả gửi biểu mẫu (thành công hoặc lỗi) phải được đọc bởi trình đọc màn hình qua `role="status"` hoặc `role="alert"`.

### 9.4 Hình ảnh

- Ảnh có nội dung phải có `alt` mô tả bằng tiếng Việt. Ảnh trang trí dùng `alt=""`.
- Ảnh ngoài màn hình đầu tiên dùng `loading="lazy" decoding="async"` và khai báo kích thước hoặc tỉ lệ khung để trang không bị xô lệch khi ảnh tải xong.
- Ảnh tài nguyên mẫu luôn đi qua `resolveTemplateAssetPublicUrl` như phần mở đầu trang chủ đang làm.

### 9.5 Chuyển động

- Thời lượng chuẩn: 150-200ms cho trạng thái nút, 300-500ms cho xuất hiện khối, chuyển động dùng `ease-out`.
- Chính sách giảm chuyển động hiện tại là chủ ý của dự án: khung thiệp bọc `MotionConfig reducedMotion="never"` để máy tính Windows bật tiết kiệm pin vẫn có chuyển động. Không thay đổi chính sách này khi chưa có quyết định của chủ dự án (xem QĐ-05 trong kế hoạch).

### 9.6 Chọn chữ

- `globals.css` đang chặn chọn chữ trên nút, liên kết và nhãn. Không mở rộng việc chặn này sang đoạn văn, số tài khoản, địa chỉ, vì khách cần sao chép được.

---

## 10. Nội dung và giọng văn

### 10.1 Xưng hô

- Với khách hàng đặt thiệp (cô dâu chú rể) trên lớp nền tảng: xưng "bạn".
- Với khách mời trên thiệp: dùng tên khách được cá nhân hóa, mặc định "Quý khách".

### 10.2 Từ ngữ

Không dùng thuật ngữ kỹ thuật hoặc tên dịch vụ, tên trường dữ liệu trên giao diện, kể cả giao diện quản trị.

| Không dùng | Thay bằng |
| --- | --- |
| OpenGraph, OG, ảnh OG 1200x630 | Ảnh hiển thị khi chia sẻ liên kết (khuyến nghị 1200 x 630 điểm ảnh) |
| Supabase, Supabase Storage | Kho lưu trữ ảnh |
| slug | Đường dẫn riêng |
| template | Mẫu thiệp |
| RSVP | Xác nhận tham dự |
| layout, variant | Bố cục, kiểu trình bày |
| Đường dẫn thô dạng `/abc?template=...` | Nút "Sao chép liên kết" và "Mở thiệp", không hiển thị chuỗi đường dẫn |
| (Chỉ Hỗ Trợ Gạt Ẩn / Hiện) | Bật hoặc tắt hiển thị từng mẫu |

### 10.3 Định dạng

- Ngày: `DD/MM/YYYY` qua hàm `formatVietnamSolarDateDisplay` trong `src/utils/date-calendar.ts`. Không hiển thị dạng `2026-12-20`.
- Giờ: 24 giờ, dạng `17:30`.
- Số: dấu chấm phân cách hàng nghìn, ví dụ `30.420`.
- Tiền: `199.000 đ`.
- Chỉ số bằng 0 (lượt thích, lượt xem, lượt chia sẻ): ẩn, không hiển thị "0 thích".
- Tên gói và giá lấy từ cấu hình gói (`src/config/pricing-packages.ts` hoặc dữ liệu tải lên trang), không viết cứng tên gói trong câu văn, vì quản trị viên có thể đổi tên gói.

### 10.4 Biểu tượng

- Không dùng biểu tượng hoặc emoji trên giao diện, trừ bên trong nút (ví dụ nút thích, nút chia sẻ, nút đóng, nút mở menu).
- Danh sách tính năng dùng dấu đầu dòng chữ hoặc chấm tròn bằng CSS, không dùng biểu tượng dấu tích.

---

## 11. Quy ước bắt buộc cho lớp thiệp

Áp dụng cho `src/templates/*` và `src/components/wedding/*`.

1. Khối thiệp dùng chung chỉ lấy màu và phông qua token `--t-*` hoặc class `tBgPrimary`, `tSurface`, `tTextPrimary`, `tTextMuted`, `tAccent`, `tAccentText`, `font-headingTheme`, `font-bodyTheme`. Không dùng token `site-*` hay `brand-*` trong lớp thiệp.
2. Không thay đổi màu sắc, phông chữ, họa tiết, bố cục nghệ thuật riêng của từng mẫu.
3. Chữ mang thông tin (tên khách, ngày giờ, địa chỉ, số tài khoản, nhãn ô nhập) tối thiểu 12px; ngày giờ và số tài khoản tối thiểu 14px. Chữ trang trí thuần túy (chữ ký, họa tiết chữ) được miễn.
4. Nút và ô nhập có vòng `focus-visible` dùng `--t-ring-accent`.
5. Ô nhập trong sổ lưu bút và xác nhận tham dự có nhãn gắn `htmlFor`.
6. Hộp mừng cưới và trình xem ảnh tuân theo quy tắc hộp thoại ở mục 8.6 về focus, Escape, trả focus.
7. Ngày hiển thị qua `formatVietnamSolarDateDisplay`.
8. Phần tử cố định (nút nhạc) tôn trọng vùng an toàn cạnh dưới.
9. Giữ nguyên `MotionConfig reducedMotion="never"`.

---

## 12. Danh sách kiểm tra trước khi bàn giao mỗi thay đổi

- [ ] Không còn mã màu viết trực tiếp ở các tệp lớp nền tảng đã sửa.
- [ ] Không còn `text-[9px]`, `text-[10px]`, `text-[11px]` ở các tệp lớp nền tảng đã sửa.
- [ ] Không còn `fontFamily` viết trực tiếp ở các tệp lớp nền tảng đã sửa.
- [ ] Mọi `outline-none` đều đi kèm vòng `focus-visible`.
- [ ] Mọi nhãn có `htmlFor` hợp lệ.
- [ ] Không có biểu tượng ngoài nút, không có emoji.
- [ ] Không có thuật ngữ kỹ thuật, tên dịch vụ, đường dẫn thô trên giao diện.
- [ ] Không xóa chú thích trong mã.
- [ ] `npm run typecheck` và `npm run build` chạy thành công.
- [ ] Đã xem bằng mắt ở 375px, 768px, 1280px; không có thanh cuộn ngang ngoài ý muốn; nút không xuống dòng xấu; nút nổi không che nội dung.
- [ ] Dùng bàn phím (Tab, Shift+Tab, Enter, Escape) thao tác được toàn bộ phần đã sửa.
