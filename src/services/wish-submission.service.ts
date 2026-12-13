import { ZodError } from 'zod';
import { isWeddingLinkExpired } from '../config/pricing-packages';
import { createSupabaseAdminClient } from '../config/supabase-client';
import { MOCK_WEDDING_PHUONG_HUAN } from '../data/mock-weddings';
import {
  appendMockWish,
  listPublicMockWishes,
  publishWishRealtimeEvent,
} from '../data/mock-wish-store';
import { WeddingRepository } from '../repositories/wedding.repository';
import { toPublicWishDto, WishRepository } from '../repositories/wish.repository';
import { validateWishContentSafety } from '../security/profanity-filter';
import { checkRateLimit } from '../security/rate-limiter';
import type { EventSide } from '../types/common.types';
import type {
  CreateWishInput,
  PublicWishDto,
  WishPaginationMeta,
} from '../types/wish.types';
import { validateCreateWishInput } from '../validators/wish.validator';
import { revalidateWeddingCache } from './cache-revalidation';
import { isSupabaseConfigured } from './wedding-data-loader';

export interface WishSubmissionOutcome {
  status: number;
  body: {
    source?: 'supabase' | 'mock';
    is_demo?: boolean;
    rsvp_recorded?: boolean;
    wish?: PublicWishDto | null;
    error?: string;
    rate_limit?: {
      limit: number;
      remaining: number;
      retry_after_seconds: number;
    };
  };
}

export interface WishListOutcome {
  status: number;
  body: {
    source: 'supabase' | 'mock';
    wedding_id: string;
    wishes?: PublicWishDto[];
    pagination?: WishPaginationMeta;
    error?: string;
  };
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Giải mã tham số định danh đám cưới (chấp nhận cả UUID hoặc slug) sang wedding_id chính xác.
 */
export async function resolveWeddingIdentifier(
  idOrSlug: string,
): Promise<{
  weddingId: string;
  slug: string;
  canAcceptWishes: boolean;
  existsInDatabase: boolean;
} | null> {
  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new WeddingRepository(client);
      const result = UUID_REGEX.test(idOrSlug)
        ? await repo.getWeddingById(idOrSlug)
        : await repo.getWeddingBySlug(idOrSlug);

      if (result.data) {
        return {
          weddingId: result.data.id,
          slug: result.data.slug,
          canAcceptWishes:
            result.data.is_active &&
            result.data.status === 'published' &&
            !isWeddingLinkExpired(result.data.expires_at),
          existsInDatabase: true,
        };
      }
    } catch {
      // Rút về nguồn mẫu cục bộ nếu kết nối chưa sẵn sàng
    }
  }

  if (
    idOrSlug === MOCK_WEDDING_PHUONG_HUAN.id ||
    idOrSlug === MOCK_WEDDING_PHUONG_HUAN.slug
  ) {
    return {
      weddingId: MOCK_WEDDING_PHUONG_HUAN.id,
      slug: MOCK_WEDDING_PHUONG_HUAN.slug,
      canAcceptWishes:
        MOCK_WEDDING_PHUONG_HUAN.is_active &&
        MOCK_WEDDING_PHUONG_HUAN.status === 'published' &&
        !isWeddingLinkExpired(MOCK_WEDDING_PHUONG_HUAN.expires_at),
      existsInDatabase: false,
    };
  }

  return null;
}

/**
 * Tải danh sách lời chúc công khai có phân trang (?page=1&limit=20) cho GET /api/weddings/:id/wishes.
 * Chỉ trả về các trường hiển thị công khai (tên, bên gia đình, lời chúc khác rỗng, thời gian).
 */
export async function fetchWeddingWishesPipeline(
  idOrSlug: string,
  options: { page?: number; limit?: number; event_side?: EventSide } = {},
): Promise<WishListOutcome> {
  const target = await resolveWeddingIdentifier(idOrSlug);
  if (!target) {
    return {
      status: 404,
      body: {
        source: isSupabaseConfigured() ? 'supabase' : 'mock',
        wedding_id: idOrSlug,
        error: 'Không tìm thấy hồ sơ đám cưới tương ứng.',
      },
    };
  }

  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const wishRepo = new WishRepository(client);
      const result = await wishRepo.listPublicGuestbookWishes(target.weddingId, options);

      if (result.data) {
        return {
          status: 200,
          body: {
            source: 'supabase',
            wedding_id: target.weddingId,
            wishes: result.data.wishes,
            pagination: result.data.pagination,
          },
        };
      }
    } catch {
      // Rút về nguồn mẫu cục bộ khi chưa kết nối được
    }
  }

  const paginated = listPublicMockWishes(target.weddingId, options);
  return {
    status: 200,
    body: {
      source: 'mock',
      wedding_id: target.weddingId,
      wishes: paginated.wishes,
      pagination: paginated.pagination,
    },
  };
}

/**
 * Luồng xử lý thống nhất khi khách gửi lời chúc và xác nhận tham dự mới:
 * Kiểm tra định dạng & độ dài -> Lọc từ khóa nhạy cảm -> Giới hạn tần suất IP (20 lượt/10 phút) -> Lưu & trả về DTO công khai.
 */
