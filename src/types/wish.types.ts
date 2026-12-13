import type { EventSide, PaginationOptions } from './common.types.js';

/**
 * Định nghĩa cấu trúc dữ liệu cho Sổ lưu bút và Xác nhận tham dự (Wishes).
 */

export type AttendanceStatus = 'attending' | 'not_attending' | 'maybe';

export interface WishRecord {
  id: string;
  wedding_id: string;
  guest_name: string;
  guest_phone: string | null;
  event_side: EventSide;
  message: string | null;
  attendance_status: AttendanceStatus;
  number_of_guests: number;
  is_approved: boolean;
  created_at: string;
}

/**
 * Dữ liệu hiển thị công khai trên Sổ lưu bút (DTO).
 * Tuyệt đối không chứa số điện thoại, trạng thái điểm danh hay số người đi cùng của khách khác.
 */
export interface PublicWishDto {
  id: string;
  wedding_id: string;
  guest_name: string;
  event_side: EventSide;
  message: string;
  created_at: string;
}

export interface WishPaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_more: boolean;
}

export interface PaginatedPublicWishes {
  wishes: PublicWishDto[];
  pagination: WishPaginationMeta;
}

export interface CreateWishInput {
  wedding_id: string;
  guest_name: string;
  guest_phone?: string | null;
  event_side?: EventSide;
  message?: string | null;
  attendance_status: AttendanceStatus;
  number_of_guests: number;
  is_preview?: boolean;
}

export interface WishQueryOptions extends PaginationOptions {
  page?: number;
  only_approved?: boolean;
  only_with_message?: boolean;
  event_side?: EventSide;
  attendance_status?: AttendanceStatus;
}

export interface SideAttendanceBreakdown {
  total_responses: number;
  attending_responses: number;
  not_attending_responses: number;
  maybe_responses: number;
  confirmed_guests_count: number;
  potential_maybe_guests_count: number;
}

export interface RsvpAnalyticsSummary {
  wedding_id: string;
  total_responses: number;
  attending_count: number;
  not_attending_count: number;
  maybe_count: number;
  total_confirmed_guests: number;
  total_potential_guests: number;
  by_side: {
    groom: SideAttendanceBreakdown;
    bride: SideAttendanceBreakdown;
    both: SideAttendanceBreakdown;
  };
}
