import { EventEmitter } from 'node:events';
import { toPublicWishDto } from '../repositories/wish.repository';
import type { EventSide } from '../types/common.types';
import type {
  PaginatedPublicWishes,
  PublicWishDto,
  WishRecord,
} from '../types/wish.types';
import { MOCK_WISHES_PHUONG_HUAN } from './mock-weddings';

export interface WishRealtimeEvent {
  type: 'INSERT' | 'UPDATE';
  weddingId: string;
  wish: PublicWishDto;
}

interface GlobalWishRuntimeState {
  wishesByWedding: Map<string, WishRecord[]>;
  emitter: EventEmitter;
}

const globalForWishStore = globalThis as unknown as {
  __weddingWishRuntimeState?: GlobalWishRuntimeState;
};

function getRuntimeState(): GlobalWishRuntimeState {
  if (!globalForWishStore.__weddingWishRuntimeState) {
    const initialMap = new Map<string, WishRecord[]>();
    const firstWeddingId = MOCK_WISHES_PHUONG_HUAN[0]?.wedding_id;
    if (firstWeddingId) {
      initialMap.set(firstWeddingId, [...MOCK_WISHES_PHUONG_HUAN]);
    }
    const emitter = new EventEmitter();
    emitter.setMaxListeners(100);

    globalForWishStore.__weddingWishRuntimeState = {
      wishesByWedding: initialMap,
      emitter,
    };
  }
  return globalForWishStore.__weddingWishRuntimeState;
}

/**
 * Lấy danh sách lời chúc công khai (DTO đã lọc bỏ số điện thoại và thông tin điểm danh) có phân trang.
 */
export function listPublicMockWishes(
  weddingId: string,
  options: { page?: number; limit?: number; event_side?: EventSide } = {},
): PaginatedPublicWishes {
  const { wishesByWedding } = getRuntimeState();
  const records = wishesByWedding.get(weddingId) ?? [];

  const page = Math.max(1, Math.floor(options.page ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 20)));
  const offset = (page - 1) * limit;

  const publicWishes = records
    .filter((item) => {
      if (options.event_side && item.event_side !== options.event_side) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .map((item) => toPublicWishDto(item))
    .filter((item): item is PublicWishDto => item !== null);

  const total = publicWishes.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    wishes: publicWishes.slice(offset, offset + limit),
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
      has_more: page < totalPages,
    },
  };
}

/**
 * Thêm bản ghi mới vào kho mẫu cục bộ và chỉ phát sóng DTO công khai nếu có nội dung lời chúc được duyệt.
 */
export function appendMockWish(wish: WishRecord): WishRecord {
  const { wishesByWedding, emitter } = getRuntimeState();
  const existing = wishesByWedding.get(wish.wedding_id) ?? [];
  wishesByWedding.set(wish.wedding_id, [wish, ...existing]);

  const publicDto = toPublicWishDto(wish);
  if (publicDto) {
    const eventPayload: WishRealtimeEvent = {
      type: 'INSERT',
      weddingId: wish.wedding_id,
      wish: publicDto,
    };
    emitter.emit(`wish:${wish.wedding_id}`, eventPayload);
  }

  return wish;
}

/**
 * Đăng ký lắng nghe sự kiện lời chúc công khai Realtime cục bộ (dùng cho SSE Stream).
 */
export function subscribeLocalWishEvents(
  weddingId: string,
  listener: (event: WishRealtimeEvent) => void,
): () => void {
  const { emitter } = getRuntimeState();
  const channel = `wish:${weddingId}`;
  emitter.on(channel, listener);
  return () => {
    emitter.off(channel, listener);
  };
}
