import { NextResponse, type NextRequest } from 'next/server';
import { isWeddingLinkExpired } from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { listMockWishesForOwner } from '@/data/mock-wish-store';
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
import { computeRsvpAnalytics } from '@/services/rsvp-analytics.service';
import type { WishRecord } from '@/types/wish.types';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

/**
 * GET /api/weddings/[slug]/rsvp
 * Cổng riêng cho Client Portal lấy toàn bộ danh sách RSVP (bao gồm cả SĐT khách và lượt không viết lời chúc).
 * Ưu tiên xác thực bằng Cookie phiên HttpOnly đã cấp sau đăng nhập, hoặc mã PIN dự phòng qua Header.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const { slug } = await context.params;
  const found = await findWeddingRecordForPortal(slug);
  const lockScope = found ? found.wedding.id : slug;
  const lockKey = buildPinLockBucketKey(request.headers, lockScope);

  const session = found
    ? getVerifiedPortalSessionFromRequest(request, {
        expectedWeddingId: found.wedding.id,
        expectedSlug: found.wedding.slug,
      })
    : null;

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
        { error: 'Vui lòng mở khóa Cổng quản lý bằng mã PIN trước khi xem danh sách khách.' },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }

    if (!found) {
      return NextResponse.json(
        { error: 'Không tìm thấy thiệp cưới tương ứng.' },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    if (!verifyPortalPasscodeTimingSafe(found.wedding.passcode, passcode)) {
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

  if (!found) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới tương ứng.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  if (isWeddingLinkExpired(found.wedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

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

  return NextResponse.json(
    {
      source: found.source,
      wedding_id: found.wedding.id,
      wishes,
      analytics,
    },
    { headers: NO_STORE_HEADERS },
  );
}
