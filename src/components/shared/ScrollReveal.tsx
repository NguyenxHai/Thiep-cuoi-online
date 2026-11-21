'use client';

import { MotionConfig, motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

export type ScrollRevealVariant =
  | 'text-reveal'
  | 'slide-up'
  | 'slide-left'
  | 'slide-right'
  | 'scale-pop'
  | 'rise'
  | 'pop';

interface ScrollRevealProps {
  children: ReactNode;
  ready?: boolean;
  disabled?: boolean;
  requireScroll?: boolean;
  delayMs?: number;
  variant?: ScrollRevealVariant;
  className?: string;
}

const ROMANTIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Bộ hiệu ứng quy chuẩn tối ưu cho thiệp cưới:
 * - Chỉ biến đổi opacity và transform (tận dụng GPU, không dùng blur/clipPath gây lag máy yếu).
 * - Nhịp chậm rãi, trang trọng (0.72s - 0.85s), không giật nảy gắt.
 * - Tự tắt hoàn toàn nếu thiết bị bật chế độ giảm chuyển động.
 */
function resolveRevealVariants(variant: ScrollRevealVariant, delaySec: number): Variants {
  switch (variant) {
    case 'text-reveal':
      return {
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.85, delay: delaySec, ease: ROMANTIC_EASE },
        },
      };
    case 'slide-left':
      return {
        hidden: { opacity: 0, x: -22 },
        visible: {
          opacity: 1,
          x: 0,
          transition: { duration: 0.78, delay: delaySec, ease: ROMANTIC_EASE },
        },
      };
    case 'slide-right':
      return {
        hidden: { opacity: 0, x: 22 },
        visible: {
          opacity: 1,
          x: 0,
          transition: { duration: 0.78, delay: delaySec, ease: ROMANTIC_EASE },
        },
      };
    case 'scale-pop':
    case 'pop':
      return {
        hidden: { opacity: 0, scale: 0.95, y: 20 },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.82, delay: delaySec, ease: ROMANTIC_EASE },
        },
      };
    case 'slide-up':
    case 'rise':
    default:
      return {
        hidden: { opacity: 0, y: 26 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.75, delay: delaySec, ease: ROMANTIC_EASE },
        },
      };
  }
}

function useScrollGate(disabled: boolean, ready: boolean, requireScroll: boolean): boolean {
  const [hasScrolled, setHasScrolled] = useState(!requireScroll || disabled);

  useEffect(() => {
    if (disabled || !ready || !requireScroll || hasScrolled) {
      return;
    }

    const checkScrolled = () => {
      if (window.scrollY > 8) {
        setHasScrolled(true);
      }
    };

    checkScrolled();
    window.addEventListener('scroll', checkScrolled, { passive: true });
    return () => window.removeEventListener('scroll', checkScrolled);
  }, [disabled, ready, requireScroll, hasScrolled]);

  return !disabled && ready && hasScrolled;
}

/**
 * Hiệu ứng hiện mượt khi cuộn tới từng khối trên thiệp cưới (chạy duy nhất 1 lần).
 */
export function ScrollReveal({
  children,
  ready = true,
  disabled = false,
  requireScroll = true,
  delayMs = 0,
  variant = 'slide-up',
  className = '',
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const isBypassed = disabled || Boolean(prefersReducedMotion);
  const canAnimateInView = useScrollGate(isBypassed, ready, requireScroll);

  if (isBypassed) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const variants = resolveRevealVariants(variant, delayMs / 1000);

  if (!requireScroll) {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div
          className={className}
          variants={variants}
          initial="hidden"
          animate={ready ? 'visible' : 'hidden'}
        >
          {children}
        </motion.div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        variants={variants}
        initial="hidden"
        whileInView={canAnimateInView ? 'visible' : undefined}
        animate={!canAnimateInView ? 'hidden' : undefined}
        viewport={{ once: true, amount: 0.1 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

interface StaggerRevealGroupProps {
  children: ReactNode;
  ready?: boolean;
  disabled?: boolean;
  requireScroll?: boolean;
  staggerSec?: number;
  className?: string;
}

/**
 * Nhóm chứa các phần tử hiện nối tiếp nhau nhẹ nhàng theo nhịp (Stagger) dùng Framer Motion.
 */
export function StaggerRevealGroup({
  children,
  ready = true,
  disabled = false,
  requireScroll = true,
  staggerSec = 0.12,
  className = '',
}: StaggerRevealGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const isBypassed = disabled || Boolean(prefersReducedMotion);
  const canAnimateInView = useScrollGate(isBypassed, ready, requireScroll);

  if (isBypassed) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const groupVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerSec,
        delayChildren: 0.05,
      },
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        variants={groupVariants}
        initial="hidden"
        whileInView={canAnimateInView ? 'visible' : undefined}
        animate={!canAnimateInView ? 'hidden' : undefined}
        viewport={{ once: true, amount: 0.1 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

interface StaggerRevealItemProps {
  children: ReactNode;
  disabled?: boolean;
  variant?: 'scale-pop' | 'slide-up';
  className?: string;
}

const STAGGER_POP_ITEM: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.72, ease: ROMANTIC_EASE },
  },
};

const STAGGER_SLIDE_ITEM: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.68, ease: ROMANTIC_EASE },
  },
};

/**
 * Phần tử con nằm trong StaggerRevealGroup để lần lượt hiện mượt theo nhịp.
 */
export function StaggerRevealItem({
  children,
  disabled = false,
  variant = 'scale-pop',
  className = '',
}: StaggerRevealItemProps) {
  const prefersReducedMotion = useReducedMotion();
  if (disabled || prefersReducedMotion) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  return (
    <motion.div
      className={className}
      variants={variant === 'slide-up' ? STAGGER_SLIDE_ITEM : STAGGER_POP_ITEM}
    >
      {children}
    </motion.div>
  );
}
