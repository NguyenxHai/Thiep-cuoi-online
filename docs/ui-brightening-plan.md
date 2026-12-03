# Kế hoạch làm sáng giao diện (tài liệu giao việc theo vòng)

- Người thực hiện: agy
- Người duyệt giao diện: Claude (kiểm tra trên trình duyệt sau mỗi vòng, viết nhận xét vòng sau vào mục 5)
- Ngày lập: 03/12/2026
- Mục tiêu: lớp nền tảng (trang chủ, chi tiết mẫu, trang quản lý, trang lỗi) **ưa nhìn, bắt mắt, sáng sủa hơn**, theo bảng màu "Ngà và hồng phấn" ở mục 2.
- Tài liệu đi kèm: [Quy chuẩn giao diện](design-system.md), [Kế hoạch cải thiện giao diện](ui-improvement-plan.md).

---

## 0. Cách dùng tài liệu này

1. Đọc `GEMINI.md`, `.agents/rules/code-vuong.md`, mục 1 của `docs/ui-improvement-plan.md` (quy tắc bắt buộc, vùng không được sửa, ràng buộc kỹ thuật). Các quy tắc đó vẫn áp dụng, trừ những điểm được ghi đè ở mục 1 dưới đây.
2. Mỗi lần được giao, chỉ làm **vòng mới nhất chưa có báo cáo** ở mục 4 hoặc mục 5. Không làm trước vòng sau.
3. Gặp chỗ tài liệu không nói rõ hoặc mã thực tế khác mô tả: dừng lại và ghi câu hỏi vào báo cáo, không tự đoán.

---

## 1. Ghi đè so với kế hoạch cũ

| Nội dung | Kế hoạch cũ | Áp dụng cho tài liệu này |
|---|---|---|
| QĐ-02 Tông nền trang chủ | A. Giữ nền tối | **B. Chuyển sang nền sáng.** Chủ dự án yêu cầu ngày 03/12/2026 ("ưa nhìn, bắt mắt, sáng sủa hơn"). Riêng chân trang giữ tông tối làm điểm kết trang. |
| Lưu bản (commit) | Mỗi nhiệm vụ một bản lưu | **Không commit, không push.** Để nguyên thay đổi trong thư mục làm việc, chủ dự án tự lưu sau khi duyệt. |
| Kiểm tra bản dựng | `npm run typecheck` và `npm run build` | **Chỉ chạy `npm run typecheck`.** Không chạy `npm run build` và không chạy `npm run dev`: máy đang chạy sẵn bản thử ở cổng 3000 dùng chung thư mục `.next`, chạy bản dựng sẽ làm hỏng bản thử. Người duyệt sẽ tự chạy bản dựng ở vòng cuối. |
| Ảnh trước/sau | Bắt buộc ở 3 kích thước | Không bắt buộc. Người duyệt tự kiểm tra trên trình duyệt ở 375, 768 và 1280 px. |

Phạm vi: chỉ lớp nền tảng. **Không** sửa nghệ thuật của mẫu thiệp trong `src/templates/**` (bố cục, hoa văn, bảng màu, font trang trí). Không sửa nội dung `src/config/pricing-packages.ts`.

---

## 2. Bảng màu đích "Ngà và hồng phấn"

| Vai trò | Mã màu | Giá trị RGB cho token | Ghi chú |
|---|---|---|---|
| Nền trang | `#FFFBF7` | `255 251 247` | Trắng ngà ấm |
| Nền khối xen kẽ | `#FDF2F0` | `253 242 240` | Hồng phấn rất nhạt |
| Bề mặt thẻ | `#FFFFFF` | `255 255 255` | |
| Đường viền nhạt | `#F0E4E0` | `240 228 224` | |
| Màu nhấn chính (nút, giá) | `#B83B58` | `184 59 88` | Chữ trắng trên nền này đạt 5,6:1 |
| Màu nhấn khi rê chuột | `#8C3B4A` | `140 59 74` | |
| Nền nhấn mềm | `#FCE7EC` | `252 231 236` | Nhãn, nền thẻ đang chọn |
| Chữ viết tay nhấn (tiêu đề) | `#E35B77` (`brand-500`) | | Chỉ dùng cho chữ cỡ lớn trên nền sáng |
| Chữ viết tay nhấn trên ảnh hoặc nền tối | `#FF9FB3` (`brand-300`) | | |
| Vàng champagne | `#C9A66B` | `201 166 107` | Đường kẻ trang trí, sao đánh giá, nhãn "Mới" |
| Chữ chính / chữ phụ | giữ nguyên `site-ink`, `site-muted` | | |

---

## 3. Hiện trạng đã khảo sát (mốc `002847c`)

