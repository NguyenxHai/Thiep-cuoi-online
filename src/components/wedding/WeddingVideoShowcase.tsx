'use client';

import { createContext, useContext } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';

export interface WeddingVideoContextValue {
  allowVideo: boolean;
  videoUrl: string | null;
  videoTitle: string | null;
  videoDurationSeconds: number | null;
  pauseBackgroundMusic?: () => void;
}

export const WeddingVideoContext = createContext<WeddingVideoContextValue>({
  allowVideo: false,
  videoUrl: null,
  videoTitle: null,
  videoDurationSeconds: null,
});

export function useWeddingVideoContext(): WeddingVideoContextValue {
  return useContext(WeddingVideoContext);
}

interface WeddingVideoShowcaseProps {
  theme: ResolvedWeddingTheme;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Khối phát video kỷ niệm dưới 30 giây dành cho Gói Premium (799k), hiển thị ngay bên trên phần Xác nhận tham dự & Sổ lưu bút.
 * Tự động tạm dừng nhạc nền của thiệp khi khách bấm phát video.
 */
export function WeddingVideoShowcase({
  theme,
  revealOnScroll = true,
  revealReady = true,
}: WeddingVideoShowcaseProps) {
  const { allowVideo, videoUrl, videoTitle, pauseBackgroundMusic } = useWeddingVideoContext();

  if (!allowVideo || !videoUrl) {
    return null;
  }

  return (
    <section id="wedding-video" className="px-4 pt-14 pb-2">
      <div className="mx-auto max-w-4xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              Video Kỷ Niệm
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {videoTitle?.trim() || 'Khoảnh khắc đáng nhớ'}
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="slide-up">
          <div
            className="mt-8 overflow-hidden p-2 sm:p-3"
            style={{
              backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
              borderColor: 'var(--t-border-color)',
              borderStyle: 'solid',
              borderWidth: 'var(--t-border-width, 1px)',
              borderRadius: 'var(--t-radius-card, 16px)',
              boxShadow: 'var(--t-card-shadow, 0 4px 20px rgba(0,0,0,0.06))',
            }}
          >
            <video
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
              onPlay={() => pauseBackgroundMusic?.()}
              className="block max-h-[540px] w-full rounded-[calc(var(--t-radius-card,16px)-4px)] bg-black/95 object-contain"
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
