import { z } from 'zod';
import {
  MAX_SANITIZED_SVG_BYTES,
  sanitizeTemplateSvgSafe,
  sanitizeTemplateSvgStrict,
} from '../security/svg-sanitizer.js';
import {
  calculateHexContrastRatio,
  evaluateTemplateColorContrast,
  type ContrastCheckResult,
  type ContrastWarning,
} from '../utils/color-contrast.js';
import { MUSIC_TRACK_MOOD_TAGS } from '../types/music.types.js';
import { musicConfigSchema } from './music.validator.js';
import {
  AI_TEMPLATE_SCHEMA_VERSION,
  ALBUM_VARIANTS,
  ALL_SECTION_BLOCKS,
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  EVENT_VARIANTS,
  FAMILY_VARIANTS,
  FONT_PAIR_IDS,
  HERO_VARIANTS,
  MAX_SEMANTIC_OVERLAY_OPACITY,
  OPTIONAL_SECTION_BLOCKS,
  REQUIRED_SECTION_BLOCKS,
  type AiDynamicTemplateConfig,
  type HexColor,
  type OptionalSectionBlock,
  type RequiredSectionBlock,
  type SectionBlockId,
  type SemanticColorTokens,
  type TemplateRelativeAssetPath,
} from '../types/ai-template.types.js';

/**
 * Giới hạn dung lượng tối đa 10 KB (10.240 byte) cho mỗi trường chuỗi SVG trang trí.
 * Khuyến nghị trong prompt tạo mẫu giữ gọn ở mức 3 KB - 8 KB để tối ưu tốc độ tải trang.
 */
export const MAX_TEMPLATE_SVG_BYTES = MAX_SANITIZED_SVG_BYTES;

const HEX_COLOR_6_REGEX = /^#[0-9a-fA-F]{6}$/;

function deduplicatePreserveOrder<T>(items: readonly T[]): T[] {
  return Array.from(new Set(items));
}

function isRelativeTemplateAssetPath(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('..') || /^https?:\/\//i.test(trimmed)) {
    return false;
  }
  return trimmed.startsWith('templates/');
}

const strictHexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_6_REGEX, 'Mã màu phải đúng định dạng chuẩn #RRGGBB (6 ký tự hệ thập lục phân)')
  .transform((val) => val.toUpperCase() as HexColor);

const templateRelativeAssetPathSchema = z
  .string()
  .trim()
  .max(500, 'Đường dẫn tệp nền không được vượt quá 500 ký tự')
  .refine(
    isRelativeTemplateAssetPath,
    'Đường dẫn tệp nền phải là đường dẫn tương đối bắt đầu bằng templates/',
  )
  .transform((val) => val as TemplateRelativeAssetPath);

const optionalRelativeAssetPathSchema = z.preprocess((value) => {
  if (typeof value !== 'string') {
    return value ?? null;
  }
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}, templateRelativeAssetPathSchema.nullable().optional());

const svgStringFieldSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') {
      return value ?? null;
    }
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  },
  z
    .string()
    .nullable()
    .optional()
    .transform((val, ctx) => {
      if (val === null || val === undefined) {
        return null;
      }
      const res = sanitizeTemplateSvgStrict(val);
      if (!res.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: res.error || 'Mã SVG trang trí không hợp lệ.',
        });
        return z.NEVER;
      }
      return res.svg;
    }),
);

const requiredSectionEnum = z.enum(
  REQUIRED_SECTION_BLOCKS as unknown as [RequiredSectionBlock, ...RequiredSectionBlock[]],
);
const optionalSectionEnum = z.enum(
  OPTIONAL_SECTION_BLOCKS as unknown as [OptionalSectionBlock, ...OptionalSectionBlock[]],
);
const allSectionEnum = z.enum(
  ALL_SECTION_BLOCKS as unknown as [SectionBlockId, ...SectionBlockId[]],
);

/**
 * Zod schema gốc chuẩn hóa dùng chung cho cả kiểm duyệt chặt (Studio/API)
 * và kiểm duyệt an toàn kèm fallback (giao diện hiển thị thiệp khách).
 */
