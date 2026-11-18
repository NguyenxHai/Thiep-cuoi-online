import { createSupabaseAdminClient } from '@/config/supabase-client';
import {
  findMockWeddingBySlugForOwner,
  listMockPublishedWeddingsForAdmin,
} from '@/data/mock-admin-store';
import { isSupabaseConfigured } from '@/services/wedding-data-loader';
import type { WeddingRecord } from '@/types/wedding.types';
import {
  checkFailedAttemptLock,
  clearFailedAttempts,
  extractClientIp,
  recordFailedAttempt,
} from './rate-limiter';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const PORTAL_PIN_LOCK_OPTIONS = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
};

export function hasAdminSupabaseConfigured(): boolean {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    isSupabaseConfigured() && serviceKey && !serviceKey.includes('your-supabase'),
  );
}

/**
 * Đọc mã passcode quản lý thiệp từ HTTP Headers (hỗ trợ x-wedding-passcode, x-passcode hoặc Bearer).
 */
export function extractPasscodeFromHeaders(headers: Headers): string {
  const direct =
    headers.get('x-wedding-passcode') || headers.get('x-passcode') || '';
  if (direct.trim()) {
    return direct.trim();
  }

  const authHeader = headers.get('authorization') || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return '';
}

export function buildPinLockBucketKey(headers: Headers, scopeKey: string): string {
  const ip = extractClientIp(headers);
  return `portal-pin:${ip}:${scopeKey}`;
}

export function checkPinLockStatus(bucketKey: string) {
  return checkFailedAttemptLock(bucketKey, PORTAL_PIN_LOCK_OPTIONS);
}

export function recordPinFailure(bucketKey: string) {
  return recordFailedAttempt(bucketKey, PORTAL_PIN_LOCK_OPTIONS);
}

export function clearPinFailure(bucketKey: string) {
  clearFailedAttempts(bucketKey);
}

/**
 * Tra cứu hồ sơ đám cưới theo ID hoặc Slug cho tác vụ quản lý của chủ thiệp.
 */
export async function findWeddingRecordForPortal(
  idOrSlug: string,
): Promise<{ source: 'supabase' | 'local'; wedding: WeddingRecord } | null> {
  const isUuid = UUID_REGEX.test(idOrSlug);

  if (hasAdminSupabaseConfigured()) {
    try {
      const client = createSupabaseAdminClient();
      const { data, error } = await client
        .from('weddings')
        .select('*')
        .eq(isUuid ? 'id' : 'slug', idOrSlug)
        .maybeSingle();

      if (!error && data) {
        return { source: 'supabase', wedding: data };
      }
    } catch {
      // Rút về nguồn cục bộ khi chưa kết nối được Supabase
    }
  }

  const localWedding = isUuid
    ? listMockPublishedWeddingsForAdmin().find((w) => w.id === idOrSlug) ?? null
    : findMockWeddingBySlugForOwner(idOrSlug);

  if (!localWedding) {
    return null;
  }

  return { source: 'local', wedding: localWedding };
}
