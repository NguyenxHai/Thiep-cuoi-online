import {
  Be_Vietnam_Pro,
  Charm,
  Cormorant_Garamond,
  Dancing_Script,
  Fraunces,
  Lora,
  Manrope,
  Mulish,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Quicksand,
} from 'next/font/google';
import type { FontPairId } from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';

/**
 * Kho font đóng qua next/font/google hỗ trợ đầy đủ dấu tiếng Việt.
 * Chỉ cặp font mặc định của hệ thống được preload: true; các font chuyên biệt đặt preload: false
 * và chỉ được gắn class .variable vào khung thiệp khi mẫu thực sự sử dụng cặp font đó.
 */
export const manropeFont = Manrope({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
  preload: true,
});

export const playfairDisplayFont = Playfair_Display({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
  preload: true,
});

export const beVietnamProFont = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-be-vietnam',
  display: 'swap',
  preload: true,
});

export const cormorantGaramondFont = Cormorant_Garamond({
  subsets: ['vietnamese', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: true,
});

export const loraFont = Lora({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
  preload: true,
});

export const quicksandFont = Quicksand({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
  preload: false,
});

export const plusJakartaSansFont = Plus_Jakarta_Sans({
  subsets: ['vietnamese', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  preload: true,
});

export const dancingScriptFont = Dancing_Script({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dancing-script',
  display: 'swap',
  preload: false,
});

export const mulishFont = Mulish({
  subsets: ['vietnamese', 'latin'],
  weight: ['200', '300', '400', '700'],
  variable: '--font-mulish',
  display: 'swap',
  preload: false,
});

export const frauncesFont = Fraunces({
  subsets: ['vietnamese', 'latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'opsz'],
  variable: '--font-fraunces',
  display: 'swap',
  preload: true,
});

export const charmFont = Charm({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '700'],
  variable: '--font-charm',
  display: 'swap',
  preload: false,
});

/**
 * Cặp font mặc định gắn ở layout gốc (cho trang chủ, quản trị và văn bản phổ thông).
 */
export const DEFAULT_SITE_FONT_CLASSES = `${manropeFont.variable} ${plusJakartaSansFont.variable} ${cormorantGaramondFont.variable} ${frauncesFont.variable} ${playfairDisplayFont.variable} ${beVietnamProFont.variable} ${loraFont.variable}`;

const FONT_PAIR_CLASS_MAP: Record<FontPairId, string> = {
  'playfair-be-vietnam': `${playfairDisplayFont.variable} ${beVietnamProFont.variable}`,
  'cormorant-be-vietnam': `${cormorantGaramondFont.variable} ${beVietnamProFont.variable}`,
  'lora-be-vietnam': `${loraFont.variable} ${beVietnamProFont.variable}`,
  'quicksand-be-vietnam': `${quicksandFont.variable} ${beVietnamProFont.variable}`,
  'plus-jakarta-be-vietnam': `${plusJakartaSansFont.variable} ${beVietnamProFont.variable}`,
  'dancing-lora': `${dancingScriptFont.variable} ${loraFont.variable}`,
};

/**
 * Chỉ trả về đúng class .variable của cặp font được mẫu AI chọn để trình duyệt không tải thừa toàn bộ font.
 */
export function getFontPairVariableClasses(fontPair: FontPairId): string {
  return FONT_PAIR_CLASS_MAP[fontPair] ?? FONT_PAIR_CLASS_MAP['playfair-be-vietnam'];
}

/**
 * Trả về class .variable tương ứng cho các mẫu tĩnh (hỗ trợ biến thể thư pháp cho Minimalism Đỏ Đậm).
 */
export function getStaticTemplateFontVariableClasses(
  styleCategory: TemplateStyleCategory,
  layoutVariant?: string,
): string {
  if (layoutVariant === 'ngay-thanh-doi') {
    return `${quicksandFont.variable} ${dancingScriptFont.variable} ${mulishFont.variable} ${beVietnamProFont.variable}`;
  }

  if (layoutVariant === 'thiep-cuoi-110-pre') {
    return `${quicksandFont.variable} ${plusJakartaSansFont.variable} ${dancingScriptFont.variable} ${beVietnamProFont.variable}`;
  }

  if (
    layoutVariant === 'hoang-kim-ii-do' ||
    layoutVariant === 'hoang-kim-ii-tim' ||
    layoutVariant === 'ren-theu-trang' ||
    layoutVariant === 'brown-editorial' ||
    layoutVariant === 'minimalism-nau' ||
    layoutVariant === 'burgundy-editorial' ||
    layoutVariant === 'love-letter-toast' ||
    layoutVariant === 'long-phung-red' ||
    layoutVariant === 'long-phung-do' ||
    layoutVariant === 'phong-do-i-love-you' ||
    layoutVariant === 'song-hy-hong-lien' ||
    layoutVariant === 'to-duyen-xanh' ||
    layoutVariant === 'hoa-lua-nau' ||
    layoutVariant === 'anh-dao-hong' ||
    layoutVariant === 'baroque-crimson' ||
    layoutVariant === 'long-phung-green' ||
    layoutVariant === 'livestream-on-air' ||
    layoutVariant === 'vintage-collage' ||
    layoutVariant === 'crimson-double-happiness' ||
    layoutVariant === 'green-love' ||
    layoutVariant === 'hoa-moc-nau' ||
    layoutVariant === 'boho-floral-brown' ||
    layoutVariant === 'long-phung-huyen' ||
    layoutVariant === 'dragon-phoenix-black' ||
    layoutVariant === 'thiep-cuoi-44' ||
    layoutVariant === 'phong-bi-kem-hoa-cuc' ||
    layoutVariant === 'thiep-cuoi-2' ||
    layoutVariant === 'dong-co-fall-in-love' ||
    layoutVariant === 'thiep-cuoi-53' ||
    layoutVariant === 'phong-bi-xanh-duong' ||
    layoutVariant === 'thiep-cuoi-47' ||
    layoutVariant === 'xe-hoa-do-ruou' ||
    layoutVariant === 'thiep-cuoi-14' ||
    layoutVariant === 'be-kem-khung-vom' ||
    layoutVariant === 'thiep-cuoi-68' ||
    layoutVariant === 'nang-xanh-chu-vang' ||
    layoutVariant === 'royal-ivory' ||
    layoutVariant === 'navy-romance' ||
    layoutVariant === 'ruby-calla' ||
    layoutVariant === 'olive-calla' ||
    layoutVariant === 'velvet-romance' ||
    layoutVariant === 'golden-hour' ||
    layoutVariant === 'pink-love' ||
    layoutVariant === 'lotus-grace' ||
    layoutVariant === 'hong-lien' ||
    layoutVariant === 'bach-lien' ||
    layoutVariant === 'red-wine' ||
    layoutVariant === 'floral-garden' ||
    layoutVariant === 'thanh-dat' ||
    layoutVariant === 'pearl-orchid' ||
    layoutVariant === 'autumn' ||
    layoutVariant === 'viet-hoang'
  ) {
    return `${playfairDisplayFont.variable} ${cormorantGaramondFont.variable} ${loraFont.variable} ${dancingScriptFont.variable} ${beVietnamProFont.variable}`;
  }
  if (styleCategory === 'traditional') {
    return FONT_PAIR_CLASS_MAP['cormorant-be-vietnam'];
  }
  if (styleCategory === 'minimalist') {
    return FONT_PAIR_CLASS_MAP['lora-be-vietnam'];
  }
  return FONT_PAIR_CLASS_MAP['playfair-be-vietnam'];
}
