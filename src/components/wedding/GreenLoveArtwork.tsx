'use client';

import { type CSSProperties, useMemo } from 'react';

interface FallingLeafItem {
  left: string;
  size: number;
  dur: string;
  delay: string;
  sway: string;
  rotate: number;
  opacity: number;
}

/**
 * Hiệu ứng những chiếc lá olive xanh rêu rơi chậm và lắc lư bồng bềnh dọc thiệp cưới.
 */
export function GreenLoveFallingLeaves() {
  const leaves: FallingLeafItem[] = useMemo(() => [
    { left: '8%', size: 18, dur: '12s', delay: '0s', sway: '18px', rotate: 25, opacity: 0.55 },
    { left: '22%', size: 24, dur: '15s', delay: '2.5s', sway: '-22px', rotate: -35, opacity: 0.45 },
    { left: '42%', size: 16, dur: '11s', delay: '5s', sway: '16px', rotate: 45, opacity: 0.6 },
    { left: '62%', size: 22, dur: '14s', delay: '1s', sway: '-20px', rotate: -15, opacity: 0.5 },
    { left: '78%', size: 20, dur: '13s', delay: '4s', sway: '24px', rotate: 30, opacity: 0.55 },
    { left: '92%', size: 17, dur: '16s', delay: '6.5s', sway: '-18px', rotate: -40, opacity: 0.4 },
  ], []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes gl-leaf-fall {
          0% {
            transform: translateY(-40px) translateX(0) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: var(--gl-alpha, 0.5);
          }
          85% {
            opacity: var(--gl-alpha, 0.5);
          }
          100% {
            transform: translateY(105vh) translateX(var(--gl-sway, 20px)) rotate(var(--gl-rot, 45deg));
            opacity: 0;
          }
        }
        @keyframes gl-heart-beat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
        @keyframes gl-fade-up {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      ` }} />

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
        {leaves.map((leaf, idx) => (
          <div
            key={idx}
            className="absolute -top-10 select-none"
            style={{
              left: leaf.left,
              '--gl-alpha': leaf.opacity,
              '--gl-sway': leaf.sway,
              '--gl-rot': `${leaf.rotate}deg`,
              animation: `gl-leaf-fall ${leaf.dur} linear ${leaf.delay} infinite`,
            } as CSSProperties}
          >
            {/* Chiếc lá olive xanh rêu dáng mềm */}
            <svg
              width={leaf.size}
              height={leaf.size * 1.5}
              viewBox="0 0 24 36"
              fill="none"
              className="opacity-75"
            >
              <path
                d="M12 2 C18 10 22 22 12 34 C2 22 6 10 12 2 Z"
                fill="#5B6E47"
              />
              <path
                d="M12 6 C12 16 12 28 12 34"
                stroke="#3E4C30"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.6"
              />
            </svg>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * Biểu tượng trái tim nét vẽ chì uốn lượn phong cách mộc mạc.
 */
export function GreenLoveHeartIcon({ className = 'h-10 w-10 text-[#5B6E47]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ animation: 'gl-heart-beat 3s ease-in-out infinite' }}
    >
      <path d="M24 38 C24 38 10 28 8 19 C6 12 12 6 18 8 C22 9 24 13 24 13 C24 13 26 9 30 8 C36 6 42 12 40 19 C38 28 24 38 24 38 Z" />
    </svg>
  );
}

/**
 * Biểu tượng cặp nhẫn cưới lồng vào nhau nét vẽ chì thanh lịch.
 */
export function GreenLoveRingsIcon({ className = 'h-12 w-12 text-[#5B6E47]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Nhẫn trái */}
      <circle cx="26" cy="36" r="16" />
      <path d="M26 20 C28 16 24 12 26 8" strokeWidth="1.5" />
      {/* Viên kim cương nhẫn trái */}
      <polygon points="26,6 30,11 26,16 22,11" fill="currentColor" opacity="0.3" />
      {/* Nhẫn phải lồng vào */}
      <circle cx="38" cy="34" r="16" />
    </svg>
  );
}
