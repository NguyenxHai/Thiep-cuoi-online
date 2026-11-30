import {
  createPartFromBase64,
  GoogleGenAI,
  Type,
  type Schema,
} from '@google/genai';
import { getGeminiEnv, type GeminiEnv } from '../config/env';
import { sanitizeTemplateSvgStrict } from '../security/svg-sanitizer';
import {
  downloadTemplateBackgroundFromStorage,
  type DownloadedTemplateBackground,
} from '../storage/supabase-storage.service';
import {
  AI_TEMPLATE_SCHEMA_VERSION,
  ALBUM_VARIANTS,
  ALL_SECTION_BLOCKS,
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  EVENT_VARIANTS,
  FAMILY_VARIANTS,
  FONT_PAIR_IDS,
  FONT_PAIR_SPECS,
  HERO_VARIANTS,
  MAX_SEMANTIC_OVERLAY_OPACITY,
  OPTIONAL_SECTION_BLOCKS,
  REQUIRED_SECTION_BLOCKS,
  type AiDynamicTemplateConfig,
  type AmbientEffect,
  type AnimationProfile,
  type FontPairId,
  type HexColor,
  type OptionalSectionBlock,
  type SectionBlockId,
} from '../types/ai-template.types';
import type { ServiceResult } from '../types/common.types';
import { MUSIC_TRACK_MOOD_TAGS } from '../types/music.types';
import type { TemplateStyleCategory } from '../types/template.types';
import {
  calculateHexContrastRatio,
  evaluateTemplateColorContrast,
  validateStrictAiConfig,
  type ContrastWarning,
} from '../validators/ai-template.validator';

export const DEFAULT_GEMINI_TIMEOUT_MS = 28_000;
export const GEMINI_MAX_OUTPUT_TOKENS = 4096;
export const GEMINI_TEMPERATURE = 0.4;
export const GEMINI_RETRY_TEMPERATURE = 0.2;

export type TemplateBlockDensityPreference = 'compact' | 'standard' | 'full';

export interface GenerateAiTemplateInput {
  /** Đường dẫn ảnh nền tương đối trong Supabase Storage (templates/drafts/... hoặc templates/published/...). */
  background_path: string;
  /** Mô tả phong cách thiết kế mong muốn của Admin. */
  stylePrompt: string;
  /** Hồ sơ hiệu ứng chuyển động từ allowlist (hoặc 'auto' để AI tự chọn). */
  animationProfile?: AnimationProfile | 'auto';
  /** Hiệu ứng không khí nền tùy chọn (hoặc 'auto'). */
  ambientEffect?: AmbientEffect | 'auto';
  /** Cặp phông chữ tiếng Việt từ allowlist (hoặc 'auto' để AI tự chọn). */
  fontPair?: FontPairId | 'auto';
  /** Số lượng khối hoặc mức độ đầy đủ khối hiển thị. */
  sectionCount?: number | TemplateBlockDensityPreference;
  /** Danh sách khối tùy chọn Admin muốn ưu tiên giữ lại. */
  preferredOptionalSections?: OptionalSectionBlock[];
  /** Nhóm phong cách định hướng (hiện đại, truyền thống, chibi, tối giản). */
  styleCategory?: TemplateStyleCategory;
}

export interface GenerateAiTemplateResult {
  config: AiDynamicTemplateConfig;
  warnings: ContrastWarning[];
  autoRemediatedContrast: boolean;
  modelUsed: string;
  attempts: number;
  backgroundStoragePath: string;
}

export type GeminiGenerateErrorCode =
  | 'VALIDATION_ERROR'
  | 'MISSING_API_KEY'
  | 'SSRF_OR_STORAGE_ERROR'
  | 'RATE_LIMIT'
  | 'SAFETY_BLOCKED'
  | 'TIMEOUT'
  | 'INVALID_AI_OUTPUT'
  | 'UPSTREAM_ERROR';

export interface GenerateAiTemplateOutcome extends ServiceResult<GenerateAiTemplateResult> {
  errorCode?: GeminiGenerateErrorCode;
}

class GeminiClassifiedError extends Error {
  constructor(
    public readonly errorCode: GeminiGenerateErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'GeminiClassifiedError';
  }
}

export interface GeminiClientAdapter {
  generateJsonText(params: {
    model: string;
    systemInstruction: string;
    promptText: string;
    imageBase64: string;
    imageMimeType: string;
    responseSchema: Schema;
    temperature: number;
    maxOutputTokens: number;
    abortSignal: AbortSignal;
  }): Promise<string>;
}

export interface GeminiTemplateServiceDeps {
  readEnv?: () => GeminiEnv;
  downloadBackground?: (backgroundPath: string) => Promise<DownloadedTemplateBackground>;
  createClient?: (apiKey: string) => GeminiClientAdapter;
  timeoutMs?: number;
}

