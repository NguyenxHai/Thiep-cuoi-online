'use client';

import { MotionConfig, motion, type Transition, type Variants } from 'framer-motion';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AnimationProfile } from '@/types/ai-template.types';

export type ScrollRevealVariant =
  | 'text-reveal'
  | 'slide-up'
  | 'slide-left'
  | 'slide-right'
  | 'scale-pop'
  | 'rise'
  | 'pop';

const AnimationProfileContext = createContext<AnimationProfile>('editorial-slide');

export function AnimationProfileProvider({
  profile = 'editorial-slide',
  children,
}: {
  profile?: AnimationProfile;
  children: ReactNode;
}) {
  // Bọc MotionConfig reducedMotion="never" ở cấp khung thiệp để laptop Windows bật tiết kiệm pin vẫn chạy đủ chuyển động
  return (
    <MotionConfig reducedMotion="never">
      <AnimationProfileContext.Provider value={profile}>
        {children}
      </AnimationProfileContext.Provider>
    </MotionConfig>
  );
}

export function useAnimationProfile(): AnimationProfile {
  return useContext(AnimationProfileContext);
}

interface ProfilePhysicsSpec {
  durationScale: number;
  distancePx: number;
  scaleFrom: number;
  ease: [number, number, number, number];
  defaultStaggerSec: number;
}

const PROFILE_PHYSICS: Record<AnimationProfile, ProfilePhysicsSpec> = {
  'gentle-fade': {
    durationScale: 1.15,
    distancePx: 14,
    scaleFrom: 0.97,
    ease: [0.25, 0.9, 0.35, 1],
    defaultStaggerSec: 0.14,
  },
  'editorial-slide': {
    durationScale: 1,
    distancePx: 24,
    scaleFrom: 0.95,
    ease: [0.22, 1, 0.36, 1],
    defaultStaggerSec: 0.12,
  },
  'romantic-scale': {
    durationScale: 1.08,
    distancePx: 18,
    scaleFrom: 0.92,
    ease: [0.19, 1, 0.22, 1],
    defaultStaggerSec: 0.12,
  },
  'festive-stagger': {
    durationScale: 0.86,
    distancePx: 28,
    scaleFrom: 0.91,
    ease: [0.34, 1.38, 0.64, 1],
    defaultStaggerSec: 0.08,
  },
  'minimal-still': {
    durationScale: 0.48,
    distancePx: 6,
    scaleFrom: 0.99,
    ease: [0.25, 0.1, 0.25, 1],
    defaultStaggerSec: 0.04,
  },
};

function buildTransition(spec: ProfilePhysicsSpec, baseDuration: number, delaySec: number): Transition {
  return {
    duration: Number((baseDuration * spec.durationScale).toFixed(2)),
    delay: delaySec,
    ease: spec.ease,
  };
}

/**
 * Bộ hiệu ứng quy chuẩn tối ưu cho thiệp cưới theo hồ sơ hiệu ứng (AnimationProfile):
 * - Chỉ biến đổi opacity và transform (tận dụng GPU, mượt trên điện thoại đời cũ).
 * - Chủ động dùng MotionConfig reducedMotion="never" để laptop Windows luôn chạy được chuyển động.
 */
function resolveRevealVariants(
  variant: ScrollRevealVariant,
  delaySec: number,
  profile: AnimationProfile,
): Variants {
  const spec = PROFILE_PHYSICS[profile] ?? PROFILE_PHYSICS['editorial-slide'];
  const dist = spec.distancePx;

  switch (variant) {
    case 'text-reveal':
      return {
        hidden: { opacity: 0, y: Math.round(dist * 0.65) },
        visible: {
          opacity: 1,
          y: 0,
          transition: buildTransition(spec, 0.85, delaySec),
        },
      };
    case 'slide-left':
      return {
        hidden: { opacity: 0, x: -dist },
        visible: {
          opacity: 1,
          x: 0,
          transition: buildTransition(spec, 0.78, delaySec),
        },
      };
    case 'slide-right':
      return {
        hidden: { opacity: 0, x: dist },
        visible: {
          opacity: 1,
          x: 0,
          transition: buildTransition(spec, 0.78, delaySec),
        },
      };
    case 'scale-pop':
    case 'pop':
      return {
        hidden: { opacity: 0, scale: spec.scaleFrom, y: Math.round(dist * 0.8) },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: buildTransition(spec, 0.82, delaySec),
        },
      };
    case 'slide-up':
    case 'rise':
    default:
      return {
        hidden: { opacity: 0, y: dist },
        visible: {
          opacity: 1,
          y: 0,
          transition: buildTransition(spec, 0.75, delaySec),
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

interface ScrollRevealProps {
  children: ReactNode;
  ready?: boolean;
  disabled?: boolean;
  requireScroll?: boolean;
  delayMs?: number;
  variant?: ScrollRevealVariant;
  profile?: AnimationProfile;
  className?: string;
}

/**
 * Hiệu ứng hiện mượt khi cuộn tới từng khối trên thiệp cưới (chạy duy nhất 1 lần).
 * Tự nhận hồ sơ hiệu ứng từ AnimationProfileProvider hoặc prop profile truyền trực tiếp.
 */
export function ScrollReveal({
  children,
  ready = true,
  disabled = false,
  requireScroll = true,
  delayMs = 0,
  variant = 'slide-up',
  profile,
  className = '',
}: ScrollRevealProps) {
  const contextProfile = useAnimationProfile();
  const effectiveProfile = profile ?? contextProfile;
  const canAnimateInView = useScrollGate(disabled, ready, requireScroll);

  if (disabled) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const variants = resolveRevealVariants(variant, delayMs / 1000, effectiveProfile);

  if (!requireScroll) {
    return (
      <MotionConfig reducedMotion="never">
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
    <MotionConfig reducedMotion="never">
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
  profile?: AnimationProfile;
  className?: string;
}

/**
 * Nhóm chứa các phần tử hiện nối tiếp nhau theo nhịp của hồ sơ hiệu ứng đang chọn.
 */
export function StaggerRevealGroup({
  children,
  ready = true,
  disabled = false,
  requireScroll = true,
  staggerSec,
  profile,
  className = '',
}: StaggerRevealGroupProps) {
  const contextProfile = useAnimationProfile();
  const effectiveProfile = profile ?? contextProfile;
  const spec = PROFILE_PHYSICS[effectiveProfile] ?? PROFILE_PHYSICS['editorial-slide'];
  const effectiveStagger = staggerSec ?? spec.defaultStaggerSec;
  const canAnimateInView = useScrollGate(disabled, ready, requireScroll);

  if (disabled) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const groupVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: effectiveStagger,
        delayChildren: 0.04,
      },
    },
  };

  return (
    <MotionConfig reducedMotion="never">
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
  profile?: AnimationProfile;
  className?: string;
}

/**
 * Phần tử con nằm trong StaggerRevealGroup để lần lượt hiện mượt theo nhịp.
 */
export function StaggerRevealItem({
  children,
  disabled = false,
  variant = 'scale-pop',
  profile,
  className = '',
}: StaggerRevealItemProps) {
  const contextProfile = useAnimationProfile();
  const effectiveProfile = profile ?? contextProfile;

  if (disabled) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  const variants = resolveRevealVariants(variant, 0, effectiveProfile);

  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  );
}
