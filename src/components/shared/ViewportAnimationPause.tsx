'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ViewportAnimationPauseProps {
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * Theo dõi vùng hiển thị qua IntersectionObserver để tự động tạm dừng hiệu ứng CSS
 * khi khách cuộn ra ngoài màn hình, tránh tiêu tốn RAM gây văng trang trên iPhone đời cũ.
 */
export function ViewportAnimationPause({
  children,
  disabled = false,
  className = '',
}: ViewportAnimationPauseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (disabled) {
      setIsVisible(true);
      return undefined;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '120px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [disabled]);

  return (
    <div
      ref={containerRef}
      data-motion-paused={!disabled && !isVisible ? 'true' : 'false'}
      className={className}
    >
      {children}
    </div>
  );
}
