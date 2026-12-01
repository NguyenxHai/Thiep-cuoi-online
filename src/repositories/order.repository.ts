import {
  getPricingPackageSpec,
  type PricingPackageType,
} from '../config/pricing-packages.js';
import type { TypedSupabaseClient } from '../config/supabase-client.js';
import type { ServiceResult } from '../types/common.types.js';
import type { CreateOrderInput, OrderRecord } from '../types/order.types.js';
import { validateCreateOrderInput } from '../validators/order.validator.js';

const VIP_MARKER_TEXT = 'Gói Premium';
const CUSTOM_IDEA_MARKER = 'Ý tưởng riêng:';

function extractCustomIdeaFromClipboard(clipboardMessage: string | null | undefined): string | null {
  if (!clipboardMessage) {
    return null;
  }
  const idx = clipboardMessage.indexOf(CUSTOM_IDEA_MARKER);
  if (idx === -1) {
    return null;
  }
  const extracted = clipboardMessage.slice(idx + CUSTOM_IDEA_MARKER.length).trim();
  return extracted || null;
}

/**
 * Chuẩn hóa bản ghi đơn hàng khi hiển thị (tự nhận diện Gói 799k & ý tưởng riêng nếu chưa chạy migration).
 */
export function normalizeOrderRecord(record: OrderRecord): OrderRecord {
  const isEffectiveVip =
    record.package_type === 'vip' ||
    record.package_price_vnd >= 700000 ||
    Boolean(record.clipboard_message?.includes(VIP_MARKER_TEXT));

  return {
    ...record,
    package_type: isEffectiveVip ? 'vip' : record.package_type,
    custom_idea: record.custom_idea ?? extractCustomIdeaFromClipboard(record.clipboard_message),
  };
}

/**
 * Tạo đoạn nội dung mẫu tự động sao chép vào bộ nhớ máy để khách dán ngay khi mở Zalo.
 */
export function buildOrderClipboardMessage(
  templateName: string,
  packageType: PricingPackageType,
  customIdea?: string | null,
): string {
  const spec = getPricingPackageSpec(packageType);
  const cleanIdea = customIdea?.trim();
  const base =
    packageType === 'vip'
      ? `Mình muốn đặt mẫu ${templateName} - ${spec.name} (${spec.price_display})`
      : `Mình muốn đặt mẫu ${templateName} - Gói ${spec.price_display}`;

  return cleanIdea ? `${base}\n${CUSTOM_IDEA_MARKER} ${cleanIdea}` : base;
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
    const customIdea = validated.custom_idea?.trim() || null;
    const clipboardMessage = buildOrderClipboardMessage(
      validated.template_name,
      validated.package_type,
      customIdea,
    );

    const primaryInsert = await this.client
      .from('orders')
      .insert({
        template_id: validated.template_id ?? null,
        template_slug: validated.template_slug,
        template_name: validated.template_name,
        package_type: validated.package_type,
        package_price_vnd: spec.price_vnd,
        customer_name: validated.customer_name,
        customer_zalo_phone: validated.customer_zalo_phone,
        ...(customIdea ? { custom_idea: customIdea } : {}),
        clipboard_message: clipboardMessage,
        status: 'pending',
        telegram_notified: false,
      })
      .select('*')
      .single();

    if (!primaryInsert.error && primaryInsert.data) {
      return { data: normalizeOrderRecord(primaryInsert.data), error: null };
    }

    // Dự phòng tương thích ngược khi Supabase chưa chạy SQL 024 (enum 'vip' hoặc cột custom_idea)
    const errorMsg = primaryInsert.error?.message || '';
    const isSchemaLag =
      primaryInsert.error?.code === '22P02' ||
      primaryInsert.error?.code === '42703' ||
      primaryInsert.error?.code === 'PGRST204' ||
      errorMsg.includes('custom_idea') ||
      errorMsg.includes('pricing_package');

    if (isSchemaLag) {
      const fallbackInsert = await this.client
        .from('orders')
        .insert({
          template_id: validated.template_id ?? null,
          template_slug: validated.template_slug,
          template_name: validated.template_name,
          package_type: validated.package_type === 'vip' ? 'premium' : validated.package_type,
          package_price_vnd: spec.price_vnd,
          customer_name: validated.customer_name,
          customer_zalo_phone: validated.customer_zalo_phone,
          clipboard_message: clipboardMessage,
          status: 'pending',
          telegram_notified: false,
        })
        .select('*')
        .single();

      if (!fallbackInsert.error && fallbackInsert.data) {
        return { data: normalizeOrderRecord(fallbackInsert.data), error: null };
      }

      return {
        data: null,
        error: `Không thể lưu yêu cầu đặt thiệp: ${fallbackInsert.error?.message || errorMsg}`,
      };
    }

    return {
      data: null,
      error: `Không thể lưu yêu cầu đặt thiệp: ${primaryInsert.error?.message}`,
    };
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

  /**
   * Xóa một yêu cầu đặt thiệp khỏi danh sách quản trị.
   */
  async deleteOrder(orderId: string): Promise<ServiceResult<{ deleted: true }>> {
    const { data, error } = await this.client
      .from('orders')
      .delete()
      .eq('id', orderId)
      .select('id');

    if (error) {
      return { data: null, error: `Không thể xóa yêu cầu đặt thiệp: ${error.message}` };
    }

    if (!data || data.length === 0) {
      return { data: null, error: 'Không tìm thấy yêu cầu đặt thiệp cần xóa.' };
    }

    return { data: { deleted: true }, error: null };
  }
}
