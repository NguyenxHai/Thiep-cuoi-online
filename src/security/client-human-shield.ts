'use client';

import { hasLeadingZeroBits, sha256HexPure } from '@/security/sha256-pure';

export type ClientFormShieldScope = 'order' | 'wish' | 'error';

interface ChallengeCacheEntry {
  challenge_token: string;
  nonce: string;
  issued_at: number;
  client_received_at: number;
  difficulty: number;
  turnstile_site_key: string | null;
}

interface InteractionState {
  initialized: boolean;
  ptr: number;
  key: number;
  scroll: number;
  mountedAt: number;
}

const MAX_CHALLENGE_AGE_MS = 15 * 60 * 1000;
const challengeCache = new Map<ClientFormShieldScope, ChallengeCacheEntry>();
const inflightRequests = new Map<ClientFormShieldScope, Promise<ChallengeCacheEntry | null>>();

const interactionState: InteractionState = {
  initialized: false,
  ptr: 0,
  key: 0,
  scroll: 0,
  mountedAt: 0,
};

/**
 * Lắng nghe nhẹ nhàng các tương tác tự nhiên (chạm, cuộn, gõ phím) trên trình duyệt
 * mà không ảnh hưởng tốc độ cuộn hoặc trải nghiệm khách hàng.
 */
export function initHumanInteractionTracking(): void {
  if (typeof window === 'undefined' || interactionState.initialized) {
    return;
  }

  interactionState.initialized = true;
  interactionState.mountedAt = Date.now();

  const onPointer = () => {
    interactionState.ptr = Math.min(999, interactionState.ptr + 1);
  };
  const onKey = () => {
    interactionState.key = Math.min(999, interactionState.key + 1);
  };
  const onScroll = () => {
    interactionState.scroll = Math.min(999, interactionState.scroll + 1);
  };

  window.addEventListener('pointerdown', onPointer, { passive: true });
  window.addEventListener('keydown', onKey, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
}

async function fetchChallengeForScope(
  scope: ClientFormShieldScope,
): Promise<ChallengeCacheEntry | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  const existingPromise = inflightRequests.get(scope);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = (async (): Promise<ChallengeCacheEntry | null> => {
    try {
      const res = await fetch(`/api/security/form-shield?scope=${encodeURIComponent(scope)}`, {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok) {
        return null;
      }
      const data = (await res.json()) as {
        challenge_token?: string;
        nonce?: string;
        issued_at?: number;
        difficulty?: number;
        turnstile_site_key?: string | null;
      };
      if (!data.challenge_token || !data.nonce || !Number.isFinite(data.issued_at)) {
        return null;
      }
      const entry: ChallengeCacheEntry = {
        challenge_token: data.challenge_token,
        nonce: data.nonce,
        issued_at: Number(data.issued_at),
        client_received_at: Date.now(),
        difficulty: Number.isFinite(data.difficulty) ? Number(data.difficulty) : 10,
        turnstile_site_key: data.turnstile_site_key ?? null,
      };
      challengeCache.set(scope, entry);
      return entry;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(scope);
    }
  })();

  inflightRequests.set(scope, promise);
  return promise;
}

/**
 * Lấy trước phiếu xác nhận ngầm để sẵn sàng ngay khi khách bấm gửi biểu mẫu.
 */
export async function prepareFormShield(scope: ClientFormShieldScope): Promise<void> {
  initHumanInteractionTracking();
  const cached = challengeCache.get(scope);
  if (cached && Date.now() - cached.client_received_at < MAX_CHALLENGE_AGE_MS) {
    return;
  }
  await fetchChallengeForScope(scope);
}

function solveMicroChallenge(nonce: string, difficulty: number): string {
  for (let counter = 0; counter < 50000; counter += 1) {
    const candidate = counter.toString(36);
    const digest = sha256HexPure(`${nonce}:${candidate}`);
    if (hasLeadingZeroBits(digest, difficulty)) {
      return candidate;
    }
  }
  return '0';
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Tạo gói bằng chứng xác minh chạy ngầm đính kèm cùng dữ liệu biểu mẫu công khai.
 * Tự động tiêu thụ và xin trước mã mới sau khi dùng để khách có thể gửi lại nếu cần.
 */
export async function buildFormShieldSubmission(
  scope: ClientFormShieldScope,
  honeypotValue = '',
  options: { minDwellMs?: number } = {},
): Promise<{
  challenge_token: string;
  solution: string;
  hp: string;
  signals: {
    ptr: number;
    key: number;
    scroll: number;
    dwell_ms: number;
  };
} | null> {
  initHumanInteractionTracking();

  // Ghi nhận chính hành vi kích hoạt gửi biểu mẫu từ trình duyệt
  if (interactionState.ptr === 0 && interactionState.key === 0 && scope !== 'error') {
    interactionState.ptr = 1;
  }

  let challenge = challengeCache.get(scope) ?? null;
  if (!challenge || Date.now() - challenge.client_received_at >= MAX_CHALLENGE_AGE_MS) {
    challenge = await fetchChallengeForScope(scope);
  }

  if (!challenge) {
    return null;
  }

  // Bảo đảm thời gian tối thiểu tự nhiên kể từ lúc nhận thử thách nếu khách vừa bấm tức thì
  const minDwellMs = options.minDwellMs ?? (scope === 'error' ? 0 : 850);
  const elapsedOnClient = Date.now() - challenge.client_received_at;
  if (minDwellMs > 0 && elapsedOnClient < minDwellMs) {
    await waitMs(minDwellMs - elapsedOnClient);
  }

  // Xóa bản cũ vì mỗi nonce chỉ được dùng một lần duy nhất trên máy chủ
  challengeCache.delete(scope);

  const solution = solveMicroChallenge(challenge.nonce, challenge.difficulty);
  const dwellMs = Math.max(0, Date.now() - (interactionState.mountedAt || Date.now()));

  // Chuẩn bị ngầm một mã mới phòng trường hợp khách nhập sai thông tin và cần bấm gửi lại
  if (scope !== 'error') {
    void fetchChallengeForScope(scope);
  }

  return {
    challenge_token: challenge.challenge_token,
    solution,
    hp: honeypotValue,
    signals: {
      ptr: interactionState.ptr,
      key: interactionState.key,
      scroll: interactionState.scroll,
      dwell_ms: dwellMs,
    },
  };
}
