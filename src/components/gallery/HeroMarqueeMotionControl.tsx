'use client';

import { useState } from 'react';

interface HeroMarqueeMotionControlProps {
  targetId: string;
}

/**
 * Nút điều khiển tạm dừng / chạy tiếp dải thiệp chạy ngang ở góc trên bên phải khung đầu trang.
 * Tự ẩn khi người dùng bật chế độ giảm chuyển động (vì dải thiệp đã dừng hoàn toàn).
 */
export function HeroMarqueeMotionControl({ targetId }: HeroMarqueeMotionControlProps) {
  const [isPaused, setIsPaused] = useState(false);

  function handleToggle() {
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    const target = document.getElementById(targetId);
    if (target) {
      target.setAttribute('data-motion-paused', nextPaused ? 'true' : 'false');
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isPaused ? 'Chạy tiếp dải thiệp' : 'Tạm dừng dải thiệp'}
      aria-pressed={isPaused}
      title={isPaused ? 'Chạy tiếp dải thiệp' : 'Tạm dừng dải thiệp'}
      className="motion-reduce:hidden absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(52,20,30,0.62)] text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-[rgba(52,20,30,0.84)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(52,20,30)]"
    >
      {isPaused ? (
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M6.5 4.75a.75.75 0 0 1 1.13-.65l8.25 4.75a.75.75 0 0 1 0 1.3l-8.25 4.75A.75.75 0 0 1 6.5 14.25v-9.5Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M5.75 4.5a.75.75 0 0 1 .75.75v9.5a.75.75 0 0 1-1.5 0v-9.5a.75.75 0 0 1 .75-.75Zm8.5 0a.75.75 0 0 1 .75.75v9.5a.75.75 0 0 1-1.5 0v-9.5a.75.75 0 0 1 .75-.75Z" />
        </svg>
      )}
    </button>
  );
}
