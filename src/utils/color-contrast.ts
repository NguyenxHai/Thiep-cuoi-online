import type { SemanticColorTokens } from '../types/ai-template.types.js';

const HEX_COLOR_6_REGEX = /^#[0-9a-fA-F]{6}$/;

export interface ContrastWarning {
  code: 'LOW_TEXT_PRIMARY_CONTRAST' | 'LOW_ACCENT_TEXT_CONTRAST' | 'LOW_TEXT_MUTED_CONTRAST';
  pair: 'textPrimary/bgSurface' | 'accentText/accent' | 'textMuted/bgSurface';
  ratio: number;
  requiredRatio: number;
  message: string;
}

export interface ContrastCheckResult {
  passed: boolean;
  ratios: {
    textPrimaryOnSurface: number;
    accentTextOnAccent: number;
    textMutedOnSurface: number;
  };
  warnings: ContrastWarning[];
}

export interface StudioContrastItem {
  id: 'textPrimary/bgSurface' | 'textPrimary/bgPrimary' | 'accentText/accent' | 'textMuted/bgSurface';
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  requiredRatio: number;
  passed: boolean;
}

function linearizeSrgbChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function getRelativeLuminance(hex: string): number {
  const clean = hex.trim();
  const r = Number.parseInt(clean.slice(1, 3), 16);
  const g = Number.parseInt(clean.slice(3, 5), 16);
  const b = Number.parseInt(clean.slice(5, 7), 16);

  return (
    0.2126 * linearizeSrgbChannel(r) +
    0.7152 * linearizeSrgbChannel(g) +
    0.0722 * linearizeSrgbChannel(b)
  );
}

/**
 * Tính tỷ lệ tương phản độ sáng giữa 2 mã màu #RRGGBB (trong dải 1..21).
 */
export function calculateHexContrastRatio(foregroundHex: string, backgroundHex: string): number {
  if (!HEX_COLOR_6_REGEX.test(foregroundHex.trim()) || !HEX_COLOR_6_REGEX.test(backgroundHex.trim())) {
    return 1;
  }
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Đánh giá độ tương phản màu cho tầng kiểm duyệt Server:
 * - textPrimary trên bgSurface: chuẩn >= 4.5
 * - accentText trên accent: chuẩn >= 4.5
 * - textMuted trên bgSurface: chuẩn >= 3.0
 */
export function evaluateTemplateColorContrast(tokens: SemanticColorTokens): ContrastCheckResult {
  const textPrimaryOnSurface = calculateHexContrastRatio(tokens.textPrimary, tokens.bgSurface);
  const accentTextOnAccent = calculateHexContrastRatio(tokens.accentText, tokens.accent);
  const textMutedOnSurface = calculateHexContrastRatio(tokens.textMuted, tokens.bgSurface);

  const warnings: ContrastWarning[] = [];

  if (textPrimaryOnSurface < 4.5) {
    warnings.push({
      code: 'LOW_TEXT_PRIMARY_CONTRAST',
      pair: 'textPrimary/bgSurface',
      ratio: textPrimaryOnSurface,
      requiredRatio: 4.5,
      message: `Độ tương phản giữa chữ chính và nền khối nội dung đạt ${textPrimaryOnSurface}:1 (khuyến nghị từ 4.5:1 trở lên để dễ đọc).`,
    });
  }

  if (accentTextOnAccent < 4.5) {
    warnings.push({
      code: 'LOW_ACCENT_TEXT_CONTRAST',
      pair: 'accentText/accent',
      ratio: accentTextOnAccent,
      requiredRatio: 4.5,
      message: `Độ tương phản giữa chữ trên nút nhấn và màu nhấn đạt ${accentTextOnAccent}:1 (khuyến nghị từ 4.5:1 trở lên).`,
    });
  }

  if (textMutedOnSurface < 3.0) {
    warnings.push({
      code: 'LOW_TEXT_MUTED_CONTRAST',
      pair: 'textMuted/bgSurface',
      ratio: textMutedOnSurface,
      requiredRatio: 3.0,
      message: `Độ tương phản giữa chữ phụ chú và nền khối nội dung đạt ${textMutedOnSurface}:1 (khuyến nghị từ 3.0:1 trở lên).`,
    });
  }

  return {
    passed: warnings.length === 0,
    ratios: {
      textPrimaryOnSurface,
      accentTextOnAccent,
      textMutedOnSurface,
    },
    warnings,
  };
}

/**
 * Đánh giá trực tiếp toàn bộ các cặp màu chữ/nền ngay trên trình duyệt cho Xưởng thiết kế,
 * cảnh báo ngay khi bất kỳ cặp màu đọc nào xuống dưới ngưỡng 4.5:1.
 */
export function evaluateStudioLiveContrast(tokens: SemanticColorTokens): StudioContrastItem[] {
  const pairs: Array<{
    id: StudioContrastItem['id'];
    label: string;
    foreground: string;
    background: string;
    requiredRatio: number;
  }> = [
    {
      id: 'textPrimary/bgSurface',
      label: 'Chữ chính trên nền thẻ nội dung',
      foreground: tokens.textPrimary,
      background: tokens.bgSurface,
      requiredRatio: 4.5,
    },
    {
      id: 'textPrimary/bgPrimary',
      label: 'Chữ chính trên nền tổng thể',
      foreground: tokens.textPrimary,
      background: tokens.bgPrimary,
      requiredRatio: 4.5,
    },
    {
      id: 'accentText/accent',
      label: 'Chữ trên nút bấm màu nhấn',
      foreground: tokens.accentText,
      background: tokens.accent,
      requiredRatio: 4.5,
    },
    {
      id: 'textMuted/bgSurface',
      label: 'Chữ phụ trên nền thẻ nội dung',
      foreground: tokens.textMuted,
      background: tokens.bgSurface,
      requiredRatio: 4.5,
    },
  ];

  return pairs.map((item) => {
    const ratio = calculateHexContrastRatio(item.foreground, item.background);
    return {
      ...item,
      ratio,
      passed: ratio >= item.requiredRatio,
    };
  });
}
