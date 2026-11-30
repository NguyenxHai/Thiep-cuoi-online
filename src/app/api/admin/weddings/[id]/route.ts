import type { NextRequest } from 'next/server';
import { handleAdminPatchWeddingRequest } from '@/services/admin-wedding-patch.service';

interface AdminWeddingItemRouteContext {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/weddings/[id]
 * Cập nhật thông tin thiệp cưới theo ID (trạng thái, gói, video, nhạc nền) và làm mới cache trang thiệp.
 */
export async function PATCH(request: NextRequest, context: AdminWeddingItemRouteContext) {
  const { id } = await context.params;
  return handleAdminPatchWeddingRequest(request, id);
}