const FONT_LABELS_GUIDE = FONT_PAIR_IDS.map((id) => `${id}: ${FONT_PAIR_SPECS[id].label}`).join('\n- ');

const SAFETY_BLOCK_REASONS = new Set([
  'SAFETY',
  'PROHIBITED_CONTENT',
  'BLOCKLIST',
  'SPII',
  'IMAGE_SAFETY',
  'RECITATION',
]);

function createSdkClientAdapter(apiKey: string): GeminiClientAdapter {
  const ai = new GoogleGenAI({ apiKey });

  return {
    async generateJsonText(params) {
      const response = await ai.models.generateContent({
        model: params.model,
        contents: [
          params.promptText,
          createPartFromBase64(params.imageBase64, params.imageMimeType),
        ],
        config: {
          systemInstruction: params.systemInstruction,
          temperature: params.temperature,
          maxOutputTokens: params.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
          abortSignal: params.abortSignal,
        },
      });

      const promptBlockReason = response.promptFeedback?.blockReason;
      const candidateFinishReason = response.candidates?.[0]?.finishReason;
      if (
        (promptBlockReason && SAFETY_BLOCK_REASONS.has(String(promptBlockReason))) ||
        (candidateFinishReason && SAFETY_BLOCK_REASONS.has(String(candidateFinishReason)))
      ) {
        throw new GeminiClassifiedError(
          'SAFETY_BLOCKED',
          'Ảnh nền hoặc nội dung mô tả bị bộ lọc an toàn nội dung từ chối. Vui lòng chọn ảnh nền khác hoặc điều chỉnh mô tả.',
        );
      }

      return response.text ?? '';
    },
  };
}

function isOneOf<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function resolveTargetSectionCount(
  sectionCount: number | TemplateBlockDensityPreference | undefined,
): { targetCount: number | null; guidance: string } {
  if (typeof sectionCount === 'number' && Number.isFinite(sectionCount)) {
    const clamped = Math.min(
      ALL_SECTION_BLOCKS.length,
      Math.max(REQUIRED_SECTION_BLOCKS.length, Math.round(sectionCount)),
    );
    return {
      targetCount: clamped,
      guidance: `Độ dài danh sách sectionOrder chính xác khoảng ${clamped} khối (luôn bao gồm đủ ${REQUIRED_SECTION_BLOCKS.length} khối bắt buộc: ${REQUIRED_SECTION_BLOCKS.join(', ')}).`,
    };
  }

  if (sectionCount === 'compact') {
    return {
      targetCount: 6,
      guidance:
        'Bố cục cô đọng gồm 6 khối (gồm 4 khối bắt buộc hero, events, rsvp, giftbox cộng thêm 2 khối tùy chọn tiêu biểu nhất như envelope, thankyou).',
    };
  }

  if (sectionCount === 'full') {
    return {
      targetCount: ALL_SECTION_BLOCKS.length,
      guidance:
        'Bố cục đầy đủ trọn vẹn tất cả khối trải nghiệm (ưu tiên giữ envelope, countdown, calendar, family, events, love_story, timeline, dresscode, album, map, rsvp, giftbox, music, thankyou).',
    };
  }

  if (sectionCount === 'standard') {
    return {
      targetCount: 10,
      guidance:
        'Bố cục cân bằng tiêu chuẩn gồm khoảng 9–10 khối (luôn có 4 khối bắt buộc hero, events, rsvp, giftbox và các khối cốt lõi như envelope, countdown, family, album, map, thankyou).',
    };
  }

  return {
    targetCount: null,
    guidance:
      'Chọn số lượng khối hài hòa với ảnh nền (thường 9–12 khối, luôn bao gồm đủ hero, events, rsvp, giftbox).',
  };
}

/**
 * Xây dựng Schema ràng buộc chặt đầu ra có cấu trúc (Structured Outputs) cho Gemini API
 * bám sát danh sách cho phép trong src/types/ai-template.types.ts.
 */