export async function submitWishPipeline(
  rawInput: Partial<CreateWishInput>,
  clientIp: string,
): Promise<WishSubmissionOutcome> {
  const isPreviewRequest =
    (rawInput as { is_preview?: unknown } | null)?.is_preview === true;

  let validated: CreateWishInput;
  try {
    validated = validateCreateWishInput(rawInput as CreateWishInput);
  } catch (err) {
    const message =
      err instanceof ZodError
        ? err.issues[0]?.message ?? 'Thông tin xác nhận tham dự không hợp lệ.'
        : err instanceof Error
          ? err.message
          : 'Thông tin xác nhận tham dự không hợp lệ.';
    return {
      status: 400,
      body: { error: message },
    };
  }

  // 1. Lọc từ khóa nhạy cảm, liên kết quảng cáo rác và nội dung quấy rối
  const safety = validateWishContentSafety(validated.guest_name, validated.message);
  if (!safety.isClean) {
    return {
      status: 400,
      body: {
        error:
          safety.reason ??
          'Nội dung chứa từ ngữ chưa phù hợp với không khí lễ cưới. Vui lòng chỉnh sửa lại.',
      },
    };
  }

  // 2. Kiểm tra thiệp cưới tồn tại và đang mở nhận phản hồi
  const target = await resolveWeddingIdentifier(validated.wedding_id);
  if (!target) {
    return {
      status: 404,
      body: { error: 'Không tìm thấy thiệp cưới để gửi lời chúc.' },
    };
  }

  if (!target.canAcceptWishes) {
    return {
      status: 403,
      body: { error: 'Thiệp cưới hiện đã đóng tiếp nhận lời chúc và xác nhận tham dự mới.' },
    };
  }

  // 3. Giới hạn tần suất gửi theo IP (tối đa 20 lượt trong 10 phút tránh chặn nhầm NAT Wi-Fi tại sảnh tiệc)
  const rateLimit = checkRateLimit(`wish:${clientIp}:${target.weddingId}`);
  if (!rateLimit.allowed) {
    const waitMinutes = Math.max(1, Math.ceil(rateLimit.retryAfterSeconds / 60));
    return {
      status: 429,
      body: {
        error: `Hệ thống đang nhận nhiều phản hồi từ cùng mạng Wi-Fi. Vui lòng thử lại sau khoảng ${waitMinutes} phút.`,
        rate_limit: {
          limit: rateLimit.limit,
          remaining: 0,
          retry_after_seconds: rateLimit.retryAfterSeconds,
        },
      },
    };
  }

  // 4. Với thiệp mẫu xem thử (hoặc bản ghi không tồn tại trên kho chính), chỉ trả về bản ghi tạm để khách trải nghiệm tức thì và tự biến mất khi tải lại trang
  const isSampleDemoTarget =
    isPreviewRequest ||
    !target.existsInDatabase ||
    target.weddingId === MOCK_WEDDING_PHUONG_HUAN.id;

  if (isSupabaseConfigured() && !isSampleDemoTarget) {
    try {
      const client = createSupabaseAdminClient();
      const wishRepo = new WishRepository(client);
      const result = await wishRepo.createWish({
        ...validated,
        wedding_id: target.weddingId,
      });

      if (result.error || !result.data) {
        return {
          status: 400,
          body: { error: result.error ?? 'Không thể ghi nhận phản hồi lúc này.' },
        };
      }

      publishWishRealtimeEvent(result.data, 'INSERT');
      revalidateWeddingCache({ slug: target.slug, weddingId: target.weddingId });

      return {
        status: 201,
        body: {
          source: 'supabase',
          rsvp_recorded: true,
          wish: toPublicWishDto(result.data),
          rate_limit: {
            limit: rateLimit.limit,
            remaining: rateLimit.remaining,
            retry_after_seconds: 0,
          },
        },
      };
    } catch {
      return {
        status: 500,
        body: { error: 'Không thể kết nối tới dịch vụ lưu trữ.' },
      };
    }
  }

  const demoWishRecord = {
    id: crypto.randomUUID(),
    wedding_id: target.weddingId,
    guest_name: validated.guest_name,
    guest_phone: validated.guest_phone ?? null,
    event_side: validated.event_side ?? 'both',
    message: validated.message ?? null,
    attendance_status: validated.attendance_status,
    number_of_guests: validated.number_of_guests,
    is_approved: true,
    created_at: new Date().toISOString(),
  };

  if (!isSampleDemoTarget) {
    appendMockWish(demoWishRecord);
  }

  return {
    status: 201,
    body: {
      source: 'mock',
      is_demo: isSampleDemoTarget,
      rsvp_recorded: true,
      wish: toPublicWishDto(demoWishRecord),
      rate_limit: {
        limit: rateLimit.limit,
        remaining: rateLimit.remaining,
        retry_after_seconds: 0,
      },
    },
  };
}
