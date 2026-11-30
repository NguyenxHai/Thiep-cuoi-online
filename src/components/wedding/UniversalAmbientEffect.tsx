'use client';

import { useMemo, type CSSProperties } from 'react';
import type { TemplateStyleCategory } from '@/types/template.types';

export type AmbientEffectType =
  | 'auto'
  | 'rose-petals'
  | 'sakura-petals'
  | 'olive-leaves'
  | 'gold-dust'
  | 'floating-hearts'
  | 'autumn-leaves'
  | 'soft-sparkles'
  | 'none';

interface UniversalAmbientEffectProps {
  effect?: AmbientEffectType;
  styleCategory?: TemplateStyleCategory;
  layoutVariant?: string;
  templateSlug?: string;
  primaryColor?: string;
  className?: string;
}

interface ParticleSpec {
  left: string;
  size: number;
  dur: string;
  delay: string;
  sway: string;
  opacity: number;
  rotStart: number;
  rotEnd: number;
  color?: string;
}

const ROSE_PETALS: ParticleSpec[] = [
  { left: '7%', size: 18, dur: '12s', delay: '0s', sway: '26px', opacity: 0.85, rotStart: 10, rotEnd: 210, color: '#9B1D28' },
  { left: '18%', size: 14, dur: '14s', delay: '2.5s', sway: '-20px', opacity: 0.75, rotStart: -15, rotEnd: 170, color: '#BD2835' },
  { left: '32%', size: 20, dur: '11s', delay: '5s', sway: '32px', opacity: 0.9, rotStart: 25, rotEnd: 240, color: '#7E131D' },
  { left: '46%', size: 16, dur: '13.5s', delay: '1s', sway: '-24px', opacity: 0.8, rotStart: -30, rotEnd: 160, color: '#BD2835' },
  { left: '59%', size: 22, dur: '10.5s', delay: '6.5s', sway: '22px', opacity: 0.88, rotStart: 18, rotEnd: 195, color: '#9B1D28' },
  { left: '73%', size: 15, dur: '15s', delay: '3.5s', sway: '-28px', opacity: 0.78, rotStart: -20, rotEnd: 180, color: '#D99B26' },
  { left: '84%', size: 19, dur: '12.5s', delay: '7s', sway: '18px', opacity: 0.85, rotStart: 15, rotEnd: 225, color: '#7E131D' },
  { left: '93%', size: 13, dur: '13s', delay: '4s', sway: '-16px', opacity: 0.7, rotStart: -10, rotEnd: 150, color: '#BD2835' },
];

const SAKURA_PETALS: ParticleSpec[] = [
  { left: '8%', size: 16, dur: '11s', delay: '0s', sway: '24px', opacity: 0.8, rotStart: 12, rotEnd: 190, color: '#F8B4C4' },
  { left: '21%', size: 13, dur: '13s', delay: '3s', sway: '-18px', opacity: 0.75, rotStart: -20, rotEnd: 165, color: '#F38BA0' },
  { left: '35%', size: 17, dur: '10.5s', delay: '1.2s', sway: '28px', opacity: 0.85, rotStart: 18, rotEnd: 220, color: '#F8B4C4' },
  { left: '51%', size: 14, dur: '14s', delay: '5.2s', sway: '-22px', opacity: 0.7, rotStart: -15, rotEnd: 180, color: '#FCE7F3' },
  { left: '66%', size: 18, dur: '11.5s', delay: '2.4s', sway: '20px', opacity: 0.82, rotStart: 25, rotEnd: 210, color: '#F8B4C4' },
  { left: '79%', size: 15, dur: '12.8s', delay: '6.1s', sway: '-26px', opacity: 0.76, rotStart: -22, rotEnd: 175, color: '#F38BA0' },
  { left: '91%', size: 13, dur: '13.5s', delay: '4.2s', sway: '16px', opacity: 0.72, rotStart: 10, rotEnd: 160, color: '#FCE7F3' },
];