| Mã | Vấn đề | Bằng chứng |
|---|---|---|
| SA-01 | Trang chủ bị ép tông tối dù token sáng đã có sẵn | `src/app/page.tsx`, thẻ gốc có `data-tone="dark"` |
| SA-02 | Khung đầu trang viết cứng nền tối | `DynamicShowcaseHero.tsx`, thẻ bọc ngoài `from-night-surface via-night-raised to-site-bg` |
| SA-03 | Lớp phủ đen 55 đến 84 phần trăm phủ toàn bộ dải ảnh mẫu, ảnh mẫu bị tối | `DynamicShowcaseHero.tsx`, lớp phủ `rgba(0,0,0,0.84)...` |
| SA-04 | Lớp phủ nằm **bên trong** lớp có mặt nạ mờ đáy `marquee-hero-bottom-fade`, nên khi nền trang sáng thì đáy khung lộ nền sáng, chữ trắng không đọc được | `DynamicShowcaseHero.tsx` (lớp phủ là con của thẻ có lớp `marquee-hero-bottom-fade`), `globals.css` `.marquee-hero-bottom-fade` |
| SA-05 | Bóng đổ khung ảnh màu đen 60 phần trăm, trên nền sáng trông bẩn | `globals.css` `.marquee-hero-arch-shadow` |
| SA-06 | Hai nút "Bắt đầu" khác màu: nút đầu trang dùng màu nhấn chuẩn, nút trong khung viết cứng `#FF6682` | `DynamicShowcaseHero.tsx`, nút `SmoothScrollLink` có `bg-[#FF6682] hover:bg-[#EE4C6E]` |
| SA-07 | Chữ viết tay nhấn ở tiêu đề mục mặc định `text-brand-300`, trên nền sáng quá nhạt | `src/components/ui/SectionHeading.tsx`, giá trị mặc định của `accentClassName` |
| SA-08 | Toàn bộ 10 thẻ mẫu đầu đều gắn nhãn "Hot" (chữ tiếng Anh) màu tím xanh lạc tông, vì điều kiện `sort_order <= 3` đúng với mọi mẫu | `TemplateCatalogSection.tsx`, hàm `getTemplateBadge` |
| SA-09 | Thẻ mẫu chỉ hiện tên khi rê chuột hoặc chạm; viền `border-white/10` không thấy trên nền sáng | `TemplateCatalogSection.tsx` |
| SA-10 | Các lớp màu `gold-*` đang dùng nhưng chưa khai báo trong `tailwind.config.ts`, nên không hiển thị gì | `DynamicShowcaseHero.tsx` (`ring-gold-400/40`), `TemplateCatalogSection.tsx` (`text-gold-300/80`), `SiteFooter.tsx`, `AdminPanelShell.tsx` |
| SA-11 | Bảng giá: thẻ chưa chọn bị làm mờ `opacity-90`; gạch đầu dòng mặc định màu xám; dòng "Giữ liên kết hoạt động vĩnh viễn" vừa nằm ở nhãn vừa lặp lại trong danh sách | `SelectablePricingGrid.tsx`; nội dung lặp đến từ `pricing-packages.ts` (dòng `retention_label` và một dòng trong `highlights`) |
| SA-12 | Các khối trang chủ cùng một màu nền, thiếu nhịp xen kẽ | `src/app/page.tsx` |

---

## 4. Vòng 1

### NV-S1. Bảng màu sáng "Ngà và hồng phấn"

- **Tệp**: `src/app/globals.css` (chỉ nhóm `--site-*` trong `:root`), `tailwind.config.ts`.
- **Làm**:
  1. Trong `:root` đổi: `--site-bg` thành `255 251 247`; `--site-surface-soft` thành `253 242 240`; `--site-line` thành `240 228 224`; `--site-accent` thành `184 59 88`; `--site-accent-hover` thành `140 59 74`; `--site-accent-text` thành `184 59 88`; `--site-accent-soft` thành `252 231 236`; `--site-accent-soft-text` thành `140 59 74`; `--site-focus` thành `184 59 88`. Các token `--site-*` còn lại giữ nguyên.
  2. Thêm token `--site-champagne: 201 166 107;` vào `:root` (khối tối dùng cùng giá trị) và khai báo `champagne` trong nhóm màu `site` của `tailwind.config.ts`, cùng cách viết `rgb(var(...) / <alpha-value>)` như các token khác.
  3. Khai báo thang màu `gold` trong `tailwind.config.ts`: `300: '#E2C99A'`, `400: '#C9A66B'`, `500: '#B08D57'` để các lớp `gold-*` đang có hiển thị đúng (SA-10).
- **Không làm**: không đổi khối `[data-tone='dark']` (trừ thêm `--site-champagne`), không đổi nhóm `--t-*` của lớp thiệp.
- **Nghiệm thu**: chữ trắng trên `site-accent` đạt tối thiểu 4,5:1; các trang đang dùng tông sáng (chi tiết mẫu, quản lý) đổi sang nền ngà mà không vỡ bố cục.

### NV-S2. Trang chủ chuyển sang nền sáng và làm sáng khung đầu trang

- **Tệp**: `src/app/page.tsx`, `src/components/gallery/DynamicShowcaseHero.tsx`, `src/app/globals.css` (chỉ các lớp `.marquee-hero-*`).
- **Làm**:
  1. `page.tsx`: bỏ `data-tone="dark"` ở thẻ gốc. Giữ nguyên `<SiteFooter tone="dark" />`.
  2. Thẻ bọc khung đầu trang: thay nền tối viết cứng bằng nền sáng theo token, ví dụ chuyển sắc từ `site-surface-soft` xuống `site-bg`. Quầng sáng hình tròn phía trên đổi sang hồng phấn nhạt (độ đậm khoảng 0,10 đến 0,14 của `#E35B77`).
  3. Khung dải ảnh: đổi `bg-[#F99297]/20` sang token `site-accent-soft`. Đổi bóng đổ `.marquee-hero-arch-shadow` sang bóng mềm tông rượu vang (ví dụ `rgba(140,59,74,0.18)`, độ nhòe lớn, độ lệch nhỏ) thay cho đen 60 phần trăm.
  4. Lớp phủ trên dải ảnh (SA-03, SA-04): đưa lớp phủ ra **ngoài** lớp có mặt nạ mờ đáy (là anh em cùng cấp, `absolute inset-0`), để đáy khung không lộ nền sáng. Đổi màu phủ từ đen sang tông rượu vang đậm (ví dụ `rgb(52 20 30)`), chỉ phủ đậm ở phần dưới nơi có chữ và nhạt dần lên trên, để khoảng một phần ba phía trên khung ảnh mẫu hiện rõ, không bị tối.
  5. Điều chỉnh điểm dừng chuyển sắc theo từng cỡ màn hình để toàn bộ cụm chữ (dòng thương hiệu, tiêu đề, mô tả, hai nút) luôn nằm trên nền đủ đậm: dòng mô tả chữ trắng đạt tối thiểu 4,5:1 ở 375, 768 và 1280 px.
  6. Nút "Bắt đầu" trong khung (SA-06): bỏ màu viết cứng `#FF6682`, `#EE4C6E` và bóng hồng viết cứng; dùng `buildButtonClasses({ variant: 'primary', ... })` cùng cỡ phù hợp, giữ mũi tên. Vòng focus dùng token, phần bù vòng focus phải nhìn thấy trên nền lớp phủ.
  7. Nút "Nhắn Zalo tư vấn" trong khung giữ biến thể `outline-dark` (đang nằm trên lớp phủ tối).
