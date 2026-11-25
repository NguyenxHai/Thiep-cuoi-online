import { isWeddingLinkExpired } from '../config/pricing-packages.js';
import { toPublicWishDto } from '../repositories/wish.repository.js';
import { buildRenderedWeddingPayload, type RenderedWeddingPayload } from '../services/wedding-renderer.service.js';
import type { TemplateRecord } from '../types/template.types.js';
import type { PublicWeddingRecord } from '../types/wedding.types.js';
import type { PublicWishDto, WishRecord } from '../types/wish.types.js';

/**
 * Nguồn thông tin mẫu cục bộ phục vụ xem thử ngay khi chưa kết nối máy chủ lưu trữ.
 * Tuân thủ cùng cấu trúc chuẩn để hoán đổi trực tiếp sang thông tin động từ API/Supabase.
 */

export const MOCK_TEMPLATES: TemplateRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111105',
    name: 'Minimalism Đỏ Đậm - Nhung Son',
    slug: 'minimalism-burgundy-velvet',
    description:
      'Phong cách tối giản sang trọng với dấu sáp phong bì bay, hoa nổi chuyển động theo cuộn trang và Album ảnh 3D Coverflow.',
    thumbnail_url: '/assets/templates/minimalism-burgundy.svg',
    demo_url: '/phuong-huan-wedding?template=minimalism-burgundy-velvet',
    style_category: 'minimalist',
    features: ['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp'],
    default_config: {
      primary_color: '#511419',
      secondary_color: '#ECE4D8',
      background_color: '#FFF7EB',
      text_color: '#511419',
      heading_font: 'Cormorant Garamond',
      body_font: 'Lora',
      layout_variant: 'burgundy-editorial',
    },
    status: 'published',
    render_mode: 'static',
    schema_version: 1,
    config: {},
    background_path: null,
    sort_order: 1,
    view_count: 19480,
    like_count: 0,
    share_count: 1024,
    created_at: '2026-11-26T00:00:00.000Z',
    updated_at: '2026-11-26T00:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: 'Hiện Đại Thanh Lịch - Rose Gold',
    slug: 'modern-elegant-rose',
    description:
      'Phong cách biên tập tạp chí đương đại với gam màu hồng tro và kem ngà, bố cục thoáng tinh tế.',
    thumbnail_url: '/assets/weddings/phuong-huan/cover.svg',
    demo_url: '/phuong-huan-wedding?template=modern-elegant-rose',
    style_category: 'modern',
    features: ['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp'],
    default_config: {
      primary_color: '#B76E79',
      secondary_color: '#F8ECEE',
      background_color: '#FFFDFD',
      text_color: '#2D2426',
      heading_font: 'Playfair Display',
      body_font: 'Be Vietnam Pro',
      layout_variant: 'editorial',
    },
    status: 'published',
    render_mode: 'static',
    schema_version: 1,
    config: {},
    background_path: null,
    sort_order: 2,
    view_count: 24372,
    like_count: 0,
    share_count: 1248,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Truyền Thống Son Sắc - Sen Đỏ',
    slug: 'traditional-crimson-lotus',
    description:
      'Mẫu thiệp đậm nét văn hóa cưới Việt Nam với sắc đỏ son, vàng đồng và khung viền trang trọng.',
    thumbnail_url: '/assets/weddings/phuong-huan/album-04.svg',
    demo_url: '/phuong-huan-wedding?template=traditional-crimson-lotus',
    style_category: 'traditional',
    features: ['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp'],
    default_config: {
      primary_color: '#9E1B24',
      secondary_color: '#D4AF37',
      background_color: '#FFF9F2',
      text_color: '#3A1C1A',
      heading_font: 'Cormorant Garamond',
      body_font: 'Be Vietnam Pro',
      layout_variant: 'classic-framed',
    },
    status: 'published',
    render_mode: 'static',
    schema_version: 1,
    config: {},
    background_path: null,
    sort_order: 3,
    view_count: 18640,
    like_count: 0,
    share_count: 964,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: 'Tối Giản Tinh Khôi - Lụa Ngà',
    slug: 'minimalist-ivory-silk',
    description:
      'Bố cục tối giản thanh lịch tập trung vào nghệ thuật chữ và lưới ảnh cân đối trên nền lụa ngà.',
    thumbnail_url: '/assets/weddings/phuong-huan/album-03.svg',
    demo_url: '/phuong-huan-wedding?template=minimalist-ivory-silk',
    style_category: 'minimalist',
    features: ['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp'],
    default_config: {
      primary_color: '#5C635A',
      secondary_color: '#EAE7E1',
      background_color: '#FAFAF8',
      text_color: '#222522',
      heading_font: 'Lora',
      body_font: 'Be Vietnam Pro',
      layout_variant: 'clean-grid',
    },
    status: 'published',
    render_mode: 'static',
    schema_version: 1,
    config: {},
    background_path: null,
    sort_order: 4,
    view_count: 14890,
    like_count: 0,
    share_count: 782,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Chibi Ngọt Ngào - Ký Ức Đôi Mình',
    slug: 'chibi-sweet-memory',
    description:
      'Phong cách Chibi trẻ trung tươi sáng với gam màu cam san hô và kem dịu, phù hợp cặp đôi yêu thích sự ngọt ngào, gần gũi.',
    thumbnail_url: '/assets/templates/chibi-sweet-memory.svg',
    demo_url: '/phuong-huan-wedding?template=chibi-sweet-memory',
    style_category: 'chibi',
    features: ['countdown', 'album', 'love_story', 'timeline', 'map', 'music', 'bank_qr', 'rsvp'],
    default_config: {
      primary_color: '#E07A5F',
      secondary_color: '#F4F1DE',
      background_color: '#FFFDF9',
      text_color: '#3D405B',
      heading_font: 'Playfair Display',
      body_font: 'Be Vietnam Pro',
      layout_variant: 'story-cards',
    },
    status: 'published',
    render_mode: 'static',
    schema_version: 1,
    config: {},
    background_path: null,
    sort_order: 5,
    view_count: 21150,
    like_count: 0,
    share_count: 1105,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
];