const GOLD_DUST: ParticleSpec[] = [
  { left: '10%', size: 5, dur: '7s', delay: '0s', sway: '12px', opacity: 0.85, rotStart: 0, rotEnd: 180, color: '#E5C07B' },
  { left: '22%', size: 4, dur: '9s', delay: '1.8s', sway: '-10px', opacity: 0.75, rotStart: 0, rotEnd: 180, color: '#F5D061' },
  { left: '38%', size: 6, dur: '8s', delay: '3.5s', sway: '14px', opacity: 0.9, rotStart: 0, rotEnd: 180, color: '#E5C07B' },
  { left: '53%', size: 3.5, dur: '10s', delay: '0.8s', sway: '-8px', opacity: 0.7, rotStart: 0, rotEnd: 180, color: '#FFF3B0' },
  { left: '69%', size: 5.5, dur: '7.5s', delay: '4.2s', sway: '15px', opacity: 0.88, rotStart: 0, rotEnd: 180, color: '#F5D061' },
  { left: '82%', size: 4, dur: '9.5s', delay: '2.3s', sway: '-12px', opacity: 0.78, rotStart: 0, rotEnd: 180, color: '#E5C07B' },
  { left: '94%', size: 5, dur: '8.2s', delay: '5.1s', sway: '10px', opacity: 0.82, rotStart: 0, rotEnd: 180, color: '#FFF3B0' },
];

const HEARTS: ParticleSpec[] = [
  { left: '12%', size: 16, dur: '9s', delay: '0s', sway: '16px', opacity: 0.75, rotStart: 0, rotEnd: 20, color: '#E11D48' },
  { left: '28%', size: 13, dur: '11s', delay: '2.5s', sway: '-14px', opacity: 0.65, rotStart: 0, rotEnd: -15, color: '#F43F5E' },
  { left: '48%', size: 18, dur: '8.5s', delay: '4.8s', sway: '20px', opacity: 0.8, rotStart: 0, rotEnd: 25, color: '#FB7185' },
  { left: '68%', size: 14, dur: '10.5s', delay: '1.2s', sway: '-18px', opacity: 0.7, rotStart: 0, rotEnd: -20, color: '#E11D48' },
  { left: '86%', size: 17, dur: '9.2s', delay: '3.6s', sway: '15px', opacity: 0.75, rotStart: 0, rotEnd: 15, color: '#F43F5E' },
];

const AUTUMN_LEAVES: ParticleSpec[] = [
  { left: '9%', size: 18, dur: '12s', delay: '0s', sway: '28px', opacity: 0.85, rotStart: 15, rotEnd: 230, color: '#C05621' },
  { left: '25%', size: 15, dur: '14s', delay: '3.2s', sway: '-22px', opacity: 0.75, rotStart: -25, rotEnd: 180, color: '#DD6B20' },
  { left: '44%', size: 20, dur: '11s', delay: '1.5s', sway: '30px', opacity: 0.88, rotStart: 30, rotEnd: 250, color: '#D69E2E' },
  { left: '63%', size: 16, dur: '13.5s', delay: '5.5s', sway: '-25px', opacity: 0.8, rotStart: -20, rotEnd: 190, color: '#C05621' },
  { left: '81%', size: 19, dur: '12.5s', delay: '2.1s', sway: '24px', opacity: 0.82, rotStart: 20, rotEnd: 215, color: '#D69E2E' },
  { left: '93%', size: 14, dur: '14.2s', delay: '6.8s', sway: '-18px', opacity: 0.72, rotStart: -15, rotEnd: 170, color: '#DD6B20' },
];

const OLIVE_LEAVES: ParticleSpec[] = [
  { left: '9%', size: 17, dur: '12.5s', delay: '0s', sway: '26px', opacity: 0.78, rotStart: 12, rotEnd: 210, color: '#849B74' },
  { left: '23%', size: 14, dur: '14.5s', delay: '2.8s', sway: '-20px', opacity: 0.7, rotStart: -22, rotEnd: 175, color: '#B4C79C' },
  { left: '41%', size: 19, dur: '11.5s', delay: '1.4s', sway: '28px', opacity: 0.8, rotStart: 25, rotEnd: 235, color: '#5E813C' },
  { left: '58%', size: 15, dur: '13.8s', delay: '4.8s', sway: '-24px', opacity: 0.72, rotStart: -18, rotEnd: 185, color: '#D4AF37' },
  { left: '76%', size: 18, dur: '12.2s', delay: '2.2s', sway: '22px', opacity: 0.78, rotStart: 16, rotEnd: 210, color: '#849B74' },
  { left: '91%', size: 14, dur: '14s', delay: '5.8s', sway: '-16px', opacity: 0.68, rotStart: -14, rotEnd: 165, color: '#A9BE86' },
];

