import { NextResponse, type NextRequest } from 'next/server';
import { isWeddingLinkExpired } from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { listMockWishesForOwner } from '@/data/mock-wish-store';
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
import { computeRsvpAnalytics } from '@/services/rsvp-analytics.service';
import type { WishRecord } from '@/types/wish.types';

/**
 * GET /api/weddings/[slug]/rsvp
 * Cổng API riêng cho Client Portal lấy toàn bộ danh sách RSVP (bao gồm cả SĐT khách và lượt không viết lời chúc).
 * Bắt buộc gửi kèm mã passcode hợp lệ trong Header (x-wedding-passcode hoặc x-passcode).
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const lockKey = buildPinLockBucketKey(request.headers, slug);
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

  const found = await findWeddingRecordForPortal(slug);
  if (!found) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới tương ứng.' }, { status: 404 });
  }

  if (found.wedding.passcode !== passcode) {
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

  if (isWeddingLinkExpired(found.wedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403 },
    );
  }

  clearPinFailure(lockKey);

  let wishes: WishRecord[] = [];
  if (found.source === 'supabase' && hasAdminSupabaseConfigured()) {
    const client = createSupabaseAdminClient();
    const wishRepo = new WishRepository(client);
    const res = await wishRepo.listWishesByWeddingId(found.wedding.id, {
      only_approved: false,
      limit: 500,
    });
    wishes = res.data ?? [];
  } else {
    wishes = listMockWishesForOwner(found.wedding.id);
  }

  const analytics = computeRsvpAnalytics(found.wedding.id, wishes);

  return NextResponse.json({
    source: found.source,
    wedding_id: found.wedding.id,
    wishes,
    analytics,
  });
}
