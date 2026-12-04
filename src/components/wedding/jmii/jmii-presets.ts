import type { WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';
import { PHOTO_SETS } from '@/utils/photo-sets';

export const JMII_FONTS = {
  britishGreen: '"Jmii British Green", var(--font-cormorant), Georgia, serif',
  newYork: '"Jmii NewYork", var(--font-playfair), Georgia, serif',
  braven: '"Jmii Braven", var(--font-cormorant), Georgia, serif',
  hastegi: '"Jmii Hastegi", var(--font-cormorant), Georgia, serif',
  oranienbaum: '"Jmii Oranienbaum", var(--font-playfair), Georgia, serif',
  desirable: '"Jmii Desirable", var(--font-dancing-script), cursive',
  ecatherina: '"Jmii Ecatherina", var(--font-dancing-script), cursive',
  hoaTay: '"Jmii Hoa Tay", var(--font-dancing-script), cursive',
  thei: '"Jmii Thei", var(--font-dancing-script), cursive',
  exmouth: '"Jmii Exmouth", var(--font-dancing-script), cursive',
  beyond: '"Jmii Beyond", var(--font-dancing-script), cursive',
  arcittya: '"Jmii Arcittya", var(--font-dancing-script), cursive',
  bohemeFloral: '"Jmii Boheme Floral", var(--font-dancing-script), cursive',
  bengoda: '"Jmii Bengoda", var(--font-dancing-script), cursive',
  melinda: '"Jmii Melinda", var(--font-lora), Georgia, serif',
  ebGaramond: '"Jmii EB Garamond", var(--font-cormorant), Georgia, serif',
  lora: 'var(--font-lora), "Jmii EB Garamond", Georgia, serif',
  silenter: '"Jmii Silenter", var(--font-dancing-script), cursive',
  ergisa: '"Jmii Ergisa", var(--font-playfair), Georgia, serif',
  flavinda: '"Jmii Flavinda", var(--font-dancing-script), cursive',
  highSpirited: '"Jmii High Spirited", var(--font-dancing-script), cursive',
  rift: '"Jmii Rift", var(--font-lora), sans-serif',
  anisa: '"Jmii Anisa", var(--font-dancing-script), cursive',
  monsieur: '"Jmii Monsieur", var(--font-dancing-script), cursive',
} as const;

export const JMII_DECOR_DIR = '/templates/jmii-shared/decor';
export const JMII_NEXT6_DECOR_DIR = '/templates/jmii-next6/decor';
export const JMII_PHOTO_DIR = '/templates/jmii-shared/photos';

export const JMII_CURATED_PHOTOS = {
  royal: [
    PHOTO_SETS.drape.portraits[0],
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.bride,
    PHOTO_SETS.drape.groom,
    PHOTO_SETS.drape.portraits[2],
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[4],
  ],
  navy: [
    PHOTO_SETS.drape.portraits[4],
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[5],
    PHOTO_SETS.drape.groom,
    PHOTO_SETS.drape.bride,
    PHOTO_SETS.drape.portraits[1],
  ],
  rubyCalla: [
    PHOTO_SETS.crimson.portraits[2],
    PHOTO_SETS.crimson.portraits[0],
    PHOTO_SETS.crimson.portraits[1],
    PHOTO_SETS.crimson.bride,
    PHOTO_SETS.crimson.groom,
    PHOTO_SETS.crimson.portraits[3],
    PHOTO_SETS.crimson.portraits[4],
  ],
  oliveCalla: [
    PHOTO_SETS.garden.portraits[4],
    PHOTO_SETS.garden.portraits[0],
    PHOTO_SETS.garden.portraits[1],
    PHOTO_SETS.garden.bride,
    PHOTO_SETS.garden.groom,
    PHOTO_SETS.garden.portraits[5],
  ],
  velvet: [
    PHOTO_SETS.crimson.portraits[0],
    PHOTO_SETS.crimson.portraits[3],
    PHOTO_SETS.crimson.portraits[4],
    PHOTO_SETS.crimson.bride,
    PHOTO_SETS.crimson.groom,
    PHOTO_SETS.crimson.portraits[5],
    PHOTO_SETS.crimson.portraits[1],
  ],
  goldenHour: [
    PHOTO_SETS.drape.portraits[2],
    PHOTO_SETS.drape.portraits[0],
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[4],
    PHOTO_SETS.drape.portraits[5],
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.portraits[3],
  ],
  pinkLove: [
    PHOTO_SETS.drape.portraits[5],
    PHOTO_SETS.drape.portraits[0],
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.bride,
    PHOTO_SETS.drape.groom,
    PHOTO_SETS.drape.portraits[4],
    PHOTO_SETS.drape.portraits[2],
  ],
  lotusGrace: [
    PHOTO_SETS.garden.portraits[0],
    PHOTO_SETS.garden.portraits[2],
    PHOTO_SETS.garden.portraits[3],
    PHOTO_SETS.garden.bride,
    PHOTO_SETS.garden.groom,
    PHOTO_SETS.garden.portraits[6],
  ],
  hongLien: [
    PHOTO_SETS.crimson.portraits[3],
    PHOTO_SETS.crimson.portraits[0],
    PHOTO_SETS.crimson.portraits[1],
    PHOTO_SETS.crimson.portraits[2],
    PHOTO_SETS.crimson.portraits[4],
    PHOTO_SETS.crimson.portraits[5],
    PHOTO_SETS.crimson.portraits[0],
    PHOTO_SETS.crimson.bride,
    PHOTO_SETS.crimson.groom,
  ],
  bachLien: [
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[0],
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.portraits[2],
    PHOTO_SETS.drape.portraits[4],
    PHOTO_SETS.drape.portraits[5],
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.bride,
    PHOTO_SETS.drape.groom,
  ],
  redWine: [
    PHOTO_SETS.crimson.portraits[4],
    PHOTO_SETS.crimson.portraits[0],
    PHOTO_SETS.crimson.portraits[1],
    PHOTO_SETS.crimson.portraits[2],
    PHOTO_SETS.crimson.bride,
    PHOTO_SETS.crimson.groom,
    PHOTO_SETS.crimson.portraits[3],
    PHOTO_SETS.crimson.portraits[5],
  ],
  floralGarden: [
    PHOTO_SETS.garden.portraits[1],
    PHOTO_SETS.garden.portraits[2],
    PHOTO_SETS.garden.portraits[3],
    PHOTO_SETS.garden.portraits[4],
    PHOTO_SETS.garden.portraits[5],
    PHOTO_SETS.garden.portraits[6],
    PHOTO_SETS.garden.portraits[0],
  ],
  thanhDat: [
    PHOTO_SETS.crimson.portraits[1],
    PHOTO_SETS.crimson.portraits[3],
    PHOTO_SETS.crimson.portraits[5],
    PHOTO_SETS.crimson.bride,
    PHOTO_SETS.crimson.groom,
    PHOTO_SETS.crimson.portraits[4],
  ],
  pearlOrchid: [
    PHOTO_SETS.drape.portraits[1],
    PHOTO_SETS.drape.portraits[4],
    PHOTO_SETS.drape.bride,
    PHOTO_SETS.drape.groom,
    PHOTO_SETS.drape.portraits[2],
    PHOTO_SETS.drape.portraits[3],
    PHOTO_SETS.drape.portraits[5],
    PHOTO_SETS.drape.portraits[0],
  ],
  autumn: [
    PHOTO_SETS.garden.portraits[5],
    PHOTO_SETS.garden.portraits[0],
    PHOTO_SETS.garden.bride,
    PHOTO_SETS.garden.groom,
    PHOTO_SETS.garden.portraits[1],
    PHOTO_SETS.garden.portraits[3],
  ],
  vietHoang: [
    PHOTO_SETS.garden.portraits[6],
    PHOTO_SETS.garden.portraits[2],
    PHOTO_SETS.garden.bride,
    PHOTO_SETS.garden.groom,
    PHOTO_SETS.garden.portraits[3],
    PHOTO_SETS.garden.portraits[0],
    PHOTO_SETS.garden.portraits[1],
    PHOTO_SETS.garden.portraits[4],
  ],
} as const;

const WEEKDAYS_UPPER = [
  'CHỦ NHẬT',
  'THỨ HAI',
  'THỨ BA',
  'THỨ TƯ',
  'THỨ NĂM',
  'THỨ SÁU',
  'THỨ BẢY',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatJmiiDateDots(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
}

export function formatJmiiDatePipes(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  return `${String(day).padStart(2, '0')} | ${String(month).padStart(2, '0')} | ${year}`;
}

export function getJmiiWeekdayLabel(solarDate: string): string {
  const { year, month, day } = parseVietnamDateParts(solarDate);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return WEEKDAYS_UPPER[dow] ?? 'CHỦ NHẬT';
}

export function getJmiiMonthEnglish(solarDate: string): string {
  const { month } = parseVietnamDateParts(solarDate);
  return MONTHS_EN[month - 1] ?? 'December';
}

export function formatJmiiTimeLabel(timeRange?: string | null): string {
  const { hour, minute } = extractStartTime(timeRange);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function resolveJmiiMapUrl(event: WeddingEventDetail): string {
  if (event.map_url?.trim() && /^https?:\/\/.+/i.test(event.map_url)) {
    return event.map_url;
  }
  const dest = encodeURIComponent(
    `${event.venue_name}, ${event.address_text || event.address}`,
  );
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
}

export function getCoupleInitials(groomShort: string, brideShort: string): string {
  const firstLetter = (name: string) => {
    const clean = name.trim().split(/\s+/).pop() || name.trim() || 'H';
    return clean.charAt(0).toUpperCase();
  };
  return `${firstLetter(groomShort)} ${firstLetter(brideShort)}`;
}
