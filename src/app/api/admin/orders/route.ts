import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { isAdminAuthenticated } from '@/security/admin-session';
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

/**
 * Cập nhật trạng thái xử lý đơn đặt làm thiệp trên Trang Admin.
 */
export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập Quản trị viên.' }, { status: 401 });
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
      if (!error && data) {
        return NextResponse.json({ order: data });
      }
    } catch {
      // Rút về cục bộ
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
  return NextResponse.json({ order: target });
}
