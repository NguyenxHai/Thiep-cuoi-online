import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getPricingPackageSpec,
  isWeddingLinkExpired,
  resolveEffectiveWeddingPackageType,
} from '@/config/pricing-packages';
import { createSupabaseAdminClient } from '@/config/supabase-client';
import { findMockWeddingBySlugForOwner } from '@/data/mock-admin-store';
import { listMockWishesForOwner, toggleMockWishApproval } from '@/data/mock-wish-store';
import { WishRepository } from '@/repositories/wish.repository';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from '@/security/rate-limiter';
import { computeRsvpAnalytics } from '@/services/rsvp-analytics.service';
import { revalidateWeddingCache } from '@/services/cache-revalidation';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import type { PublicWeddingRecord, WeddingRecord } from '@/types/wedding.types';
import type { WishRecord } from '@/types/wish.types';

function hasAdminSupabase(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

const portalAuthSchema = z.object({
  passcode: z.string().trim().min(4, 'Vui lòng nhập mã PIN quản lý thiệp').max(50),
});

const portalToggleWishSchema = z.object({
  passcode: z.string().trim().min(4).max(50),
  wish_id: z.string().min(1),
  is_approved: z.boolean(),
});

function stripPasscode(record: WeddingRecord): PublicWeddingRecord {
  const { passcode: _passcode, ...publicRecord } = record;
  return publicRecord;
}

const PIN_LOCK_OPTIONS = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
};

function createPinLockKey(clientIp: string, slug: string): string {
  return `portal-pin:${clientIp}:${slug}`;
}

