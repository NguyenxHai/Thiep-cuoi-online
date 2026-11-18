'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '@/utils/clipboard';

export interface CopyNotice {
  type: 'success' | 'error';
  text: string;
}

/**
 * Hook sao chép văn bản (STK) tương thích Webview/HTTP và tự động hiển thị thông báo ngắn.
 */
export function useClipboardCopy(resetDelayMs: number = 2500) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<CopyNotice | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (text: string, key: string = text, label: string = 'số tài khoản') => {
      const ok = await copyTextToClipboard(text);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      if (ok) {
        setCopiedKey(key);
        setNotice({
          type: 'success',
          text: `Đã sao chép ${label}: ${text}`,
        });
      } else {
        setCopiedKey(null);
        setNotice({
          type: 'error',
          text: 'Thiết bị chưa hỗ trợ tự sao chép, quý khách vui lòng nhấn giữ số tài khoản để sao chép.',
        });
      }

      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        setNotice(null);
      }, resetDelayMs);

      return ok;
    },
    [resetDelayMs],
  );

  return { copiedKey, notice, copy };
}
