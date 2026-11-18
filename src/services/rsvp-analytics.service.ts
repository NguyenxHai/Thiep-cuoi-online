import type { TypedSupabaseClient } from '../config/supabase-client.js';
import { WishRepository } from '../repositories/wish.repository.js';
import type { ServiceResult } from '../types/common.types.js';
import type {
  RsvpAnalyticsSummary,
  SideAttendanceBreakdown,
  WishRecord,
} from '../types/wish.types.js';

function createEmptySideBreakdown(): SideAttendanceBreakdown {
  return {
    total_responses: 0,
    attending_responses: 0,
    not_attending_responses: 0,
    maybe_responses: 0,
    confirmed_guests_count: 0,
    potential_maybe_guests_count: 0,
  };
}

function accumulateWishIntoSide(
  breakdown: SideAttendanceBreakdown,
  wish: WishRecord,
): void {
  breakdown.total_responses += 1;

  if (wish.attendance_status === 'attending') {
    breakdown.attending_responses += 1;
    breakdown.confirmed_guests_count += wish.number_of_guests;
    return;
  }

  if (wish.attendance_status === 'not_attending') {
    breakdown.not_attending_responses += 1;
    return;
  }

  breakdown.maybe_responses += 1;
  breakdown.potential_maybe_guests_count += wish.number_of_guests;
}

/**
 * Tính toán thống kê tham dự từ danh sách phản hồi của khách mời theo bên tham dự tiệc.
 */
export function computeRsvpAnalytics(
  weddingId: string,
  wishes: WishRecord[],
): RsvpAnalyticsSummary {
  const bySide = {
    groom: createEmptySideBreakdown(),
    bride: createEmptySideBreakdown(),
    both: createEmptySideBreakdown(),
  };

  for (const wish of wishes) {
    const targetSide = bySide[wish.event_side] ?? bySide.both;
    accumulateWishIntoSide(targetSide, wish);
  }

  const attendingCount =
    bySide.groom.attending_responses +
    bySide.bride.attending_responses +
    bySide.both.attending_responses;

  const notAttendingCount =
    bySide.groom.not_attending_responses +
    bySide.bride.not_attending_responses +
    bySide.both.not_attending_responses;

  const maybeCount =
    bySide.groom.maybe_responses +
    bySide.bride.maybe_responses +
    bySide.both.maybe_responses;

  const totalConfirmedGuests =
    bySide.groom.confirmed_guests_count +
    bySide.bride.confirmed_guests_count +
    bySide.both.confirmed_guests_count;

  const totalMaybeGuests =
    bySide.groom.potential_maybe_guests_count +
    bySide.bride.potential_maybe_guests_count +
    bySide.both.potential_maybe_guests_count;

  return {
    wedding_id: weddingId,
    total_responses: wishes.length,
    attending_count: attendingCount,
    not_attending_count: notAttendingCount,
    maybe_count: maybeCount,
    total_confirmed_guests: totalConfirmedGuests,
    total_potential_guests: totalConfirmedGuests + totalMaybeGuests,
    by_side: bySide,
  };
}

/**
 * Dịch vụ tổng hợp thống kê xác nhận tham dự phục vụ gia đình sắp xếp bàn tiệc.
 */
export class RsvpAnalyticsService {
  private readonly wishRepository: WishRepository;

  constructor(client: TypedSupabaseClient) {
    this.wishRepository = new WishRepository(client);
  }

  /**
   * Tổng hợp thống kê số lượng khách mời tham dự theo trạng thái và hai bên gia đình.
   */
  async getAttendanceSummary(
    weddingId: string,
  ): Promise<ServiceResult<RsvpAnalyticsSummary>> {
    const wishesResult = await this.wishRepository.listAllAttendanceRecords(weddingId);

    if (wishesResult.error || !wishesResult.data) {
      return {
        data: null,
        error: wishesResult.error ?? 'Không thể tổng hợp thống kê khách mời.',
      };
    }

    return {
      data: computeRsvpAnalytics(weddingId, wishesResult.data),
      error: null,
    };
  }

  /**
   * Cho phép chủ thiệp dùng mã bảo mật để xem thống kê số lượng khách từng bên.
   */
  async getAttendanceSummaryWithPasscode(
    weddingId: string,
    passcode: string,
  ): Promise<ServiceResult<RsvpAnalyticsSummary>> {
    const wishesResult = await this.wishRepository.listAllAttendanceRecordsWithPasscode(
      weddingId,
      passcode,
    );

    if (wishesResult.error || !wishesResult.data) {
      return {
        data: null,
        error: wishesResult.error ?? 'Không thể tổng hợp thống kê khách mời.',
      };
    }

    return {
      data: computeRsvpAnalytics(weddingId, wishesResult.data),
      error: null,
    };
  }
}