- **Không làm**: không đổi nội dung chữ, không đổi tốc độ hay cách chạy của dải ảnh, không thêm hiệu ứng mới.
- **Nghiệm thu**: đầu trang nền ngà sáng, tên thương hiệu và menu chữ đậm đọc rõ; ảnh mẫu ở phần trên khung sáng rõ; chữ trắng ở phần dưới đọc rõ ở cả 3 cỡ màn hình; hai nút "Bắt đầu" cùng một màu.

### NV-S3. Chữ viết tay nhấn theo tông nền

- **Tệp**: `src/components/ui/SectionHeading.tsx`.
- **Làm**: màu mặc định của `accentClassName` đổi thành `brand-500` khi nằm trên nền sáng và `brand-300` khi nằm trong vùng tông tối, ví dụ `text-brand-500 [[data-tone='dark']_&]:text-brand-300`. Các chỗ đang truyền `accentClassName` riêng giữ nguyên.
- **Nghiệm thu**: chữ "tuyển chọn" và "Đầy đủ toàn bộ tính năng" ở trang chủ đậm, rõ trên nền sáng.

### NV-S4. Thẻ mẫu trong danh mục

- **Tệp**: `src/components/gallery/TemplateCatalogSection.tsx`.
- **Làm**:
  1. Nhãn (SA-08): chỉ 3 mẫu đầu danh sách (theo thứ tự đang hiển thị) mang nhãn **"Nổi bật"**, nền `site-accent`, chữ trắng. Nhãn **"Mới"** chỉ gắn cho mẫu có `created_at` trong vòng 30 ngày gần nhất và chưa mang nhãn "Nổi bật", nền `site-champagne`, chữ đủ tương phản (chữ màu `site-ink` hoặc trắng, chọn cái đạt 4,5:1). Bỏ hẳn hai dải chuyển sắc tím xanh và hồng đỏ viết cứng. Chữ nhãn tối thiểu 12 px.
  2. Viền thẻ: `border-white/10`, `hover:border-white/25` đổi sang `border-site-line`, khi rê chuột `border-site-accent/40`. Bóng thẻ đổi sang bóng mềm tông hồng (ví dụ `0 10px 30px -12px rgba(140,59,74,0.25)`), khi rê chuột đậm hơn một chút.
  3. Thêm phần chữ **bên dưới** mỗi thẻ ảnh, luôn hiển thị: tên mẫu (1 dòng, cắt bằng dấu ba chấm nếu dài, màu `site-ink`, đậm vừa) và dòng phụ "phong cách · tông" lấy từ `parseTemplateTags` (màu `site-muted`, tối thiểu 12 px). Thẻ ảnh giữ tỉ lệ 9:16. Cả ảnh và phần chữ cùng nằm trong một liên kết như hiện tại.
  4. Lớp thông tin khi rê chuột: đổi nền `from-black/95 via-black/65 to-black/85` sang tông rượu vang nhẹ hơn (khoảng 0,55 đến 0,75), giữ chữ trắng đọc rõ. Chữ "Thiệp Cưới" dùng `text-gold-300` (sau NV-S1 đã có màu). Các chữ `text-[10px]`, `text-[11px]` trong phần đã sửa nâng lên tối thiểu 12 px.
- **Không làm**: không đổi cách chạm lần một để mở lớp thông tin trên thiết bị cảm ứng, không đổi số lượng hiển thị và nút "Xem thêm".
- **Nghiệm thu**: không còn chữ "Hot"; tối đa 3 nhãn "Nổi bật"; mỗi thẻ nhìn thấy tên mẫu mà không cần rê chuột; thẻ có viền và bóng nhìn rõ trên nền ngà.

### NV-S5. Nhịp khối trang chủ

- **Tệp**: `src/app/page.tsx`, và nếu cần thì `src/components/gallery/CustomerTestimonialsSection.tsx`, `src/components/gallery/SiteStatsCards.tsx`.
- **Làm**:
  1. Tạo nhịp xen kẽ nền: khối danh sách mẫu trên nền `site-bg`; khối cảm nhận khách hàng nằm trên dải nền `site-surface-soft` tràn hết chiều ngang màn hình; khối bảng giá trên nền `site-bg` (bỏ khung `rounded-2xl border bg-site-surface-soft` đang bao bảng giá, để bảng giá thoáng). Nội dung bên trong vẫn giữ độ rộng tối đa như hiện tại.
  2. Giữa các khối lớn thêm một đường kẻ trang trí mảnh màu champagne ở giữa (ví dụ rộng 64 px, cao 1 px, `bg-site-champagne/60`), hoặc đặt ngay trên dòng chữ nhỏ phía trên tiêu đề mục. Không dùng icon hay ký tự trang trí.
  3. Sao đánh giá trong khối cảm nhận (nếu đang có) dùng màu champagne.
- **Không làm**: không đổi thứ tự các khối, không đổi nội dung chữ, không thêm khối mới.
- **Nghiệm thu**: cuộn trang chủ thấy rõ nhịp ngà, hồng phấn, ngà; các khối không dính sát nhau; không có thanh cuộn ngang ở 375 px.

### NV-S6. Bảng giá

- **Tệp**: `src/components/gallery/SelectablePricingGrid.tsx`.
- **Làm**:
  1. Bỏ `opacity-90` ở thẻ chưa chọn; thẻ chưa chọn nền trắng, viền `site-line`, bóng mềm; thẻ đang chọn giữ vòng `site-accent` và nền chuyển sắc nhấn mềm.
  2. Gạch đầu dòng: thay chấm mặc định bằng chấm tròn nhỏ màu `brand-500` (dùng `marker:` của Tailwind hoặc phần tử chấm dựng bằng CSS, không dùng icon).
  3. Khi hiển thị danh sách `highlights`, bỏ dòng trùng hoàn toàn với `retention_label` của chính gói đó (lọc khi hiển thị, không sửa tệp cấu hình).
  4. Nhãn "Kèm 1 video dưới 30s" đổi thành "Kèm 1 video dưới 30 giây".
