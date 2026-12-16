import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getPricingPackageSpec,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { listMockWishesForOwner, toggleMockWishApproval } from '@/data/mock-wish-store';
import { WishRepository } from '@/repositories/wish.repository';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { computeRsvpAnalytics } from '@/services/rsvp-analytics.service';
import { isSameOriginPublicRequest } from '@/security/human-shield';
import {
  buildPinLockBucketKey,
  checkPinLockStatusPersistent,
  clearPinFailurePersistent,
  findWeddingRecordForPortal,
  hasAdminSupabaseConfigured,
  recordPinFailurePersistent,
  verifyPortalPasscodeTimingSafe,
} from '@/security/portal-passcode-guard';
import {
  buildPortalSessionCookieAttrs,
  createPortalSessionToken,
  getVerifiedPortalSessionFromRequest,
  PORTAL_SESSION_COOKIE_NAME,
  PORTAL_SESSION_MAX_AGE_SECONDS,
} from '@/security/portal-session';
import type { PublicWeddingRecord, WeddingRecord } from '@/types/wedding.types';
import type { WishRecord } from '@/types/wish.types';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
};

const portalAuthSchema = z.object({
  passcode: z.string().trim().min(4, 'Vui lòng nhập mã PIN quản lý thiệp').max(50),
});

const portalToggleWishSchema = z.object({
  passcode: z.string().trim().min(4).max(50).optional(),
  wish_id: z.string().min(1),
  is_approved: z.boolean(),
});

function stripPasscode(record: WeddingRecord): PublicWeddingRecord {
  const { passcode: _passcode, ...publicRecord } = record;
  return publicRecord;
}

async function loadPortalBundle(found: {
  source: 'supabase' | 'local';
  wedding: WeddingRecord;
}) {
  let wishes: WishRecord[] = [];
  if (found.source === 'supabase' && hasAdminSupabaseConfigured()) {
    const client = createSupabaseAdminClient();
    const wishRepo = new WishRepository(client);
    const wishesRes = await wishRepo.listWishesByWeddingId(found.wedding.id, {
      only_approved: false,
      limit: 200,
    });
    wishes = wishesRes.data ?? [];
  } else {
    wishes = listMockWishesForOwner(found.wedding.id);
  }

  const analytics = computeRsvpAnalytics(found.wedding.id, wishes);
  const packageSpec = getPricingPackageSpec(
    resolveEffectiveWeddingPackageType(found.wedding.package_type, found.wedding.custom_config),
  );

  return {
    source: found.source,
    wedding: stripPasscode(found.wedding),
    package_spec: packageSpec,
    wishes,
    analytics,
  };
}

/**
 * GET /api/client-portal/[slug]
 * Khôi phục phiên đăng nhập Cổng quản lý thiệp cưới nếu trình duyệt đã có cookie phiên hợp lệ.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const session = getVerifiedPortalSessionFromRequest(request, { expectedSlug: slug });
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200, headers: NO_STORE_HEADERS });
  }

  const found = await findWeddingRecordForPortal(slug);
  if (!found || found.wedding.id !== session.weddingId) {
    const res = NextResponse.json(
      { authenticated: false },
      { status: 200, headers: NO_STORE_HEADERS },
    );
    res.cookies.set(PORTAL_SESSION_COOKIE_NAME, '', buildPortalSessionCookieAttrs(request, 0));
    return res;
  }

  if (isWeddingLinkExpired(found.wedding.expires_at)) {
    return NextResponse.json(
      {
        authenticated: false,
        error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.',
      },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const bundle = await loadPortalBundle(found);
  return NextResponse.json(
    {
      authenticated: true,
      ...bundle,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

/**
 * POST /api/client-portal/[slug]
 * Xác thực Mã PIN của cô dâu chú rể và cấp Cookie phiên bảo mật HttpOnly (hiệu lực 4 giờ).
 * Lưu tập trung bộ đếm sai và khóa 15 phút nếu nhập sai quá 5 lần liên tiếp.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu xác thực không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const { slug } = await context.params;
  const found = await findWeddingRecordForPortal(slug);
  const lockScope = found ? found.wedding.id : slug;
  const lockKey = buildPinLockBucketKey(request.headers, lockScope);

  const lockCheck = await checkPinLockStatusPersistent(lockKey);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockCheck.retryAfterSeconds / 60)} phút để bảo vệ thiệp cưới.`,
      },
      { status: 429, headers: NO_STORE_HEADERS },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu gửi lên không đúng định dạng.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const parsed = portalAuthSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Vui lòng nhập mã PIN 6 số.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!found) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới theo đường dẫn này.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const inputPasscode = parsed.data.passcode;
  if (!verifyPortalPasscodeTimingSafe(found.wedding.passcode, inputPasscode)) {
    const failRes = await recordPinFailurePersistent(lockKey);
    if (!failRes.allowed) {
      return NextResponse.json(
        {
          error:
            'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong 15 phút để bảo vệ thiệp cưới.',
        },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }
    return NextResponse.json(
      {
        error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  await clearPinFailurePersistent(lockKey);

  if (isWeddingLinkExpired(found.wedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const bundle = await loadPortalBundle(found);
  const sessionToken = createPortalSessionToken({
    weddingId: found.wedding.id,
    slug: found.wedding.slug,
    userAgent: request.headers.get('user-agent'),
  });

  const response = NextResponse.json(bundle, { status: 200, headers: NO_STORE_HEADERS });
  response.cookies.set(
    PORTAL_SESSION_COOKIE_NAME,
    sessionToken,
    buildPortalSessionCookieAttrs(request, PORTAL_SESSION_MAX_AGE_SECONDS),
  );
  return response;
}

/**
 * PUT /api/client-portal/[slug]
 * Khóa tính năng tự chỉnh sửa thiệp từ phía khách hàng; mọi thay đổi nội dung và ảnh do Quản trị viên thực hiện.
 */
