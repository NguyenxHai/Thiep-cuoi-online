import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWishById, toggleMockWishApproval } from '@/data/mock-wish-store';
import { WishRepository } from '@/repositories/wish.repository';
import {
  buildPinLockBucketKey,
  checkPinLockStatus,
  clearPinFailure,
  extractPasscodeFromHeaders,
  findWeddingRecordForPortal,
  hasAdminSupabaseConfigured,
  recordPinFailure,
} from '@/security/portal-passcode-guard';
import { revalidateWeddingCache } from '@/services/cache-revalidation';

const patchWishApprovalSchema = z.object({
  is_approved: z.boolean(),
});

/**
 * PATCH /api/wishes/[id]
 * API riêng cho Client Portal ẩn/hiện một lời chúc trên Sổ lưu bút.
 * Bắt buộc truyền mã passcode hợp lệ của chủ thiệp trong Header (x-wedding-passcode hoặc x-passcode).
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id: wishId } = await context.params;
  const lockKey = buildPinLockBucketKey(request.headers, `wish:${wishId}`);
  const lockStatus = checkPinLockStatus(lockKey);

  if (!lockStatus.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockStatus.retryAfterSeconds / 60)} phút.`,
      },
      { status: 429 },
    );
  }

  const passcode = extractPasscodeFromHeaders(request.headers);
  if (!passcode) {
    return NextResponse.json(
      { error: 'Thiếu mã passcode trong Header xác thực.' },
      { status: 401 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Nội dung gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = patchWishApprovalSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thiếu trạng thái ẩn/hiện lời chúc.' }, { status: 400 });
  }

  if (hasAdminSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: wishRow } = await client
        .from('wishes')
        .select('id, wedding_id')
        .eq('id', wishId)
        .maybeSingle();

      if (wishRow) {
        const portalWedding = await findWeddingRecordForPortal(wishRow.wedding_id);
        if (!portalWedding) {
          return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
        }

        if (portalWedding.wedding.passcode !== passcode) {
          const failRes = recordPinFailure(lockKey);
          if (!failRes.allowed) {
            return NextResponse.json(
              { error: 'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa 15 phút.' },
              { status: 429 },
            );
          }
          return NextResponse.json(
            { error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử).` },
            { status: 401 },
          );
        }

        clearPinFailure(lockKey);
        const wishRepo = new WishRepository(client);
        const updated = await wishRepo.setWishApproval(wishId, parsed.data.is_approved);
        if (updated.error || !updated.data) {
          return NextResponse.json(
            { error: updated.error || 'Không thể cập nhật trạng thái lời chúc.' },
            { status: 400 },
          );
        }
        revalidateWeddingCache({ slug: portalWedding.wedding.slug, weddingId: wishRow.wedding_id });
        return NextResponse.json({ source: 'supabase', wish: updated.data });
      }
    } catch {
      // Rút về cục bộ
    }
  }

  const localWish = findMockWishById(wishId);
  if (!localWish) {
    return NextResponse.json({ error: 'Không tìm thấy lời chúc tương ứng.' }, { status: 404 });
  }

  const ownerRecord = await findWeddingRecordForPortal(localWish.wedding_id);
  if (!ownerRecord) {
    return NextResponse.json({ error: 'Không tìm thấy hồ sơ đám cưới.' }, { status: 404 });
  }

  if (ownerRecord.wedding.passcode !== passcode) {
    const failRes = recordPinFailure(lockKey);
    if (!failRes.allowed) {
      return NextResponse.json(
        { error: 'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa 15 phút.' },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử).` },
      { status: 401 },
    );
  }

  clearPinFailure(lockKey);
  const updatedWish = toggleMockWishApproval(
    localWish.wedding_id,
    wishId,
    parsed.data.is_approved,
  );
  return NextResponse.json({ source: 'local', wish: updatedWish });
}
