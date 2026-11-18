/**
 * Kho 12 bản nhạc cưới chuẩn: đã lược bỏ khoảng lặng đầu bài để phát ngay khi mở thiệp
 * và tối ưu dung lượng gọn nhẹ (< 600KB) giúp tải tức thì trên kết nối di động.
 */

export interface WeddingMusicTrack {
  id: string;
  title: string;
  mood: string;
  size_label: string;
  url: string;
}

export const WEDDING_MUSIC_LIBRARY: WeddingMusicTrack[] = [
  {
    id: 'wedding-melody',
    title: 'Bản tình ca ngày cưới',
    mood: 'Piano dịu dàng, mở đầu tức thì',
    size_label: '560 KB',
    url: '/assets/audio/wedding-melody.wav',
  },
  {
    id: 'beautiful-in-white',
    title: 'Beautiful In White (Piano Cover)',
    mood: 'Lãng mạn, cổ điển',
    size_label: '438 KB',
    url: '/assets/audio/beautiful-in-white.wav',
  },
  {
    id: 'a-thousand-years',
    title: 'A Thousand Years (Harp & Piano)',
    mood: 'Sâu lắng, ấm áp',
    size_label: '438 KB',
    url: '/assets/audio/a-thousand-years.wav',
  },
  {
    id: 'canon-in-d',
    title: 'Canon in D (Wedding Strings)',
    mood: 'Trang trọng lễ đường',
    size_label: '438 KB',
    url: '/assets/audio/canon-in-d.wav',
  },
  {
    id: 'perfect-waltz',
    title: 'Perfect (Soft Waltz Piano)',
    mood: 'Ngọt ngào, sâu sắc',
    size_label: '438 KB',
    url: '/assets/audio/perfect-waltz.wav',
  },
  {
    id: 'marry-you',
    title: 'Marry You (Acoustic Box)',
    mood: 'Vui tươi, rộn ràng',
    size_label: '438 KB',
    url: '/assets/audio/marry-you.wav',
  },
  {
    id: 'i-do-ballad',
    title: 'I Do (Music Box Ballad)',
    mood: 'Lời hẹn ước ngọt ngào',
    size_label: '438 KB',
    url: '/assets/audio/i-do-ballad.wav',
  },
  {
    id: 'ngay-dau-tien',
    title: 'Ngày Đầu Tiên (Acoustic Chime)',
    mood: 'Trong trẻo, hiện đại',
    size_label: '438 KB',
    url: '/assets/audio/ngay-dau-tien.wav',
  },
  {
    id: 'hon-ca-yeu',
    title: 'Hơn Cả Yêu (Warm Piano)',
    mood: 'Êm dịu, chân thành',
    size_label: '438 KB',
    url: '/assets/audio/hon-ca-yeu.wav',
  },
  {
    id: 'giai-dieu-moc-mac',
    title: 'Giai Điệu Mộc Mạc (Guitar & Bell)',
    mood: 'Nhẹ nhàng, tối giản',
    size_label: '438 KB',
    url: '/assets/audio/giai-dieu-moc-mac.wav',
  },
  {
    id: 'tram-nam-hanh-phuc',
    title: 'Trăm Năm Hạnh Phúc (Dàn Nhạc Lễ Cưới)',
    mood: 'Trang nhã, hợp phong cách truyền thống',
    size_label: '438 KB',
    url: '/assets/audio/tram-nam-hanh-phuc.wav',
  },
  {
    id: 'sunset-vows',
    title: 'Hoàng Hôn Bên Nhau (Lo-fi Piano)',
    mood: 'Thanh thoát, thư giãn',
    size_label: '438 KB',
    url: '/assets/audio/sunset-vows.wav',
  },
];

export const DEFAULT_WEDDING_MUSIC_TRACK = WEDDING_MUSIC_LIBRARY[0]!;

export function findMusicTrackByUrl(url?: string | null): WeddingMusicTrack | null {
  const normalized = url?.trim();
  if (!normalized) {
    return null;
  }
  return WEDDING_MUSIC_LIBRARY.find((track) => track.url === normalized) ?? null;
}

/**
 * Chuẩn hóa đường dẫn ảnh hoặc âm thanh an toàn (chấp nhận cả liên kết web hợp lệ lẫn đường dẫn kho nội bộ /assets/...).
 */
export function sanitizeMediaPathOrUrl(raw?: string | null): string | null {
  const val = raw?.trim();
  if (!val) {
    return null;
  }
  if (/^https?:\/\/.+/i.test(val)) {
    return val;
  }
  if (val.startsWith('/') && !val.startsWith('//') && !val.includes('..')) {
    return val;
  }
  return null;
}