export function buildGeminiTemplateResponseSchema(
  options: {
    lockedFontPair?: FontPairId;
    lockedAnimationProfile?: AnimationProfile;
    lockedAmbientEffect?: AmbientEffect;
  } = {},
): Schema {
  const fontEnum = options.lockedFontPair ? [options.lockedFontPair] : [...FONT_PAIR_IDS];
  const animationEnum = options.lockedAnimationProfile
    ? [options.lockedAnimationProfile]
    : [...ANIMATION_PROFILES];
  const ambientEnum = options.lockedAmbientEffect
    ? [options.lockedAmbientEffect]
    : [...AMBIENT_EFFECTS];

  return {
    type: Type.OBJECT,
    properties: {
      fontPair: {
        type: Type.STRING,
        format: 'enum',
        enum: fontEnum,
        description: 'Mã cặp phông chữ tiếng Việt hợp lệ từ danh sách đóng.',
      },
      animationProfile: {
        type: Type.STRING,
        format: 'enum',
        enum: animationEnum,
        description: 'Hồ sơ hiệu ứng chuyển động khi cuộn trang.',
      },
      ambientEffect: {
        type: Type.STRING,
        format: 'enum',
        enum: ambientEnum,
        description: 'Hiệu ứng hạt không khí nhẹ trên nền thiệp.',
      },
      tokens: {
        type: Type.OBJECT,
        properties: {
          bgPrimary: {
            type: Type.STRING,
            description: 'Mã màu nền tổng thể 6 ký tự #RRGGBB (ví dụ #FAF6F2).',
          },
          bgSurface: {
            type: Type.STRING,
            description: 'Mã màu nền thẻ nội dung #RRGGBB có độ tương phản cao với textPrimary.',
          },
          textPrimary: {
            type: Type.STRING,
            description: 'Mã màu chữ chính #RRGGBB (tỷ lệ tương phản với bgSurface >= 4.5:1).',
          },
          textMuted: {
            type: Type.STRING,
            description: 'Mã màu chữ phụ #RRGGBB (tỷ lệ tương phản với bgSurface >= 3.0:1).',
          },
          accent: {
            type: Type.STRING,
            description: 'Mã màu nhấn chủ đạo #RRGGBB rút ra hài hòa từ ảnh nền.',
          },
          accentText: {
            type: Type.STRING,
            description: 'Mã màu chữ trên nền accent #RRGGBB (tỷ lệ tương phản với accent >= 4.5:1).',
          },
          overlayOpacity: {
            type: Type.NUMBER,
            minimum: 0,
            maximum: MAX_SEMANTIC_OVERLAY_OPACITY,
            description: 'Độ mờ lớp phủ bán trong suốt trên ảnh nền từ 0.15 đến 0.85.',
          },
        },
        required: [
          'bgPrimary',
          'bgSurface',
          'textPrimary',
          'textMuted',
          'accent',
          'accentText',
          'overlayOpacity',
        ],
      },
      layoutVariants: {
        type: Type.OBJECT,
        properties: {
          heroVariant: {
            type: Type.STRING,
            format: 'enum',
            enum: [...HERO_VARIANTS],
          },
          albumVariant: {
            type: Type.STRING,
            format: 'enum',
            enum: [...ALBUM_VARIANTS],
          },
          familyVariant: {
            type: Type.STRING,
            format: 'enum',
            enum: [...FAMILY_VARIANTS],
          },
          eventVariant: {
            type: Type.STRING,
            format: 'enum',
            enum: [...EVENT_VARIANTS],
          },
        },
        required: ['heroVariant', 'albumVariant', 'familyVariant', 'eventVariant'],
      },
      optionalSections: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          format: 'enum',
          enum: [...OPTIONAL_SECTION_BLOCKS],
        },
        description: 'Danh sách các khối tùy chọn được kích hoạt.',
      },
      sectionOrder: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          format: 'enum',
          enum: [...ALL_SECTION_BLOCKS],
        },
        description:
          'Thứ tự sắp xếp toàn bộ các khối trên trang thiệp (bắt buộc phải chứa hero, events, rsvp, giftbox).',
      },
      patternRepeat: {
        type: Type.STRING,
        format: 'enum',
        enum: ['cover', 'no-repeat', 'repeat'],
        description: 'Kiểu hiển thị ảnh nền.',
      },
      decorativeSvg: {
        type: Type.STRING,
        nullable: true,
        description:
          'Chuỗi SVG họa tiết trang trí duy nhất có viewBox hợp lệ (<svg viewBox="0 0 120 24">...</svg>), nét/tô dùng currentColor, dưới 4 KB, không chứa script, style, defs, gradient, image, use, width/height; hoặc null.',
      },
      suggestedMoodTag: {
        type: Type.STRING,
        format: 'enum',
        enum: [...MUSIC_TRACK_MOOD_TAGS],
        description:
          'Thẻ phong cách nhạc nền phù hợp nhất với bầu không khí mẫu thiệp: romantic, traditional, modern, cheerful hoặc instrumental.',
      },
      styleCopy: {
        type: Type.OBJECT,
        properties: {
          openingEyebrow: { type: Type.STRING },
          openingSubtitle: { type: Type.STRING },
          invitationHeadline: { type: Type.STRING },
          eventsSectionTitle: { type: Type.STRING },
          familySectionTitle: { type: Type.STRING },
          albumSectionTitle: { type: Type.STRING },
          rsvpSectionTitle: { type: Type.STRING },
          giftSectionTitle: { type: Type.STRING },
          thankYouNote: { type: Type.STRING },
        },
        required: [
          'openingEyebrow',
          'openingSubtitle',
          'invitationHeadline',
          'eventsSectionTitle',
          'familySectionTitle',
          'albumSectionTitle',
          'rsvpSectionTitle',
          'giftSectionTitle',
          'thankYouNote',
        ],
      },
    },
    required: [
      'fontPair',
      'animationProfile',
      'ambientEffect',
      'tokens',
      'layoutVariants',
      'optionalSections',
      'sectionOrder',
      'patternRepeat',
      'decorativeSvg',
      'suggestedMoodTag',
      'styleCopy',
    ],
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim();
  return [
    Number.parseInt(clean.slice(1, 3), 16),
    Number.parseInt(clean.slice(3, 5), 16),
    Number.parseInt(clean.slice(5, 7), 16),
  ];
}