export const aiDynamicTemplateConfigSchema = z.object({
  schemaVersion: z.literal(AI_TEMPLATE_SCHEMA_VERSION, {
    errorMap: () => ({
      message: `Phiên bản cấu hình mẫu bắt buộc phải là ${AI_TEMPLATE_SCHEMA_VERSION}.`,
    }),
  }),
  fontPair: z.enum(FONT_PAIR_IDS as unknown as [typeof FONT_PAIR_IDS[number], ...typeof FONT_PAIR_IDS[number][]], {
    errorMap: () => ({ message: 'Cặp phông chữ không nằm trong danh sách hỗ trợ.' }),
  }),
  animationProfile: z.enum(
    ANIMATION_PROFILES as unknown as [typeof ANIMATION_PROFILES[number], ...typeof ANIMATION_PROFILES[number][]],
    { errorMap: () => ({ message: 'Hồ sơ chuyển động không hợp lệ.' }) },
  ),
  ambientEffect: z.enum(
    AMBIENT_EFFECTS as unknown as [typeof AMBIENT_EFFECTS[number], ...typeof AMBIENT_EFFECTS[number][]],
    { errorMap: () => ({ message: 'Hiệu ứng nền không hợp lệ.' }) },
  ),
  tokens: z.object({
    bgPrimary: strictHexColorSchema,
    bgSurface: strictHexColorSchema,
    textPrimary: strictHexColorSchema,
    textMuted: strictHexColorSchema,
    accent: strictHexColorSchema,
    accentText: strictHexColorSchema,
    overlayOpacity: z
      .number({ invalid_type_error: 'Độ mờ lớp phủ phải là số thực từ 0 đến 0.85.' })
      .min(0, 'Độ mờ lớp phủ không được nhỏ hơn 0.')
      .max(MAX_SEMANTIC_OVERLAY_OPACITY, 'Độ mờ lớp phủ không được vượt quá 0.85.'),
  }),
  layoutVariants: z.object({
    heroVariant: z.enum(HERO_VARIANTS as unknown as [typeof HERO_VARIANTS[number], ...typeof HERO_VARIANTS[number][]], {
      errorMap: () => ({ message: 'Biến thể khối mở đầu không hợp lệ.' }),
    }),
    albumVariant: z.enum(ALBUM_VARIANTS as unknown as [typeof ALBUM_VARIANTS[number], ...typeof ALBUM_VARIANTS[number][]], {
      errorMap: () => ({ message: 'Biến thể khối album ảnh không hợp lệ.' }),
    }),
    familyVariant: z.enum(
      FAMILY_VARIANTS as unknown as [typeof FAMILY_VARIANTS[number], ...typeof FAMILY_VARIANTS[number][]],
      { errorMap: () => ({ message: 'Biến thể khối thông tin gia đình không hợp lệ.' }) },
    ),
    eventVariant: z.enum(EVENT_VARIANTS as unknown as [typeof EVENT_VARIANTS[number], ...typeof EVENT_VARIANTS[number][]], {
      errorMap: () => ({ message: 'Biến thể khối lịch lễ không hợp lệ.' }),
    }),
  }),
  requiredSections: z
    .array(requiredSectionEnum)
    .min(1, 'Danh sách khối bắt buộc không được để trống.')
    .transform((items) => deduplicatePreserveOrder(items))
    .refine(
      (items) => REQUIRED_SECTION_BLOCKS.every((req) => items.includes(req)),
      `Phải bao gồm đầy đủ các khối bắt buộc: ${REQUIRED_SECTION_BLOCKS.join(', ')}.`,
    ),
  optionalSections: z
    .array(optionalSectionEnum)
    .transform((items) => deduplicatePreserveOrder(items)),
  sectionOrder: z
    .array(allSectionEnum)
    .min(1, 'Thứ tự các khối hiển thị không được để trống.')
    .transform((items) => deduplicatePreserveOrder(items))
    .refine(
      (items) => REQUIRED_SECTION_BLOCKS.every((req) => items.includes(req)),
      `Thứ tự hiển thị bắt buộc phải chứa đủ các khối cốt lõi: ${REQUIRED_SECTION_BLOCKS.join(', ')}.`,
    ),
  backgroundLayers: z
    .object({
      coverLayerPath: optionalRelativeAssetPathSchema,
      patternLayerPath: optionalRelativeAssetPathSchema,
      frameLayerPath: optionalRelativeAssetPathSchema,
      patternRepeat: z.enum(['repeat', 'no-repeat', 'cover']).optional(),
    })
    .optional(),
  decorativeSvg: svgStringFieldSchema,
  suggestedMoodTag: z
    .enum(MUSIC_TRACK_MOOD_TAGS, {
      errorMap: () => ({ message: 'Phong cách âm nhạc gợi ý không hợp lệ.' }),
    })
    .nullable()
    .optional(),
  musicConfig: musicConfigSchema.nullable().optional(),
  styleCopy: z.object({
    openingEyebrow: z.string().trim().min(1, 'Nhãn mở đầu không được để trống').max(120),
    openingSubtitle: z.string().trim().min(1, 'Lời dẫn mở đầu không được để trống').max(240),
    invitationHeadline: z.string().trim().min(1, 'Tiêu đề lời mời không được để trống').max(140),
    eventsSectionTitle: z.string().trim().min(1, 'Tiêu đề lịch lễ không được để trống').max(100),
    familySectionTitle: z.string().trim().min(1, 'Tiêu đề hai họ không được để trống').max(100),
    albumSectionTitle: z.string().trim().min(1, 'Tiêu đề album không được để trống').max(100),
    rsvpSectionTitle: z.string().trim().min(1, 'Tiêu đề xác nhận tham dự không được để trống').max(100),
    giftSectionTitle: z.string().trim().min(1, 'Tiêu đề hộp mừng cưới không được để trống').max(100),
    thankYouNote: z.string().trim().min(1, 'Lời cảm ơn ngắn không được để trống').max(300),
  }),
});