export const MOCK_WEDDING_PHUONG_HUAN: PublicWeddingRecord = {
  id: '22222222-2222-4222-8222-222222222201',
  slug: 'phuong-huan-wedding',
  template_id: '11111111-1111-4111-8111-111111111101',
  package_type: 'premium',
  is_active: true,
  status: 'published',
  template_config_snapshot: null,
  groom_info: {
    full_name: 'Nguyễn Đức Huấn',
    short_name: 'Đức Huấn',
    avatar_url: '/assets/weddings/phuong-huan/groom.jpg',
    bio: 'Trưởng nam trong gia đình truyền thống tại Hà Nội, làm việc trong lĩnh vực kỹ thuật phần mềm.',
    birth_order: 'Trưởng nam',
    father_name: 'Ông Nguyễn Văn Minh',
    mother_name: 'Bà Trần Thị Lan',
    family_address: 'Số 18 Ngõ 102 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
  },
  bride_info: {
    full_name: 'Lê Minh Phương',
    short_name: 'Minh Phương',
    avatar_url: '/assets/weddings/phuong-huan/bride.jpg',
    bio: 'Ái nữ gia đình tại Ninh Bình, hiện là kiến trúc sư nội thất yêu thích thiên nhiên và nghệ thuật.',
    birth_order: 'Trưởng nữ',
    father_name: 'Ông Lê Quang Huy',
    mother_name: 'Bà Phạm Thị Hương',
    family_address: 'Số 45 Đường Tràng An, Thành phố Ninh Bình, Ninh Bình',
  },
  groom_event: {
    ceremony_name: 'Lễ Thành Hôn (Nhà Trai)',
    solar_date: '2026-12-20',
    lunar_date: 'Ngày 12 tháng 11 năm Bính Ngọ',
    time_range: '10:30 - 13:30',
    venue_name: 'Trung tâm Tiệc cưới Trống Đồng Palace - Hoàng Quốc Việt',
    address: '489 Hoàng Quốc Việt, Cổ Nhuế 1, Bắc Từ Liêm, Hà Nội',
    coordinates: { lat: 21.0468, lng: 105.7849 },
    map_url: 'https://maps.google.com/?q=21.0468,105.7849',
  },
  bride_event: {
    ceremony_name: 'Lễ Vu Quy (Nhà Gái)',
    solar_date: '2026-12-19',
    lunar_date: 'Ngày 11 tháng 11 năm Bính Ngọ',
    time_range: '09:00 - 12:30',
    venue_name: 'Nhà hàng Tiệc cưới Hoàng Sơn Peace',
    address: 'Đường Trịnh Tú, Ninh Khánh, Thành phố Ninh Bình, Ninh Bình',
    coordinates: { lat: 20.2647, lng: 105.9718 },
    map_url: 'https://maps.google.com/?q=20.2647,105.9718',
  },
  cover_image_url: '/assets/weddings/phuong-huan/cover.svg',
  og_image_url: null,
  album_urls: [
    {
      thumb_url: '/assets/weddings/phuong-huan/cover.svg',
      full_url: '/assets/weddings/phuong-huan/cover.svg',
      caption: 'Khoảnh khắc bình minh tại Đà Lạt',
      order: 1,
      type: 'gallery',
    },
    {
      thumb_url: '/assets/weddings/phuong-huan/album-02.svg',
      full_url: '/assets/weddings/phuong-huan/album-02.svg',
      caption: 'Ánh hoàng hôn trên đồi thông lộng gió',
      order: 2,
      type: 'gallery',
    },
    {
      thumb_url: '/assets/weddings/phuong-huan/album-03.svg',
      full_url: '/assets/weddings/phuong-huan/album-03.svg',
      caption: 'Lời hứa trăm năm',
      order: 3,
      type: 'gallery',
    },
    {
      thumb_url: '/assets/weddings/phuong-huan/album-04.svg',
      full_url: '/assets/weddings/phuong-huan/album-04.svg',
      caption: 'Họa tiết sen đỏ và truyền thống gia đình',
      order: 4,
      type: 'gallery',
    },
    {
      thumb_url: '/assets/weddings/phuong-huan/groom-thumb.jpg',
      full_url: '/assets/weddings/phuong-huan/groom.jpg',
      caption: 'Chú rể Đức Huấn',
      order: 5,
      type: 'gallery',
    },
    {
      thumb_url: '/assets/weddings/phuong-huan/bride-thumb.jpg',
      full_url: '/assets/weddings/phuong-huan/bride.jpg',
      caption: 'Cô dâu Minh Phương',
      order: 6,
      type: 'gallery',
    },
  ],
  music_url: '/assets/audio/wedding-melody.wav',
  music_title: 'Giai điệu Hạnh phúc (Piano Acoustic)',
  love_story: [
    {
      date: 'Tháng 09/2021',
      title: 'Lần đầu gặp gỡ',
      description: 'Gặp nhau tình cờ trong một buổi triển lãm kiến trúc và công nghệ tại Hà Nội.',
      image_url: '/assets/weddings/phuong-huan/cover.svg',
    },
    {
      date: 'Tháng 03/2022',
      title: 'Chính thức hẹn hò',
      description: 'Chuyến đi đầu tiên lên Tam Đảo đã gắn kết hai tâm hồn đồng điệu.',
      image_url: '/assets/weddings/phuong-huan/album-02.svg',
    },
    {
      date: 'Tháng 06/2026',
      title: 'Lời cầu hôn dưới ánh hoàng hôn',
      description: 'Khoảnh khắc xúc động khi cùng nhau viết tiếp chương mới mang tên gia đình.',
      image_url: '/assets/weddings/phuong-huan/album-03.svg',
    },
  ],
  timeline: [
    {
      time: '10:30',
      title: 'Đón khách và chụp ảnh lưu niệm',
      description: 'Gia đình hai bên đón tiếp người thân, bạn bè tại sảnh chính.',
      side: 'groom',
    },
    {
      time: '11:15',
      title: 'Nghi lễ Thành Hôn',
      description: 'Cô dâu chú rể tiến vào lễ đường, trao nhẫn cưới và dâng rượu tri ân song thân.',
      side: 'groom',
    },
    {
      time: '11:45',
      title: 'Khai tiệc chung vui',
      description: 'Gia đình nâng ly cảm ơn và mời quý khách dùng bữa tiệc thân mật.',
      side: 'groom',
    },
    {
      time: '12:45',
      title: 'Giao lưu văn nghệ và tung hoa cưới',
      description: 'Cùng lưu giữ những khoảnh khắc rực rỡ nhất bên bạn bè.',
      side: 'both',
    },
  ],
  bank_info: [
    {
      side: 'groom',
      bank_name: 'Vietcombank',
      account_number: '1029384756',
      account_holder: 'NGUYEN DUC HUAN',
      branch: 'Chi nhánh Thành Công',
      qr_image_url: '/assets/weddings/phuong-huan/qr-groom.svg',
    },
    {
      side: 'bride',
      bank_name: 'Techcombank',
      account_number: '19038475628391',
      account_holder: 'LE MINH PHUONG',
      branch: 'Chi nhánh Ninh Bình',
      qr_image_url: '/assets/weddings/phuong-huan/qr-bride.svg',
    },
  ],
  custom_config: {
    invitation_quote:
      'Hạnh phúc lớn nhất của chúng mình là được đón tiếp những người thân thương trong ngày trọng đại.',
    primary_color_override: null,
    countdown_target_side: 'groom',
    dresscode: {
      title: 'Trang phục gợi ý',
      note: 'Trân trọng gợi ý quý khách diện trang phục mang sắc thái nhẹ nhàng, thanh lịch để cùng lưu giữ những bức ảnh kỷ niệm hài hòa.',
      colors: [
        { name: 'Trắng ngà', hex: '#F7F3EE' },
        { name: 'Hồng tro', hex: '#C98A92' },
        { name: 'Kem be', hex: '#DFCBB8' },
        { name: 'Xanh rêu nhạt', hex: '#8D9B87' },
      ],
    },
    show_love_story: true,
    show_timeline: true,
    show_bank_info: true,
    show_rsvp: true,
    show_music: true,
    autoplay_music: false,
    show_map: true,
  },
  published_at: '2026-11-01T00:00:00.000Z',
  expires_at: null,
  created_at: '2026-11-01T00:00:00.000Z',
  updated_at: '2026-11-01T00:00:00.000Z',
};

