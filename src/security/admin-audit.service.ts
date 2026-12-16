import type { NextRequest } from 'next/server';
import { getAdminAccessConfig } from '@/config/env';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { computeAdminDeviceBinding } from '@/security/admin-session';
import { extractClientIp } from '@/security/rate-limiter';
import { sendAdminNewDeviceLoginAlert } from '@/services/telegram-notifier.service';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

export type AdminAuditAction =
  | 'login_success'
  | 'login_otp_success'
  | 'wedding_create'
  | 'wedding_update'
  | 'wedding_delete'
  | 'wedding_storage_cleanup'
  | 'template_create'
  | 'template_update'
  | 'template_clone'
  | 'template_delete'
  | 'pricing_update'
  | 'order_status_update'
  | 'order_delete'
  | 'music_create'
  | 'music_update'
  | 'music_delete';

export interface AdminAuditRecordInput {
  request: NextRequest;
  action: AdminAuditAction;
  targetType?: string | null;
  targetId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
}

interface BufferedAuditEntry {
  action: AdminAuditAction;
  targetType: string | null;
  targetId: string | null;
  summary: string;
  clientIp: string;
  uaBinding: string;
  createdAtIso: string;
}

const MAX_IN_MEMORY_AUDIT_LOGS = 200;

const globalForAudit = globalThis as unknown as {
  __weddingKnownAdminDevicePairs?: Set<string>;
  __weddingRecentAdminAuditLogs?: BufferedAuditEntry[];
  __weddingMissingAdminAuditLogsTable?: boolean;
};

function getKnownDevicePairs(): Set<string> {
  if (!globalForAudit.__weddingKnownAdminDevicePairs) {
    globalForAudit.__weddingKnownAdminDevicePairs = new Set();
  }
  return globalForAudit.__weddingKnownAdminDevicePairs;
}

function getRecentAuditBuffer(): BufferedAuditEntry[] {
  if (!globalForAudit.__weddingRecentAdminAuditLogs) {
    globalForAudit.__weddingRecentAdminAuditLogs = [];
  }
  return globalForAudit.__weddingRecentAdminAuditLogs;
}

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

function isMissingAuditTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) {
    return false;
  }
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message && /admin_audit_logs/i.test(error.message))
  );
}

/**
 * Ghi nhận một sự kiện thao tác nhạy cảm của Quản trị viên vào nhật ký kiểm toán
 * (lưu vào cơ sở dữ liệu tập trung kèm bộ đệm bộ nhớ tiến trình). Không bao giờ ném lỗi làm gián đoạn tác vụ chính.
 */
export async function recordAdminAuditEvent(input: AdminAuditRecordInput): Promise<void> {
  const clientIp = extractClientIp(input.request.headers);
  const rawUa = (input.request.headers.get('user-agent') || 'unknown').slice(0, 240);
  const { sessionSecret } = getAdminAccessConfig();
  const uaBinding = computeAdminDeviceBinding(rawUa, sessionSecret);

  const buffer = getRecentAuditBuffer();
  buffer.unshift({
    action: input.action,
    targetType: input.targetType ?? null,
    targetId: input.targetId ?? null,
    summary: input.summary,
    clientIp,
    uaBinding,
    createdAtIso: new Date().toISOString(),
  });
  if (buffer.length > MAX_IN_MEMORY_AUDIT_LOGS) {
    buffer.length = MAX_IN_MEMORY_AUDIT_LOGS;
  }

  if (!hasAdminSupabase() || globalForAudit.__weddingMissingAdminAuditLogsTable) {
    return;
  }

  try {
    const client = createSupabaseAdminClient();
    const { error } = await client.from('admin_audit_logs').insert({
      action: input.action,
      target_type: input.targetType ?? null,
      target_id: input.targetId ?? null,
      summary: input.summary.slice(0, 400),
      client_ip: clientIp,
      ua_binding: uaBinding,
      user_agent: rawUa,
      metadata: input.metadata ?? {},
    });

    if (error && isMissingAuditTableError(error)) {
      globalForAudit.__weddingMissingAdminAuditLogsTable = true;
    }
  } catch {
    // Bỏ qua lỗi kết nối tạm thời để không ảnh hưởng thao tác của quản trị viên
  }
}

/**
 * Kiểm tra xem thiết bị & địa chỉ mạng đăng nhập quản trị thành công có mới hay chưa,
 * ghi nhật ký kiểm toán và gửi cảnh báo tức thời nếu đây là thiết bị/mạng mới.
 */
export async function recordAdminSuccessfulLoginAndAlertIfNewDevice(options: {
  request: NextRequest;
  viaOtp: boolean;
  sendAlert?: (input: {
    clientIp: string;
    userAgent: string;
    viaOtp: boolean;
  }) => Promise<unknown>;
}): Promise<{ isNewDevice: boolean }> {
  const clientIp = extractClientIp(options.request.headers);
  const userAgent = (options.request.headers.get('user-agent') || 'Không rõ trình duyệt').slice(
    0,
    240,
  );
  const { sessionSecret } = getAdminAccessConfig();
  const uaBinding = computeAdminDeviceBinding(userAgent, sessionSecret);
  const devicePairKey = `${uaBinding}|${clientIp}`;
  const knownPairs = getKnownDevicePairs();

  let seenBefore = knownPairs.has(devicePairKey);

  if (!seenBefore && hasAdminSupabase() && !globalForAudit.__weddingMissingAdminAuditLogsTable) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client
        .from('admin_audit_logs')
        .select('id')
        .in('action', ['login_success', 'login_otp_success'])
        .eq('ua_binding', uaBinding)
        .eq('client_ip', clientIp)
        .limit(1);

      if (error) {
        if (isMissingAuditTableError(error)) {
          globalForAudit.__weddingMissingAdminAuditLogsTable = true;
        }
      } else if (Array.isArray(data) && data.length > 0) {
        seenBefore = true;
        knownPairs.add(devicePairKey);
      }
    } catch {
      // Rút về trạng thái bộ nhớ tiến trình nếu mất kết nối tạm thời
    }
  }

  knownPairs.add(devicePairKey);
  if (knownPairs.size > 500) {
    const oldest = knownPairs.values().next().value;
    if (oldest) {
      knownPairs.delete(oldest);
    }
  }

  await recordAdminAuditEvent({
    request: options.request,
    action: options.viaOtp ? 'login_otp_success' : 'login_success',
    targetType: 'admin_session',
    summary: seenBefore
      ? 'Đăng nhập quản trị thành công từ thiết bị đã quen.'
      : 'Đăng nhập quản trị thành công từ thiết bị/mạng mới.',
    metadata: {
      via_otp: options.viaOtp,
      is_new_device: !seenBefore,
    },
  });

  if (!seenBefore && clientIp !== 'local-client') {
    const alertSender = options.sendAlert ?? sendAdminNewDeviceLoginAlert;
    try {
      await alertSender({
        clientIp,
        userAgent,
        viaOtp: options.viaOtp,
      });
    } catch {
      // Không chặn luồng đăng nhập nếu kênh gửi email/Telegram tạm lỗi
    }
  }

  return { isNewDevice: !seenBefore };
}

export function resetAdminAuditInMemoryStateForTests(): void {
  getKnownDevicePairs().clear();
  getRecentAuditBuffer().length = 0;
}
