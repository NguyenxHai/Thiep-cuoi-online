import { getPricingPackageSpec, type PricingPackageType } from '../config/pricing-packages.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { CreateOrderInput, OrderRecord } from '../types/order.types.js';
import { validateCreateOrderInput } from '../validators/order.validator.js';

/**
 * Tạo đoạn nội dung mẫu tự động sao chép vào bộ nhớ máy để khách dán ngay khi mở Zalo.
 */
export function buildOrderClipboardMessage(
  templateName: string,
  packageType: PricingPackageType,
): string {
  const spec = getPricingPackageSpec(packageType);
  return `Mình muốn đặt mẫu ${templateName} - Gói ${spec.price_display}`;
}

/**
 * Lớp truy xuất lưu trữ Đơn đặt làm thiệp cưới (Orders).
 */
export class OrderRepository {
  constructor(private readonly client: TypedSupabaseClient) {}

  /**
   * Tạo đơn hàng mới từ yêu cầu của khách trên trang chi tiết mẫu thiệp.
   */
  async createOrder(input: CreateOrderInput): Promise<ServiceResult<OrderRecord>> {
    let validated: CreateOrderInput;
    try {
      validated = validateCreateOrderInput(input);
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Thông tin đặt làm thiệp chưa hợp lệ.',
      };
    }

    const spec = getPricingPackageSpec(validated.package_type);
    const clipboardMessage = buildOrderClipboardMessage(
      validated.template_name,
      validated.package_type,
    );

    const { data, error } = await this.client
      .from('orders')
      .insert({
        template_id: validated.template_id ?? null,
        template_slug: validated.template_slug,
        template_name: validated.template_name,
        package_type: validated.package_type,
        package_price_vnd: spec.price_vnd,
        customer_name: validated.customer_name,
        customer_zalo_phone: validated.customer_zalo_phone,
        clipboard_message: clipboardMessage,
        status: 'pending',
        telegram_notified: false,
      })
      .select('*')
      .single();

    if (error) {
      return { data: null, error: `Không thể lưu yêu cầu đặt thiệp: ${error.message}` };
    }

    return { data, error: null };
  }

  /**
   * Đánh dấu đơn hàng đã gửi thông báo thành công về Telegram Bot.
   */
  async markTelegramNotified(orderId: string): Promise<void> {
    await this.client
      .from('orders')
      .update({ telegram_notified: true })
      .eq('id', orderId);
  }
}