export const MOCK_WISHES_PHUONG_HUAN: WishRecord[] = [
  {
    id: '33333333-3333-4333-8333-333333333301',
    wedding_id: MOCK_WEDDING_PHUONG_HUAN.id,
    guest_name: 'Trần Hoàng Nam',
    guest_phone: '0912345678',
    event_side: 'groom',
    message: 'Chúc hai bạn Huấn và Phương trăm năm hạnh phúc, sớm đón tin vui nhé.',
    attendance_status: 'attending',
    number_of_guests: 2,
    is_approved: true,
    created_at: '2026-11-10T09:15:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333302',
    wedding_id: MOCK_WEDDING_PHUONG_HUAN.id,
    guest_name: 'Nguyễn Thu Thảo',
    guest_phone: '0987654321',
    event_side: 'bride',
    message: 'Chúc cô dâu xinh đẹp nhất ngày hôm đó và luôn giữ mãi nụ cười rạng rỡ bên chú rể.',
    attendance_status: 'attending',
    number_of_guests: 1,
    is_approved: true,
    created_at: '2026-11-11T14:20:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333303',
    wedding_id: MOCK_WEDDING_PHUONG_HUAN.id,
    guest_name: 'Phạm Minh Tuấn',
    guest_phone: null,
    event_side: 'both',
    message:
      'Xin chúc mừng ngày trọng đại của đôi bạn trẻ. Đáng tiếc mình đang công tác xa không kịp về dự, xin gửi lời chúc mừng nồng nhiệt nhất.',
    attendance_status: 'not_attending',
    number_of_guests: 0,
    is_approved: true,
    created_at: '2026-11-12T18:05:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333304',
    wedding_id: MOCK_WEDDING_PHUONG_HUAN.id,
    guest_name: 'Vũ Ngọc Anh',
    guest_phone: '0909112233',
    event_side: 'bride',
    message:
      'Chúc mừng Phương và anh Huấn. Mình đang sắp xếp lịch công việc để về Ninh Bình chung vui cùng gia đình.',
    attendance_status: 'maybe',
    number_of_guests: 2,
    is_approved: true,
    created_at: '2026-11-15T11:30:00.000Z',
  },
];

