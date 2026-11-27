'use client';

import { useEffect } from 'react';

/**
 * Bộ đếm toàn cục số thành phần đang khóa cuộn, tránh việc đóng hộp thoại lồng bên trong
 * làm mở khóa cuộn sớm khi hộp thoại cha vẫn đang mở.
 */
let activeScrollLockCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

/**
 * Khóa thao tác cuộn của trang nền khi hộp thoại hoặc ngăn kéo đang mở,
 * đồng thời bù khoảng trống thanh cuộn dọc để giao diện không bị dịch ngang.
 */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof window === 'undefined') {
      return;
    }

    if (activeScrollLockCount === 0) {
      const bodyStyle = document.body.style;
      savedBodyOverflow = bodyStyle.overflow;
      savedBodyPaddingRight = bodyStyle.paddingRight;

      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0) {
        const computedPaddingRight = Number.parseFloat(
          window.getComputedStyle(document.body).paddingRight || '0',
        );
        bodyStyle.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
      }

      bodyStyle.overflow = 'hidden';
    }

    activeScrollLockCount += 1;

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0) {
        document.body.style.overflow = savedBodyOverflow;
        document.body.style.paddingRight = savedBodyPaddingRight;
      }
    };
  }, [active]);
}
