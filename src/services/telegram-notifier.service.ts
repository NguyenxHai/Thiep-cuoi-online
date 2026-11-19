import { getTelegramBotEnv } from '../config/env';
import { getPricingPackageSpec } from '../config/pricing-packages';
import type { OrderRecord } from '../types/order.types';

export interface TelegramNotifyResult {
  sent: boolean;
  reason?: string;
}

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const globalForTelegramAlert = globalThis as unknown as {
  __weddingTelegramAlertLastSentAt?: Map<string, number>;
};

async function postTelegramMessage(text: string): Promise<TelegramNotifyResult> {
  const telegramEnv = getTelegramBotEnv();
  if (!telegramEnv) {
    return {
      sent: false,
      reason: 'Chưa cấu hình TELEGRAM_BOT_TOKEN hoặc TELEGRAM_CHAT_ID.',
    };
  }

  const endpoint = `https://api.telegram.org/bot${telegramEnv.botToken}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: telegramEnv.chatId,
        text,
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

/**
 * Gửi thông báo đơn đặt làm thiệp mới tới Telegram Bot của chủ hệ thống.
 * Lỗi kết nối Telegram sẽ được ghi nhận an toàn để không làm gián đoạn phản hồi cho khách hàng.
 */
export async function sendOrderTelegramNotification(
  order: OrderRecord,
): Promise<TelegramNotifyResult> {
  const pkgSpec = getPricingPackageSpec(order.package_type);
  const messageLines = [
    'CÓ ĐƠN ĐẶT LÀM THIỆP CƯỚI MỚI',
    `Khách hàng: ${order.customer_name}`,
    `Số Zalo: ${order.customer_zalo_phone}`,
    `Mẫu chọn: ${order.template_name}`,
    `Gói dịch vụ: ${pkgSpec.name} (${pkgSpec.price_display})`,
    `Thời gian: ${new Date(order.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
  ];

  return postTelegramMessage(messageLines.join('\n'));
}

/**
 * Gửi cảnh báo sự cố hệ thống về Telegram (giới hạn tần suất 15 phút/lần để tránh lặp tin khi công cụ giám sát ping liên tục).
 */
export async function sendTelegramSystemAlert(
  alertKey: string,
  subject: string,
  details: string,
): Promise<TelegramNotifyResult> {
  if (!globalForTelegramAlert.__weddingTelegramAlertLastSentAt) {
    globalForTelegramAlert.__weddingTelegramAlertLastSentAt = new Map();
  }

  const now = Date.now();
  const lastSent = globalForTelegramAlert.__weddingTelegramAlertLastSentAt.get(alertKey) ?? 0;
  if (now - lastSent < ALERT_COOLDOWN_MS) {
    return { sent: false, reason: 'Đang trong thời gian giãn cách cảnh báo.' };
  }

  globalForTelegramAlert.__weddingTelegramAlertLastSentAt.set(alertKey, now);
  const timestamp = new Date(now).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

  return postTelegramMessage(
    [`CẢNH BÁO HỆ THỐNG: ${subject}`, `Chi tiết: ${details}`, `Thời điểm: ${timestamp}`].join('\n'),
  );
}
