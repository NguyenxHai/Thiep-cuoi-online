'use client';

import type { AnchorHTMLAttributes, MouseEvent } from 'react';

interface SmoothScrollLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Thời gian cuộn trôi tính bằng mili giây */
  durationMs?: number;
  /** Khoảng đệm phía trên khối đích sau khi cuộn tới */
  offsetPx?: number;
}

let cancelActiveScroll: (() => void) | null = null;

function easeInOutCubic(progress: number): number {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

/**
 * Liên kết neo trong trang với chuyển động cuộn trôi mượt mà thay vì nhảy cóc đột ngột,
 * hoạt động ổn định cả khi trình duyệt hoặc thiết bị tắt hiệu ứng cuộn mặc định.
 */
export function SmoothScrollLink({
  href,
  durationMs = 850,
  offsetPx = 24,
  onClick,
  children,
  ...rest
}: SmoothScrollLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || !href.startsWith('#')) {
      return;
    }

    const targetId = href.slice(1);
    const targetElement = document.getElementById(targetId);
    if (!targetElement) {
      return;
    }

    event.preventDefault();
    cancelActiveScroll?.();

    const startY = window.scrollY;
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const rawTargetY = targetElement.getBoundingClientRect().top + startY - offsetPx;
    const targetY = Math.max(0, Math.min(rawTargetY, maxScrollY));
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) {
      window.history.replaceState(null, '', href);
      return;
    }

    let rafId = 0;
    let isCancelled = false;
    const startTime = performance.now();

    const stopOnUserInteraction = () => {
      cleanup();
    };

    const cleanup = () => {
      if (isCancelled) {
        return;
      }
      isCancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnUserInteraction);
      window.removeEventListener('touchstart', stopOnUserInteraction);
      if (cancelActiveScroll === cleanup) {
        cancelActiveScroll = null;
      }
    };

    cancelActiveScroll = cleanup;
    window.addEventListener('wheel', stopOnUserInteraction, { passive: true });
    window.addEventListener('touchstart', stopOnUserInteraction, { passive: true });

    const step = (now: number) => {
      if (isCancelled) {
        return;
      }
      const elapsed = now - startTime;
      const linearProgress = Math.min(1, elapsed / durationMs);
      const easedProgress = easeInOutCubic(linearProgress);
      window.scrollTo({
        top: startY + distance * easedProgress,
        behavior: 'instant',
      });

      if (linearProgress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        cleanup();
        window.history.replaceState(null, '', href);
      }
    };

    rafId = window.requestAnimationFrame(step);
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