- **Không làm**: không đổi giá, tên gói, nhãn nút, hành vi chọn gói.
- **Nghiệm thu**: ba thẻ cùng độ sáng, không còn dòng lặp, chấm đầu dòng màu hồng.

### NV-S7. Điện thoại: đầu trang và nút Zalo nổi

- **Tệp**: `src/components/gallery/DynamicShowcaseHero.tsx`, `src/components/gallery/SiteFooter.tsx`, `src/components/shared/ZaloConsultButton.tsx` (chỉ biến thể `floating`).
- **Làm**:
  1. Ở dưới 640 px, tên thương hiệu đầu trang chỉ hiện "Chạm Studio" (phần trước dấu gạch ngang của `SITE_CONTACT_INFO.brandName`, tách khi hiển thị, không sửa tệp cấu hình); từ 640 px trở lên hiện đầy đủ như cũ.
  2. Nút Zalo nổi ở dưới 640 px nhỏ gọn hơn (ví dụ chỉ hiện chữ "Zalo" hoặc thu nhỏ khoảng 20 phần trăm), vẫn đạt vùng bấm tối thiểu 44 x 44 px; không che nút "Xem thêm" và các nút cuối thẻ bảng giá khi cuộn tới.
- **Nghiệm thu**: ở 375 px tên thương hiệu nằm trên một dòng, không bị cắt; nút Zalo nổi không che nội dung bấm được.

---

## 5. Các vòng tiếp theo

Người duyệt sẽ ghi thêm "Vòng 2", "Vòng 3"... vào cuối mục này sau mỗi lần kiểm tra.

### Vòng 2

Kết quả duyệt Vòng 1: đạt. Trang chủ đã sáng, màu champagne và gold hiện đúng, không có thanh cuộn ngang ở 375, 768 và 1280 px. Các điểm dưới đây là phần còn lại. Mục 1 (giới hạn phạm vi, không commit, chỉ chạy `npm run typecheck`) vẫn áp dụng.

#### NV-S8. Chữ trên khung ảnh đầu trang phải đọc rõ ở máy tính và máy tính bảng

- **Tệp**: `src/components/gallery/DynamicShowcaseHero.tsx`.
- **Hiện trạng**: ở 1280 px, cụm chữ bắt đầu ở khoảng 30 đến 40 phần trăm chiều cao khung, nơi lớp phủ chỉ còn độ đậm khoảng 0,15 đến 0,6. Dòng nhỏ "CHẠM STUDIO - THIỆP CƯỚI ONLINE" màu trắng nằm đè lên váy cưới trắng nên gần như không đọc được; chữ viết tay "trọn vẹn" (`brand-300`) bị nhạt trên nền ảnh sáng.
- **Làm**:
  1. Thêm một lớp phủ phụ hình elip mềm nằm sau cụm chữ (đặt trong khối chữ có `data-tone="dark"` hoặc ngay trước nó, `aria-hidden`, `pointer-events-none`), tâm ở giữa cụm chữ, màu rượu vang `rgba(52,20,30,…)` đậm khoảng 0,5 ở tâm và nhạt dần về 0 ở mép, ví dụ `radial-gradient(ellipse_at_center, rgba(52,20,30,0.5) 0%, rgba(52,20,30,0.28) 45%, transparent 72%)`. Không tăng độ đậm của lớp phủ chuyển sắc hiện có ở một phần ba trên khung.
  2. Dòng nhỏ phía trên tiêu đề: bỏ tên thương hiệu đầy đủ (đã có ở thanh đầu trang) và thay bằng chữ "Thiệp cưới online" đặt trong một viên nhãn tròn: nền `rgba(52,20,30,0.45)`, `backdrop-blur-sm`, viền mảnh `ring-1 ring-white/15`, đệm khoảng `px-3 py-1`, chữ trắng, tối thiểu 12 px.
  3. Tiêu đề `h1` và chữ "trọn vẹn": thêm bóng chữ mềm, ví dụ `[text-shadow:0_2px_14px_rgba(40,12,22,0.55)]`. Chữ "trọn vẹn" giữ font viết tay, đổi màu sang hồng sáng hơn để nổi trên nền tối, ví dụ `#FFC2CF` (thêm vào `brand` trong `tailwind.config.ts` dưới tên `brand-200` nếu cần).
- **Không làm**: không đổi nội dung tiêu đề, mô tả, nút; không đổi chiều cao khung; không đổi lớp phủ ở dưới 640 px trừ khi cần cho mục 1.
- **Nghiệm thu**: ở 1280 x 800 và 768 x 1024, viên nhãn, "Trao lời mời", "trọn vẹn" đọc rõ dù ảnh phía sau là váy trắng; khuôn mặt trong hàng ảnh trên cùng vẫn sáng rõ.

#### NV-S9. Thanh đầu trang ở khổ máy tính bảng (768 đến 1023 px)

- **Tệp**: `src/components/gallery/DynamicShowcaseHero.tsx`, `src/components/gallery/MobileNavMenu.tsx`.
- **Hiện trạng**: ở 768 px, tên thương hiệu bị cắt thành "Chạm Studio - Thiệp Cướ…" và bốn mục menu rớt xuống hai dòng ("Mẫu / thiệp", "Xem thiệp / thực tế"...).
- **Làm**:
  1. Thanh menu ngang chỉ hiện từ 1024 px (`hidden lg:flex` thay cho `md:flex`); nút menu thu gọn hiện ở dưới 1024 px (`lg:hidden` thay cho `md:hidden`).
  2. Tên thương hiệu đầy đủ chỉ hiện từ 1024 px; dưới 1024 px hiện tên ngắn "Chạm Studio".
  3. Các mục menu thêm `whitespace-nowrap`.
- **Nghiệm thu**: ở 768 px thanh đầu trang một hàng gọn: logo, "Chạm Studio", nút "Bắt đầu", nút menu; ở 1280 px giữ như hiện tại.

#### NV-S10. Thẻ mẫu trong danh mục: nhãn "Mới" và phần chữ dưới thẻ