const SOFT_SPARKLES: ParticleSpec[] = [
  { left: '11%', size: 14, dur: '4s', delay: '0s', sway: '0px', opacity: 0.75, rotStart: 0, rotEnd: 90, color: '#E5C07B' },
  { left: '26%', size: 10, dur: '5s', delay: '1.2s', sway: '0px', opacity: 0.65, rotStart: 0, rotEnd: 90, color: '#FFFFFF' },
  { left: '42%', size: 16, dur: '4.5s', delay: '2.5s', sway: '0px', opacity: 0.85, rotStart: 0, rotEnd: 90, color: '#F5D061' },
  { left: '60%', size: 11, dur: '5.2s', delay: '0.8s', sway: '0px', opacity: 0.7, rotStart: 0, rotEnd: 90, color: '#FFFFFF' },
  { left: '77%', size: 15, dur: '4.2s', delay: '3.1s', sway: '0px', opacity: 0.8, rotStart: 0, rotEnd: 90, color: '#E5C07B' },
  { left: '89%', size: 12, dur: '4.8s', delay: '1.9s', sway: '0px', opacity: 0.75, rotStart: 0, rotEnd: 90, color: '#F5D061' },
];

function resolveAutoEffect(params: {
  styleCategory?: TemplateStyleCategory;
  layoutVariant?: string;
  templateSlug?: string;
  primaryColor?: string;
}): Exclude<AmbientEffectType, 'auto'> {
  const { styleCategory, layoutVariant = '', templateSlug = '', primaryColor = '' } = params;
  const slug = (templateSlug || layoutVariant).toLowerCase();

  // 1. Phân loại theo tên mẫu cụ thể
  if (
    slug.includes('68') ||
    slug.includes('nang-xanh') ||
    slug.includes('hoang-kim') ||
    slug.includes('baroque') ||
    slug.includes('emerald') ||
    slug.includes('long-phung')
  ) {
    return 'gold-dust';
  }

  if (slug.includes('xanh-reu') || slug.includes('to-duyen') || slug.includes('ngay-thanh-doi') || slug.includes('green')) {
    return 'olive-leaves';
  }

  if (slug.includes('53') || slug.includes('autumn') || slug.includes('hoa-moc') || slug.includes('boho') || slug.includes('hoa-lua')) {
    return 'autumn-leaves';
  }

  if (slug.includes('chibi') || slug.includes('love') || slug.includes('sweet') || slug.includes('47')) {
    return 'floating-hearts';
  }

  if (slug.includes('anh-dao') || slug.includes('hong-lien')) {
    return 'sakura-petals';
  }

  // 2. Phân loại theo Style Category
  if (styleCategory === 'traditional') {
    return 'rose-petals';
  }

  if (styleCategory === 'chibi') {
    return 'floating-hearts';
  }

  if (styleCategory === 'minimalist') {
    return 'soft-sparkles';
  }

  // 3. Phân loại theo màu chủ đạo
  const hex = primaryColor.toLowerCase();
  if (hex.includes('8c3b4a') || hex.includes('7a1f26') || hex.includes('882925') || hex.includes('9b1d28')) {
    return 'rose-petals';
  }
  if (hex.includes('ffd') || hex.includes('e5c') || hex.includes('d4af') || hex.includes('f5c')) {
    return 'gold-dust';
  }

  // Mặc định hiện đại: cánh hoa bay lãng mạn
  return 'rose-petals';
}

