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
 * Phát sự kiện lời chúc công khai tới các trình duyệt đang lắng nghe luồng SSE.
 */
export function publishWishRealtimeEvent(
  wish: WishRecord,
  type: 'INSERT' | 'UPDATE' = 'INSERT',
): void {
  const { emitter } = getRuntimeState();
  const publicDto = toPublicWishDto(wish);
  if (publicDto) {
    const eventPayload: WishRealtimeEvent = {
      type,
      weddingId: wish.wedding_id,
      wish: publicDto,
    };
    emitter.emit(`wish:${wish.wedding_id}`, eventPayload);
  }
}

/**
 * Thêm bản ghi mới vào kho mẫu cục bộ và chỉ phát sóng DTO công khai nếu có nội dung lời chúc được duyệt.
 */
export function appendMockWish(wish: WishRecord): WishRecord {
  const { wishesByWedding } = getRuntimeState();
  const existing = wishesByWedding.get(wish.wedding_id) ?? [];
  wishesByWedding.set(wish.wedding_id, [wish, ...existing]);
  publishWishRealtimeEvent(wish, 'INSERT');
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

/**
 * Lấy toàn bộ danh sách lời chúc và xác nhận tham dự (kể cả số điện thoại và trạng thái ẩn/hiện)
 * để chủ thiệp xem sau khi đã mở khóa bằng mã PIN.
 */
export function listMockWishesForOwner(weddingId: string): WishRecord[] {
  const { wishesByWedding } = getRuntimeState();
  const records = wishesByWedding.get(weddingId) ?? [];
  return [...records].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

/**
 * Bật hoặc ẩn hiển thị một lời chúc trên sổ lưu bút công khai của thiệp mẫu cục bộ.
 */
export function toggleMockWishApproval(
  weddingId: string,
  wishId: string,
  isApproved: boolean,
): WishRecord | null {
  const { wishesByWedding } = getRuntimeState();
  const records = wishesByWedding.get(weddingId) ?? [];
  const target = records.find((item) => item.id === wishId);
  if (!target) {
    return null;
  }
  target.is_approved = isApproved;
  return target;
}

/**
 * Tìm bản ghi lời chúc theo mã định danh trên tất cả thiệp cục bộ.
 */
export function findMockWishById(wishId: string): WishRecord | null {
  const { wishesByWedding } = getRuntimeState();
  for (const records of wishesByWedding.values()) {
    const found = records.find((item) => item.id === wishId);
    if (found) {
      return found;
    }
  }
  return null;
}
