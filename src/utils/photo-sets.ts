import type { AlbumPhoto } from '@/types/wedding.types';

export type WeddingPhotoSetId = 'garden' | 'crimson' | 'drape';

export const PHOTO_SETS = {
  garden: {
    hero: '/assets/photo-sets/garden/01.webp',
    groom: '/assets/photo-sets/garden/groom.webp',
    bride: '/assets/photo-sets/garden/bride.webp',
    portraits: [
      '/assets/photo-sets/garden/01.webp',
      '/assets/photo-sets/garden/02.webp',
      '/assets/photo-sets/garden/03.webp',
      '/assets/photo-sets/garden/04.webp',
      '/assets/photo-sets/garden/05.webp',
      '/assets/photo-sets/garden/06.webp',
      '/assets/photo-sets/garden/07.webp',
    ],
    landscapes: [
      '/assets/photo-sets/garden/01-land.webp',
      '/assets/photo-sets/garden/02-land.webp',
      '/assets/photo-sets/garden/03-land.webp',
      '/assets/photo-sets/garden/04-land.webp',
      '/assets/photo-sets/garden/05-land.webp',
      '/assets/photo-sets/garden/06-land.webp',
      '/assets/photo-sets/garden/07-land.webp',
    ],
    squares: [
      '/assets/photo-sets/garden/01-sq.webp',
      '/assets/photo-sets/garden/02-sq.webp',
      '/assets/photo-sets/garden/03-sq.webp',
      '/assets/photo-sets/garden/04-sq.webp',
      '/assets/photo-sets/garden/05-sq.webp',
      '/assets/photo-sets/garden/06-sq.webp',
      '/assets/photo-sets/garden/07-sq.webp',
    ],
  },
  crimson: {
    hero: '/assets/photo-sets/crimson/01.webp',
    groom: '/assets/photo-sets/crimson/groom.webp',
    bride: '/assets/photo-sets/crimson/bride.webp',
    portraits: [
      '/assets/photo-sets/crimson/01.webp',
      '/assets/photo-sets/crimson/02.webp',
      '/assets/photo-sets/crimson/03.webp',
      '/assets/photo-sets/crimson/04.webp',
      '/assets/photo-sets/crimson/05.webp',
      '/assets/photo-sets/crimson/06.webp',
    ],
    landscapes: [
      '/assets/photo-sets/crimson/01-land.webp',
      '/assets/photo-sets/crimson/02-land.webp',
      '/assets/photo-sets/crimson/03-land.webp',
      '/assets/photo-sets/crimson/04-land.webp',
      '/assets/photo-sets/crimson/05-land.webp',
      '/assets/photo-sets/crimson/06-land.webp',
    ],
    squares: [
      '/assets/photo-sets/crimson/01-sq.webp',
      '/assets/photo-sets/crimson/02-sq.webp',
      '/assets/photo-sets/crimson/03-sq.webp',
      '/assets/photo-sets/crimson/04-sq.webp',
      '/assets/photo-sets/crimson/05-sq.webp',
      '/assets/photo-sets/crimson/06-sq.webp',
    ],
  },
  drape: {
    hero: '/assets/photo-sets/drape/01.webp',
    groom: '/assets/photo-sets/drape/groom.webp',
    bride: '/assets/photo-sets/drape/bride.webp',
    portraits: [
      '/assets/photo-sets/drape/01.webp',
      '/assets/photo-sets/drape/02.webp',
      '/assets/photo-sets/drape/03.webp',
      '/assets/photo-sets/drape/04.webp',
      '/assets/photo-sets/drape/05.webp',
      '/assets/photo-sets/drape/06.webp',
    ],
    landscapes: [
      '/assets/photo-sets/drape/01-land.webp',
      '/assets/photo-sets/drape/02-land.webp',
      '/assets/photo-sets/drape/03-land.webp',
      '/assets/photo-sets/drape/04-land.webp',
      '/assets/photo-sets/drape/05-land.webp',
      '/assets/photo-sets/drape/06-land.webp',
    ],
    squares: [
      '/assets/photo-sets/drape/01-sq.webp',
      '/assets/photo-sets/drape/02-sq.webp',
      '/assets/photo-sets/drape/03-sq.webp',
      '/assets/photo-sets/drape/04-sq.webp',
      '/assets/photo-sets/drape/05-sq.webp',
      '/assets/photo-sets/drape/06-sq.webp',
    ],
  },
} as const;

const DEFAULT_CAPTIONS = [
  'Khoảnh khắc hạnh phúc',
  'Sánh bước bên nhau',
  'Lời hứa trăm năm',
  'Ánh mắt trao nhau',
  'Chung một mái nhà',
  'Kỷ niệm ngày trọng đại',
  'Hành trình yêu thương',
];

/**
 * Tạo danh sách AlbumPhoto chuẩn từ một bộ ảnh mẫu duy nhất (tuyệt đối không trộn giữa 3 bộ).
 */
export function buildCuratedAlbumObjects(
  setId: WeddingPhotoSetId,
  options?: { includeSoloPortraits?: boolean; useLandscapes?: boolean },
): AlbumPhoto[] {
  const bundle = PHOTO_SETS[setId];
  const list: string[] = options?.useLandscapes ? [...bundle.landscapes] : [...bundle.portraits];
  if (options?.includeSoloPortraits) {
    list.push(bundle.groom, bundle.bride);
  }
  return list.map((url, idx) => ({
    order: idx + 1,
    thumb_url: url,
    full_url: url,
    caption: DEFAULT_CAPTIONS[idx % DEFAULT_CAPTIONS.length],
    type: 'gallery',
  }));
}
