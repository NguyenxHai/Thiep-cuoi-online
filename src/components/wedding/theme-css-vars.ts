'use client';

import { createContext, createElement, useContext, type CSSProperties, type ReactNode } from 'react';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type {
  FONT_PAIR_SPECS as FontSpecsType,
  SemanticColorTokens,
} from '@/types/ai-template.types';
import {
  FONT_PAIR_SPECS,
  type AiDynamicTemplateConfig,
} from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';

export type WeddingCssVars = CSSProperties & Record<`--t-${string}`, string>;

export interface WeddingThemeContextValue {
  cssVars: WeddingCssVars;
  fontClassName: string;
}

const WeddingThemeCssVarsContext = createContext<WeddingThemeContextValue | null>(null);

export function WeddingThemeCssVarsProvider({
  cssVars,
  fontClassName = '',
  children,
}: {
  cssVars: WeddingCssVars;
  fontClassName?: string;
  children: ReactNode;
}) {
  return createElement(
    WeddingThemeCssVarsContext.Provider,
    { value: { cssVars, fontClassName } },
    children,
  );
}

export function useWeddingThemeCssVars(): WeddingCssVars | null {
  return useContext(WeddingThemeCssVarsContext)?.cssVars ?? null;
}

export function useWeddingThemeContext(): WeddingThemeContextValue | null {
  return useContext(WeddingThemeCssVarsContext);
}

function resolveFontStackFromVar(
  fontVar: string,
  fallback: string,
): string {
  return `var(${fontVar}), ${fallback}`;
}

/**
 * Chuyển mã màu Hex (#RGB hoặc #RRGGBB) sang chuỗi kênh "R G B" (cách nhau dấu cách)
 * để Tailwind v3 tính toán được độ trong suốt qua rgb(var(--t-*-rgb) / <alpha-value>).
 */
