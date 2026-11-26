import type { PricingPackageType } from '../config/pricing-packages.js';

/**
 * Định nghĩa cấu trúc dữ liệu cho Đơn đặt làm thiệp cưới (Orders).
 */

export type OrderStatus = 'pending' | 'contacted' | 'completed' | 'cancelled';

export interface OrderRecord {
  id: string;
  template_id: string | null;
  template_slug: string;
  template_name: string;
  package_type: PricingPackageType;
  package_price_vnd: number;
  customer_name: string;
  customer_zalo_phone: string;
  custom_idea?: string | null;
  clipboard_message: string;
  status: OrderStatus;
  telegram_notified: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderInput {
  template_id?: string | null;
  template_slug: string;
  template_name: string;
  package_type: PricingPackageType;
  customer_name: string;
  customer_zalo_phone: string;
  custom_idea?: string | null;
}
