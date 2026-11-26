import nodemailer from 'nodemailer';
import { getGmailNotifierEnv, getTelegramBotEnv } from '../config/env';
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

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHtmlNotificationBody(subject: string, lines: string[]): string {
  const rowsHtml = lines
    .map(
      (line) =>
        `<p style="margin: 0 0 8px; font-size: 14px; line-height: 1.5; color: #2D2426;">${escapeHtmlText(line)}</p>`,
    )
    .join('');

  return [
    '<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #eadfe1; border-radius: 14px; background: #fffdfd;">',
    `<h2 style="margin: 0 0 14px; font-size: 18px; color: #8C3B4A;">${escapeHtmlText(subject)}</h2>`,
    rowsHtml,
    '<hr style="margin: 16px 0; border: none; border-top: 1px solid #eee;" />',
    '<p style="margin: 0; font-size: 12px; color: #7a6b6e;">Thông báo tự động từ hệ thống Thiệp Cưới Trực Tuyến.</p>',
    '</div>',
  ].join('');
}

async function sendGmailNotification(
  subject: string,
  lines: string[],
): Promise<TelegramNotifyResult> {
  const gmailEnv = getGmailNotifierEnv();
  if (!gmailEnv) {
    return {
      sent: false,
      reason: 'Chưa cấu hình GMAIL_USER hoặc GMAIL_APP_PASSWORD.',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailEnv.gmailUser,
        pass: gmailEnv.gmailAppPassword,
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
    });

    await transporter.sendMail({
      from: `Hệ Thống Thiệp Cưới <${gmailEnv.gmailUser}>`,
      to: gmailEnv.receiverEmail,
      subject,
      text: lines.join('\n'),
      html: buildHtmlNotificationBody(subject, lines),
    });

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : 'Không thể gửi thông báo qua Gmail.',
    };
  }
}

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

async function dispatchNotification(
  subject: string,
  bodyLines: string[],
): Promise<TelegramNotifyResult> {
  const [gmailResult, telegramResult] = await Promise.all([
    sendGmailNotification(subject, bodyLines),
    postTelegramMessage([subject, ...bodyLines].join('\n')),
  ]);

  if (gmailResult.sent || telegramResult.sent) {
    return { sent: true };
  }

  return {
    sent: false,
    reason: gmailResult.reason || telegramResult.reason || 'Chưa cấu hình kênh nhận thông báo.',
  };
}

/**
 * Gửi thông báo đơn đặt làm thiệp mới qua Gmail (hoặc Telegram nếu có cấu hình) tới chủ hệ thống.
 * Lỗi gửi thông báo sẽ được ghi nhận an toàn để không làm gián đoạn phản hồi cho khách hàng.
 */
export async function sendOrderTelegramNotification(
  order: OrderRecord,
): Promise<TelegramNotifyResult> {
  const effectivePkgType =
    order.package_type === 'vip' || order.package_price_vnd >= 700000
      ? 'vip'
      : order.package_type;
  const pkgSpec = getPricingPackageSpec(effectivePkgType);
  const subject = `[Đơn Thiệp Mới] ${order.customer_name} - ${order.template_name}`;
  const messageLines = [
    `Khách hàng: ${order.customer_name}`,
    `Số Zalo liên hệ: ${order.customer_zalo_phone}`,
    `Mẫu chọn: ${order.template_name}`,
    `Gói dịch vụ: ${pkgSpec.name} (${pkgSpec.price_display})`,
    order.custom_idea ? `Ý tưởng thiết kế / ghi chú: ${order.custom_idea}` : null,
    `Thời gian đặt: ${new Date(order.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
  ].filter(Boolean) as string[];

  return dispatchNotification(subject, messageLines);
}

/**
 * Gửi cảnh báo sự cố hoặc bảo mật về Gmail/Telegram (giới hạn tần suất 15 phút/lần để tránh lặp tin).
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

  return dispatchNotification(`CẢNH BÁO HỆ THỐNG: ${subject}`, [
    `Chi tiết: ${details}`,
    `Thời điểm: ${timestamp}`,
  ]);
}
