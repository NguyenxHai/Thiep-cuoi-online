export interface CustomerTestimonialItem {
  id: string;
  coupleName: string;
  initials: string;
  location: string;
  weddingMonth: string;
  ratingDisplay: string;
  quote: string;
  templateName?: string;
  templateSlug?: string;
  packageName: 'Gói Cơ bản' | 'Gói Nâng cao' | 'Gói Premium';
}

export const CUSTOMER_TESTIMONIALS: CustomerTestimonialItem[] = [
  {
    id: 'rv-01',
    coupleName: 'Minh Quân & Thảo My',
    initials: 'Q & M',
    location: 'TP. Hồ Chí Minh',
    weddingMonth: 'Tháng 11/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Tụi mình thích nhất phần điền tên riêng cho từng người khách qua trang quản lý. Bạn bè mở link trên Zalo thấy câu kính mời gọi đúng tên mình ai cũng nhắn hỏi làm ở đâu mà tinh tế vậy. Gửi xong gần 200 thiệp chỉ trong một buổi tối, đỡ hẳn công chạy đi phát từng nơi.',
    templateName: 'Ruby Calla',
    templateSlug: 'ruby-calla',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-02',
    coupleName: 'Đức Anh & Khánh Linh',
    initials: 'A & L',
    location: 'Hà Nội',
    weddingMonth: 'Tháng 11/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Vợ chồng mình chọn gói Premium để gắn thêm đoạn phim pre-wedding 25 giây ở Đà Lạt vào thiệp. Lúc khách mở phong bì ra là nhạc nổi lên đúng đoạn điệp khúc rồi xem luôn thước phim nhỏ, nhiều người lớn trong nhà cũng khen ấm áp và sang trọng không kém gì thiệp in.',
    packageName: 'Gói Premium',
  },
  {
    id: 'rv-19',
    coupleName: 'Văn Tùng & Thu Trang',
    initials: 'T & T',
    location: 'Nam Định',
    weddingMonth: 'Tháng 11/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Làm thiệp đẹp nha mn ơi, lúc đầu vợ mình cứ sợ gửi link thì các bác ở quê không biết bấm kiểu gì mà tới lúc gửi xong mở lên nhìn rõ chữ to nên ai cũng xem được hết. Cơ mà lúc đầu mình gửi ảnh hơi lộn xộn nên bên shop làm lại giúp 2 lần, chờ tầm tối hôm sau mới xong chứ không liền trong ngày được, bù lại nhận link xong ưng lắm luôn, mấy đứa bạn cùng lớp còn khen nhìn sang xịn.',
    templateName: 'Royal Ivory',
    templateSlug: 'royal-ivory',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-03',
    coupleName: 'Hoàng Phúc & Ngọc Trâm',
    initials: 'P & T',
    location: 'Đà Nẵng',
    weddingMonth: 'Tháng 10/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Tiệc hai nhà ở hai tỉnh khác nhau nên tách riêng hai đường dẫn cho Nhà Trai và Nhà Gái rất tiện, không sợ khách bấm nhầm ngày giờ. Nhà hàng báo đổi sảnh sát ngày cưới hai hôm, mình nhắn nhờ bạn hỗ trợ cập nhật lại chưa đầy 15 phút đã xong.',
    templateName: 'Velvet Romance',
    templateSlug: 'velvet-romance',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-04',
    coupleName: 'Tuấn Kiệt & Hải Yến',
    initials: 'K & Y',
    location: 'Cần Thơ',
    weddingMonth: 'Tháng 10/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Nhà mình có in ít thiệp giấy để gửi tận tay ông bà họ hàng lớn tuổi ở quê, còn toàn bộ bạn bè đại học và đồng nghiệp đều gửi thiệp điện tử của Chạm Studio. Tổng chi phí nhẹ hơn dự tính rất nhiều mà ai nhận cũng xem được rõ lịch trình và bản đồ.',
    templateName: 'Long Phụng Đỏ',
    templateSlug: 'long-phung-do',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-20',
    coupleName: 'Đình Nam & Ngọc Ánh',
    initials: 'N & A',
    location: 'Bắc Ninh',
    weddingMonth: 'Tháng 10/2026',
    ratingDisplay: '4.0 / 5',
    quote:
      'Thiệp đẹp màu nâu nhẹ nhìn ngoài rất ưng mắt, giá vậy là ok rồi chứ đi in hết cả bộ thì tốn. Mình trừ 1 sao nhẹ tại hôm nhắn tin buổi trưa hỏi đổi bài nhạc nền đợi hơi lâu tầm hơn tiếng mới thấy rep, chắc bên bạn đang đông khách mùa cưới. Lúc rep lại thì đổi nhạc với sửa tên bố mẹ nhanh gọn, nói chung ổn áp nên giới thiệu cho em gái sắp cưới luôn.',
    templateName: 'Hoa Mộc Nâu',
    templateSlug: 'hoa-moc-nau',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-05',
    coupleName: 'Trung Hiếu & Phương Anh',
    initials: 'H & A',
    location: 'TP. Hồ Chí Minh',
    weddingMonth: 'Tháng 09/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Phần xác nhận tham dự cứu vợ chồng mình một bàn thua trông thấy khi chốt số mâm với bên tiệc cưới. Khách đi hay bận, đi một mình hay đi cùng gia đình đều hiện thống kê gọn gàng, đỡ cảnh sát ngày vẫn phải nhắn tin hỏi thăm từng bàn.',
    templateName: 'Navy Romance',
    templateSlug: 'navy-romance',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-06',
    coupleName: 'Quốc Bảo & Thanh Hà',
    initials: 'B & H',
    location: 'Hải Phòng',
    weddingMonth: 'Tháng 09/2026',
    ratingDisplay: '4.0 / 5',
    quote:
      'Mình khá kỹ tính khoản hiển thị trên điện thoại vì trước từng thử tự ghép thiệp miễn phí nhưng mở trong Zalo toàn bị nhảy chữ. Bên Chạm Studio làm sẵn gọn gàng sau đúng 2 ngày, mở trên cả iPhone lẫn máy Android đều sắc nét. Hơi tiếc ban đầu chọn gói Cơ bản giới hạn 10 ảnh nên lúc sau phải nhắn nâng cấp thêm.',
    templateName: 'Lotus Grace',
    templateSlug: 'lotus-grace',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-07',
    coupleName: 'Gia Huy & Bảo Ngọc',
    initials: 'H & N',
    location: 'Bình Dương',
    weddingMonth: 'Tháng 08/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Bạn bè mình nhiều người đang làm việc ở Nhật và Úc không về dự kịp, nhờ hộp mừng cưới có sẵn mã chuyển khoản với nút sao chép nhanh mà mọi người gửi lời chúc lẫn quà cưới rất gọn, không phải nhắn hỏi đi hỏi lại số tài khoản.',
    templateName: 'Olive Calla',
    templateSlug: 'olive-calla',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-21',
    coupleName: 'Quang Huy & Bích Ngọc',
    initials: 'H & N',
    location: 'Nghệ An',
    weddingMonth: 'Tháng 09/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Ổn nha, thích cái kiểu mở phong bì xong ảnh nó hiện lên nhìn hay hay. Mình không rành công nghệ lắm lúc đầu loay hoay mãi không biết cách tự gõ tên khách vô link, hỏi lại bạn tư vấn thì được gửi hướng dẫn làm thử 2 cái là hiểu ngay. Có 1 chỗ nhỏ là ảnh bìa lúc share qua Zalo cắt hơi sát đầu chú rể xong nhắn bảo shop căn lại tí là đẹp liền.',
    templateName: 'Phong Bì Xanh Rêu',
    templateSlug: 'phong-bi-xanh-reu',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-08',
    coupleName: 'Nhật Minh & Thùy Dương',
    initials: 'M & D',
    location: 'Đà Lạt',
    weddingMonth: 'Tháng 08/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Tụi mình tổ chức tiệc sân vườn ngoài trời nên rất ưng tông nắng thu dịu nhẹ của mẫu Autumn. Phần chỉ đường bản đồ gắn chuẩn tới tận cổng khu tiệc, khách ở xa lên dự cứ bấm thẳng vào thiệp là tự dẫn đường tới nơi, không ai bị lạc.',
    templateName: 'Autumn',
    templateSlug: 'autumn',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-09',
    coupleName: 'Văn Long & Hồng Nhung',
    initials: 'L & N',
    location: 'Quảng Ninh',
    weddingMonth: 'Tháng 07/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Lúc đầu chỉ định gửi thử cho nhóm bạn thân xem trước mà thấy cuốn quá nên chốt gửi luôn cho cả công ty. Ba mẹ mình thích mẫu Hồng Liên vì nét truyền thống nhưng không hề bị sến, phần đồng hồ đếm ngược nhìn hồi hộp từng ngày gần cưới.',
    templateName: 'Hồng Liên',
    templateSlug: 'hong-lien',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-10',
    coupleName: 'Thành Tín & Mai Chi',
    initials: 'T & C',
    location: 'Nha Trang',
    weddingMonth: 'Tháng 06/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Quy trình làm việc rất nhẹ đầu: tụi mình chỉ cần gửi ảnh cưới, thông tin hai gia đình và chọn bài hát yêu thích rồi đợi 2 ngày nhận liên kết hoàn chỉnh. Có nhờ chỉnh lại câu từ xưng hô một lần và đổi vị trí hai tấm ảnh bìa, bên studio sửa rất nhanh và đúng ý.',
    templateName: 'Golden Hour',
    templateSlug: 'golden-hour',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-11',
    coupleName: 'Anh Khoa & Tố Uyên',
    initials: 'K & U',
    location: 'Huế',
    weddingMonth: 'Tháng 06/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Thiệp cưới có phần sổ lưu bút giữ lại toàn bộ lời chúc của bạn bè và người thân đọc lại sau ngày cưới thấy xúc động thật sự. Vợ chồng mình giữ đường dẫn này như một cuốn nhật ký riêng để sau này mở ra xem lại kỷ niệm.',
    packageName: 'Gói Premium',
  },
  {
    id: 'rv-22',
    coupleName: 'Thanh Sơn & Mỹ Linh',
    initials: 'S & L',
    location: 'Đồng Nai',
    weddingMonth: 'Tháng 08/2026',
    ratingDisplay: '4.0 / 5',
    quote:
      'Mình đặt mẫu màu hồng này vì vợ thích, nhìn dễ thương lắm mà gửi cho bạn bè ai cũng khen thiệp chạy mượt không bị nặng máy. Trừ nhẹ một chút là kho mẫu nhiều quá lúc chọn hai vợ chồng phân vân cả tối với lại gói cơ bản chỉ để được 10 tấm hình nên phải lọc bỏ bớt mấy tấm chụp ngoại cảnh hơi tiếc. Còn lại mọi thứ ok, làm nhanh đúng hẹn.',
    templateName: 'Anh Đào Hồng',
    templateSlug: 'anh-dao-hong',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-12',
    coupleName: 'Hữu Phước & Diệu Linh',
    initials: 'P & L',
    location: 'TP. Hồ Chí Minh',
    weddingMonth: 'Tháng 05/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Điểm cộng lớn là trang thiệp sạch sẽ, không dính quảng cáo hay dòng giới thiệu rối mắt lúc mở. Nhóm bạn đồng nghiệp của mình xem thiệp rồi gửi lời chúc ngay trên trang rất rôm rả từ trước ngày đón dâu cả tuần.',
    templateName: 'Red Wine',
    templateSlug: 'red-wine',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-13',
    coupleName: 'Mạnh Cường & Quỳnh Trang',
    initials: 'C & T',
    location: 'Hà Nội',
    weddingMonth: 'Tháng 04/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Hai đứa đều bận chạy việc công ty sát ngày cưới nên không có thời gian ngồi tự kéo thả thiết kế. Giao cho Chạm Studio làm trọn gói với mức phí 199 nghìn thấy quá hợp lý so với chất lượng hình ảnh và hiệu ứng nhận lại.',
    templateName: 'Pearl Orchid',
    templateSlug: 'pearl-orchid',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-14',
    coupleName: 'Trọng Nghĩa & Lan Anh',
    initials: 'N & A',
    location: 'Vũng Tàu',
    weddingMonth: 'Tháng 03/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Nhạc nền khi chạm mở phong bì nghe rất êm, không bị giật hay to đột ngột. Mẹ vợ mình còn khen mục gợi ý màu trang phục giúp cả nhà chọn đồ dự tiệc lên ảnh chụp chung trông đồng điệu hẳn.',
    templateName: 'Floral Garden',
    templateSlug: 'floral-garden',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-15',
    coupleName: 'Xuân Bách & Kiều Oanh',
    initials: 'B & O',
    location: 'Thanh Hóa',
    weddingMonth: 'Tháng 02/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Tông trắng xám phối nơ đỏ ngoài thực tế nhìn thanh lịch hơn ảnh xem thử nhiều. Lúc mới nhận thiệp mình có hỏi cách tạo đường dẫn có tên khách trên điện thoại, bạn tư vấn hướng dẫn chi tiết từng bước nên mình làm theo vài phút là quen.',
    templateName: 'Trắng Xám Nơ Đỏ',
    templateSlug: 'trang-xam-no-do',
    packageName: 'Gói Cơ bản',
  },
  {
    id: 'rv-23',
    coupleName: 'Hoàng Việt & Minh Châu',
    initials: 'V & C',
    location: 'Thái Nguyên',
    weddingMonth: 'Tháng 07/2026',
    ratingDisplay: '4.5 / 5',
    quote:
      'Nói thật là ban đầu mình không định làm thiệp online đâu tại nghĩ nó hơi sơ sài, nhưng vợ cứ bảo làm để gửi bạn đại học ở xa cho tiện. Ai ngờ nhận bản hoàn chỉnh xong thấy đẹp thật sự á, kiểu tinh tế chứ không bị màu mè quá, phần bản đồ bấm phát ra đúng nhà hàng luôn. Hơi tiếc nhỏ xíu là giá mà có thêm mục ghi chú chỗ gửi xe riêng ở đầu trang nữa thì tiện hơn, nhưng ghi vào phần dặn dò ở dưới cũng vẫn ổn.',
    templateName: 'Bạch Liên',
    templateSlug: 'bach-lien',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-16',
    coupleName: 'Đăng Khoa & Mỹ Hạnh',
    initials: 'K & H',
    location: 'TP. Hồ Chí Minh',
    weddingMonth: 'Tháng 01/2026',
    ratingDisplay: '5.0 / 5',
    quote:
      'Mẫu đĩa than xoay theo tiếng nhạc hợp với sở thích nghe nhạc cổ điển của hai vợ chồng. Gửi qua Messenger bạn nào bấm vào cũng nán lại kéo xem hết bộ ảnh cưới rồi mới thoát ra.',
    templateName: 'Pink Love',
    templateSlug: 'pink-love',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-17',
    coupleName: 'Minh Trí & Thanh Thảo',
    initials: 'T & T',
    location: 'Biên Hòa',
    weddingMonth: 'Tháng 12/2025',
    ratingDisplay: '5.0 / 5',
    quote:
      'Sau khi đám cưới xong mấy tháng rồi mà thỉnh thoảng bạn bè vẫn vào xem lại album ảnh trong thiệp. Tính ra một lần làm mà lưu giữ kỷ niệm lâu dài, mở lại trên điện thoại vẫn mượt như ngày đầu mới gửi.',
    templateName: 'Thành Đạt',
    templateSlug: 'thanh-dat',
    packageName: 'Gói Nâng cao',
  },
  {
    id: 'rv-18',
    coupleName: 'Tấn Phát & Yến Nhi',
    initials: 'P & N',
    location: 'Quy Nhơn',
    weddingMonth: 'Tháng 11/2025',
    ratingDisplay: '5.0 / 5',
    quote:
      'Vợ chồng mình muốn phối riêng màu xanh rêu theo chủ đề rừng thông của bộ ảnh cưới và thêm video hậu trường ngắn, kết quả nhận được đúng tinh thần hai đứa mong đợi. Đội ngũ phản hồi tin nhắn rất kiên nhẫn cho đến lúc tụi mình ưng ý hoàn toàn mới thôi.',
    packageName: 'Gói Premium',
  },
];