/**
 * Lấy bộ thông tin hiển thị mẫu cục bộ theo đường dẫn đám cưới, hỗ trợ chuyển đổi mẫu thiệp xem thử.
 */
export function getMockRenderedWedding(
  slug: string,
  templateSlugOverride?: string | null,
): RenderedWeddingPayload | null {
  if (
    slug !== MOCK_WEDDING_PHUONG_HUAN.slug ||
    !MOCK_WEDDING_PHUONG_HUAN.is_active ||
    isWeddingLinkExpired(MOCK_WEDDING_PHUONG_HUAN.expires_at)
  ) {
    return null;
  }

  const matchedTemplate =
    (templateSlugOverride
      ? MOCK_TEMPLATES.find((t) => t.slug === templateSlugOverride)
      : undefined) ??
    MOCK_TEMPLATES.find((t) => t.id === MOCK_WEDDING_PHUONG_HUAN.template_id) ??
    MOCK_TEMPLATES[0];

  if (!matchedTemplate) {
    return null;
  }

  const visibleWishes = MOCK_WISHES_PHUONG_HUAN.map((wish) => toPublicWishDto(wish)).filter(
    (wish): wish is PublicWishDto => wish !== null,
  );

  return buildRenderedWeddingPayload(
    {
      ...MOCK_WEDDING_PHUONG_HUAN,
      template_id: matchedTemplate.id,
    },
    matchedTemplate,
    visibleWishes.slice(0, 20),
    {
      page: 1,
      limit: 20,
      total: visibleWishes.length,
      total_pages: Math.max(1, Math.ceil(visibleWishes.length / 20)),
      has_more: visibleWishes.length > 20,
    },
  );
}
