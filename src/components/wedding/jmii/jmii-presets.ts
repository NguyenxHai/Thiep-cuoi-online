import type { WeddingEventDetail } from '@/types/wedding.types';
import { extractStartTime, parseVietnamDateParts } from '@/utils/date-calendar';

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
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
  ],
  navy: [
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
  ],
  rubyCalla: [
    `${JMII_PHOTO_DIR}/crimson-aodai.webp`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/trad-hy.jpg`,
  ],
  oliveCalla: [
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
  ],
  velvet: [
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/crimson-aodai.webp`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
  ],
  goldenHour: [
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
  ],
  pinkLove: [
    `${JMII_PHOTO_DIR}/studio-playful.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-heart.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/editorial-couple.jpg`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
  ],
  lotusGrace: [
    `${JMII_PHOTO_DIR}/lotus-gate.webp`,
    `${JMII_PHOTO_DIR}/trad-couple-1.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-2.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-3.jpg`,
    `${JMII_PHOTO_DIR}/bach-lien-door.jpg`,
    `${JMII_PHOTO_DIR}/trad-hy.jpg`,
  ],
  hongLien: [
    `${JMII_PHOTO_DIR}/lotus-gate.webp`,
    `${JMII_PHOTO_DIR}/trad-couple-1.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-2.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-3.jpg`,
    `${JMII_PHOTO_DIR}/bach-lien-door.jpg`,
    `${JMII_PHOTO_DIR}/trad-hy.jpg`,
    `${JMII_PHOTO_DIR}/crimson-aodai.webp`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
  ],
  bachLien: [
    `${JMII_PHOTO_DIR}/bach-lien-door.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-1.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-2.jpg`,
    `${JMII_PHOTO_DIR}/trad-couple-3.jpg`,
    `${JMII_PHOTO_DIR}/lotus-gate.webp`,
    `${JMII_PHOTO_DIR}/trad-hy.jpg`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
  ],
  redWine: [
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-heart.jpg`,
    `${JMII_PHOTO_DIR}/crimson-aodai.webp`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-playful.jpg`,
  ],
  floralGarden: [
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
  ],
  thanhDat: [
    `${JMII_PHOTO_DIR}/bach-lien-door.jpg`,
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
  ],
  pearlOrchid: [
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-heart.jpg`,
  ],
  autumn: [
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
    `${JMII_PHOTO_DIR}/studio-heart.jpg`,
  ],
  vietHoang: [
    `${JMII_PHOTO_DIR}/navy-waterfall-hero.jpg`,
    `${JMII_PHOTO_DIR}/bach-lien-door.jpg`,
    `${JMII_PHOTO_DIR}/editorial-bride.jpg`,
    `${JMII_PHOTO_DIR}/editorial-groom.jpg`,
    `${JMII_PHOTO_DIR}/golden-cliff.webp`,
    `${JMII_PHOTO_DIR}/royal-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-hero.jpg`,
    `${JMII_PHOTO_DIR}/studio-close.jpg`,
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