- **Tệp**: `src/components/gallery/TemplateCatalogSection.tsx`.
- **Hiện trạng**: 7 trên 10 thẻ đầu mang nhãn "Mới" nên nhãn mất ý nghĩa (dữ liệu mẫu có cùng `created_at`). Phần chữ dưới thẻ lặp tên: dòng trên "Royal Ivory - Hoàng Gia…" bị cắt, dòng dưới lại là "Royal Ivory · Hoàng Gia Ngà".
- **Làm**:
  1. Nhãn "Mới" tối đa **2** thẻ trên toàn danh sách: trong các mẫu không thuộc 3 mẫu "Nổi bật" và có `created_at` trong 30 ngày, lấy 2 mẫu có `created_at` mới nhất (bằng nhau thì lấy theo thứ tự đang hiển thị). Tính một lần cho cả danh sách `templates` (ví dụ bằng `useMemo`), không tính theo từng lượt "Xem thêm".
  2. Phần chữ dưới thẻ: tách `template.name` theo `" - "`.
     - Dòng tên: phần trước dấu gạch (ví dụ "Royal Ivory"); nếu tên không có dấu gạch thì dùng nguyên tên.
     - Dòng phụ: phần sau dấu gạch, rồi " · ", rồi nhãn phong cách tiếng Việt từ `STYLE_CATEGORY_LABELS` (ví dụ "Hoàng Gia Ngà · Hiện đại"); nếu tên không có dấu gạch thì chỉ hiện nhãn phong cách.
     - Hai dòng vẫn cắt bằng dấu ba chấm nếu dài. Thuộc tính `aria-label` và `alt` của thẻ vẫn dùng tên đầy đủ.
  3. Lớp thông tin khi rê chuột giữ nguyên.
- **Nghiệm thu**: 10 thẻ đầu có đúng 3 "Nổi bật" và tối đa 2 "Mới"; ở 375 px dòng tên đọc trọn (ví dụ "Royal Ivory", "Navy Romance") và không còn chữ lặp giữa hai dòng.

#### NV-S11. Khối thống kê gọn hơn trên điện thoại

- **Tệp**: `src/components/gallery/SiteStatsCards.tsx`.
- **Hiện trạng**: dưới 640 px, ba thẻ thống kê xếp dọc, mỗi thẻ cao khoảng 200 px, chiếm gần một màn hình trước khi tới danh sách mẫu.
- **Làm**: dưới 640 px gom thành **một** khung nền trắng, viền `site-line`, chia 3 cột bằng đường kẻ dọc mảnh `site-line`; mỗi cột gồm con số (khoảng 22 đến 24 px, màu nhấn như hiện tại) và tiêu đề ngắn (12 đến 13 px, tối đa 2 dòng), ẩn dòng mô tả dài. Từ 640 px trở lên giữ nguyên ba thẻ như hiện tại.
- **Không làm**: không đổi nội dung chữ, không đổi logic đếm lượt truy cập.
- **Nghiệm thu**: ở 375 px khối thống kê cao không quá khoảng 120 px, ba con số nằm trên cùng một hàng.

#### NV-S12. Chân trang: liên kết Facebook

- **Tệp**: `src/config/site-contact.ts`, `src/components/gallery/SiteFooter.tsx`.
- **Hiện trạng**: dòng "Fanpage" hiện nguyên đường dẫn `facebook.com/profile.php?id=…` và bị ngắt giữa dãy số ở cả 375 px và 1280 px.
- **Làm**: đổi `facebookLabel` thành "Chạm Studio trên Facebook"; bỏ `break-all` ở liên kết này. Giữ nguyên `facebookHref`.
- **Nghiệm thu**: dòng Fanpage nằm gọn, không còn dãy số dài.

#### NV-S13. Trang chi tiết mẫu (`/templates/[slug]`)

- **Tệp**: `src/app/templates/[slug]/page.tsx`, `src/components/gallery/TemplateLivePreview.tsx`, `src/components/ui/PhoneFrame.tsx` (chỉ nếu cần cho mục 3).
- **Hiện trạng**:
  - Tên mẫu và đoạn mô tả hiện hai lần liên tiếp: một lần ở tiêu đề trang, một lần nữa trong thẻ bên trái ngay dưới "Xem thử thiệp".
  - Trang không có logo hay tên thương hiệu, chỉ có nút "Quay lại danh mục mẫu thiệp", nên không đồng bộ với trang chủ.
  - Khi mạng chậm, lớp "Đang tải thiệp..." nhấp nháy đè lên khung điện thoại rất lâu dù thiệp bên trong đã hiện (sự kiện `onLoad` của iframe chờ tải xong toàn bộ font và ảnh).
- **Làm**:
  1. Trong thẻ của `TemplateLivePreview`, bỏ thẻ `h2` tên mẫu và đoạn mô tả (đã có ở tiêu đề trang). Giữ hàng nhãn phong cách, mã mẫu, các nút thích, xem, chia sẻ và phần còn lại.
  2. Đầu trang chi tiết: thêm một hàng mảnh gồm logo tròn 36 px và chữ "Chạm Studio" bên trái (liên kết về `/`, giống thanh đầu trang chủ), nút "Quay lại danh mục mẫu thiệp" bên phải. Dùng lại cách dựng logo đang có ở `DynamicShowcaseHero.tsx`, không tạo thành phần dùng chung mới nếu không cần.
  3. Thêm thời hạn dự phòng: sau khoảng 6 giây kể từ khi `liveDemoUrl` đổi mà iframe chưa báo `onLoad`, vẫn ẩn lớp đang tải (dọn bộ hẹn giờ khi đổi URL hoặc khi thành phần bị gỡ).
- **Không làm**: không đổi URL xem thử, không đổi hành vi ô đổi tên khách mời, không sửa gì trong `src/templates/**`.
- **Nghiệm thu**: ở 375 px và 1280 px tên mẫu chỉ xuất hiện một lần ở đầu trang; đầu trang có logo và "Chạm Studio"; lớp "Đang tải thiệp..." không còn sau tối đa khoảng 6 giây.

