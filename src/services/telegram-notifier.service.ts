import nodemailer from 'nodemailer';
import { getGmailNotifierEnv, getTelegramBotEnv } from '../config/env';
import { getPricingPackageSpec } from '../config/pricing-packages';
import type { OrderRecord } from '../types/order.types';

export interface TelegramNotifyResult {
  sent: boolean;
  reason?: string;
}

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const CLIENT_ERROR_GLOBAL_WINDOW_MS = 10 * 60 * 1000;
const CLIENT_ERROR_GLOBAL_MAX_ALERTS = 5;
const globalForTelegramAlert = globalThis as unknown as {
  __weddingTelegramAlertLastSentAt?: Map<string, number>;
  __weddingClientErrorGlobalTimestamps?: number[];
};

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHtmlNotificationBody(
  subject: string,
  lines: string[],
  highlightBox?: { label: string; code: string; note?: string },
): string {
  const rowsHtml = lines
    .map(
      (line) =>
        `<p style="margin: 0 0 8px; font-size: 14px; line-height: 1.5; color: #2D2426;">${escapeHtmlText(line)}</p>`,
    )
    .join('');

  const highlightHtml = highlightBox
    ? [
        '<div style="margin: 16px 0; padding: 14px 16px; border: 1px solid #d9b6bd; border-radius: 10px; background: #fdf6f7; text-align: center;">',
        `<p style="margin: 0 0 6px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #8C3B4A;">${escapeHtmlText(highlightBox.label)}</p>`,
        `<p style="margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #2D2426;">${escapeHtmlText(highlightBox.code)}</p>`,
        highlightBox.note
          ? `<p style="margin: 8px 0 0; font-size: 12px; color: #6b5a5d;">${escapeHtmlText(highlightBox.note)}</p>`
          : '',
        '</div>',
      ].join('')
    : '';

  return [
    '<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #eadfe1; border-radius: 14px; background: #fffdfd;">',
    `<h2 style="margin: 0 0 14px; font-size: 18px; color: #8C3B4A;">${escapeHtmlText(subject)}</h2>`,
    rowsHtml,
    highlightHtml,
    '<hr style="margin: 16px 0; border: none; border-top: 1px solid #eee;" />',
    '<p style="margin: 0; font-size: 12px; color: #7a6b6e;">Thông báo tự động từ hệ thống Thiệp Cưới Trực Tuyến.</p>',
    '</div>',
  ].join('');
}

async function sendGmailNotification(
  subject: string,
  lines: string[],
  highlightBox?: { label: string; code: string; note?: string },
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
      html: buildHtmlNotificationBody(subject, lines, highlightBox),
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

  // Giới hạn trần toàn cục đối với cảnh báo lỗi phát sinh từ trình duyệt để tránh xả tin rác Telegram
  if (alertKey.startsWith('client:')) {
    const cutoff = now - CLIENT_ERROR_GLOBAL_WINDOW_MS;
    const recent = (globalForTelegramAlert.__weddingClientErrorGlobalTimestamps ?? []).filter(
      (ts) => ts > cutoff,
    );
    if (recent.length >= CLIENT_ERROR_GLOBAL_MAX_ALERTS) {
      globalForTelegramAlert.__weddingClientErrorGlobalTimestamps = recent;
      return { sent: false, reason: 'Đã đạt giới hạn cảnh báo lỗi trình duyệt trong khung giờ.' };
    }
    recent.push(now);
    globalForTelegramAlert.__weddingClientErrorGlobalTimestamps = recent;
  }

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

export interface SendAdminOtpAlertInput {
  otpPin: string;
  expiresMinutes: number;
  clientIp: string;
  userAgent: string;
  attemptCount: number;
  nowMs?: number;
}

/**
 * Gửi thư cảnh báo khẩn về Gmail khi phát hiện nhập sai mật khẩu quản trị nhiều lần liên tiếp,
 * kèm mã PIN dùng 1 lần (chỉ có hiệu lực trên đúng thiết bị đang thử đăng nhập trong 5 phút).
 */
export async function sendAdminUnauthorizedAccessOtpEmail(
  input: SendAdminOtpAlertInput,
): Promise<TelegramNotifyResult> {
  const timestampMs = input.nowMs ?? Date.now();
  const timestamp = new Date(timestampMs).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  });
  const shortDevice = input.userAgent.trim().slice(0, 140) || 'Không rõ trình duyệt';

  const subject = '[CẢNH BÁO] Phát hiện cố tình truy cập quản trị - Mã PIN dùng 1 lần';
  const lines = [
    `Cảnh báo bảo mật: Có người vừa nhập sai mật khẩu đăng nhập hệ thống quản trị ${input.attemptCount} lần liên tiếp.`,
    `Thời điểm phát hiện: ${timestamp} (Giờ Việt Nam)`,
    `Địa chỉ mạng: ${input.clientIp}`,
    `Thiết bị đang thử đăng nhập: ${shortDevice}`,
    `Mã PIN dùng 1 lần (hiệu lực ${input.expiresMinutes} phút cho đúng thiết bị này): ${input.otpPin}`,
    'Nếu chính bạn đang đăng nhập tại thiết bị đó, hãy nhập mã PIN gồm 6 chữ số ở trên để truy cập ngay.',
    'Nếu không phải bạn, hãy bỏ qua thư này, không chia sẻ mã PIN cho bất kỳ ai và kiểm tra lại mật khẩu quản trị.',
  ];

  return sendGmailNotification(subject, lines, {
    label: `Mã PIN đăng nhập dùng 1 lần (hiệu lực ${input.expiresMinutes} phút)`,
    code: input.otpPin,
    note: 'Chỉ áp dụng 1 lần duy nhất tại chính thiết bị vừa thực hiện đăng nhập.',
  });
}

export interface SendAdminNewDeviceLoginAlertInput {
  clientIp: string;
  userAgent: string;
  viaOtp: boolean;
  nowMs?: number;
}

/**
 * Gửi cảnh báo tức thời về Gmail / Telegram khi phát hiện đăng nhập Trang Quản Trị thành công
 * từ một thiết bị hoặc địa chỉ mạng mới chưa từng ghi nhận trước đó.
 */
export async function sendAdminNewDeviceLoginAlert(
  input: SendAdminNewDeviceLoginAlertInput,
): Promise<TelegramNotifyResult> {
  const timestampMs = input.nowMs ?? Date.now();
  const timestamp = new Date(timestampMs).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  });
  const shortDevice = input.userAgent.trim().slice(0, 140) || 'Không rõ trình duyệt';
  const methodLabel = input.viaOtp ? 'Mã PIN dùng 1 lần qua Gmail' : 'Mật khẩu / Mã PIN quản trị';

  const subject = '[BẢO MẬT] Đăng nhập quản trị thành công từ thiết bị/mạng mới';
  const lines = [
    'Hệ thống vừa ghi nhận một lượt đăng nhập Trang Quản Trị thành công từ thiết bị hoặc địa chỉ mạng mới.',
    `Thời điểm đăng nhập: ${timestamp} (Giờ Việt Nam)`,
    `Địa chỉ mạng: ${input.clientIp}`,
    `Thiết bị trình duyệt: ${shortDevice}`,
    `Hình thức xác thực: ${methodLabel}`,
    'Nếu chính bạn vừa đăng nhập trên thiết bị này, bạn có thể bỏ qua thông báo này.',
    'Nếu không phải bạn, hãy đổi ngay mật khẩu quản trị và khóa bí mật phiên đăng nhập.',
  ];

  return dispatchNotification(subject, lines);
}
