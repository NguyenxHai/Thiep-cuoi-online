'use client';

import { useEffect } from 'react';
import { buildFormShieldSubmission } from '@/security/client-human-shield';

const MAX_ERRORS_PER_SESSION = 3;

async function sendProtectedClientErrorReport(payload: {
  message: string;
  pathname: string;
  source: 'error-boundary' | 'window-error' | 'unhandled-rejection';
}) {
  try {
    const shieldProof = await buildFormShieldSubmission('error', '', { minDwellMs: 0 });
    if (!shieldProof) {
      return;
    }

    await fetch('/api/client-errors', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        _shield: shieldProof,
      }),
      keepalive: true,
    });
  } catch {
    // Bỏ qua nếu thiết bị ngoại tuyến
  }
}

export function reportClientErrorToServer(payload: {
  message: string;
  source: 'error-boundary' | 'window-error' | 'unhandled-rejection';
}) {
  if (typeof window === 'undefined') {
    return;
  }

  const cleanMessage = payload.message.trim().slice(0, 280);
  if (!cleanMessage) {
    return;
  }

  const pathname = `${window.location.pathname}${window.location.search}`.slice(0, 200);
  void sendProtectedClientErrorReport({
    message: cleanMessage,
    pathname,
    source: payload.source,
  });
}

/**
 * Lắng nghe âm thầm lỗi JavaScript phát sinh trên trình duyệt khách (Zalo / Messenger / Safari / Chrome)
 * và báo về máy chủ Telegram nếu xảy ra sự cố bất thường.
 */
export function ClientErrorTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    let sentCount = 0;

    const handleWindowError = (event: ErrorEvent) => {
      if (sentCount >= MAX_ERRORS_PER_SESSION) {
        return;
      }
      sentCount += 1;
      reportClientErrorToServer({
        message: event.message || 'Lỗi thực thi không xác định trên trình duyệt.',
        source: 'window-error',
      });
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      if (sentCount >= MAX_ERRORS_PER_SESSION) {
        return;
      }
      const reason =
        event.reason instanceof Error
          ? event.reason.message
          : typeof event.reason === 'string'
            ? event.reason
            : 'Lỗi tác vụ bất đồng bộ không được xử lý.';
      sentCount += 1;
      reportClientErrorToServer({
        message: reason,
        source: 'unhandled-rejection',
      });
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return null;
}