export function hexToRgbChannels(rawHex: string, fallbackRgb = '255 255 255'): string {
  const clean = rawHex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = Number.parseInt(clean[0]! + clean[0]!, 16);
    const g = Number.parseInt(clean[1]! + clean[1]!, 16);
    const b = Number.parseInt(clean[2]! + clean[2]!, 16);
    return `${r} ${g} ${b}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    return `${r} ${g} ${b}`;
  }
  return fallbackRgb;
}

/**
 * Tạo tập biến CSS màu sắc, viền và độ mờ lớp phủ từ bộ SemanticColorTokens.
 * Dùng chung cho cả quá trình dựng React ban đầu lẫn PATCH_VISUAL_VARS trực tiếp trên DOM.
 */
export function buildSemanticTokenCssVars(
  tokens: SemanticColorTokens,
): Record<`--t-${string}`, string> {
  return {
    '--t-bg-primary': tokens.bgPrimary,
    '--t-bg-primary-rgb': hexToRgbChannels(tokens.bgPrimary, '255 253 253'),
    '--t-bg-surface': tokens.bgSurface,
    '--t-bg-surface-rgb': hexToRgbChannels(tokens.bgSurface, '255 255 255'),
    '--t-text-primary': tokens.textPrimary,
    '--t-text-primary-rgb': hexToRgbChannels(tokens.textPrimary, '45 36 38'),
    '--t-text-muted': tokens.textMuted,
    '--t-text-muted-rgb': hexToRgbChannels(tokens.textMuted, '90 78 81'),
    '--t-accent': tokens.accent,
    '--t-accent-rgb': hexToRgbChannels(tokens.accent, '140 59 74'),
    '--t-accent-text': tokens.accentText,
    '--t-accent-text-rgb': hexToRgbChannels(tokens.accentText, '255 255 255'),
    '--t-accent-soft': `${tokens.accent}18`,
    '--t-border-color': `${tokens.accent}40`,
    '--t-ring-accent': tokens.accent,
    '--t-overlay-opacity': String(tokens.overlayOpacity),
    '--t-splash-backdrop': tokens.bgPrimary,
    '--t-splash-card': tokens.bgSurface,
    '--t-splash-text': tokens.textPrimary,
    '--t-splash-accent': tokens.accent,
    '--t-splash-button-bg': tokens.accent,
    '--t-splash-button-text': tokens.accentText,
    '--t-desktop-backdrop': tokens.bgPrimary,
    '--t-desktop-frame-bg': tokens.bgPrimary,
  };
}

/**
 * Tạo tập biến CSS dùng chung (--t-* và --t-*-rgb) cho toàn bộ các khối và modal.
 * - Nếu có cấu hình mẫu AI Dynamic: đọc thẳng bảng màu ngữ nghĩa & cặp phông chữ đã kiểm duyệt.
 * - Nếu là 4 mẫu code tay cũ (static): ánh xạ chính xác màu sắc, viền, bo góc và phông chữ hiện có.
 */
interface JmiiThemeSpec {
  headingFont: string;
  bgPrimary: string;
  bgSurface: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  splashBackdrop: string;
  desktopBackdrop: string;
}

const JMII_THEME_SPECS: Record<string, JmiiThemeSpec> = {
  'royal-ivory': {
    headingFont: '"Jmii British Green", var(--font-cormorant), Georgia, serif',
    bgPrimary: '#FAF7F2',
    bgSurface: '#FFFFFF',
    textPrimary: '#705628',
    textMuted: '#8B7960',
    accent: '#705628',
    accentSoft: '#F3ECE0',
    splashBackdrop: '#4A381A',
    desktopBackdrop: '#2B2214',
  },
  'navy-romance': {
    headingFont: '"Jmii Oranienbaum", var(--font-playfair), Georgia, serif',
    bgPrimary: '#F8FAFC',
    bgSurface: '#FFFFFF',
    textPrimary: '#1A3E59',
    textMuted: '#5B768C',
    accent: '#1A3E59',
    accentSoft: '#CAD6DF',
    splashBackdrop: '#0F2537',
    desktopBackdrop: '#0A1926',
  },
  'ruby-calla': {
    headingFont: '"Jmii Hoa Tay", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF7F5',
    bgSurface: '#FFFFFF',
    textPrimary: '#881D1D',
    textMuted: '#A15A5A',
    accent: '#7B1212',
    accentSoft: '#F6E5E6',
    splashBackdrop: '#4C0A0A',
    desktopBackdrop: '#2C0606',
  },
  'olive-calla': {
    headingFont: '"Jmii Ecatherina", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF8F3',
    bgSurface: '#FFFFFF',
    textPrimary: '#44621C',
    textMuted: '#7B8B60',
    accent: '#44621C',
    accentSoft: '#EAEFD9',
    splashBackdrop: '#2B3E11',
    desktopBackdrop: '#1D290C',
  },
  'velvet-romance': {
    headingFont: '"Jmii NewYork", var(--font-playfair), Georgia, serif',
    bgPrimary: '#F5F4F0',
    bgSurface: '#FFFFFF',
    textPrimary: '#520101',
    textMuted: '#8A5C5C',
    accent: '#520101',
    accentSoft: '#DCCCB8',
    splashBackdrop: '#350101',
    desktopBackdrop: '#230000',
  },
  'golden-hour': {
    headingFont: '"Jmii Hastegi", var(--font-cormorant), Georgia, serif',
    bgPrimary: '#F5F3EE',
    bgSurface: '#FFFFFF',
    textPrimary: '#594D35',
    textMuted: '#8D8062',
    accent: '#8D8062',
    accentSoft: '#EFEAE0',
    splashBackdrop: '#49402B',
    desktopBackdrop: '#2E281B',
  },
  'pink-love': {
    headingFont: '"Jmii Desirable", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF7F8',
    bgSurface: '#FFFFFF',
    textPrimary: '#5A4446',
    textMuted: '#997A7D',
    accent: '#CF9699',
    accentSoft: '#F5E9EA',
    splashBackdrop: '#7D4E52',
    desktopBackdrop: '#3D2628',
  },
  'lotus-grace': {
    headingFont: '"Jmii Ecatherina", var(--font-dancing-script), cursive',
    bgPrimary: '#F4F9FA',
    bgSurface: '#FFFFFF',
    textPrimary: '#017083',
    textMuted: '#538E9A',
    accent: '#017083',
    accentSoft: '#D9ECEF',
    splashBackdrop: '#014955',
    desktopBackdrop: '#012E36',
  },
  'hong-lien': {
    headingFont: '"Jmii Melinda", var(--font-lora), Georgia, serif',
    bgPrimary: '#FAF7F2',
    bgSurface: '#FFFFFF',
    textPrimary: '#705628',
    textMuted: '#9A8468',
    accent: '#907053',
    accentSoft: '#F2EAE0',
    splashBackdrop: '#5C4430',
    desktopBackdrop: '#332519',
  },
  'bach-lien': {
    headingFont: '"Jmii Melinda", var(--font-lora), Georgia, serif',
    bgPrimary: '#F7F8F5',
    bgSurface: '#FFFFFF',
    textPrimary: '#4E6437',
    textMuted: '#788B68',
    accent: '#587148',
    accentSoft: '#E9EFE5',
    splashBackdrop: '#36462B',
    desktopBackdrop: '#222D1B',
  },
  'red-wine': {
    headingFont: '"Jmii Ecatherina", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF8F5',
    bgSurface: '#FFFFFF',
    textPrimary: '#670202',
    textMuted: '#944848',
    accent: '#670202',
    accentSoft: '#F6E4E4',
    splashBackdrop: '#3F0101',
    desktopBackdrop: '#280101',
  },
  'floral-garden': {
    headingFont: '"Jmii Ecatherina", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF6F5',
    bgSurface: '#FFFFFF',
    textPrimary: '#840B1D',
    textMuted: '#AA5C67',
    accent: '#840B1D',
    accentSoft: '#F7E7EA',
    splashBackdrop: '#510712',
    desktopBackdrop: '#30040B',
  },
  'thanh-dat': {
    headingFont: '"Jmii Hastegi", var(--font-cormorant), Georgia, serif',
    bgPrimary: '#FAF9F6',
    bgSurface: '#FFFFFF',
    textPrimary: '#52613E',
    textMuted: '#7A8868',
    accent: '#52613E',
    accentSoft: '#EAEEE4',
    splashBackdrop: '#2F3923',
    desktopBackdrop: '#1E2516',
  },
  'pearl-orchid': {
    headingFont: '"Jmii Beyond", var(--font-dancing-script), cursive',
    bgPrimary: '#FAF9F6',
    bgSurface: '#FFFFFF',
    textPrimary: '#928362',
    textMuted: '#A89B7F',
    accent: '#928362',
    accentSoft: '#F3EFE6',
    splashBackdrop: '#544A36',
    desktopBackdrop: '#342E21',
  },
  autumn: {
    headingFont: '"Jmii Flavinda", var(--font-dancing-script), cursive',
    bgPrimary: '#FCFBF8',
    bgSurface: '#FFFFFF',
    textPrimary: '#865C24',
    textMuted: '#A58355',
    accent: '#865C24',
    accentSoft: '#F5EDE1',
    splashBackdrop: '#523815',
    desktopBackdrop: '#33220D',
  },
  'viet-hoang': {
    headingFont: '"Jmii Flavinda", var(--font-dancing-script), cursive',
    bgPrimary: '#FCFBF8',
    bgSurface: '#FFFFFF',
    textPrimary: '#0E4C05',
    textMuted: '#4C7A45',
    accent: '#0E4C05',
    accentSoft: '#E5EFE3',
    splashBackdrop: '#082E03',
    desktopBackdrop: '#051D02',
  },
};

function buildJmiiThemeCssVars(spec: JmiiThemeSpec): WeddingCssVars {
  const accentRgb = hexToRgbChannels(spec.accent, '112 86 40');
  return {
    '--t-font-heading': spec.headingFont,
    '--t-font-body': 'var(--font-lora), "Jmii EB Garamond", Georgia, serif',
    '--t-bg-primary': spec.bgPrimary,
    '--t-bg-primary-rgb': hexToRgbChannels(spec.bgPrimary, '250 247 242'),
    '--t-bg-surface': spec.bgSurface,
    '--t-bg-surface-rgb': hexToRgbChannels(spec.bgSurface, '255 255 255'),
    '--t-text-primary': spec.textPrimary,
    '--t-text-primary-rgb': hexToRgbChannels(spec.textPrimary, '112 86 40'),
    '--t-text-muted': spec.textMuted,
    '--t-text-muted-rgb': hexToRgbChannels(spec.textMuted, '139 121 96'),
    '--t-accent': spec.accent,
    '--t-accent-rgb': accentRgb,
    '--t-accent-text': '#FFFFFF',
    '--t-accent-text-rgb': '255 255 255',
    '--t-accent-soft': spec.accentSoft,
    '--t-border-color': `rgb(${accentRgb} / 0.28)`,
    '--t-border-muted': `rgb(${accentRgb} / 0.14)`,
    '--t-ring-accent': spec.accent,
    '--t-border-width': '1px',
    '--t-radius-card': '12px',
    '--t-radius-button': '9999px',
    '--t-card-shadow': `0 4px 20px rgb(${accentRgb} / 0.08)`,
    '--t-overlay-opacity': '0.25',
    '--t-splash-backdrop': spec.splashBackdrop,
    '--t-splash-card': spec.bgPrimary,
    '--t-splash-text': spec.textPrimary,
    '--t-splash-accent': spec.accent,
    '--t-splash-button-bg': spec.accent,
    '--t-splash-button-text': '#FFFFFF',
    '--t-desktop-backdrop': spec.desktopBackdrop,
    '--t-desktop-frame-bg': spec.bgPrimary,
  };
}

export function buildWeddingThemeCssVars(options: {
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  layoutVariant?: string;
  aiConfig?: AiDynamicTemplateConfig | null;
}): WeddingCssVars {
  const { theme, styleCategory = 'modern', layoutVariant, aiConfig } = options;

  if (aiConfig) {
    const fontSpec =
      FONT_PAIR_SPECS[aiConfig.fontPair] ?? FONT_PAIR_SPECS['playfair-be-vietnam'];
    const { tokens } = aiConfig;
    const isSharpFrame = styleCategory === 'traditional' || styleCategory === 'minimalist';
    const semanticVars = buildSemanticTokenCssVars(tokens);

    return {
      ...semanticVars,
      '--t-font-heading': resolveFontStackFromVar(
        fontSpec.headingFontVar,
        fontSpec.headingFallback,
      ),
      '--t-font-body': resolveFontStackFromVar(fontSpec.bodyFontVar, fontSpec.bodyFallback),
      '--t-border-muted': 'rgba(0, 0, 0, 0.12)',
      '--t-border-width': isSharpFrame ? '1px' : '1px',
      '--t-radius-card':
        styleCategory === 'traditional'
          ? '0px'
          : styleCategory === 'minimalist'
            ? '4px'
            : '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow':
        styleCategory === 'minimalist' ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.05)',
    };
  }

  if (layoutVariant === 'thiep-cuoi-110-pre') {
    return {
      '--t-font-heading': 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
      '--t-font-body': 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FAF8F5',
      '--t-bg-primary-rgb': '250 248 245',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#736652',
      '--t-text-primary-rgb': '115 102 82',
      '--t-text-muted': '#A39682',
      '--t-text-muted-rgb': '163 150 130',
      '--t-accent': '#8A7B65',
      '--t-accent-rgb': '138 123 101',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#F4EFE6',
      '--t-border-color': 'rgba(138, 123, 101, 0.25)',
      '--t-border-muted': 'rgba(138, 123, 101, 0.12)',
      '--t-ring-accent': '#8A7B65',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(138, 123, 101, 0.08)',
      '--t-overlay-opacity': '0.25',
      '--t-splash-backdrop': '#4A4033',
      '--t-splash-card': '#FAF8F5',
      '--t-splash-text': '#736652',
      '--t-splash-accent': '#8A7B65',
      '--t-splash-button-bg': '#8A7B65',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#332C24',
      '--t-desktop-frame-bg': '#FAF8F5',
    };
  }

  if (layoutVariant === 'green-love') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#F7F6F2',
      '--t-bg-primary-rgb': '247 246 242',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#2C3527',
      '--t-text-primary-rgb': '44 53 39',
      '--t-text-muted': '#6B7A63',
      '--t-text-muted-rgb': '107 122 99',
      '--t-accent': '#5B6E47',
      '--t-accent-rgb': '91 110 71',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#EEF2E8',
      '--t-border-color': 'rgba(91, 110, 71, 0.25)',
      '--t-border-muted': 'rgba(91, 110, 71, 0.12)',
      '--t-ring-accent': '#5B6E47',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(91, 110, 71, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#38472B',
      '--t-splash-card': '#5B6E47',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#C5D8B2',
      '--t-splash-button-bg': '#5B6E47',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#242F1C',
      '--t-desktop-frame-bg': '#F7F6F2',
    };
  }

  if (layoutVariant === 'hoa-moc-nau' || layoutVariant === 'boho-floral-brown') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), Georgia, serif',
      '--t-bg-primary': '#FFFAF7',
      '--t-bg-primary-rgb': '255 250 247',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#4A2816',
      '--t-text-primary-rgb': '74 40 22',
      '--t-text-muted': '#846758',
      '--t-text-muted-rgb': '132 103 88',
      '--t-accent': '#A9553D',
      '--t-accent-rgb': '169 85 61',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FCF0E7',
      '--t-border-color': 'rgba(169, 85, 61, 0.25)',
      '--t-border-muted': 'rgba(169, 85, 61, 0.12)',
      '--t-ring-accent': '#A9553D',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(74, 40, 22, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#381E10',
      '--t-splash-card': '#FCF0E7',
      '--t-splash-text': '#4A2816',
      '--t-splash-accent': '#A9553D',
      '--t-splash-button-bg': '#4A2816',
      '--t-splash-button-text': '#FFFAF7',
      '--t-desktop-backdrop': '#2E160C',
      '--t-desktop-frame-bg': '#FFFAF7',
    };
  }

  if (layoutVariant === 'long-phung-huyen' || layoutVariant === 'dragon-phoenix-black') {
    return {
      '--t-font-heading': 'var(--font-cormorant), var(--font-playfair), Georgia, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#050505',
      '--t-bg-primary-rgb': '5 5 5',
      '--t-bg-surface': '#0D0D0D',
      '--t-bg-surface-rgb': '13 13 13',
      '--t-text-primary': '#FFC662',
      '--t-text-primary-rgb': '255 198 98',
      '--t-text-muted': '#E2C799',
      '--t-text-muted-rgb': '226 199 153',
      '--t-accent': '#FFC662',
      '--t-accent-rgb': '255 198 98',
      '--t-accent-text': '#140D02',
      '--t-accent-text-rgb': '20 13 2',
      '--t-accent-soft': '#1A1712',
      '--t-border-color': 'rgba(255, 198, 98, 0.35)',
      '--t-border-muted': 'rgba(255, 198, 98, 0.15)',
      '--t-ring-accent': '#FFC662',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 30px rgba(0, 0, 0, 0.9)',
      '--t-overlay-opacity': '0.45',
      '--t-splash-backdrop': '#000000',
      '--t-splash-card': '#0F0F0F',
      '--t-splash-text': '#FFC662',
      '--t-splash-accent': '#FFC662',
      '--t-splash-button-bg': '#FFC662',
      '--t-splash-button-text': '#140D02',
      '--t-desktop-backdrop': '#030303',
      '--t-desktop-frame-bg': '#080808',
    };
  }

  if (layoutVariant === 'thiep-cuoi-44' || layoutVariant === 'phong-bi-kem-hoa-cuc') {
    return {
      '--t-font-heading': 'var(--font-playfair), Georgia, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#F8F5EE',
      '--t-bg-primary-rgb': '248 245 238',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#3C3630',
      '--t-text-primary-rgb': '60 54 48',
      '--t-text-muted': '#7E7468',
      '--t-text-muted-rgb': '126 116 104',
      '--t-accent': '#B89B72',
      '--t-accent-rgb': '184 155 114',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#F1ECE1',
      '--t-border-color': 'rgba(184, 155, 114, 0.28)',
      '--t-border-muted': 'rgba(184, 155, 114, 0.14)',
      '--t-ring-accent': '#B89B72',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(60, 54, 48, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#302B26',
      '--t-splash-card': '#F8F5EE',
      '--t-splash-text': '#3C3630',
      '--t-splash-accent': '#B89B72',
      '--t-splash-button-bg': '#3C3630',
      '--t-splash-button-text': '#F8F5EE',
      '--t-desktop-backdrop': '#26221D',
      '--t-desktop-frame-bg': '#F8F5EE',
    };
  }

  if (layoutVariant === 'thiep-cuoi-68' || layoutVariant === 'nang-xanh-chu-vang') {
    return {
      '--t-font-heading': 'var(--font-playfair), var(--font-cormorant), Georgia, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#F0F7F9',
      '--t-bg-primary-rgb': '240 247 249',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#14373E',
      '--t-text-primary-rgb': '20 55 62',
      '--t-text-muted': '#456B73',
      '--t-text-muted-rgb': '69 107 115',
      '--t-accent': '#D4AF37',
      '--t-accent-rgb': '212 175 55',
      '--t-accent-text': '#14373E',
      '--t-accent-text-rgb': '20 55 62',
      '--t-accent-soft': '#E0F1F4',
      '--t-border-color': 'rgba(212, 175, 55, 0.3)',
      '--t-border-muted': 'rgba(212, 175, 55, 0.15)',
      '--t-ring-accent': '#D4AF37',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(20, 55, 62, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#0D242B',
      '--t-splash-card': '#F0F7F9',
      '--t-splash-text': '#14373E',
      '--t-splash-accent': '#D4AF37',
      '--t-splash-button-bg': '#D4AF37',
      '--t-splash-button-text': '#14373E',
      '--t-desktop-backdrop': '#0A1C22',
      '--t-desktop-frame-bg': '#F0F7F9',
    };
  }

  const jmiiSpec = layoutVariant ? JMII_THEME_SPECS[layoutVariant] : undefined;
  if (jmiiSpec) {
    return buildJmiiThemeCssVars(jmiiSpec);
  }

  if (layoutVariant === 'thiep-cuoi-14' || layoutVariant === 'be-kem-khung-vom') {
    return {
      '--t-font-heading': 'var(--font-playfair), var(--font-cormorant), Georgia, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FAF6F0',
      '--t-bg-primary-rgb': '250 246 240',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#3D2E26',
      '--t-text-primary-rgb': '61 46 38',
      '--t-text-muted': '#8A6D5D',
      '--t-text-muted-rgb': '138 109 93',
      '--t-accent': '#C5A880',
      '--t-accent-rgb': '197 168 128',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#F5EFE6',
      '--t-border-color': 'rgba(197, 168, 128, 0.25)',
      '--t-border-muted': 'rgba(197, 168, 128, 0.12)',
      '--t-ring-accent': '#C5A880',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(61, 46, 38, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#2B221B',
      '--t-splash-card': '#FAF6F0',
      '--t-splash-text': '#3D2E26',
      '--t-splash-accent': '#C5A880',
      '--t-splash-button-bg': '#C5A880',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#231A14',
      '--t-desktop-frame-bg': '#FAF6F0',
    };
  }

  if (layoutVariant === 'thiep-cuoi-47' || layoutVariant === 'xe-hoa-do-ruou') {
    return {
      '--t-font-heading': 'var(--font-playfair), var(--font-cormorant), Georgia, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FCF6F6',
      '--t-bg-primary-rgb': '252 246 246',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#331A1A',
      '--t-text-primary-rgb': '51 26 26',
      '--t-text-muted': '#7D4E4E',
      '--t-text-muted-rgb': '125 78 78',
      '--t-accent': '#8A0D0D',
      '--t-accent-rgb': '138 13 13',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FDE8E8',
      '--t-border-color': 'rgba(138, 13, 13, 0.22)',
      '--t-border-muted': 'rgba(138, 13, 13, 0.12)',
      '--t-ring-accent': '#8A0D0D',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(51, 26, 26, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#2B0707',
      '--t-splash-card': '#FCF6F6',
      '--t-splash-text': '#331A1A',
      '--t-splash-accent': '#8A0D0D',
      '--t-splash-button-bg': '#8A0D0D',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#200505',
      '--t-desktop-frame-bg': '#FCF6F6',
    };
  }

  if (layoutVariant === 'thiep-cuoi-53' || layoutVariant === 'phong-bi-xanh-duong') {
    return {
      '--t-font-heading': 'var(--font-cinzel), var(--font-playfair), Georgia, serif',
      '--t-font-body': 'var(--font-montserrat), system-ui, sans-serif',
      '--t-bg-primary': '#F4F7FB',
      '--t-bg-primary-rgb': '244 247 251',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#1C2C42',
      '--t-text-primary-rgb': '28 44 66',
      '--t-text-muted': '#5A7499',
      '--t-text-muted-rgb': '90 116 153',
      '--t-accent': '#325C93',
      '--t-accent-rgb': '50 92 147',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#EBF1F8',
      '--t-border-color': 'rgba(50, 92, 147, 0.22)',
      '--t-border-muted': 'rgba(50, 92, 147, 0.12)',
      '--t-ring-accent': '#325C93',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(28, 44, 66, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#162335',
      '--t-splash-card': '#F4F7FB',
      '--t-splash-text': '#1C2C42',
      '--t-splash-accent': '#325C93',
      '--t-splash-button-bg': '#325C93',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#0F1A28',
      '--t-desktop-frame-bg': '#F4F7FB',
    };
  }

  if (layoutVariant === 'thiep-cuoi-2' || layoutVariant === 'dong-co-fall-in-love') {
    return {
      '--t-font-heading': 'var(--font-playfair), Georgia, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#F4F6F3',
      '--t-bg-primary-rgb': '244 246 243',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#26322A',
      '--t-text-primary-rgb': '38 50 42',
      '--t-text-muted': '#5C6B61',
      '--t-text-muted-rgb': '92 107 97',
      '--t-accent': '#4E6E56',
      '--t-accent-rgb': '78 110 86',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#E8EFE9',
      '--t-border-color': 'rgba(78, 110, 86, 0.25)',
      '--t-border-muted': 'rgba(78, 110, 86, 0.12)',
      '--t-ring-accent': '#4E6E56',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(38, 50, 42, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#202A23',
      '--t-splash-card': '#F4F6F3',
      '--t-splash-text': '#26322A',
      '--t-splash-accent': '#4E6E56',
      '--t-splash-button-bg': '#4E6E56',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#1A221C',
      '--t-desktop-frame-bg': '#F4F6F3',
    };
  }

  if (layoutVariant === 'long-phung-do') {
    return {
      '--t-font-heading': 'var(--font-lora), var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#680E0E',
      '--t-bg-primary-rgb': '104 14 14',
      '--t-bg-surface': '#520A0A',
      '--t-bg-surface-rgb': '82 10 10',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#E9CE9E',
      '--t-text-muted-rgb': '233 206 158',
      '--t-accent': '#E9CE9E',
      '--t-accent-rgb': '233 206 158',
      '--t-accent-text': '#680E0E',
      '--t-accent-text-rgb': '104 14 14',
      '--t-accent-soft': '#FFE8B8',
      '--t-border-color': 'rgba(233, 206, 158, 0.35)',
      '--t-border-muted': 'rgba(233, 206, 158, 0.15)',
      '--t-ring-accent': '#E9CE9E',
      '--t-border-width': '1px',
      '--t-radius-card': '24px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 32px rgba(0, 0, 0, 0.45)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#3B0707',
      '--t-splash-card': '#520A0A',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#E9CE9E',
      '--t-splash-button-bg': '#E9CE9E',
      '--t-splash-button-text': '#680E0E',
      '--t-desktop-backdrop': '#3B0707',
      '--t-desktop-frame-bg': '#520A0A',
    };
  }

  if (layoutVariant === 'trang-xam-no-do' || layoutVariant === 'thiep-cuoi-56') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#F8F9FA',
      '--t-bg-primary-rgb': '248 249 250',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#212529',
      '--t-text-primary-rgb': '33 37 41',
      '--t-text-muted': '#6C757D',
      '--t-text-muted-rgb': '108 117 125',
      '--t-accent': '#D32F2F',
      '--t-accent-rgb': '211 47 47',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FFEBEE',
      '--t-border-color': 'rgba(0, 0, 0, 0.08)',
      '--t-border-muted': 'rgba(0, 0, 0, 0.04)',
      '--t-ring-accent': '#D32F2F',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 20px rgba(0, 0, 0, 0.05)',
      '--t-overlay-opacity': '0.2',
      '--t-splash-backdrop': '#212529',
      '--t-splash-card': '#FFFFFF',
      '--t-splash-text': '#212529',
      '--t-splash-accent': '#D32F2F',
      '--t-splash-button-bg': '#D32F2F',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#1A1D20',
      '--t-desktop-frame-bg': '#F8F9FA',
    };
  }

  if (layoutVariant === 'phong-bi-xanh-reu') {
    return {
      '--t-font-heading': 'var(--font-playfair), "EB Garamond", "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FAF7F2',
      '--t-bg-primary-rgb': '250 247 242',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#1C261C',
      '--t-text-primary-rgb': '28 38 28',
      '--t-text-muted': '#5C6E5C',
      '--t-text-muted-rgb': '92 110 92',
      '--t-accent': '#2E3D2E',
      '--t-accent-rgb': '46 61 46',
      '--t-accent-text': '#D4AF37',
      '--t-accent-text-rgb': '212 175 55',
      '--t-accent-soft': '#F3EDE2',
      '--t-border-color': 'rgba(46, 61, 46, 0.2)',
      '--t-border-muted': 'rgba(46, 61, 46, 0.1)',
      '--t-ring-accent': '#D4AF37',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 30px rgba(46, 61, 46, 0.08)',
      '--t-overlay-opacity': '0.25',
      '--t-splash-backdrop': '#1B261B',
      '--t-splash-card': '#2E3D2E',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#D4AF37',
      '--t-splash-button-bg': '#D4AF37',
      '--t-splash-button-text': '#2E3D2E',
      '--t-desktop-backdrop': '#1C261C',
      '--t-desktop-frame-bg': '#FAF7F2',
    };
  }

  if (layoutVariant === 'hoang-kim-ii-tim') {
    return {
      '--t-font-heading': 'var(--font-playfair), "EB Garamond", "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#190C1F',
      '--t-bg-primary-rgb': '25 12 31',
      '--t-bg-surface': '#25112E',
      '--t-bg-surface-rgb': '37 17 46',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#C9B8D2',
      '--t-text-muted-rgb': '201 184 210',
      '--t-accent': '#B1804C',
      '--t-accent-rgb': '177 128 76',
      '--t-accent-text': '#190C1F',
      '--t-accent-text-rgb': '25 12 31',
      '--t-accent-soft': '#2E1238',
      '--t-border-color': 'rgba(177, 128, 76, 0.45)',
      '--t-border-muted': 'rgba(177, 128, 76, 0.2)',
      '--t-ring-accent': '#FFE491',
      '--t-border-width': '1px',
      '--t-radius-card': '18px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 32px rgba(0, 0, 0, 0.4)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#0F0613',
      '--t-splash-card': '#190C1F',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#B1804C',
      '--t-splash-button-bg': '#B1804C',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#0A040D',
      '--t-desktop-frame-bg': '#190C1F',
    };
  }

  if (layoutVariant === 'hoang-kim-ii-do') {
    return {
      '--t-font-heading': 'var(--font-playfair), "EB Garamond", "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#240204',
      '--t-bg-primary-rgb': '36 2 4',
      '--t-bg-surface': '#380508',
      '--t-bg-surface-rgb': '56 5 8',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#F5E6CC',
      '--t-text-muted-rgb': '245 230 204',
      '--t-accent': '#D4AF37',
      '--t-accent-rgb': '212 175 55',
      '--t-accent-text': '#2B0305',
      '--t-accent-text-rgb': '43 3 5',
      '--t-accent-soft': '#4D090E',
      '--t-border-color': 'rgba(212, 175, 55, 0.45)',
      '--t-border-muted': 'rgba(212, 175, 55, 0.2)',
      '--t-ring-accent': '#FFE491',
      '--t-border-width': '1px',
      '--t-radius-card': '18px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 32px rgba(0, 0, 0, 0.45)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#1A0103',
      '--t-splash-card': '#240204',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#D4AF37',
      '--t-splash-button-bg': '#D4AF37',
      '--t-splash-button-text': '#2B0305',
      '--t-desktop-backdrop': '#150102',
      '--t-desktop-frame-bg': '#240204',
    };
  }

  if (layoutVariant === 'giay-do-xe-anh' || layoutVariant === 'thiep-cuoi-7') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#801825',
      '--t-bg-primary-rgb': '128 24 37',
      '--t-bg-surface': '#69111C',
      '--t-bg-surface-rgb': '105 17 28',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#F5C26B',
      '--t-text-muted-rgb': '245 194 107',
      '--t-accent': '#F5C26B',
      '--t-accent-rgb': '245 194 107',
      '--t-accent-text': '#801825',
      '--t-accent-text-rgb': '128 24 37',
      '--t-accent-soft': '#69111C',
      '--t-border-color': 'rgba(245, 194, 107, 0.35)',
      '--t-border-muted': 'rgba(245, 194, 107, 0.15)',
      '--t-ring-accent': '#F5C26B',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 32px rgba(0, 0, 0, 0.3)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#4A0B13',
      '--t-splash-card': '#801825',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#F5C26B',
      '--t-splash-button-bg': '#F5C26B',
      '--t-splash-button-text': '#801825',
      '--t-desktop-backdrop': '#33070D',
      '--t-desktop-frame-bg': '#801825',
    };
  }

  if (layoutVariant === 'to-duyen-xanh') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#1E3F20',
      '--t-bg-primary-rgb': '30 63 32',
      '--t-bg-surface': '#264D29',
      '--t-bg-surface-rgb': '38 77 41',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#D4E7D0',
      '--t-text-muted-rgb': '212 231 208',
      '--t-accent': '#E5B869',
      '--t-accent-rgb': '229 184 105',
      '--t-accent-text': '#1E3F20',
      '--t-accent-text-rgb': '30 63 32',
      '--t-accent-soft': '#F1FAF0',
      '--t-border-color': 'rgba(229, 184, 105, 0.35)',
      '--t-border-muted': 'rgba(229, 184, 105, 0.15)',
      '--t-ring-accent': '#E5B869',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 30px rgba(0, 0, 0, 0.25)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#142B16',
      '--t-splash-card': '#1E3F20',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#E5B869',
      '--t-splash-button-bg': '#E5B869',
      '--t-splash-button-text': '#1E3F20',
      '--t-desktop-backdrop': '#142B16',
      '--t-desktop-frame-bg': '#1E3F20',
    };
  }

  if (layoutVariant === 'hoa-lua-nau') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#4A2C21',
      '--t-bg-primary-rgb': '74 44 33',
      '--t-bg-surface': '#5D372A',
      '--t-bg-surface-rgb': '93 55 42',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#F2DDD3',
      '--t-text-muted-rgb': '242 221 211',
      '--t-accent': '#F3C583',
      '--t-accent-rgb': '243 197 131',
      '--t-accent-text': '#4A2C21',
      '--t-accent-text-rgb': '74 44 33',
      '--t-accent-soft': '#FBF6F0',
      '--t-border-color': 'rgba(243, 197, 131, 0.35)',
      '--t-border-muted': 'rgba(243, 197, 131, 0.15)',
      '--t-ring-accent': '#F3C583',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 30px rgba(0, 0, 0, 0.25)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#331D16',
      '--t-splash-card': '#4A2C21',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#F3C583',
      '--t-splash-button-bg': '#F3C583',
      '--t-splash-button-text': '#4A2C21',
      '--t-desktop-backdrop': '#331D16',
      '--t-desktop-frame-bg': '#4A2C21',
    };
  }

  if (layoutVariant === 'phong-do-i-love-you') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#900C3F',
      '--t-bg-primary-rgb': '144 12 63',
      '--t-bg-surface': '#6E0930',
      '--t-bg-surface-rgb': '110 9 48',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#F8C8D4',
      '--t-text-muted-rgb': '248 200 212',
      '--t-accent': '#FFD54F',
      '--t-accent-rgb': '255 213 79',
      '--t-accent-text': '#B71C1C',
      '--t-accent-text-rgb': '183 28 28',
      '--t-accent-soft': '#B71C1C',
      '--t-border-color': 'rgba(255, 213, 79, 0.35)',
      '--t-border-muted': 'rgba(255, 213, 79, 0.15)',
      '--t-ring-accent': '#FFD54F',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 32px rgba(0, 0, 0, 0.25)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#580824',
      '--t-splash-card': '#900C3F',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#FFD54F',
      '--t-splash-button-bg': '#FFD54F',
      '--t-splash-button-text': '#B71C1C',
      '--t-desktop-backdrop': '#3D0014',
      '--t-desktop-frame-bg': '#900C3F',
    };
  }

  if (layoutVariant === 'chibi-chu-hy-cam' || layoutVariant === 'thiep-cuoi-158') {
    return {
      '--t-font-heading': 'var(--font-playfair), cursive, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FFF9F2',
      '--t-bg-primary-rgb': '255 249 242',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#4A2810',
      '--t-text-primary-rgb': '74 40 16',
      '--t-text-muted': '#8D6E63',
      '--t-text-muted-rgb': '141 110 99',
      '--t-accent': '#FF7A30',
      '--t-accent-rgb': '255 122 48',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FFF3E0',
      '--t-border-color': 'rgba(255, 122, 48, 0.25)',
      '--t-border-muted': 'rgba(255, 122, 48, 0.12)',
      '--t-ring-accent': '#FF7A30',
      '--t-border-width': '1px',
      '--t-radius-card': '20px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 24px rgba(255, 122, 48, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#BF360C',
      '--t-splash-card': '#FFF9F2',
      '--t-splash-text': '#4A2810',
      '--t-splash-accent': '#FF7A30',
      '--t-splash-button-bg': '#FF7A30',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#3E1F08',
      '--t-desktop-frame-bg': '#FFF9F2',
    };
  }

  if (layoutVariant === 'anh-dao-hong') {
    return {
      '--t-font-heading': 'var(--font-playfair), var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FFF8F8',
      '--t-bg-primary-rgb': '255 248 248',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#4A1D24',
      '--t-text-primary-rgb': '74 29 36',
      '--t-text-muted': '#8C5E64',
      '--t-text-muted-rgb': '140 94 100',
      '--t-accent': '#C96868',
      '--t-accent-rgb': '201 104 104',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FDF2F2',
      '--t-border-color': 'rgba(201, 104, 104, 0.22)',
      '--t-border-muted': 'rgba(201, 104, 104, 0.12)',
      '--t-ring-accent': '#C96868',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 24px rgba(201, 104, 104, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#4A1D24',
      '--t-splash-card': '#FFF8F8',
      '--t-splash-text': '#4A1D24',
      '--t-splash-accent': '#C96868',
      '--t-splash-button-bg': '#C96868',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#38141A',
      '--t-desktop-frame-bg': '#FFF8F8',
    };
  }

  if (layoutVariant === 'song-hy-hong-lien') {
    return {
      '--t-font-heading': 'var(--font-cormorant), var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#FFFDF9',
      '--t-bg-primary-rgb': '255 253 249',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#2C2320',
      '--t-text-primary-rgb': '44 35 32',
      '--t-text-muted': '#6E5D57',
      '--t-text-muted-rgb': '110 93 87',
      '--t-accent': '#800001',
      '--t-accent-rgb': '128 0 1',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#FAF4EE',
      '--t-border-color': 'rgba(128, 0, 1, 0.2)',
      '--t-border-muted': 'rgba(128, 0, 1, 0.1)',
      '--t-ring-accent': '#800001',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 24px rgba(128, 0, 1, 0.08)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#800001',
      '--t-splash-card': '#FFFDF9',
      '--t-splash-text': '#800001',
      '--t-splash-accent': '#800001',
      '--t-splash-button-bg': '#800001',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#4A0001',
      '--t-desktop-frame-bg': '#FFFDF9',
    };
  }

  if (layoutVariant === 'ngay-thanh-doi') {
    return {
      '--t-font-heading': '"Lumios Marker", var(--font-dancing-script), cursive',
      '--t-font-body': 'var(--font-quicksand), var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FFFFFF',
      '--t-bg-primary-rgb': '255 255 255',
      '--t-bg-surface': '#F8F6F6',
      '--t-bg-surface-rgb': '248 246 246',
      '--t-text-primary': '#1C1C1C',
      '--t-text-primary-rgb': '28 28 28',
      '--t-text-muted': '#787878',
      '--t-text-muted-rgb': '120 120 120',
      '--t-accent': '#858585',
      '--t-accent-rgb': '133 133 133',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#F8F6F6',
      '--t-border-color': 'rgba(0, 0, 0, 0.08)',
      '--t-border-muted': 'rgba(0, 0, 0, 0.05)',
      '--t-ring-accent': '#858585',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '8px',
      '--t-card-shadow': '0 4px 20px rgba(22, 24, 35, 0.08)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#1C1C1C',
      '--t-splash-card': '#FFFFFF',
      '--t-splash-text': '#1C1C1C',
      '--t-splash-accent': '#858585',
      '--t-splash-button-bg': '#858585',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#F4F4F4',
      '--t-desktop-frame-bg': '#FFFFFF',
    };
  }

  if (layoutVariant === 'khung-dem-diu-em') {
    return {
      '--t-font-heading': 'var(--font-playfair), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#FAF9F6',
      '--t-bg-primary-rgb': '250 249 246',
      '--t-bg-surface': '#FFFFFF',
      '--t-bg-surface-rgb': '255 255 255',
      '--t-text-primary': '#1E2E27',
      '--t-text-primary-rgb': '30 46 39',
      '--t-text-muted': '#5A6F65',
      '--t-text-muted-rgb': '90 111 101',
      '--t-accent': '#4A6B5D',
      '--t-accent-rgb': '74 107 93',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#E8EDE9',
      '--t-border-color': '#D5E0DA',
      '--t-border-muted': '#E8EDE9',
      '--t-ring-accent': '#4A6B5D',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 16px rgba(30, 46, 39, 0.06)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#1E2E27',
      '--t-splash-card': '#253830',
      '--t-splash-text': '#FAF9F6',
      '--t-splash-accent': '#8CA499',
      '--t-splash-button-bg': '#4A6B5D',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#1E2E27',
      '--t-desktop-frame-bg': '#FAF9F6',
    };
  }

  if (layoutVariant === 'livestream-on-air') {
    return {
      '--t-font-heading': 'var(--font-be-vietnam), sans-serif',
      '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
      '--t-bg-primary': '#140F2D',
      '--t-bg-primary-rgb': '20 15 45',
      '--t-bg-surface': '#1C1540',
      '--t-bg-surface-rgb': '28 21 64',
      '--t-text-primary': '#F4EFFF',
      '--t-text-primary-rgb': '244 239 255',
      '--t-text-muted': '#C9BFE6',
      '--t-text-muted-rgb': '201 191 230',
      '--t-accent': '#FF4D8D',
      '--t-accent-rgb': '255 77 141',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#2B205E',
      '--t-border-color': 'rgba(77, 214, 255, 0.28)',
      '--t-border-muted': 'rgba(201, 191, 230, 0.22)',
      '--t-ring-accent': '#4DD6FF',
      '--t-border-width': '1px',
      '--t-radius-card': '18px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 14px 36px rgba(6, 4, 18, 0.52)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#110C26',
      '--t-splash-card': '#1C1540',
      '--t-splash-text': '#F4EFFF',
      '--t-splash-accent': '#FF4D8D',
      '--t-splash-button-bg': '#FF4D8D',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#0B081B',
      '--t-desktop-frame-bg': '#140F2D',
    };
  }

  if (layoutVariant === 'long-phung-green') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#162614',
      '--t-bg-primary-rgb': '22 38 20',
      '--t-bg-surface': '#1F331C',
      '--t-bg-surface-rgb': '31 51 28',
      '--t-text-primary': '#E9CE9E',
      '--t-text-primary-rgb': '233 206 158',
      '--t-text-muted': '#D9BC86',
      '--t-text-muted-rgb': '217 188 134',
      '--t-accent': '#E9CE9E',
      '--t-accent-rgb': '233 206 158',
      '--t-accent-text': '#162614',
      '--t-accent-text-rgb': '22 38 20',
      '--t-accent-soft': '#2B4427',
      '--t-border-color': 'rgba(233, 206, 158, 0.36)',
      '--t-border-muted': 'rgba(233, 206, 158, 0.22)',
      '--t-ring-accent': '#E9CE9E',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 12px 32px rgba(5, 12, 5, 0.48)',
      '--t-overlay-opacity': '0.28',
      '--t-splash-backdrop': '#0C150B',
      '--t-splash-card': '#1B2B19',
      '--t-splash-text': '#E9CE9E',
      '--t-splash-accent': '#E9CE9E',
      '--t-splash-button-bg': '#E9CE9E',
      '--t-splash-button-text': '#162614',
      '--t-desktop-backdrop': '#0E190C',
      '--t-desktop-frame-bg': '#162614',
    };
  }

  if (layoutVariant === 'crimson-double-happiness') {
    return {
      '--t-font-heading': 'var(--font-playfair), var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#FDFCFC',
      '--t-bg-primary-rgb': '253 252 252',
      '--t-bg-surface': '#F5EAE2',
      '--t-bg-surface-rgb': '245 234 226',
      '--t-text-primary': '#680E0E',
      '--t-text-primary-rgb': '104 14 14',
      '--t-text-muted': '#7D423E',
      '--t-text-muted-rgb': '125 66 62',
      '--t-accent': '#882925',
      '--t-accent-rgb': '136 41 37',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#F3E3DC',
      '--t-border-color': 'rgba(136, 41, 37, 0.34)',
      '--t-border-muted': 'rgba(136, 41, 37, 0.16)',
      '--t-ring-accent': '#882925',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 14px 36px rgba(104, 14, 14, 0.14)',
      '--t-overlay-opacity': '0.28',
      '--t-splash-backdrop': '#680E0E',
      '--t-splash-card': '#ECDFD6',
      '--t-splash-text': '#680E0E',
      '--t-splash-accent': '#882925',
      '--t-splash-button-bg': '#680E0E',
      '--t-splash-button-text': '#FFFFFF',
      '--t-desktop-backdrop': '#5C1311',
      '--t-desktop-frame-bg': '#ECDFD6',
    };
  }

  if (layoutVariant === 'vintage-collage') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), var(--font-lora), sans-serif',
      '--t-bg-primary': '#FFFDF9',
      '--t-bg-primary-rgb': '255 253 249',
      '--t-bg-surface': '#F4ECE2',
      '--t-bg-surface-rgb': '244 236 226',
      '--t-text-primary': '#5B1F1F',
      '--t-text-primary-rgb': '91 31 31',
      '--t-text-muted': '#7D4A4A',
      '--t-text-muted-rgb': '125 74 74',
      '--t-accent': '#913636',
      '--t-accent-rgb': '145 54 54',
      '--t-accent-text': '#FFFDF9',
      '--t-accent-text-rgb': '255 253 249',
      '--t-accent-soft': '#F5E7E4',
      '--t-border-color': 'rgba(145, 54, 54, 0.28)',
      '--t-border-muted': 'rgba(145, 54, 54, 0.14)',
      '--t-ring-accent': '#913636',
      '--t-border-width': '1px',
      '--t-radius-card': '12px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 14px 32px rgba(68, 22, 22, 0.18)',
      '--t-overlay-opacity': '0.25',
      '--t-splash-backdrop': '#913636',
      '--t-splash-card': '#E6D9C7',
      '--t-splash-text': '#7A2929',
      '--t-splash-accent': '#913636',
      '--t-splash-button-bg': '#913636',
      '--t-splash-button-text': '#FFFDF9',
      '--t-desktop-backdrop': '#722626',
      '--t-desktop-frame-bg': '#913636',
    };
  }

  if (layoutVariant === 'baroque-crimson') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#2B0303',
      '--t-bg-primary-rgb': '43 3 3',
      '--t-bg-surface': '#3D0708',
      '--t-bg-surface-rgb': '61 7 8',
      '--t-text-primary': '#FFEFD6',
      '--t-text-primary-rgb': '255 239 214',
      '--t-text-muted': '#FFDFAF',
      '--t-text-muted-rgb': '255 223 175',
      '--t-accent': '#FFDFAF',
      '--t-accent-rgb': '255 223 175',
      '--t-accent-text': '#2B0303',
      '--t-accent-text-rgb': '43 3 3',
      '--t-accent-soft': '#511419',
      '--t-border-color': 'rgba(255, 223, 175, 0.42)',
      '--t-border-muted': 'rgba(255, 239, 214, 0.22)',
      '--t-ring-accent': '#FFDFAF',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 14px 36px rgba(0, 0, 0, 0.45)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#2B0303',
      '--t-splash-card': '#3B0607',
      '--t-splash-text': '#FFEFD6',
      '--t-splash-accent': '#FFDFAF',
      '--t-splash-button-bg': '#FFDFAF',
      '--t-splash-button-text': '#2B0303',
      '--t-desktop-backdrop': '#1E0202',
      '--t-desktop-frame-bg': '#2B0303',
    };
  }

  if (layoutVariant === 'long-phung-red') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#7A0014',
      '--t-bg-primary-rgb': '122 0 20',
      '--t-bg-surface': '#660011',
      '--t-bg-surface-rgb': '98 0 16',
      '--t-text-primary': '#FFBE89',
      '--t-text-primary-rgb': '255 190 137',
      '--t-text-muted': '#F7D0AE',
      '--t-text-muted-rgb': '247 208 174',
      '--t-accent': '#FFBE89',
      '--t-accent-rgb': '255 190 137',
      '--t-accent-text': '#7A0014',
      '--t-accent-text-rgb': '122 0 20',
      '--t-accent-soft': '#991529',
      '--t-border-color': 'rgba(255, 190, 137, 0.45)',
      '--t-border-muted': 'rgba(255, 190, 137, 0.25)',
      '--t-ring-accent': '#FFBE89',
      '--t-border-width': '1px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 10px 28px rgba(42, 0, 7, 0.42)',
      '--t-overlay-opacity': '0.3',
      '--t-splash-backdrop': '#7A0014',
      '--t-splash-card': '#660010',
      '--t-splash-text': '#FFBE89',
      '--t-splash-accent': '#FFBE89',
      '--t-splash-button-bg': '#FFBE89',
      '--t-splash-button-text': '#7A0014',
      '--t-desktop-backdrop': '#55000E',
      '--t-desktop-frame-bg': '#7A0014',
    };
  }

  if (layoutVariant === 'love-letter-toast') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-be-vietnam), var(--font-lora), system-ui, sans-serif',
      '--t-bg-primary': '#F8EFE8',
      '--t-bg-primary-rgb': '248 239 232',
      '--t-bg-surface': '#FFFBF7',
      '--t-bg-surface-rgb': '255 251 247',
      '--t-text-primary': '#424242',
      '--t-text-primary-rgb': '66 66 66',
      '--t-text-muted': '#666666',
      '--t-text-muted-rgb': '102 102 102',
      '--t-accent': '#980404',
      '--t-accent-rgb': '152 4 4',
      '--t-accent-text': '#FFFFFF',
      '--t-accent-text-rgb': '255 255 255',
      '--t-accent-soft': '#EDEAD8',
      '--t-border-color': 'rgba(152, 4, 4, 0.22)',
      '--t-border-muted': 'rgba(66, 66, 66, 0.14)',
      '--t-ring-accent': '#980404',
      '--t-border-width': '1px',
      '--t-radius-card': '14px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 16px rgba(66, 66, 66, 0.06)',
      '--t-overlay-opacity': '0.25',
      '--t-splash-backdrop': '#A09161',
      '--t-splash-card': '#FFFBF7',
      '--t-splash-text': '#2A3A29',
      '--t-splash-accent': '#980404',
      '--t-splash-button-bg': '#F0D497',
      '--t-splash-button-text': '#2A3A29',
      '--t-desktop-backdrop': '#F5ECE4',
      '--t-desktop-frame-bg': '#F8EFE8',
    };
  }

  if (layoutVariant === 'ren-theu-trang') {
    return {
      '--t-font-heading': 'var(--font-cormorant), var(--font-playfair), "Times New Roman", serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", serif',
      '--t-bg-primary': '#0D0E10',
      '--t-bg-primary-rgb': '13 14 16',
      '--t-bg-surface': '#141619',
      '--t-bg-surface-rgb': '20 22 25',
      '--t-text-primary': '#FFFFFF',
      '--t-text-primary-rgb': '255 255 255',
      '--t-text-muted': '#D4AF37',
      '--t-text-muted-rgb': '212 175 55',
      '--t-accent': '#FFFFFF',
      '--t-accent-rgb': '255 255 255',
      '--t-accent-text': '#141619',
      '--t-accent-text-rgb': '20 22 25',
      '--t-accent-soft': '#22252B',
      '--t-border-color': 'rgba(255, 255, 255, 0.4)',
      '--t-border-muted': 'rgba(255, 255, 255, 0.2)',
      '--t-ring-accent': '#D4AF37',
      '--t-border-width': '1.5px',
      '--t-radius-card': '16px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 8px 30px rgba(0, 0, 0, 0.65)',
      '--t-overlay-opacity': '0.5',
      '--t-splash-backdrop': '#0D0E10',
      '--t-splash-card': '#141619',
      '--t-splash-text': '#FFFFFF',
      '--t-splash-accent': '#D4AF37',
      '--t-splash-button-bg': '#FFFFFF',
      '--t-splash-button-text': '#141619',
      '--t-desktop-backdrop': '#0D0E10',
      '--t-desktop-frame-bg': '#0D0E10',
    };
  }

  if (layoutVariant === 'brown-editorial') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#F8F3EC',
      '--t-bg-primary-rgb': '248 243 236',
      '--t-bg-surface': '#FFFDF8',
      '--t-bg-surface-rgb': '255 253 248',
      '--t-text-primary': '#3E2723',
      '--t-text-primary-rgb': '62 39 35',
      '--t-text-muted': '#3E2723',
      '--t-text-muted-rgb': '62 39 35',
      '--t-accent': '#3E2723',
      '--t-accent-rgb': '62 39 35',
      '--t-accent-text': '#ECE4D8',
      '--t-accent-text-rgb': '236 228 216',
      '--t-accent-soft': '#ECE4D8',
      '--t-border-color': 'rgba(62, 39, 35, 0.28)',
      '--t-border-muted': 'rgba(62, 39, 35, 0.16)',
      '--t-ring-accent': '#C5A059',
      '--t-border-width': '1px',
      '--t-radius-card': '12px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 16px rgba(62, 39, 35, 0.08)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#3E2723',
      '--t-splash-card': '#FFFAF3',
      '--t-splash-text': '#3E2723',
      '--t-splash-accent': '#3E2723',
      '--t-splash-button-bg': '#3E2723',
      '--t-splash-button-text': '#ECE4D8',
      '--t-desktop-backdrop': '#F8F3EC',
      '--t-desktop-frame-bg': '#F8F3EC',
    };
  }

  if (layoutVariant === 'burgundy-editorial') {
    return {
      '--t-font-heading': 'var(--font-cormorant), "Times New Roman", Times, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), "Times New Roman", Times, serif',
      '--t-bg-primary': '#FFF7EB',
      '--t-bg-primary-rgb': '255 247 235',
      '--t-bg-surface': '#FFFBF3',
      '--t-bg-surface-rgb': '255 251 243',
      '--t-text-primary': '#511419',
      '--t-text-primary-rgb': '81 20 25',
      '--t-text-muted': '#511419',
      '--t-text-muted-rgb': '81 20 25',
      '--t-accent': '#511419',
      '--t-accent-rgb': '81 20 25',
      '--t-accent-text': '#ECE4D8',
      '--t-accent-text-rgb': '236 228 216',
      '--t-accent-soft': '#ECE4D8',
      '--t-border-color': 'rgba(81, 20, 25, 0.28)',
      '--t-border-muted': 'rgba(81, 20, 25, 0.16)',
      '--t-ring-accent': '#C9A24A',
      '--t-border-width': '1px',
      '--t-radius-card': '12px',
      '--t-radius-button': '9999px',
      '--t-card-shadow': '0 4px 16px rgba(81, 20, 25, 0.08)',
      '--t-overlay-opacity': '0.35',
      '--t-splash-backdrop': '#511419',
      '--t-splash-card': '#FFFAF3',
      '--t-splash-text': '#511419',
      '--t-splash-accent': '#511419',
      '--t-splash-button-bg': '#511419',
      '--t-splash-button-text': '#ECE4D8',
      '--t-desktop-backdrop': '#FFF7EB',
      '--t-desktop-frame-bg': '#FFF7EB',
    };
  }

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';
  const surfaceColor = isTraditional ? '#FFFDF8' : '#FFFFFF';

  const headingFont = isTraditional
    ? 'var(--font-cormorant), "Times New Roman", Times, serif'
    : isMinimalist
      ? 'var(--font-lora), "Times New Roman", Times, serif'
      : 'var(--font-playfair), "Times New Roman", Times, serif';

  return {
    '--t-font-heading': headingFont,
    '--t-font-body': 'var(--font-be-vietnam), system-ui, sans-serif',
    '--t-bg-primary': theme.background_color,
    '--t-bg-primary-rgb': hexToRgbChannels(theme.background_color, '255 253 253'),
    '--t-bg-surface': surfaceColor,
    '--t-bg-surface-rgb': hexToRgbChannels(surfaceColor, '255 255 255'),
    '--t-text-primary': theme.text_color,
    '--t-text-primary-rgb': hexToRgbChannels(theme.text_color, '45 36 38'),
    '--t-text-muted': theme.text_color,
    '--t-text-muted-rgb': hexToRgbChannels(theme.text_color, '45 36 38'),
    '--t-accent': theme.primary_color,
    '--t-accent-rgb': hexToRgbChannels(theme.primary_color, '140 59 74'),
    '--t-accent-text': '#FFFFFF',
    '--t-accent-text-rgb': '255 255 255',
    '--t-accent-soft': theme.secondary_color,
    '--t-border-color': isTraditional
      ? '#D4AF37'
      : isMinimalist
        ? '#DCD8CF'
        : `${theme.primary_color}30`,
    '--t-border-muted': isMinimalist ? '#DCD8CF' : 'rgba(0, 0, 0, 0.12)',
    '--t-ring-accent': isTraditional ? '#D4AF37' : theme.primary_color,
    '--t-border-width': isTraditional ? '2px' : '1px',
    '--t-radius-card': isTraditional || isMinimalist ? '0px' : '16px',
    '--t-radius-button': '9999px',
    '--t-card-shadow':
      isTraditional || isMinimalist ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.06)',
    '--t-overlay-opacity': '0.35',
    '--t-splash-backdrop': isTraditional ? '#5A1016' : theme.background_color,
    '--t-splash-card': isTraditional ? '#72141D' : isMinimalist ? '#FAFAF8' : '#FFFFFF',
    '--t-splash-text': isTraditional ? '#FFF7EC' : theme.text_color,
    '--t-splash-accent': isTraditional ? '#F2D28B' : theme.primary_color,
    '--t-splash-button-bg': isTraditional ? '#B8860B' : theme.primary_color,
    '--t-splash-button-text': '#FFFFFF',
    '--t-desktop-backdrop': isTraditional ? 'rgba(244, 231, 212, 0.55)' : theme.background_color,
    '--t-desktop-frame-bg': isTraditional ? '#FFF9F2' : theme.background_color,
  };
}
