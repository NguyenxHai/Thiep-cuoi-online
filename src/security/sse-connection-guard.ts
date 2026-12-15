import { checkRateLimit } from '@/security/rate-limiter';

const MAX_SSE_CONNECTIONS_PER_IP = 4;
const MAX_SSE_CONNECTIONS_GLOBAL = 200;
const SSE_HANDSHAKE_LIMIT_PER_MIN = 15;

interface SseRegistryState {
  byIp: Map<string, number>;
  totalActive: number;
}

const globalForSseGuard = globalThis as unknown as {
  __weddingSseConnectionRegistry?: SseRegistryState;
};

function getSseRegistry(): SseRegistryState {
  if (!globalForSseGuard.__weddingSseConnectionRegistry) {
    globalForSseGuard.__weddingSseConnectionRegistry = {
      byIp: new Map<string, number>(),
      totalActive: 0,
    };
  }
  return globalForSseGuard.__weddingSseConnectionRegistry;
}

export type AcquireSseResult =
  | {
      allowed: true;
      activeForIp: number;
      totalActive: number;
      release: () => void;
    }
  | {
      allowed: false;
      status: 429 | 503;
      retryAfterSeconds: number;
      error: string;
    };

/**
 * Quản lý và giới hạn số lượng kết nối kênh lời chúc trực tiếp đang mở đồng thời
 * theo từng địa chỉ mạng và trên toàn máy chủ, ngăn chặn hành vi mở nghẽn kết nối.
 */
export function acquireSseConnectionSlot(clientIp: string): AcquireSseResult {
  const safeIp = clientIp.trim() || 'unknown';
  const handshakeLimit = checkRateLimit(`sse-handshake:${safeIp}`, {
    limit: SSE_HANDSHAKE_LIMIT_PER_MIN,
    windowMs: 60_000,
  });

  if (!handshakeLimit.allowed) {
    return {
      allowed: false,
      status: 429,
      retryAfterSeconds: handshakeLimit.retryAfterSeconds,
      error: 'Tần suất kết nối kênh cập nhật lời chúc quá nhanh. Vui lòng thử lại sau ít giây.',
    };
  }

  const registry = getSseRegistry();

  if (registry.totalActive >= MAX_SSE_CONNECTIONS_GLOBAL) {
    return {
      allowed: false,
      status: 503,
      retryAfterSeconds: 15,
      error: 'Kênh cập nhật lời chúc trực tiếp đang đạt giới hạn kết nối. Vui lòng thử lại sau.',
    };
  }

  const currentForIp = registry.byIp.get(safeIp) ?? 0;
  if (currentForIp >= MAX_SSE_CONNECTIONS_PER_IP) {
    return {
      allowed: false,
      status: 429,
      retryAfterSeconds: 20,
      error: 'Thiết bị hoặc mạng của bạn đang mở quá nhiều kết nối lời chúc cùng lúc.',
    };
  }

  const nextForIp = currentForIp + 1;
  registry.byIp.set(safeIp, nextForIp);
  registry.totalActive += 1;

  let released = false;
  const release = () => {
    if (released) {
      return;
    }
    released = true;

    const latestForIp = registry.byIp.get(safeIp) ?? 0;
    if (latestForIp <= 1) {
      registry.byIp.delete(safeIp);
    } else {
      registry.byIp.set(safeIp, latestForIp - 1);
    }
    registry.totalActive = Math.max(0, registry.totalActive - 1);
  };

  return {
    allowed: true,
    activeForIp: nextForIp,
    totalActive: registry.totalActive,
    release,
  };
}