/**
 * Cấu hình mặc định chuẩn phiên bản 1 dùng để bù lấp an toàn tại tầng hiển thị khách hàng.
 */
export const DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG: AiDynamicTemplateConfig = {
  schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
  fontPair: 'playfair-be-vietnam',
  animationProfile: 'editorial-slide',
  ambientEffect: 'none',
  tokens: {
    bgPrimary: '#FFFDFD',
    bgSurface: '#FFFFFF',
    textPrimary: '#2D2426',
    textMuted: '#6A5C5F',
    accent: '#8C3B4A',
    accentText: '#FFFFFF',
    overlayOpacity: 0.35,
  },
  layoutVariants: {
    heroVariant: 'centered-crest',
    albumVariant: 'masonry-grid',
    familyVariant: 'side-by-side',
    eventVariant: 'timeline-cards',
  },
  requiredSections: [...REQUIRED_SECTION_BLOCKS],
  optionalSections: ['envelope', 'countdown', 'calendar', 'family', 'album', 'music', 'map', 'thankyou'],
  sectionOrder: [
    'envelope',
    'hero',
    'countdown',
    'family',
    'events',
    'calendar',
    'album',
    'map',
    'rsvp',
    'giftbox',
    'music',
    'thankyou',
  ],
  backgroundLayers: {
    coverLayerPath: null,
    patternLayerPath: null,
    frameLayerPath: null,
    patternRepeat: 'no-repeat',
  },
  decorativeSvg: null,
  styleCopy: {
    openingEyebrow: 'Trân Trọng Báo Tin Lễ Thành Hôn',
    openingSubtitle: 'Hạnh phúc lớn nhất là được đón tiếp người thương trong ngày trọng đại.',
    invitationHeadline: 'Trân Trọng Kính Mời',
    eventsSectionTitle: 'Thời Gian & Địa Điểm Tổ Chức',
    familySectionTitle: 'Thông Tin Hai Gia Đình',
    albumSectionTitle: 'Khoảnh Khắc Hạnh Phúc',
    rsvpSectionTitle: 'Xác Nhận Tham Dự & Gửi Lời Chúc',
    giftSectionTitle: 'Hộp Mừng Cưới',
    thankYouNote: 'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.',
  },
};

export {
  calculateHexContrastRatio,
  evaluateTemplateColorContrast,
  type ContrastCheckResult,
  type ContrastWarning,
};

export interface StrictAiValidationIssue {
  path: string;
  message: string;
}

export interface StrictAiValidationResult {
  success: boolean;
  data: AiDynamicTemplateConfig | null;
  error: string | null;
  issues: StrictAiValidationIssue[];
  warnings: ContrastWarning[];
}

