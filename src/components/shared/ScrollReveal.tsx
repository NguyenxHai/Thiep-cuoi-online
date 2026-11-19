'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ScrollRevealVariant = 'rise' | 'pop';

interface ScrollRevealProps {
  children: ReactNode;
  ready?: boolean;
  delayMs?: number;
  variant?: ScrollRevealVariant;
  className?: string;
}

/**
 * Hiệu ứng hiện và nảy nhẹ lên khi người xem cuộn tới khu vực ảnh hoặc chữ trên thiệp cưới.
 * Dùng chuyển động phần cứng (transform + opacity) để mượt trên trình duyệt Zalo/Messenger iOS và Android.
 */
export function ScrollReveal({
  children,
  ready = true,
  delayMs = 0,
  variant = 'rise',
  className = '',
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ready || isVisible) {
      return;
    }

    const element = containerRef.current;
    if (!element) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const revealNextFrame = () => {
      window.requestAnimationFrame(() => {
        setIsVisible(true);
      });
    };

    const rect = element.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.94 && rect.bottom >= 0) {
      revealNextFrame();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealNextFrame();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -36px 0px',
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ready, isVisible]);

  const hiddenTransform =
    variant === 'pop'
      ? 'translate3d(0, 38px, 0) scale(0.94)'
      : 'translate3d(0, 30px, 0)';

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transitionProperty: 'transform, opacity',
        transitionDuration: '700ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1.22, 0.36, 1)',
        transitionDelay: `${isVisible ? delayMs : 0}ms`,
        willChange: isVisible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}
