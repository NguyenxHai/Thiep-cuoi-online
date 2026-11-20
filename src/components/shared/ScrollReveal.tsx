'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ScrollRevealVariant = 'rise' | 'pop';

interface ScrollRevealProps {
  children: ReactNode;
  ready?: boolean;
  disabled?: boolean;
  requireScroll?: boolean;
  delayMs?: number;
  variant?: ScrollRevealVariant;
  className?: string;
}

/**
 * Hiệu ứng hiện và bật nhảy rõ rệt khi người xem thực sự cuộn tới từng phần ảnh hoặc chữ.
 * Không tự chạy hiệu ứng lúc mới mở thiệp; chỉ kích hoạt sau khi người xem bắt đầu cuộn trang.
 */
export function ScrollReveal({
  children,
  ready = true,
  disabled = false,
  requireScroll = true,
  delayMs = 0,
  variant = 'rise',
  className = '',
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(disabled);
  const [hasScrolled, setHasScrolled] = useState(!requireScroll);

  useEffect(() => {
    if (disabled || !ready || !requireScroll || hasScrolled) {
      return;
    }

    const checkScrolled = () => {
      if (window.scrollY > 20) {
        setHasScrolled(true);
      }
    };

    checkScrolled();
    window.addEventListener('scroll', checkScrolled, { passive: true });
    return () => window.removeEventListener('scroll', checkScrolled);
  }, [disabled, ready, requireScroll, hasScrolled]);

  useEffect(() => {
    if (disabled || !ready || !hasScrolled || isVisible) {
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

    let rafOuter = 0;
    let rafInner = 0;

    const revealAfterPaint = () => {
      rafOuter = window.requestAnimationFrame(() => {
        rafInner = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    };

    const rect = element.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.84 && rect.bottom >= 0) {
      revealAfterPaint();
      return () => {
        window.cancelAnimationFrame(rafOuter);
        window.cancelAnimationFrame(rafInner);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealAfterPaint();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -16% 0px',
      },
    );

    observer.observe(element);
    return () => {
      window.cancelAnimationFrame(rafOuter);
      window.cancelAnimationFrame(rafInner);
      observer.disconnect();
    };
  }, [disabled, ready, hasScrolled, isVisible]);

  if (disabled) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const hiddenTransform =
    variant === 'pop'
      ? 'translate3d(0, 72px, 0) scale(0.84)'
      : 'translate3d(0, 56px, 0)';

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transitionProperty: 'transform, opacity',
        transitionDuration: '720ms',
        transitionTimingFunction: 'cubic-bezier(0.18, 1.38, 0.32, 1)',
        transitionDelay: `${isVisible ? delayMs : 0}ms`,
        willChange: isVisible ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}
