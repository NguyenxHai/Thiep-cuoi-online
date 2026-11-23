import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { ADMIN_SESSION_COOKIE_NAME, requireAdminApiAccess } from '@/security/admin-session';
import { checkRateLimit, extractClientIp } from '@/security/rate-limiter';
import {
  generateAiTemplateConfigWithGemini,
  type GeminiGenerateErrorCode,
} from '@/services/gemini-template.service';
import {
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  FONT_PAIR_IDS,
  OPTIONAL_SECTION_BLOCKS,
} from '@/types/ai-template.types';

export const maxDuration = 60;
export const runtime = 'nodejs';

const ADMIN_GENERATE_RATE_LIMIT = 8; // Tối đa 8 lượt gọi mỗi phút theo phiên Admin
const ADMIN_GENERATE_WINDOW_MS = 60 * 1000;

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

const generateRequestSchema = z.object({
  background_path: z
    .string()
    .trim()
    .min(1, 'Vui lòng tải lên hoặc chọn đường dẫn ảnh nền mẫu hợp lệ.')
    .max(500, 'Đường dẫn ảnh nền vượt quá giới hạn cho phép.'),
  stylePrompt: z
    .string()
    .trim()
    .min(3, 'Vui lòng nhập mô tả phong cách tối thiểu 3 ký tự.')
    .max(1000, 'Mô tả phong cách tối đa 1.000 ký tự.'),
  animationProfile: z
    .union([
      z.literal('auto'),
      z.enum(ANIMATION_PROFILES as unknown as [string, ...string[]]),
    ])
    .optional(),
  ambientEffect: z
    .union([
      z.literal('auto'),
      z.enum(AMBIENT_EFFECTS as unknown as [string, ...string[]]),
    ])
    .optional(),
  fontPair: z
    .union([
      z.literal('auto'),
      z.enum(FONT_PAIR_IDS as unknown as [string, ...string[]]),
    ])
    .optional(),
  sectionCount: z
    .union([
      z.number().int().min(4).max(15),
      z.enum(['compact', 'standard', 'full']),
    ])
    .optional(),
  preferredOptionalSections: z
    .array(z.enum(OPTIONAL_SECTION_BLOCKS as unknown as [string, ...string[]]))
    .max(OPTIONAL_SECTION_BLOCKS.length)
    .optional(),
  styleCategory: z.enum(['modern', 'traditional', 'chibi', 'minimalist']).optional(),
});

function buildAdminSessionRateKey(request: NextRequest): string {
  const sessionToken = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value?.trim();
  if (sessionToken) {
    const digest = crypto.createHash('sha256').update(sessionToken, 'utf8').digest('hex').slice(0, 16);
    return `admin-ai-gen:session:${digest}`;
  }
  return `admin-ai-gen:ip:${extractClientIp(request.headers)}`;
}

function mapErrorCodeToHttpStatus(errorCode?: GeminiGenerateErrorCode): number {
  switch (errorCode) {
    case 'RATE_LIMIT':
      return 429;
    case 'TIMEOUT':
      return 504;
    case 'SAFETY_BLOCKED':
      return 422;
    case 'MISSING_API_KEY':
      return 503;
    case 'VALIDATION_ERROR':
    case 'SSRF_OR_STORAGE_ERROR':
      return 400;
    case 'INVALID_AI_OUTPUT':
    case 'UPSTREAM_ERROR':
    default:
      return 502;
  }
}

/**
 * POST /api/admin/templates/generate
 * Phân tích ảnh nền mẫu và sinh cấu hình thiết kế chuẩn hóa cho Studio Quản trị:
 * - Bắt buộc xác thực phiên Admin + kiểm tra chống giả mạo nguồn gốc.
 * - Giới hạn tần suất theo phiên Admin (tối đa 8 lượt/phút) tránh bấm đúp đốt hạn mức API.
 * - Ánh xạ lỗi hạn mức (429), lọc an toàn nội dung (422) và quá thời gian (504) sang thông báo tiếng Việt rõ ràng.
 */
export async function POST(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  const rateKey = buildAdminSessionRateKey(request);
  const rateResult = checkRateLimit(rateKey, {
    limit: ADMIN_GENERATE_RATE_LIMIT,
    windowMs: ADMIN_GENERATE_WINDOW_MS,
  });

  const rateHeaders: Record<string, string> = {
    ...NO_STORE_HEADERS,
    'X-RateLimit-Limit': String(rateResult.limit),
    'X-RateLimit-Remaining': String(rateResult.remaining),
  };

  if (!rateResult.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đang thao tác tạo mẫu quá nhanh. Tối đa ${ADMIN_GENERATE_RATE_LIMIT} lượt mỗi phút; vui lòng đợi ${rateResult.retryAfterSeconds} giây rồi thử lại.`,
      },
      {
        status: 429,
        headers: {
          ...rateHeaders,
          'Retry-After': String(rateResult.retryAfterSeconds),
        },
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu gửi lên không đúng định dạng.' },
      { status: 400, headers: rateHeaders },
    );
  }

  const parsed = generateRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || 'Thông số yêu cầu tạo mẫu chưa đầy đủ hoặc không hợp lệ.',
      },
      { status: 400, headers: rateHeaders },
    );
  }

  try {
    const input = parsed.data;
    const outcome = await generateAiTemplateConfigWithGemini({
      background_path: input.background_path,
      stylePrompt: input.stylePrompt,
      animationProfile: input.animationProfile as
        | Parameters<typeof generateAiTemplateConfigWithGemini>[0]['animationProfile']
        | undefined,
      ambientEffect: input.ambientEffect as
        | Parameters<typeof generateAiTemplateConfigWithGemini>[0]['ambientEffect']
        | undefined,
      fontPair: input.fontPair as
        | Parameters<typeof generateAiTemplateConfigWithGemini>[0]['fontPair']
        | undefined,
      sectionCount: input.sectionCount,
      preferredOptionalSections: input.preferredOptionalSections as
        | Parameters<typeof generateAiTemplateConfigWithGemini>[0]['preferredOptionalSections']
        | undefined,
      styleCategory: input.styleCategory,
    });

    if (!outcome.data) {
      const httpStatus = mapErrorCodeToHttpStatus(outcome.errorCode);
      return NextResponse.json(
        {
          error: outcome.error || 'Chưa thể tạo cấu hình mẫu tự động lúc này.',
          error_code: outcome.errorCode ?? 'UPSTREAM_ERROR',
        },
        { status: httpStatus, headers: rateHeaders },
      );
    }

    return NextResponse.json(
      {
        config: outcome.data.config,
        warnings: outcome.data.warnings,
        auto_remediated_contrast: outcome.data.autoRemediatedContrast,
        model_used: outcome.data.modelUsed,
        attempts: outcome.data.attempts,
        background_path: outcome.data.backgroundStoragePath,
      },
      { status: 200, headers: rateHeaders },
    );
  } catch {
    // Tuyệt đối không để lộ stack trace hoặc thông tin cấu hình nội bộ ra trình duyệt
    return NextResponse.json(
      {
        error: 'Hệ thống gặp sự cố ngoài dự kiến khi xử lý yêu cầu tạo mẫu. Vui lòng thử lại sau.',
        error_code: 'UPSTREAM_ERROR',
      },
      { status: 500, headers: rateHeaders },
    );
  }
}
