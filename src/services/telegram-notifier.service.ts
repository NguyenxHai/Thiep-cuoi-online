import { getTelegramBotEnv } from '../config/env';
import { getPricingPackageSpec } from '../config/pricing-packages';
import type { OrderRecord } from '../types/order.types';

export interface TelegramNotifyResult {
  sent: boolean;
  reason?: string;
}

/**
 * Gửi thông báo đơn đặt làm thiệp mới tới Telegram Bot của chủ hệ thống.
 * Lỗi kết nối Telegram sẽ được ghi nhận an toàn để không làm gián đoạn phản hồi cho khách hàng.
 */
export async function sendOrderTelegramNotification(
  order: OrderRecord,
): Promise<TelegramNotifyResult> {
  const telegramEnv = getTelegramBotEnv();
  if (!telegramEnv) {
    return {
      sent: false,
      reason: 'Chưa cấu hình TELEGRAM_BOT_TOKEN hoặc TELEGRAM_CHAT_ID.',
    };
  }

  const pkgSpec = getPricingPackageSpec(order.package_type);
  const messageLines = [
    'CÓ ĐƠN ĐẶT LÀM THIỆP CƯỚI MỚI',
    `Khách hàng: ${order.customer_name}`,
    `Số Zalo: ${order.customer_zalo_phone}`,
    `Mẫu chọn: ${order.template_name}`,
    `Gói dịch vụ: ${pkgSpec.name} (${pkgSpec.price_display})`,
    `Thời gian: ${new Date(order.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
  ];

  const endpoint = `https://api.telegram.org/bot${telegramEnv.botToken}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: telegramEnv.chatId,
        text: messageLines.join('\n'),
      }),
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      return {
        sent: false,
        reason: `Telegram phản hồi trạng thái ${response.status}.`,
      };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : 'Không thể kết nối tới Telegram.',
    };
  }
}