/**
 * Hàm 1 — Kiểm duyệt chặt:
 * Dùng ngay khi nhận cấu hình từ công cụ tạo mẫu tự động và khi Quản trị viên bấm Lưu hoặc Xuất bản.
 * Tuyệt đối không tự điền fallback nếu thiếu trường hoặc sai cấu trúc.
 */
export function validateStrictAiConfig(rawInput: unknown): StrictAiValidationResult {
  const parsed = aiDynamicTemplateConfigSchema.safeParse(rawInput);

  if (!parsed.success) {
    const issues: StrictAiValidationIssue[] = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.') || 'config',
      message: issue.message,
    }));

    return {
      success: false,
      data: null,
      error: issues[0]?.message || 'Cấu hình mẫu thiệp chưa đúng định dạng hoặc thiếu thông số bắt buộc.',
      issues,
      warnings: [],
    };
  }

  const contrast = evaluateTemplateColorContrast(parsed.data.tokens);

  return {
    success: true,
    data: parsed.data,
    error: null,
    issues: [],
    warnings: contrast.warnings,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Hàm 2 — Kiểm duyệt an toàn kèm Fallback:
 * Chỉ dùng tại tầng hiển thị thiệp cho khách hàng.
 * Nếu dữ liệu bị thiếu trường hoặc sai phiên bản cũ, tự động bù lấp giá trị mặc định chuẩn
 * để thiệp cưới không bao giờ gặp lỗi sập trắng trang.
 */
export function parseSafeTemplateConfig(rawInput: unknown): {
  config: AiDynamicTemplateConfig;
  usedFallback: boolean;
} {
  const strictDirect = aiDynamicTemplateConfigSchema.safeParse(rawInput);
  if (strictDirect.success) {
    return {
      config: strictDirect.data,
      usedFallback: false,
    };
  }

  const defaults = DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG;
  const raw = isPlainObject(rawInput) ? rawInput : {};
  const rawTokens = isPlainObject(raw.tokens) ? raw.tokens : {};
  const rawVariants = isPlainObject(raw.layoutVariants) ? raw.layoutVariants : {};
  const rawBgLayers = isPlainObject(raw.backgroundLayers) ? raw.backgroundLayers : {};
  const rawCopy = isPlainObject(raw.styleCopy) ? raw.styleCopy : {};

  const safeHex = (val: unknown, fallback: HexColor): HexColor => {
    const parsed = strictHexColorSchema.safeParse(val);
    return parsed.success ? parsed.data : fallback;
  };

  const safeOverlay =
    typeof rawTokens.overlayOpacity === 'number' && Number.isFinite(rawTokens.overlayOpacity)
      ? Math.min(MAX_SEMANTIC_OVERLAY_OPACITY, Math.max(0, rawTokens.overlayOpacity))
      : defaults.tokens.overlayOpacity;

  const pickEnum = <T extends string>(
    allowed: readonly T[],
    val: unknown,
    fallback: T,
  ): T => (typeof val === 'string' && (allowed as readonly string[]).includes(val) ? (val as T) : fallback);

  const safeText = (val: unknown, fallback: string, maxLen: number): string => {
    if (typeof val !== 'string') {
      return fallback;
    }
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
  };

  const rawOptional = Array.isArray(raw.optionalSections)
    ? deduplicatePreserveOrder(
        raw.optionalSections.filter(
          (item): item is OptionalSectionBlock =>
            typeof item === 'string' && (OPTIONAL_SECTION_BLOCKS as readonly string[]).includes(item),
        ),
      )
    : [...defaults.optionalSections];

  const rawOrder = Array.isArray(raw.sectionOrder)
    ? deduplicatePreserveOrder(
        raw.sectionOrder.filter(
          (item): item is SectionBlockId =>
            typeof item === 'string' && (ALL_SECTION_BLOCKS as readonly string[]).includes(item),
        ),
      )
    : [...defaults.sectionOrder];

  for (const reqBlock of REQUIRED_SECTION_BLOCKS) {
    if (!rawOrder.includes(reqBlock)) {
      rawOrder.push(reqBlock);
    }
  }

  const safeRelativePath = (val: unknown): TemplateRelativeAssetPath | null => {
    const parsed = optionalRelativeAssetPathSchema.safeParse(val);
    return parsed.success ? (parsed.data ?? null) : null;
  };

  const safeSvg = typeof raw.decorativeSvg === 'string' ? sanitizeTemplateSvgSafe(raw.decorativeSvg) : null;
  const parsedMoodTag =
    typeof raw.suggestedMoodTag === 'string' &&
    (MUSIC_TRACK_MOOD_TAGS as readonly string[]).includes(raw.suggestedMoodTag)
      ? (raw.suggestedMoodTag as (typeof MUSIC_TRACK_MOOD_TAGS)[number])
      : null;
  const parsedMusicConfig = raw.musicConfig ? musicConfigSchema.safeParse(raw.musicConfig) : null;

  const safeConfig: AiDynamicTemplateConfig = {
    schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
    fontPair: pickEnum(FONT_PAIR_IDS, raw.fontPair, defaults.fontPair),
    animationProfile: pickEnum(ANIMATION_PROFILES, raw.animationProfile, defaults.animationProfile),
    ambientEffect: pickEnum(AMBIENT_EFFECTS, raw.ambientEffect, defaults.ambientEffect),
    tokens: {
      bgPrimary: safeHex(rawTokens.bgPrimary, defaults.tokens.bgPrimary),
      bgSurface: safeHex(rawTokens.bgSurface, defaults.tokens.bgSurface),
      textPrimary: safeHex(rawTokens.textPrimary, defaults.tokens.textPrimary),
      textMuted: safeHex(rawTokens.textMuted, defaults.tokens.textMuted),
      accent: safeHex(rawTokens.accent, defaults.tokens.accent),
      accentText: safeHex(rawTokens.accentText, defaults.tokens.accentText),
      overlayOpacity: safeOverlay,
    },
    layoutVariants: {
      heroVariant: pickEnum(HERO_VARIANTS, rawVariants.heroVariant, defaults.layoutVariants.heroVariant),
      albumVariant: pickEnum(ALBUM_VARIANTS, rawVariants.albumVariant, defaults.layoutVariants.albumVariant),
      familyVariant: pickEnum(FAMILY_VARIANTS, rawVariants.familyVariant, defaults.layoutVariants.familyVariant),
      eventVariant: pickEnum(EVENT_VARIANTS, rawVariants.eventVariant, defaults.layoutVariants.eventVariant),
    },
    requiredSections: [...REQUIRED_SECTION_BLOCKS],
    optionalSections: rawOptional,
    sectionOrder: rawOrder,
    backgroundLayers: {
      coverLayerPath: safeRelativePath(rawBgLayers.coverLayerPath),
      patternLayerPath: safeRelativePath(rawBgLayers.patternLayerPath),
      frameLayerPath: safeRelativePath(rawBgLayers.frameLayerPath),
      patternRepeat: pickEnum(['repeat', 'no-repeat', 'cover'] as const, rawBgLayers.patternRepeat, 'no-repeat'),
    },
    decorativeSvg: safeSvg,
    ...(parsedMoodTag ? { suggestedMoodTag: parsedMoodTag } : {}),
    ...(parsedMusicConfig?.success ? { musicConfig: parsedMusicConfig.data } : {}),
    styleCopy: {
      openingEyebrow: safeText(rawCopy.openingEyebrow, defaults.styleCopy.openingEyebrow, 120),
      openingSubtitle: safeText(rawCopy.openingSubtitle, defaults.styleCopy.openingSubtitle, 240),
      invitationHeadline: safeText(rawCopy.invitationHeadline, defaults.styleCopy.invitationHeadline, 140),
      eventsSectionTitle: safeText(rawCopy.eventsSectionTitle, defaults.styleCopy.eventsSectionTitle, 100),
      familySectionTitle: safeText(rawCopy.familySectionTitle, defaults.styleCopy.familySectionTitle, 100),
      albumSectionTitle: safeText(rawCopy.albumSectionTitle, defaults.styleCopy.albumSectionTitle, 100),
      rsvpSectionTitle: safeText(rawCopy.rsvpSectionTitle, defaults.styleCopy.rsvpSectionTitle, 100),
      giftSectionTitle: safeText(rawCopy.giftSectionTitle, defaults.styleCopy.giftSectionTitle, 100),
      thankYouNote: safeText(rawCopy.thankYouNote, defaults.styleCopy.thankYouNote, 300),
    },
  };

  return {
    config: safeConfig,
    usedFallback: true,
  };
}