### Vòng 3

Kết quả duyệt Vòng 2: đạt cả 6 nhiệm vụ (NV-S8 đến NV-S13) ở 375, 768 và 1280 px. Chỉ còn hai điểm nhỏ ở thẻ mẫu trong danh mục. Mục 1 vẫn áp dụng.

#### NV-S14. Lớp thông tin khi chạm hoặc rê chuột lên thẻ mẫu

- **Tệp**: `src/components/gallery/TemplateCatalogSection.tsx`.
- **Hiện trạng**: lớp phủ vẫn lặp tên: dòng lớn "Velvet Romance - Nhung Đỏ Cổ Điển", ngay dưới lại là hai nhãn "Velvet Romance" và "Nhung Đỏ Cổ Điển" (lấy từ `parseTemplateTags`). Ở 375 px, hàng trên cùng "Chạm Studio / THIỆP CƯỚI" bị xuống hai dòng vì thẻ hẹp.
- **Làm**:
  1. Dòng lớn trong lớp phủ: dùng `cardCaption.title` (ví dụ "Velvet Romance"); ngay dưới thêm một dòng chữ nhỏ trắng mờ (`text-white/85`, 12 đến 13 px) là phần sau dấu gạch của tên (ví dụ "Nhung Đỏ Cổ Điển"), không hiện dòng này nếu tên không có dấu gạch. Có thể tách thêm một trường trong `buildCardCaption` để lấy riêng phần này.
  2. Thay hai nhãn bằng **một** nhãn duy nhất là phong cách tiếng Việt từ `STYLE_CATEGORY_LABELS` (ví dụ "Truyền thống"), giữ kiểu viên nhãn hiện có.
  3. Hàng trên cùng "Chạm Studio / Thiệp Cưới": chỉ hiện từ 640 px (`hidden sm:flex`).
  4. Nếu sau khi sửa `parseTemplateTags` không còn được dùng ở đâu, xóa hàm đó.
- **Không làm**: không đổi hành vi chạm hai lần trên thiết bị cảm ứng, không đổi nút "Xem chi tiết", không đổi phần chữ dưới thẻ ngoài mục NV-S15.
- **Nghiệm thu**: khi rê chuột hoặc chạm, lớp phủ không còn chữ nào lặp lại; ở 375 px không có dòng nào bị gãy thành hai dòng ở đỉnh lớp phủ.

#### NV-S15. Dòng phụ dưới thẻ ở điện thoại

- **Tệp**: `src/components/gallery/TemplateCatalogSection.tsx`.
- **Hiện trạng**: ở 375 px, dòng phụ bị cắt giữa nhãn phong cách, ví dụ "Hồng Ngọc Hoa Rum · Hi…", "Nhung Đỏ Cổ Điển · Truy…".
- **Làm**: dưới 640 px dòng phụ chỉ hiện phần tên tiếng Việt (ví dụ "Hồng Ngọc Hoa Rum"); phần " · Hiện đại" chỉ hiện từ 640 px (ví dụ bọc trong `<span className="hidden sm:inline">`). Với mẫu không có dấu gạch thì dòng phụ vẫn là nhãn phong cách ở mọi khổ.
- **Nghiệm thu**: ở 375 px dòng phụ của 10 thẻ đầu không còn bị cắt giữa chữ phong cách; ở 1280 px giữ như hiện tại.

### Vòng 4 — Hiệu ứng động trang chủ

Kết quả duyệt Vòng 3: đạt cả NV-S14 và NV-S15. Chủ dự án yêu cầu thêm hiệu ứng động cho trang chủ (tham khảo cảm hứng từ một trang thiệp khác, **không** sao chép). Mục 1 vẫn áp dụng.

**Quy tắc chung cho cả vòng (bắt buộc):**

- Chỉ tạo chuyển động bằng `transform` và `opacity` (riêng NV-S24 được dùng `box-shadow`). Thời gian vào màn 400 đến 700 ms, `ease-out`, không nảy mạnh.
- Mọi hiệu ứng mới phải tắt hẳn khi máy bật giảm chuyển động: dùng tiền tố `motion-safe:` của Tailwind, hoặc bọc keyframe trong `@media (prefers-reduced-motion: no-preference)`. Khi tắt, phần tử hiện thẳng ở trạng thái cuối.
- Không thêm thư viện (không framer-motion, không GSAP). Keyframe mới đặt trong `src/app/globals.css` (hoặc `tailwind.config.ts` nếu cần dùng như lớp `animate-*`). Đặt tên keyframe có tiền tố `home-` để không đụng keyframe của mẫu thiệp.
- Không làm nội dung biến mất khi chưa có JavaScript: máy chủ phải trả về HTML hiển thị đầy đủ; chỉ phía trình duyệt mới được ẩn tạm những phần **đang nằm dưới màn hình**.
- Không sửa `src/templates/**`, không sửa `src/components/wedding/**`, không đổi nội dung chữ.

#### NV-S16. Thành phần hiện dần khi cuộn tới (dùng chung)

- **Tệp**: tạo `src/components/shared/RevealOnScroll.tsx` (`'use client'`), thêm lớp CSS trong `globals.css`.
- **Làm**:
  1. Thành phần `RevealOnScroll` nhận `children`, `className`, `as` (mặc định `div`), `delayMs` (mặc định 0). Hiển thị một phần tử có `data-reveal`.
  2. Khi gắn vào trang (`useEffect`): nếu máy bật giảm chuyển động, hoặc trình duyệt không có `IntersectionObserver`, đặt `data-reveal-state="shown"` và dừng. Nếu phần tử **đang trong màn hình**, đặt ngay `"shown"` (không chạy hiệu ứng). Nếu phần tử **ở dưới màn hình**, đặt `"pending"` rồi theo dõi; khi lọt vào màn hình (ngưỡng khoảng 15%, `rootMargin` đáy âm khoảng 8%) thì đặt `"shown"` và ngừng theo dõi (chỉ chạy một lần).
  3. CSS: `[data-reveal-state='pending']` mờ hẳn và lùi xuống 16 px; `[data-reveal-state='shown']` về vị trí cũ với `transition` 600 ms `ease-out`, có trễ theo biến `--reveal-delay` (lấy từ `delayMs`).
