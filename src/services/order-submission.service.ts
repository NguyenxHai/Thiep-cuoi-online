import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { ZodError } from 'zod';
import { getZaloConsultUrl } from '../config/env';
import { getPricingPackageSpec } from '../config/pricing-packages';
import { createSupabaseAdminClient } from '../config/supabase-client';
import { appendMockOrder, markMockOrderTelegramNotified } from '../data/mock-order-store';
import { buildOrderClipboardMessage, OrderRepository } from '../repositories/order.repository';
import { checkRateLimit } from '../security/rate-limiter';
import type { CreateOrderInput, OrderRecord } from '../types/order.types';
import { validateCreateOrderInput } from '../validators/order.validator';
import { revalidateSiteStatsCache } from './site-stats.service';
import { sendOrderTelegramNotification } from './telegram-notifier.service';
import { isSupabaseConfigured } from './wedding-data-loader';

export interface OrderSubmissionOutcome {
  status: number;
  body: {
    source?: 'supabase' | 'mock';
    order_id?: string;
    clipboard_message?: string;
    zalo_url?: string;
    telegram_notified?: boolean;
    error?: string;
    rate_limit?: {
      limit: number;
      remaining: number;
      retry_after_seconds: number;
    };
  };
}

/**
 * Luồng xử lý tiếp nhận yêu cầu đặt làm mẫu thiệp:
 * 1. Giới hạn tần suất gửi theo IP để tránh spam đơn giả.
 * 2. Kiểm tra tính hợp lệ của tên, số điện thoại Zalo, gói chọn và mẫu thiệp.
 * 3. Lưu đơn hàng vào kho lưu trữ (hoặc kho tạm cục bộ khi chạy thử).
 * 4. Bắn thông báo tức thời về Telegram Bot và trả lại câu mẫu sao chép kèm đường dẫn Zalo.
 */
export async function submitOrderPipeline(
  rawInput: Partial<CreateOrderInput>,
  clientIp: string,
): Promise<OrderSubmissionOutcome> {
  const rateCheck = checkRateLimit(`order:${clientIp}`, {
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rateCheck.allowed) {
    return {
      status: 429,
      body: {
        error: `Bạn đã gửi quá nhiều yêu cầu liên tiếp. Vui lòng thử lại sau ${rateCheck.retryAfterSeconds} giây.`,
        rate_limit: {
          limit: rateCheck.limit,
          remaining: rateCheck.remaining,
          retry_after_seconds: rateCheck.retryAfterSeconds,
        },
      },
    };
  }

  let validated: CreateOrderInput;
  try {
    validated = validateCreateOrderInput(rawInput as CreateOrderInput);
  } catch (err) {
    const firstIssue = err instanceof ZodError ? err.issues[0]?.message : undefined;
    return {
      status: 400,
      body: {
        error: firstIssue || 'Thông tin đặt làm thiệp chưa hợp lệ.',
      },
    };
  }

  let createdOrder: OrderRecord | null = null;
  let storageSource: 'supabase' | 'mock' = 'mock';
  let repoForUpdate: OrderRepository | null = null;

  if (isSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new OrderRepository(client);
      const saved = await repo.createOrder(validated);
      if (saved.data) {
        createdOrder = saved.data;
        storageSource = 'supabase';
        repoForUpdate = repo;
      }
    } catch {
      // Rút về lưu trữ cục bộ nếu chưa kết nối được máy chủ cơ sở dữ liệu
    }
  }

  if (!createdOrder) {
    const nowIso = new Date().toISOString();
    const spec = getPricingPackageSpec(validated.package_type);
    const customIdea = validated.custom_idea?.trim() || null;
    const clipboardMessage = buildOrderClipboardMessage(
      validated.template_name,
      validated.package_type,
      customIdea,
    );

    createdOrder = appendMockOrder({
      id: randomUUID(),
      template_id: validated.template_id ?? null,
      template_slug: validated.template_slug,
      template_name: validated.template_name,
      package_type: validated.package_type,
      package_price_vnd: spec.price_vnd,
      customer_name: validated.customer_name,
      customer_zalo_phone: validated.customer_zalo_phone,
      custom_idea: customIdea,
      clipboard_message: clipboardMessage,
      status: 'pending',
      telegram_notified: false,
      created_at: nowIso,
      updated_at: nowIso,
    });
    storageSource = 'mock';
  }

  const telegramResult = await sendOrderTelegramNotification(createdOrder);
  if (telegramResult.sent) {
    if (storageSource === 'supabase' && repoForUpdate) {
      try {
        await repoForUpdate.markTelegramNotified(createdOrder.id);
      } catch {
        // Bỏ qua lỗi cập nhật cờ phụ trợ
      }
    } else {
      markMockOrderTelegramNotified(createdOrder.id);
    }
  }

  revalidateSiteStatsCache();
  try {
    revalidatePath('/');
  } catch {
    // Bỏ qua nếu chạy ngoài ngữ cảnh yêu cầu Next.js
  }

  return {
    status: 201,
    body: {
      source: storageSource,
      order_id: createdOrder.id,
      clipboard_message: createdOrder.clipboard_message,
      zalo_url: getZaloConsultUrl(),
      telegram_notified: telegramResult.sent,
      rate_limit: {
        limit: rateCheck.limit,
        remaining: rateCheck.remaining,
        retry_after_seconds: 0,
      },
    },
  };
}
