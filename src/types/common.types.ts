/**
 * Các kiểu dữ liệu dùng chung cho toàn bộ hệ thống thiệp cưới trực tuyến.
 */

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface MapCoordinates extends GeoCoordinates {
  google_maps_url?: string | null;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export interface PaginationOptions {
  limit?: number;
  offset?: number;
}

export type EventSide = 'groom' | 'bride' | 'both';

// Giữ bí danh tương thích nếu thành phần ngoài đang tham chiếu tên cũ
export type GuestSide = EventSide;