- **Không làm**: không ẩn phần tử bằng CSS khi chưa có thuộc tính `data-reveal-state` (để HTML từ máy chủ luôn hiện đủ).
- **Nghiệm thu**: tắt JavaScript thì trang hiện đủ; cuộn chậm thì các phần bên dưới hiện dần một lần; cuộn ngược lên không chạy lại.

#### NV-S17. Áp dụng hiện dần cho các mục trang chủ

- **Tệp**: `src/app/page.tsx`, `src/components/gallery/TemplateCatalogSection.tsx`, `src/components/gallery/SelectablePricingGrid.tsx`, `src/components/gallery/CustomerTestimonialsSection.tsx`.
- **Làm**:
  1. Bọc cụm đầu mục (đường kẻ + `SectionHeading`) của "Danh sách mẫu" và "Bảng giá", và đầu mục của phần cảm nhận khách hàng, bằng `RevealOnScroll`.
  2. Thẻ mẫu thiệp: mỗi thẻ hiện dần, trễ so le theo cột: `delayMs = (vị trí trong hàng) × 70`, tối đa 280 ms. Số cột lấy theo lưới hiện có (đơn giản: `index % 2` × 70 cho điện thoại là đủ nếu khó lấy số cột; có thể dùng `index % 4`, miễn trễ không vượt 280 ms). Thẻ được nạp thêm khi bấm "Xem thêm" cũng hiện dần.
  3. Ba thẻ gói giá: hiện dần, trễ 0 / 90 / 180 ms.
  4. Thẻ cảm nhận khách hàng: hiện dần, trễ 0 / 90 / 180 ms theo vị trí.
- **Không làm**: không đổi hành vi chạm hai lần của thẻ mẫu, không đổi hiệu ứng nâng thẻ khi rê chuột (lớp `hover:-translate-y-1` phải nằm ở phần tử con bên trong, không trùng với phần tử đang chạy hiệu ứng hiện dần, để hai `transform` không đè nhau).
- **Nghiệm thu**: ở 375 px và 1280 px, khi cuộn xuống các mục hiện dần nhẹ; thẻ mẫu vẫn nâng lên khi rê chuột như cũ.

#### NV-S18. Đường kẻ champagne thành họa tiết trái tim

- **Tệp**: tạo `src/components/gallery/SectionOrnament.tsx`; dùng ở `src/app/page.tsx` (thay hai thẻ `div` đường kẻ `h-px w-16 bg-site-champagne/60` ở đầu "Danh sách mẫu" và "Bảng giá").
- **Làm**:
  1. Họa tiết gồm: đường kẻ trái, trái tim nhỏ nét vàng (SVG, khoảng 12 px, màu `gold-400`, `aria-hidden`), đường kẻ phải; tổng rộng khoảng 96 px, giữ khoảng cách dưới `mb-5`.
  2. Khi họa tiết hiện ra (nằm trong `RevealOnScroll`, dựa vào `[data-reveal-state='shown']` của phần tử cha): hai đường kẻ dài ra từ giữa (`scaleX` 0 → 1, 600 ms), trái tim lắc nhẹ hai nhịp (khoảng ±8 độ, 900 ms) rồi đứng yên.
- **Nghiệm thu**: trái tim chỉ lắc khi cuộn tới, không lắc mãi; giảm chuyển động thì đứng yên.

#### NV-S19. Khung đầu trang hiện ra có nhịp

- **Tệp**: `src/components/gallery/DynamicShowcaseHero.tsx`, `globals.css`.
- **Làm**:
  1. Nhãn "Thiệp cưới online", tiêu đề, đoạn mô tả, cụm hai nút: mờ-hiện trượt lên 12 px, lần lượt trễ 0 / 100 / 220 / 320 ms, mỗi phần 600 ms, `animation-fill-mode: both`. Chỉ dùng CSS (thành phần này đang là server component, giữ nguyên).
  2. Chữ "trọn vẹn": hiện như đang viết tay bằng `clip-path: inset(...)` quét từ trái sang phải trong khoảng 900 ms, bắt đầu sau khoảng 250 ms. Chừa lề âm ở trên, dưới, trái (ví dụ `inset(-25% 100% -25% -10%)` → `inset(-25% -10% -25% -10%)`) để nét chữ bay của font viết tay không bị cắt khi đã hiện xong.
- **Nghiệm thu**: tải lại trang thấy cụm chữ hiện theo nhịp trong khoảng 1,2 giây; nét chữ "trọn vẹn" không bị cắt; giảm chuyển động thì hiện ngay.

#### NV-S20. Vệt sáng lụa lướt qua khung vòm

- **Tệp**: `DynamicShowcaseHero.tsx`, `globals.css`.
- **Làm**: thêm một lớp `aria-hidden`, `pointer-events-none` nằm **trên dải ảnh và dưới lớp phủ rượu vang**: một dải sáng chéo (gradient trắng, đỉnh khoảng 14% độ đậm, rộng khoảng 35% khung, nghiêng khoảng 20 độ) chạy ngang từ ngoài trái sang ngoài phải bằng `transform: translateX`. Một chu kỳ 8 giây: lướt trong khoảng 2,4 giây đầu, phần còn lại đứng ngoài khung (không thấy).
- **Không làm**: không dùng video, không đổi `marquee-hero-stage::before`.
- **Nghiệm thu**: thấy vệt sáng lướt qua phần ảnh sáng ở trên khung khoảng 8 giây một lần; chữ trong khung không bị chói.

#### NV-S21. Nút tạm dừng dải thiệp và dừng hẳn khi giảm chuyển động

