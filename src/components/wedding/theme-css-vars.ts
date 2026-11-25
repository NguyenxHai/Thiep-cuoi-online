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

  if (layoutVariant === 'burgundy-editorial') {
    return {
      '--t-font-heading': 'var(--font-cormorant), Georgia, serif',
      '--t-font-body': 'var(--font-lora), var(--font-be-vietnam), Georgia, serif',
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
    ? 'var(--font-cormorant), Georgia, serif'
    : isMinimalist
      ? 'var(--font-lora), Georgia, serif'
      : 'var(--font-playfair), Georgia, serif';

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