export async function PUT() {
  return NextResponse.json(
    {
      error:
        'Quyền chỉnh sửa thông tin và hình ảnh thiệp hiện do Quản trị viên thực hiện. Vui lòng nhắn qua Zalo để được hỗ trợ cập nhật.',
    },
    { status: 403, headers: NO_STORE_HEADERS },
  );
}

/**
 * PATCH /api/client-portal/[slug]
 * Cho phép chủ thiệp bật hoặc ẩn từng lời chúc của khách mời trên sổ lưu bút
 * thông qua Cookie phiên bảo mật (hoặc mã PIN dự phòng).
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu cập nhật không hợp lệ do khác nguồn truy cập.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const { slug } = await context.params;
  const found = await findWeddingRecordForPortal(slug);
  if (!found) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu không hợp lệ.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const parsed = portalToggleWishSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Thiếu thông tin kiểm duyệt lời chúc.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const { passcode, wish_id: wishId, is_approved: isApproved } = parsed.data;
  const session = getVerifiedPortalSessionFromRequest(request, {
    expectedWeddingId: found.wedding.id,
    expectedSlug: found.wedding.slug,
  });

  if (!session) {
    const lockKey = buildPinLockBucketKey(request.headers, found.wedding.id);
    const lockCheck = await checkPinLockStatusPersistent(lockKey);
    if (!lockCheck.allowed) {
      return NextResponse.json(
        { error: 'Địa chỉ của bạn đang tạm khóa 15 phút do nhập sai mã PIN quá nhiều lần.' },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    if (!passcode || !verifyPortalPasscodeTimingSafe(found.wedding.passcode, passcode)) {
      const failRes = await recordPinFailurePersistent(lockKey);
      if (!failRes.allowed) {
        return NextResponse.json(
          { error: 'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa 15 phút.' },
          { status: 429, headers: NO_STORE_HEADERS },
        );
      }
      return NextResponse.json(
        { error: 'Phiên đăng nhập đã hết hạn hoặc mã PIN không chính xác.' },
        { status: 401, headers: NO_STORE_HEADERS },
      );
    }
    await clearPinFailurePersistent(lockKey);
  }

  if (found.source === 'supabase' && hasAdminSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: wishRow } = await client
        .from('wishes')
        .select('id, wedding_id')
        .eq('id', wishId)
        .eq('wedding_id', found.wedding.id)
        .maybeSingle();

      if (!wishRow) {
        return NextResponse.json(
          { error: 'Không tìm thấy lời chúc thuộc thiệp cưới này.' },
          { status: 404, headers: NO_STORE_HEADERS },
        );
      }

      const wishRepo = new WishRepository(client);
      const updated = await wishRepo.setWishApproval(wishId, isApproved);
      if (updated.error || !updated.data) {
        return NextResponse.json(
          { error: updated.error || 'Không thể cập nhật lời chúc.' },
          { status: 400, headers: NO_STORE_HEADERS },
        );
      }

      revalidateWeddingCache({ slug: found.wedding.slug, weddingId: found.wedding.id });
      return NextResponse.json({ wish: updated.data }, { headers: NO_STORE_HEADERS });
    } catch {
      return NextResponse.json(
        { error: 'Không thể kết nối để cập nhật lời chúc.' },
        { status: 500, headers: NO_STORE_HEADERS },
      );
    }
  }

  const updatedWish = toggleMockWishApproval(found.wedding.id, wishId, isApproved);
  if (!updatedWish) {
    return NextResponse.json(
      { error: 'Không tìm thấy lời chúc tương ứng.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json({ wish: updatedWish }, { headers: NO_STORE_HEADERS });
}

/**
 * DELETE /api/client-portal/[slug]
 * Đăng xuất và khóa lại Cổng quản lý thiệp cưới trên trình duyệt.
 */
export async function DELETE(request: NextRequest) {
  if (!isSameOriginPublicRequest(request)) {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: NO_STORE_HEADERS },
  );
  response.cookies.set(PORTAL_SESSION_COOKIE_NAME, '', buildPortalSessionCookieAttrs(request, 0));
  return response;
}