- **Tệp**: `DynamicShowcaseHero.tsx`, tạo thành phần khách (client) nhỏ ví dụ `src/components/gallery/HeroMarqueeMotionControl.tsx`, `globals.css`.
- **Hiện trạng**: dải thiệp tự chạy mãi; khi bật giảm chuyển động chỉ chạy chậm lại (`animation-duration: 360s`), không dừng.
- **Làm**:
  1. Khi `prefers-reduced-motion: reduce`: dừng hẳn các lớp `marquee-track-*` (`animation: none`).
  2. Thêm nút tròn nhỏ (tối thiểu 36 px vùng bấm, nền tối mờ, biểu tượng tạm dừng/chạy tiếp, `aria-label` "Tạm dừng dải thiệp" / "Chạy tiếp dải thiệp", `aria-pressed`) ở góc trên bên phải khung vòm, cách mép 12 px. Bấm thì đặt `data-motion-paused="true"` lên vùng chứa dải thiệp (CSS dừng đã có sẵn trong `globals.css`).
  3. Ẩn nút này khi bật giảm chuyển động (vì dải đã dừng).
- **Nghiệm thu**: bấm nút dải thiệp dừng, bấm lại chạy tiếp; dùng phím Tab đến được nút và thấy vòng focus.

#### NV-S22. Vệt sáng trên nút "Bắt đầu" ở khung đầu trang

- **Tệp**: `DynamicShowcaseHero.tsx`, `globals.css`.
- **Làm**: chỉ nút "Bắt đầu" lớn trong khung (không phải nút ở thanh đầu trang). Thêm một vệt sáng chéo trắng mờ lướt qua nút, chu kỳ khoảng 4,5 giây (lướt trong khoảng 1 giây đầu). Dùng một phần tử con `aria-hidden` hoặc `::after`; nút cần `relative overflow-hidden`, chữ và mũi tên nằm trên vệt sáng. Có thể dùng lại keyframe `button-shine` sẵn có nếu hợp.
- **Không làm**: không thêm hiệu ứng lặp cho bất kỳ nút nào khác trên trang.
- **Nghiệm thu**: chỉ một nút trên toàn trang có vệt sáng lặp lại; mũi tên vẫn nhích khi rê chuột.

#### NV-S23. Số thống kê đếm lên

- **Tệp**: `src/components/gallery/SiteStatsCards.tsx`.
- **Làm**: hai số "Lượt truy cập website" và "Khách đã đặt hàng" đếm từ 0 lên giá trị thật trong khoảng 1200 ms (`easeOutCubic`, dùng `requestAnimationFrame`) **khi khối thống kê lọt vào màn hình lần đầu**. Ô "Mẫu thiệp trong kho" giữ nguyên chữ.
  - Máy chủ vẫn trả về số thật. Nếu lúc gắn vào trang khối đã nằm trong màn hình, hoặc máy bật giảm chuyển động, thì **không** đếm (giữ số thật, tránh số nhảy về 0 trước mắt khách).
  - Khi số liệu được cập nhật sau lời gọi `/api/site-visit` thì hiện thẳng số mới (không đếm lại từ 0).
  - Giữ `tabular-nums` để số không xô ngang.
- **Nghiệm thu**: mở trang ở khổ thấp (ví dụ 375 × 600) rồi cuộn xuống thì thấy số đếm lên; khổ cao thấy số thật ngay.

#### NV-S24. Điểm nhấn nhỏ ở thẻ mẫu và bảng giá

- **Tệp**: `TemplateCatalogSection.tsx`, `SelectablePricingGrid.tsx`, `globals.css`.
- **Làm**:
  1. Thẻ mẫu (chỉ máy có chuột, `@media (hover: hover)`): khi rê chuột, một vệt sáng chéo trắng mờ (khoảng 18%) lướt qua ảnh **một lần** trong khoảng 700 ms; khi rời chuột vệt sáng quay về chỗ cũ ngay, không lướt ngược (ví dụ: `transition` chỉ đặt ở trạng thái hover). Vệt sáng nằm dưới lớp thông tin phủ và dưới nhãn.
  2. Nhãn "Nổi bật": lấp lánh ánh vàng một lần (vệt sáng chạy qua nhãn, khoảng 900 ms) khi thẻ chứa nó hiện ra (dựa vào `[data-reveal-state='shown']`), không lặp.
  3. Gói giá: khi khách bấm chọn một gói, thẻ được chọn có một vòng sáng vàng (`box-shadow` màu `gold-400`) lan ra rồi tắt, một lần, khoảng 600 ms. Không chạy khi trang vừa tải (gói chọn sẵn mặc định không nháy).
- **Nghiệm thu**: các điểm nhấn chỉ chạy một lần theo thao tác; không có thêm chuyển động lặp lại nào ngoài dải thiệp, vệt sáng lụa và nút "Bắt đầu".

#### Kết quả rà soát vòng 4

- agy làm xong NV-S16 đến NV-S24; `npm run typecheck` và `npm run build` đều qua.
- Đã kiểm ở khổ 1280 px và 375 px: chữ hero hiện lần lượt, "trọn vẹn" viết ra không bị cắt, nút tạm dừng dải thiệp đổi nhãn và dừng được chuyển động, các khối hiện dần khi cuộn, hoa văn "—♡—" hiện ở ba tiêu đề, không tràn ngang.
- Hai chỗ đã sửa thêm sau rà soát:
  - Trạng thái `shown` dùng `transform: none` thay vì `translate3d(0,0,0)` để không làm hỏng phần tử `position: fixed` nằm bên trong.
  - Tiêu đề "Cảm nhận" chuyển sang `SectionOrnament` cho đồng bộ với hai tiêu đề còn lại.
- Chưa xem trực tiếp được nhịp thời gian (số đếm lên, vòng sáng gói giá tự tắt) vì khung xem thử chạy ẩn; cần xem lại trên trình duyệt thật.

---

## 6. Mẫu báo cáo sau mỗi vòng

```
Vòng: 
Nhiệm vụ đã xong: NV-...
Tệp đã sửa: (liệt kê theo git status)
Đã làm: (tóm tắt ngắn từng nhiệm vụ, không dán mã)
npm run typecheck: đạt / lỗi (dán thông báo lỗi nếu có)
Điểm lệch so với kế hoạch: (nếu có, nêu lý do)
Câu hỏi cho người duyệt:
```