/**
 * POST /api/client-portal/[slug]
 * Xác thực Mã PIN 6 số của cô dâu chú rể để mở khóa trang tự chỉnh sửa và xem danh sách khách tham dự.
 * Khóa IP 15 phút nếu nhập sai quá 5 lần liên tiếp.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const clientIp = extractClientIp(request.headers);
  const lockKey = createPinLockKey(clientIp, slug);

  const lockCheck = checkFailedAttemptLock(lockKey, PIN_LOCK_OPTIONS);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong ${Math.ceil(lockCheck.retryAfterSeconds / 60)} phút để bảo vệ thiệp cưới.`,
      },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không đúng định dạng.' }, { status: 400 });
  }

  const parsed = portalAuthSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Vui lòng nhập mã PIN 6 số.' },
      { status: 400 },
    );
  }

  const inputPasscode = parsed.data.passcode;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: weddingRow, error } = await client
        .from('weddings')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!error && weddingRow) {
        if (weddingRow.passcode !== inputPasscode) {
          const failRes = recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
          if (!failRes.allowed) {
            return NextResponse.json(
              {
                error:
                  'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong 15 phút để bảo vệ thiệp cưới.',
              },
              { status: 429 },
            );
          }
          return NextResponse.json(
            {
              error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
            },
            { status: 401 },
          );
        }

        clearFailedAttempts(lockKey);

        if (isWeddingLinkExpired(weddingRow.expires_at)) {
          return NextResponse.json(
            { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
            { status: 403 },
          );
        }

        const wishRepo = new WishRepository(client);
        const wishesRes = await wishRepo.listWishesByWeddingId(weddingRow.id, {
          only_approved: false,
          limit: 200,
        });
        const wishes: WishRecord[] = wishesRes.data ?? [];
        const analytics = computeRsvpAnalytics(weddingRow.id, wishes);
        const packageSpec = getPricingPackageSpec(
          resolveEffectiveWeddingPackageType(weddingRow.package_type, weddingRow.custom_config),
        );

        return NextResponse.json({
          source: 'supabase',
          wedding: stripPasscode(weddingRow),
          package_spec: packageSpec,
          wishes,
          analytics,
        });
      }
    } catch {
      // Rút về nguồn cục bộ khi máy chủ cơ sở dữ liệu chưa cấu hình
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(slug);
  if (!localWedding) {
    return NextResponse.json(
      { error: 'Không tìm thấy thiệp cưới theo đường dẫn này.' },
      { status: 404 },
    );
  }

  if (localWedding.passcode !== inputPasscode) {
    const failRes = recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
    if (!failRes.allowed) {
      return NextResponse.json(
        {
          error:
            'Bạn đã nhập sai mã PIN quá 5 lần. Địa chỉ của bạn tạm thời bị khóa trong 15 phút để bảo vệ thiệp cưới.',
        },
        { status: 429 },
      );
    }
    return NextResponse.json(
      {
        error: `Mã PIN quản lý thiệp không chính xác (còn ${failRes.remaining} lần thử trước khi tạm khóa 15 phút).`,
      },
      { status: 401 },
    );
  }

  clearFailedAttempts(lockKey);

  if (isWeddingLinkExpired(localWedding.expires_at)) {
    return NextResponse.json(
      { error: 'Thiệp cưới đã hết thời hạn lưu trữ theo gói dịch vụ.' },
      { status: 403 },
    );
  }

  const wishes = listMockWishesForOwner(localWedding.id);
  const analytics = computeRsvpAnalytics(localWedding.id, wishes);
  const packageSpec = getPricingPackageSpec(
    resolveEffectiveWeddingPackageType(localWedding.package_type, localWedding.custom_config),
  );

  return NextResponse.json({
    source: 'local',
    wedding: stripPasscode(localWedding),
    package_spec: packageSpec,
    wishes,
    analytics,
  });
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
    { status: 403 },
  );
}

/**
 * PATCH /api/client-portal/[slug]
 * Cho phép chủ thiệp bật hoặc ẩn từng lời chúc của khách mời trên sổ lưu bút.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const clientIp = extractClientIp(request.headers);
  const lockKey = createPinLockKey(clientIp, slug);
  const lockCheck = checkFailedAttemptLock(lockKey, PIN_LOCK_OPTIONS);
  if (!lockCheck.allowed) {
    return NextResponse.json(
      { error: 'Địa chỉ của bạn đang tạm khóa 15 phút do nhập sai mã PIN quá nhiều lần.' },
      { status: 429 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });
  }

  const parsed = portalToggleWishSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Thiếu thông tin kiểm duyệt lời chúc.' }, { status: 400 });
  }

  const { passcode, wish_id: wishId, is_approved: isApproved } = parsed.data;

  if (hasAdminSupabase()) {
    try {
      const client = createSupabaseAdminClient();
      const { data: weddingRow } = await client
        .from('weddings')
        .select('id')
        .eq('slug', slug)
        .maybeSingle();

      if (weddingRow) {
        const wishRepo = new WishRepository(client);
        const res = await wishRepo.setWishApprovalWithPasscode(
          weddingRow.id,
          wishId,
          passcode,
          isApproved,
        );
        if (res.error || !res.data) {
          return NextResponse.json(
            { error: res.error || 'Không thể cập nhật lời chúc.' },
            { status: res.error?.includes('chính xác') ? 401 : 400 },
          );
        }
        revalidateWeddingCache({ slug, weddingId: weddingRow.id });
        return NextResponse.json({ wish: res.data });
      }
    } catch {
      // Rút về cục bộ
    }
  }

  const localWedding = findMockWeddingBySlugForOwner(slug);
  if (!localWedding) {
    return NextResponse.json({ error: 'Không tìm thấy thiệp cưới.' }, { status: 404 });
  }

  if (localWedding.passcode !== passcode.trim()) {
    recordFailedAttempt(lockKey, PIN_LOCK_OPTIONS);
    return NextResponse.json({ error: 'Mã PIN quản lý thiệp không chính xác.' }, { status: 401 });
  }

  clearFailedAttempts(lockKey);

  const updatedWish = toggleMockWishApproval(localWedding.id, wishId, isApproved);
  if (!updatedWish) {
    return NextResponse.json({ error: 'Không tìm thấy lời chúc tương ứng.' }, { status: 404 });
  }

  return NextResponse.json({ wish: updatedWish });
}