export function UniversalAmbientEffect({
  effect = 'auto',
  styleCategory,
  layoutVariant,
  templateSlug,
  primaryColor,
  className = 'z-[35]',
}: UniversalAmbientEffectProps) {
  const resolvedEffect = useMemo(() => {
    if (effect !== 'auto') {
      return effect;
    }
    return resolveAutoEffect({ styleCategory, layoutVariant, templateSlug, primaryColor });
  }, [effect, styleCategory, layoutVariant, templateSlug, primaryColor]);

  if (resolvedEffect === 'none') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
    >
      <style>{`
        @keyframes uae-fall {
          0% {
            transform: translate3d(0, -30px, 0) rotate(var(--uae-rot-start));
            opacity: 0;
          }
          15% {
            opacity: var(--uae-max-opacity);
          }
          85% {
            opacity: var(--uae-max-opacity);
          }
          100% {
            transform: translate3d(var(--uae-sway), 105vh, 0) rotate(var(--uae-rot-end));
            opacity: 0;
          }
        }

        @keyframes uae-rise {
          0% {
            transform: translate3d(0, 105vh, 0) rotate(var(--uae-rot-start)) scale(0.7);
            opacity: 0;
          }
          20% {
            opacity: var(--uae-max-opacity);
            transform: translate3d(calc(var(--uae-sway) * 0.3), 80vh, 0) rotate(var(--uae-rot-start)) scale(1);
          }
          80% {
            opacity: var(--uae-max-opacity);
          }
          100% {
            transform: translate3d(var(--uae-sway), -40px, 0) rotate(var(--uae-rot-end)) scale(0.9);
            opacity: 0;
          }
        }

        @keyframes uae-twinkle {
          0%, 100% {
            opacity: 0.15;
            transform: scale(0.7) rotate(0deg);
          }
          50% {
            opacity: var(--uae-max-opacity);
            transform: scale(1.15) rotate(45deg);
          }
        }
      `}</style>

      {resolvedEffect === 'rose-petals' && (
        <>
          {ROSE_PETALS.map((p, idx) => (
            <div
              key={idx}
              className="absolute top-0 will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 1.25)}px`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': `${p.rotStart}deg`,
                  '--uae-rot-end': `${p.rotEnd}deg`,
                  animation: `uae-fall ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 30" fill="none" className="h-full w-full drop-shadow-sm">
                <path
                  d="M12 2C8 7 3 13 4 21C5 27 12 29 16 28C21 27 22 20 20 14C18 7 14 3 12 2Z"
                  fill={p.color}
                />
              </svg>
            </div>
          ))}
        </>
      )}

      {resolvedEffect === 'sakura-petals' && (
        <>
          {SAKURA_PETALS.map((p, idx) => (
            <div
              key={idx}
              className="absolute top-0 will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 1.2)}px`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': `${p.rotStart}deg`,
                  '--uae-rot-end': `${p.rotEnd}deg`,
                  animation: `uae-fall ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 28" fill="none" className="h-full w-full">
                <path
                  d="M12 2C6 6 2 13 3 20C4 26 10 27 15 26C20 25 22 18 20 12C18 6 15 3 12 2Z"
                  fill={p.color}
                  opacity={0.88}
                />
              </svg>
            </div>
          ))}
        </>
      )}

      {resolvedEffect === 'gold-dust' && (
        <>
          {GOLD_DUST.map((p, idx) => (
            <div
              key={idx}
              className="absolute top-0 rounded-full will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 8px ${p.color}`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': '0deg',
                  '--uae-rot-end': '360deg',
                  animation: `uae-fall ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}

      {resolvedEffect === 'floating-hearts' && (
        <>
          {HEARTS.map((p, idx) => (
            <div
              key={idx}
              className="absolute bottom-0 will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': `${p.rotStart}deg`,
                  '--uae-rot-end': `${p.rotEnd}deg`,
                  animation: `uae-rise ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 22" fill={p.color} className="h-full w-full drop-shadow-xs">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          ))}
        </>
      )}

      {resolvedEffect === 'olive-leaves' && (
        <>
          {OLIVE_LEAVES.map((p, idx) => (
            <div
              key={idx}
              className="absolute top-0 will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 1.4)}px`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': `${p.rotStart}deg`,
                  '--uae-rot-end': `${p.rotEnd}deg`,
                  animation: `uae-fall ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 34" fill="none" className="h-full w-full drop-shadow-xs">
                <path
                  d="M12 2C7 9 6 20 12 31C18 20 17 9 12 2Z"
                  fill={p.color}
                  opacity={0.85}
                />
                <path d="M12 5V28" stroke="#FAF7F2" strokeOpacity="0.45" strokeWidth="1" />
              </svg>
            </div>
          ))}
        </>
      )}

      {resolvedEffect === 'autumn-leaves' && (
        <>
          {AUTUMN_LEAVES.map((p, idx) => (
            <div
              key={idx}
              className="absolute top-0 will-change-transform"
              style={
                {
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 1.3)}px`,
                  '--uae-sway': p.sway,
                  '--uae-max-opacity': p.opacity,
                  '--uae-rot-start': `${p.rotStart}deg`,
                  '--uae-rot-end': `${p.rotEnd}deg`,
                  animation: `uae-fall ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 32" fill="none" className="h-full w-full">
                <path
                  d="M12 2C8 7 3 14 4 22C5 28 12 30 16 29C21 28 22 21 20 15C18 8 14 3 12 2Z"
                  fill={p.color}
                />
              </svg>
            </div>
          ))}
        </>
      )}

      {resolvedEffect === 'soft-sparkles' && (
        <>
          {SOFT_SPARKLES.map((p, idx) => (
            <div
              key={idx}
              className="absolute will-change-transform"
              style={
                {
                  left: p.left,
                  top: `${15 + ((idx * 16) % 75)}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--uae-max-opacity': p.opacity,
                  animation: `uae-twinkle ${p.dur} ease-in-out infinite`,
                  animationDelay: p.delay,
                } as CSSProperties
              }
            >
              <svg viewBox="0 0 24 24" fill={p.color} className="h-full w-full drop-shadow-xs">
                <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
              </svg>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