function formatRgbToHex(r: number, g: number, b: number): HexColor {
  const clampByte = (val: number) => Math.max(0, Math.min(255, Math.round(val)));
  const toHex = (val: number) => clampByte(val).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}` as HexColor;
}

function blendHexColor(fromHex: string, towardHex: string, ratio: number): HexColor {
  const [r1, g1, b1] = parseHexRgb(fromHex);
  const [r2, g2, b2] = parseHexRgb(towardHex);
  const t = Math.max(0, Math.min(1, ratio));
  return formatRgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function getSimpleLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function findReadableForegroundToward(
  foregroundHex: string,
  backgroundHex: string,
  targetHex: HexColor,
  minRatio: number,
): HexColor {
  if (calculateHexContrastRatio(foregroundHex, backgroundHex) >= minRatio) {
    return foregroundHex.toUpperCase() as HexColor;
  }

  for (let step = 1; step <= 10; step += 1) {
    const candidate = blendHexColor(foregroundHex, targetHex, step / 10);
    if (calculateHexContrastRatio(candidate, backgroundHex) >= minRatio) {
      return candidate;
    }
  }

  return targetHex;
}

/**
 * Tự động cân chỉnh lại màu chữ tương phản và tăng độ mờ lớp phủ overlay bằng thuật toán WCAG
 * khi cấu hình mẫu chỉ gặp lỗi tương phản mà vẫn chuẩn cấu trúc, tránh phải gọi lại Gemini API.
 */
export function autoRemediateTemplateContrast(config: AiDynamicTemplateConfig): {
  config: AiDynamicTemplateConfig;
  adjusted: boolean;
  warnings: ContrastWarning[];
} {
  const nextTokens = { ...config.tokens };
  const initialContrast = evaluateTemplateColorContrast(nextTokens);
  const bgPrimaryTextContrast = calculateHexContrastRatio(
    nextTokens.textPrimary,
    nextTokens.bgPrimary,
  );

  if (initialContrast.passed && bgPrimaryTextContrast >= 4.5) {
    return {
      config,
      adjusted: false,
      warnings: initialContrast.warnings,
    };
  }

  const isLightSurface = getSimpleLuminance(nextTokens.bgSurface) >= 0.179;
  const preferredInkTarget: HexColor = isLightSurface ? '#1A1315' : '#FFFDFD';
  const preferredMutedTarget: HexColor = isLightSurface ? '#4A3E41' : '#E5DCE0';

  if (calculateHexContrastRatio(nextTokens.textPrimary, nextTokens.bgSurface) < 4.5) {
    nextTokens.textPrimary = findReadableForegroundToward(
      nextTokens.textPrimary,
      nextTokens.bgSurface,
      preferredInkTarget,
      4.8,
    );
  }

  if (calculateHexContrastRatio(nextTokens.textMuted, nextTokens.bgSurface) < 3.0) {
    nextTokens.textMuted = findReadableForegroundToward(
      nextTokens.textMuted,
      nextTokens.bgSurface,
      preferredMutedTarget,
      3.4,
    );
  }

  if (calculateHexContrastRatio(nextTokens.accentText, nextTokens.accent) < 4.5) {
    const whiteRatio = calculateHexContrastRatio('#FFFFFF', nextTokens.accent);
    const darkRatio = calculateHexContrastRatio('#1A1315', nextTokens.accent);
    nextTokens.accentText = whiteRatio >= darkRatio ? '#FFFFFF' : '#1A1315';
  }

  // Đảm bảo lớp nền chính + lớp phủ overlay có độ tương phản đồng nhất với màu chữ chính
  if (calculateHexContrastRatio(nextTokens.textPrimary, nextTokens.bgPrimary) < 4.5) {
    nextTokens.bgPrimary = findReadableForegroundToward(
      nextTokens.bgPrimary,
      nextTokens.textPrimary,
      nextTokens.bgSurface,
      4.5,
    );
  }

  nextTokens.overlayOpacity = Number(
    Math.min(MAX_SEMANTIC_OVERLAY_OPACITY, Math.max(nextTokens.overlayOpacity, 0.55)).toFixed(2),
  );

  const nextConfig: AiDynamicTemplateConfig = {
    ...config,
    tokens: nextTokens,
  };

  const recheck = evaluateTemplateColorContrast(nextConfig.tokens);
  return {
    config: nextConfig,
    adjusted: true,
    warnings: recheck.warnings,
  };
}

function buildSystemInstruction(): string {
  return [
    'Bạn là Giám đốc nghệ thuật chuyên thiết kế thiệp cưới trực tuyến cao cấp tại Việt Nam.',
    'Nhiệm vụ: Phân tích hình ảnh phông nền đính kèm kết hợp mô tả phong cách để đề xuất cấu hình giao diện JSON chuẩn.',
    'Nguyên tắc bắt buộc:',
    '1. styleCopy chỉ chứa nhãn tiêu đề trang trí chung và lời chúc ngắn gọn mang tính phong cách; tuyệt đối KHÔNG bịa tên cô dâu chú rể, ngày cưới, địa điểm, số điện thoại hay thông tin ngân hàng.',
    '2. Đảm bảo độ tương phản màu cao: textPrimary trên bgSurface >= 4.5:1, textMuted trên bgSurface >= 3.0:1, accentText trên accent >= 4.5:1, dùng mã hex 6 ký tự #RRGGBB.',
    '3. Chỉ chọn fontPair, animationProfile, ambientEffect, layoutVariants, optionalSections và sectionOrder trong tập enum cho phép.',
    '4. Nếu sinh decorativeSvg: chỉ xuất duy nhất 1 thẻ <svg viewBox="..."> đơn giản dưới 4 KB, tô/nét bằng currentColor, KHÔNG chứa script, style, defs, linearGradient, radialGradient, image, use, foreignObject, thuộc tính width/height hay on*; hoặc đặt null nếu ảnh nền đã giàu họa tiết.',
  ].join('\n');
}

function buildPromptText(options: {
  stylePrompt: string;
  styleCategory?: TemplateStyleCategory;
  lockedFontPair?: FontPairId;
  lockedAnimationProfile?: AnimationProfile;
  lockedAmbientEffect?: AmbientEffect;
  sectionGuidance: string;
  preferredOptionalSections: OptionalSectionBlock[];
  retryErrorFeedback?: string | null;
}): string {
  const lines = [
    `Mô tả phong cách của quản trị viên: "${options.stylePrompt}"`,
    options.styleCategory ? `Nhóm phong cách định hướng: ${options.styleCategory}` : '',
    options.lockedFontPair
      ? `Cặp phông chữ BẮT BUỘC giữ nguyên: ${options.lockedFontPair}`
      : `Chọn 1 cặp fontPair tiếng Việt phù hợp nhất trong danh sách:\n- ${FONT_LABELS_GUIDE}`,
    options.lockedAnimationProfile
      ? `Hồ sơ chuyển động BẮT BUỘC giữ nguyên: ${options.lockedAnimationProfile}`
      : `Chọn 1 animationProfile phù hợp trong: ${ANIMATION_PROFILES.join(', ')}`,
    options.lockedAmbientEffect
      ? `Hiệu ứng nền BẮT BUỘC giữ nguyên: ${options.lockedAmbientEffect}`
      : `Chọn 1 ambientEffect tinh tế trong: ${AMBIENT_EFFECTS.join(', ')}`,
    `Chọn 1 suggestedMoodTag cho nhạc nền thiệp cưới trong: ${MUSIC_TRACK_MOOD_TAGS.join(', ')}`,
    `Yêu cầu số lượng & sắp xếp khối: ${options.sectionGuidance}`,
    options.preferredOptionalSections.length > 0
      ? `Ưu tiên đưa các khối tùy chọn này vào optionalSections và sectionOrder: ${options.preferredOptionalSections.join(', ')}`
      : '',
  ].filter(Boolean);

  if (options.retryErrorFeedback) {
    lines.push(
      `\nCẢNH BÁO SỬA LỖI LẦN TRƯỚC: Kết quả JSON trước chưa hợp lệ do: ${options.retryErrorFeedback}. Hãy khắc phục triệt để các lỗi trên trong lần trả về này.`,
    );
  }

  return lines.join('\n');
}

function stripJsonCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch?.[1]?.trim() ?? trimmed;
}

function normalizeSectionSelections(
  config: AiDynamicTemplateConfig,
  targetCount: number | null,
): AiDynamicTemplateConfig {
  const requiredSet = new Set<string>(REQUIRED_SECTION_BLOCKS);
  const optionalSet = new Set<string>(OPTIONAL_SECTION_BLOCKS);

  let nextOrder = [...config.sectionOrder];
  if (targetCount && nextOrder.length > targetCount) {
    const kept: SectionBlockId[] = [];
    let optionalBudget = Math.max(0, targetCount - REQUIRED_SECTION_BLOCKS.length);

    for (const blockId of nextOrder) {
      if (requiredSet.has(blockId)) {
        kept.push(blockId);
      } else if (optionalBudget > 0) {
        kept.push(blockId);
        optionalBudget -= 1;
      }
    }
    nextOrder = kept;
  }

  // Đồng bộ optionalSections với các khối tùy chọn thực sự có trong sectionOrder (giữ thêm envelope/music nếu AI bật)
  const mergedOptional = new Set<OptionalSectionBlock>();
  for (const id of nextOrder) {
    if (optionalSet.has(id)) {
      mergedOptional.add(id as OptionalSectionBlock);
    }
  }
  for (const toggleId of config.optionalSections) {
    if (toggleId === 'envelope' || toggleId === 'music') {
      if (!targetCount || nextOrder.length < targetCount || mergedOptional.has(toggleId)) {
        mergedOptional.add(toggleId);
      }
    }
  }

  return {
    ...config,
    optionalSections: Array.from(mergedOptional),
    sectionOrder: nextOrder,
  };
}

function assembleAndValidateCandidate(
  parsedJson: Record<string, unknown>,
  options: {
    safeBackgroundPath: AiDynamicTemplateConfig['backgroundLayers'] extends infer T
      ? T extends { coverLayerPath?: infer P }
        ? NonNullable<P>
        : never
      : never;
    lockedFontPair?: FontPairId;
    lockedAnimationProfile?: AnimationProfile;
    lockedAmbientEffect?: AmbientEffect;
    targetCount: number | null;
  },
): {
  ok: true;
  config: AiDynamicTemplateConfig;
  warnings: ContrastWarning[];
  autoRemediatedContrast: boolean;
} | {
  ok: false;
  errorFeedback: string;
} {
  const structuralIssues: string[] = [];

  // 1. Làm sạch & chuẩn hóa chuỗi SVG qua src/security (DOMPurify Strict)
  const rawSvgInput = typeof parsedJson.decorativeSvg === 'string' ? parsedJson.decorativeSvg : null;
  let cleanedSvg: string | null = null;
  if (rawSvgInput !== null && rawSvgInput.trim() !== '') {
    const svgRes = sanitizeTemplateSvgStrict(rawSvgInput);
    if (!svgRes.ok) {
      structuralIssues.push(`decorativeSvg: ${svgRes.error || 'Mã SVG không hợp lệ.'}`);
    } else {
      cleanedSvg = svgRes.svg;
    }
  }

  const rawPatternRepeat = parsedJson.patternRepeat;
  const patternRepeat =
    rawPatternRepeat === 'repeat' || rawPatternRepeat === 'no-repeat' || rawPatternRepeat === 'cover'
      ? rawPatternRepeat
      : 'cover';

  const candidatePayload: Record<string, unknown> = {
    ...parsedJson,
    schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
    fontPair: options.lockedFontPair ?? parsedJson.fontPair,
    animationProfile: options.lockedAnimationProfile ?? parsedJson.animationProfile,
    ambientEffect: options.lockedAmbientEffect ?? parsedJson.ambientEffect,
    requiredSections: [...REQUIRED_SECTION_BLOCKS],
    backgroundLayers: {
      coverLayerPath: options.safeBackgroundPath,
      patternLayerPath: null,
      frameLayerPath: null,
      patternRepeat,
    },
    decorativeSvg: structuralIssues.length === 0 ? cleanedSvg : null,
    suggestedMoodTag:
      typeof parsedJson.suggestedMoodTag === 'string' &&
      (MUSIC_TRACK_MOOD_TAGS as readonly string[]).includes(parsedJson.suggestedMoodTag)
        ? parsedJson.suggestedMoodTag
        : null,
  };

  // 2. Chạy Strict Validator trong src/validators
  const strictResult = validateStrictAiConfig(candidatePayload);
  if (!strictResult.success || !strictResult.data) {
    for (const issue of strictResult.issues) {
      structuralIssues.push(`${issue.path}: ${issue.message}`);
    }
  }

  if (structuralIssues.length > 0 || !strictResult.data) {
    return {
      ok: false,
      errorFeedback:
        structuralIssues.join('; ') ||
        'Cấu trúc JSON trả về chưa đầy đủ các trường bắt buộc.',
    };
  }

  // 3. Nếu chỉ gặp vấn đề độ tương phản chữ/nền, tự cân chỉnh bằng code mà không gọi lại AI
  const remediated = autoRemediateTemplateContrast(strictResult.data);
  const sizedConfig = normalizeSectionSelections(remediated.config, options.targetCount);

  return {
    ok: true,
    config: sizedConfig,
    warnings: remediated.warnings,
    autoRemediatedContrast: remediated.adjusted,
  };
}

function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false;
  }
  const name = (err as { name?: unknown }).name;
  return name === 'AbortError' || name === 'TimeoutError';
}

function mapUpstreamGeminiError(
  err: unknown,
  isSignalAborted: boolean,
  timeoutMs: number,
): { errorCode: GeminiGenerateErrorCode; message: string } {
  if (err instanceof GeminiClassifiedError) {
    return { errorCode: err.errorCode, message: err.message };
  }

  const rawStatus =
    err && typeof err === 'object'
      ? ((err as { status?: number; statusCode?: number }).status ??
         (err as { status?: number; statusCode?: number }).statusCode)
      : undefined;
  const rawMessage = err instanceof Error ? err.message : '';

  if (
    isSignalAborted ||
    isAbortError(err) ||
    rawStatus === 504 ||
    rawStatus === 408 ||
    /DEADLINE_EXCEEDED|timed?\s*out|aborted/i.test(rawMessage)
  ) {
    return {
      errorCode: 'TIMEOUT',
      message: `Yêu cầu tạo mẫu tự động vượt quá thời gian xử lý (${Math.round(
        timeoutMs / 1000,
      )} giây). Vui lòng thử lại.`,
    };
  }

  if (
    rawStatus === 429 ||
    /RESOURCE_EXHAUSTED|quota|rate.?limit|too many requests|429/i.test(rawMessage)
  ) {
    return {
      errorCode: 'RATE_LIMIT',
      message:
        'Hệ thống tạo mẫu tạm thời hết hạn mức truy cập hoặc đang quá tải. Vui lòng đợi khoảng 1 phút rồi thử lại.',
    };
  }

  if (/SAFETY|PROHIBITED|BLOCKLIST|RECITATION|HARM_CATEGORY|blocked/i.test(rawMessage)) {
    return {
      errorCode: 'SAFETY_BLOCKED',
      message:
        'Ảnh nền hoặc mô tả phong cách bị bộ lọc an toàn nội dung từ chối. Vui lòng thay đổi ảnh nền hoặc điều chỉnh mô tả.',
    };
  }

  if (
    rawStatus === 401 ||
    rawStatus === 403 ||
    /API_KEY|UNAUTHENTICATED|PERMISSION_DENIED|invalid.?key/i.test(rawMessage)
  ) {
    return {
      errorCode: 'MISSING_API_KEY',
      message:
        'Khóa kết nối dịch vụ AI trên máy chủ chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra lại cấu hình trên máy chủ.',
    };
  }

  return {
    errorCode: 'UPSTREAM_ERROR',
    message: 'Dịch vụ tạo mẫu tự động tạm thời gián đoạn. Vui lòng thử lại sau ít phút.',
  };
}

/**
 * Dịch vụ gọi Gemini API phía máy chủ để sinh cấu hình mẫu thiệp cưới tự động từ ảnh nền Storage:
 * - Tải ảnh bằng Supabase Storage SDK theo đường dẫn nội bộ hợp lệ (chống SSRF).
 * - Ràng buộc Structured Outputs theo allowlist + AbortController timeout 28 giây.
 * - Làm sạch SVG qua DOMPurify, kiểm duyệt Strict Validator, tự cân chỉnh tương phản và retry tối đa 1 lần nếu sai cấu trúc.
 */
export async function generateAiTemplateConfigWithGemini(
  input: GenerateAiTemplateInput,
  deps: GeminiTemplateServiceDeps = {},
): Promise<GenerateAiTemplateOutcome> {
  const cleanPrompt = typeof input.stylePrompt === 'string' ? input.stylePrompt.trim() : '';
  if (cleanPrompt.length < 3 || cleanPrompt.length > 1000) {
    return {
      data: null,
      errorCode: 'VALIDATION_ERROR',
      error: 'Vui lòng nhập mô tả phong cách từ 3 đến 1.000 ký tự để hệ thống phân tích.',
    };
  }

  if (input.fontPair && input.fontPair !== 'auto' && !isOneOf(FONT_PAIR_IDS, input.fontPair)) {
    return {
      data: null,
      errorCode: 'VALIDATION_ERROR',
      error: 'Cặp phông chữ được chọn không nằm trong danh sách hỗ trợ.',
    };
  }

  if (
    input.animationProfile &&
    input.animationProfile !== 'auto' &&
    !isOneOf(ANIMATION_PROFILES, input.animationProfile)
  ) {
    return {
      data: null,
      errorCode: 'VALIDATION_ERROR',
      error: 'Hồ sơ chuyển động được chọn không hợp lệ.',
    };
  }

  if (
    input.ambientEffect &&
    input.ambientEffect !== 'auto' &&
    !isOneOf(AMBIENT_EFFECTS, input.ambientEffect)
  ) {
    return {
      data: null,
      errorCode: 'VALIDATION_ERROR',
      error: 'Hiệu ứng nền được chọn không hợp lệ.',
    };
  }

  const preferredOptionalSections = Array.isArray(input.preferredOptionalSections)
    ? input.preferredOptionalSections.filter((item): item is OptionalSectionBlock =>
        isOneOf(OPTIONAL_SECTION_BLOCKS, item),
      )
    : [];

  let envConfig: GeminiEnv;
  try {
    envConfig = (deps.readEnv ?? getGeminiEnv)();
  } catch (err) {
    return {
      data: null,
      errorCode: 'MISSING_API_KEY',
      error: err instanceof Error ? err.message : 'Chưa thiết lập khóa kết nối ở tầng máy chủ.',
    };
  }

  let downloadedBg: DownloadedTemplateBackground;
  try {
    downloadedBg = await (deps.downloadBackground ?? downloadTemplateBackgroundFromStorage)(
      input.background_path,
    );
  } catch (err) {
    return {
      data: null,
      errorCode: 'SSRF_OR_STORAGE_ERROR',
      error: err instanceof Error ? err.message : 'Không thể đọc ảnh nền mẫu từ kho lưu trữ.',
    };
  }

  const lockedFontPair =
    input.fontPair && input.fontPair !== 'auto' ? input.fontPair : undefined;
  const lockedAnimationProfile =
    input.animationProfile && input.animationProfile !== 'auto'
      ? input.animationProfile
      : undefined;
  const lockedAmbientEffect =
    input.ambientEffect && input.ambientEffect !== 'auto' ? input.ambientEffect : undefined;

  const { targetCount, guidance: sectionGuidance } = resolveTargetSectionCount(input.sectionCount);
  const responseSchema = buildGeminiTemplateResponseSchema({
    lockedFontPair,
    lockedAnimationProfile,
    lockedAmbientEffect,
  });

  const client = (deps.createClient ?? createSdkClientAdapter)(envConfig.apiKey);
  const timeoutMs = deps.timeoutMs ?? DEFAULT_GEMINI_TIMEOUT_MS;
  const imageBase64 = downloadedBg.buffer.toString('base64');
  const systemInstruction = buildSystemInstruction();

  let retryFeedback: string | null = null;
  let lastErrorMessage = 'Không thể tạo cấu hình mẫu thiệp tự động lúc này.';

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let rawText = '';
    try {
      rawText = await client.generateJsonText({
        model: envConfig.model,
        systemInstruction,
        promptText: buildPromptText({
          stylePrompt: cleanPrompt,
          styleCategory: input.styleCategory,
          lockedFontPair,
          lockedAnimationProfile,
          lockedAmbientEffect,
          sectionGuidance,
          preferredOptionalSections,
          retryErrorFeedback: retryFeedback,
        }),
        imageBase64,
        imageMimeType: downloadedBg.mimeType,
        responseSchema,
        temperature: attempt === 0 ? GEMINI_TEMPERATURE : GEMINI_RETRY_TEMPERATURE,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        abortSignal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      const mapped = mapUpstreamGeminiError(err, controller.signal.aborted, timeoutMs);
      return {
        data: null,
        errorCode: mapped.errorCode,
        error: mapped.message,
      };
    } finally {
      clearTimeout(timer);
    }

    let parsedRaw: unknown;
    try {
      parsedRaw = JSON.parse(stripJsonCodeFences(rawText));
    } catch {
      retryFeedback = 'Kết quả trả về không đúng định dạng JSON hợp lệ.';
      lastErrorMessage = 'Dữ liệu cấu hình trả về không đúng định dạng chuẩn.';
      continue;
    }

    if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
      retryFeedback = 'Kết quả JSON gốc bắt buộc phải là một object cấu hình.';
      lastErrorMessage = 'Cấu trúc cấu hình trả về không phải một đối tượng hợp lệ.';
      continue;
    }

    const processed = assembleAndValidateCandidate(parsedRaw as Record<string, unknown>, {
      safeBackgroundPath: downloadedBg.storagePath,
      lockedFontPair,
      lockedAnimationProfile,
      lockedAmbientEffect,
      targetCount,
    });

    if (processed.ok) {
      return {
        data: {
          config: processed.config,
          warnings: processed.warnings,
          autoRemediatedContrast: processed.autoRemediatedContrast,
          modelUsed: envConfig.model,
          attempts: attempt + 1,
          backgroundStoragePath: downloadedBg.storagePath,
        },
        error: null,
      };
    }

    retryFeedback = processed.errorFeedback;
    lastErrorMessage = `Cấu hình chưa đạt chuẩn kiểm duyệt: ${processed.errorFeedback}`;
  }

  return {
    data: null,
    errorCode: 'INVALID_AI_OUTPUT',
    error: `${lastErrorMessage} (đã thử tự động hiệu chỉnh nhưng vẫn chưa đạt chuẩn, vui lòng mô tả rõ hơn hoặc thử lại).`,
  };
}
