import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { deleteMockOrder } from '@/data/mock-order-store';
import { OrderRepository } from '@/repositories/order.repository';
import { recordAdminAuditEvent } from '@/security/admin-audit.service';
import { requireAdminApiAccess } from '@/security/admin-session';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const updateOrderStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['pending', 'contacted', 'completed', 'cancelled']),
});

const deleteOrderSchema = z.object({
  id: z.string().trim().min(1),
});

/**
 * Cập nhật trạng thái xử lý đơn đặt làm thiệp trên Trang Admin.
 */
export async function PATCH(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không đúng định dạng.' }, { status: 400 });
  }

  const parsed = updateOrderStatusSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Trạng thái đơn hàng không hợp lệ.' }, { status: 400 });
  }

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client
        .from('orders')
        .update({ status: parsed.data.status })
        .eq('id', parsed.data.id)
        .select('*')
        .single();
      if (error || !data) {
        return NextResponse.json(
          { error: 'Chưa cập nhật được trạng thái đơn hàng trên Supabase.' },
          { status: 400 },
        );
      }
      await recordAdminAuditEvent({
        request,
        action: 'order_status_update',
        targetType: 'order',
        targetId: parsed.data.id,
        summary: `Cập nhật trạng thái đơn hàng sang "${parsed.data.status}".`,
      });
      return NextResponse.json({ order: data });
    } catch {
      return NextResponse.json(
        { error: 'Lỗi kết nối khi cập nhật đơn hàng lên Supabase.' },
        { status: 500 },
      );
    }
  }

  const state = (
    globalThis as unknown as {
      __weddingOrderRuntimeState?: {
        orders: Array<{ id: string; status: string; updated_at: string }>;
      };
    }
  ).__weddingOrderRuntimeState;

  const target = state?.orders.find((o) => o.id === parsed.data.id);
  if (!target) {
    return NextResponse.json({ error: 'Không tìm thấy đơn đặt hàng.' }, { status: 404 });
  }

  target.status = parsed.data.status;
  target.updated_at = new Date().toISOString();
  await recordAdminAuditEvent({
    request,
    action: 'order_status_update',
    targetType: 'order',
    targetId: parsed.data.id,
    summary: `Cập nhật trạng thái đơn hàng sang "${parsed.data.status}".`,
  });
  return NextResponse.json({ order: target });
}

/**
 * Xóa một yêu cầu đặt làm thiệp trên Trang Admin.
 */
export async function DELETE(request: NextRequest) {
  const deniedResponse = await requireAdminApiAccess(request);
  if (deniedResponse) {
    return deniedResponse;
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không đúng định dạng.' }, { status: 400 });
  }

  const parsed = deleteOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thiếu mã yêu cầu đặt thiệp cần xóa.' }, { status: 400 });
  }

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const repo = new OrderRepository(client);
      const deleted = await repo.deleteOrder(parsed.data.id);
      if (deleted.error || !deleted.data) {
        if (
          process.env.NODE_ENV !== 'production' &&
          deleted.error &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(deleted.error)
        ) {
          // Chuyển sang kho cục bộ khi phát triển offline
        } else {
          return NextResponse.json(
            { error: deleted.error || 'Chưa thể xóa yêu cầu đặt thiệp trên Supabase.' },
            { status: 400 },
          );
        }
      } else {
        await recordAdminAuditEvent({
          request,
          action: 'order_delete',
          targetType: 'order',
          targetId: parsed.data.id,
          summary: `Xóa yêu cầu đặt thiệp "${parsed.data.id}".`,
        });
        return NextResponse.json({ deleted: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        !(
          process.env.NODE_ENV !== 'production' &&
          /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)
        )
      ) {
        return NextResponse.json(
          { error: 'Lỗi kết nối khi xóa yêu cầu đặt thiệp.' },
          { status: 500 },
        );
      }
    }
  }

  const removed = deleteMockOrder(parsed.data.id);
  if (!removed) {
    return NextResponse.json({ error: 'Không tìm thấy yêu cầu đặt thiệp cần xóa.' }, { status: 404 });
  }

  await recordAdminAuditEvent({
    request,
    action: 'order_delete',
    targetType: 'order',
    targetId: parsed.data.id,
    summary: `Xóa yêu cầu đặt thiệp "${parsed.data.id}".`,
  });

  return NextResponse.json({ deleted: true });
}
