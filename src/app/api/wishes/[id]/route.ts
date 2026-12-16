import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWishById, toggleMockWishApproval } from '@/data/mock-wish-store';
import { WishRepository } from '@/repositories/wish.repository';
import { isSameOriginPublicRequest } from '@/security/human-shield';
import {
  buildPinLockBucketKey,
  checkPinLockStatusPersistent,
  clearPinFailurePersistent,
  extractPasscodeFromHeaders,
  findWeddingRecordForPortal,
  hasAdminSupabaseConfigured,
  recordPinFailurePersistent,
  verifyPortalPasscodeTimingSafe,
} from '@/security/portal-passcode-guard';
import { getVerifiedPortalSessionFromRequest } from '@/security/portal-session';
import { revalidateWeddingCache } from '@/services/cache-revalidation';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

const patchWishApprovalSchema = z.object({
  is_approved: z.boolean(),
});

/**
 * PATCH /api/wishes/[id]
 * Cổng riêng cho Client Portal ẩn/hiện một lời chúc trên Sổ lưu bút.
 * Ưu tiên Cookie phiên HttpOnly đã xác thực, hoặc mã PIN dự phòng qua Header;
 * gộp chung bộ đếm sai mã PIN theo từng hồ sơ thiệp cưới thay vì đếm riêng theo từng lời chúc.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const { id: wishId } = await context.params;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Nội dung gửi lên không đúng định dạng.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const parsed = patchWishApprovalSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Thiếu trạng thái ẩn/hiện lời chúc.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  let ownerRecord: Awaited<ReturnType<typeof findWeddingRecordForPortal>> = null;
  let sourceKind: 'supabase' | 'local' = 'local';
  let localWishWeddingId: string | null = null;

  if (hasAdminSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: wishRow } = await client
        .from('wishes')
        .select('id, wedding_id')
        .eq('id', wishId)
        .maybeSingle();

      if (wishRow) {
        ownerRecord = await findWeddingRecordForPortal(wishRow.wedding_id);
        sourceKind = 'supabase';
      }
    } catch {
      // Rút về cục bộ
    }
  }

  if (!ownerRecord) {
    const localWish = findMockWishById(wishId);
    if (!localWish) {
      return NextResponse.json(
        { error: 'Không tìm thấy lời chúc tương ứng.' },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
    localWishWeddingId = localWish.wedding_id;
    ownerRecord = await findWeddingRecordForPortal(localWish.wedding_id);
    sourceKind = 'local';
  }

  if (!ownerRecord) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  // Gộp chung bộ đếm thử sai theo hồ sơ thiệp cưới để không thể dò 5 lần cho mỗi lời chúc
  const lockKey = buildPinLockBucketKey(request.headers, ownerRecord.wedding.id);
  const session = getVerifiedPortalSessionFromRequest(request, {
    expectedWeddingId: ownerRecord.wedding.id,
    expectedSlug: ownerRecord.wedding.slug,
  });

  if (!session) {
    const lockStatus = await checkPinLockStatusPersistent(lockKey);
    if (!lockStatus.allowed) {
      return NextResponse.json(
        {
          error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockStatus.retryAfterSeconds / 60)} phút.`,
        },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    const passcode = extractPasscodeFromHeaders(request.headers);
    if (!passcode) {
      return NextResponse.json(
        { error: 'Phiên đăng nhập đã hết hạn hoặc thiếu mã PIN xác thực.' },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    if (!verifyPortalPasscodeTimingSafe(ownerRecord.wedding.passcode, passcode)) {
      const failRes = await recordPinFailurePersistent(lockKey);
      if (!failRes.allowed) {
        return NextResponse.json(
          { error: 'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa 15 phút.' },
          { status: 429, headers: NO_STORE_HEADERS },
        );
      }
      return NextResponse.json(
        { error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử).` },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    await clearPinFailurePersistent(lockKey);
  }

  if (sourceKind === 'supabase' && hasAdminSupabaseConfigured()) {
    const client = createSupabaseAdminClient();
    const wishRepo = new WishRepository(client);
    const updated = await wishRepo.setWishApproval(wishId, parsed.data.is_approved);
    if (updated.error || !updated.data) {
      return NextResponse.json(
        { error: updated.error || 'Không thể cập nhật trạng thái lời chúc.' },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    revalidateWeddingCache({
      slug: ownerRecord.wedding.slug,
      weddingId: ownerRecord.wedding.id,
    });
    return NextResponse.json(
      { source: 'supabase', wish: updated.data },
      { headers: NO_STORE_HEADERS },
    );
  }

  const updatedWish = toggleMockWishApproval(
    localWishWeddingId || ownerRecord.wedding.id,
    wishId,
    parsed.data.is_approved,
  );
  return NextResponse.json(
    { source: 'local', wish: updatedWish },
    { headers: NO_STORE_HEADERS },
  );
}
