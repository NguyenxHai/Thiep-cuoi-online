import type { OrderRecord } from '../types/order.types';

interface GlobalOrderRuntimeState {
  orders: OrderRecord[];
}

const globalForOrderStore = globalThis as unknown as {
  __weddingOrderRuntimeState?: GlobalOrderRuntimeState;
};

function getOrderRuntimeState(): GlobalOrderRuntimeState {
  if (!globalForOrderStore.__weddingOrderRuntimeState) {
    globalForOrderStore.__weddingOrderRuntimeState = {
      orders: [],
    };
  }
  return globalForOrderStore.__weddingOrderRuntimeState;
}

/**
 * Lưu đơn đặt hàng vào kho tạm cục bộ khi chưa kết nối máy chủ lưu trữ.
 */
export function appendMockOrder(order: OrderRecord): OrderRecord {
  const state = getOrderRuntimeState();
  state.orders.unshift(order);
  return order;
}

/**
 * Cập nhật trạng thái đã bắn thông báo Telegram cho đơn hàng cục bộ.
 */
export function markMockOrderTelegramNotified(orderId: string): void {
  const state = getOrderRuntimeState();
  const target = state.orders.find((item) => item.id === orderId);
  if (target) {
    target.telegram_notified = true;
    target.updated_at = new Date().toISOString();
  }
}

/**
 * Lấy danh sách đơn hàng đã ghi nhận trong phiên chạy cục bộ.
 */
export function listMockOrders(): OrderRecord[] {
  return [...getOrderRuntimeState().orders];
}

/**
 * Xóa một yêu cầu đặt thiệp khỏi kho tạm cục bộ.
 */
export function deleteMockOrder(orderId: string): boolean {
  const state = getOrderRuntimeState();
  const index = state.orders.findIndex((item) => item.id === orderId);
  if (index === -1) {
    return false;
  }
  state.orders.splice(index, 1);
  return true;
}
