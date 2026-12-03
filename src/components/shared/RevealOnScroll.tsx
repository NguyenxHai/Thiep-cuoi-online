'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

type RevealContainerTag =
  | 'div'
  | 'section'
  | 'article'
  | 'header'
  | 'aside'
  | 'li'
  | 'span';

export interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  as?: RevealContainerTag;
  delayMs?: number;
}

/**
 * Bọc một phần tử để tạo hiệu ứng mờ-hiện trượt nhẹ khi cuộn tới lần đầu.
 * Giữ nguyên nội dung hiển thị đầy đủ từ máy chủ; chỉ ẩn tạm các khối nằm dưới màn hình sau khi gắn trên trình duyệt.
 */
export function RevealOnScroll({
  children,
  className = '',
  as: Component = 'div',
  delayMs = 0,
}: RevealOnScrollProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [revealState, setRevealState] = useState<'pending' | 'shown' | undefined>(
    undefined,
  );

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setRevealState('shown');
      return undefined;
    }

    const rect = node.getBoundingClientRect();
    // Chỉ ẩn tạm những phần đang nằm phía dưới màn hình; phần đang hiển thị hoặc đã cuộn qua hiện ngay
    if (rect.top < window.innerHeight) {
      setRevealState('shown');
      return undefined;
    }

    setRevealState('pending');

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          setRevealState('shown');
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const revealStyle = {
    '--reveal-delay': `${Math.max(0, delayMs)}ms`,
  } as CSSProperties;

  return (
    <Component
      ref={(node: HTMLElement | null) => {
        containerRef.current = node;
      }}
      data-reveal=""
      data-reveal-state={revealState}
      style={revealStyle}
      className={className}
    >
      {children}
    </Component>
  );
}
