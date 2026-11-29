'use client';

import { useState } from 'react';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { MusicConfig, MusicMode } from '@/types/music.types';
import { PauseIcon, PlayIcon } from './ButtonIcons';

interface MusicPlayerButtonProps {
  isPlaying: boolean;
  musicTitle?: string | null;
  musicConfig?: MusicConfig | null;
  mode?: MusicMode;
  theme: ResolvedWeddingTheme;
  onToggle: () => void;
  hidden?: boolean;
  position?: 'bottom-right' | 'top-right';
}

/**
 * Nút điều khiển phát hoặc tạm dừng bản nhạc nền cố định tại góc màn hình.
 * - Tự động ẩn hoàn toàn nếu chế độ âm thanh được cấu hình là 'none' (tắt nhạc).
 * - Hiển thị tên bài hát tinh tế, chạy nhẹ khi tương tác hoặc đang phát.
 * - Giữ trạng thái nút an toàn khi mạng yếu hoặc không tải được tệp.
 */
export function MusicPlayerButton({
  isPlaying,
  musicTitle,
  musicConfig,
  mode,
  theme,
  onToggle,
  hidden = false,
  position = 'bottom-right',
}: MusicPlayerButtonProps) {
  const [isHoveredOrTouched, setIsHoveredOrTouched] = useState(false);

  // 1. Tự động ẩn hoàn toàn nếu tắt nhạc
  const effectiveMode = mode ?? musicConfig?.mode;
  if (hidden || effectiveMode === 'none') {
    return null;
  }

  const displayTitle =
    musicConfig?.title?.trim() ||
    musicTitle?.trim() ||
    (isPlaying ? 'Đang phát nhạc' : 'Nhạc nền thiệp cưới');

  const wrapperPositionClass =
    position === 'top-right'
      ? 'fixed right-4 top-4 z-40 sm:right-5 sm:top-5'
      : 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-5 sm:right-5';

  return (
    <div className={wrapperPositionClass}>
      <button
        type="button"
        onClick={onToggle}
        onMouseEnter={() => setIsHoveredOrTouched(true)}
        onMouseLeave={() => setIsHoveredOrTouched(false)}
        onTouchStart={() => setIsHoveredOrTouched(true)}
        aria-pressed={isPlaying}
        className="group flex max-w-[210px] items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-medium shadow-md transition-all duration-300 hover:scale-105 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2 sm:gap-2.5 sm:px-3 sm:py-2"
        style={{
          backgroundColor: `var(--t-bg-surface, ${theme.background_color})`,
          borderColor: 'var(--t-border-color)',
          color: `var(--t-text-primary, ${theme.text_color})`,
        }}
        aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
        title={displayTitle}
      >
        {/* Nút tròn biểu tượng điều khiển */}
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
          style={{
            backgroundColor: `var(--t-accent, ${theme.primary_color})`,
            color: 'var(--t-accent-text, #FFFFFF)',
          }}
        >
          {isPlaying ? (
            <PauseIcon className="h-3.5 w-3.5" />
          ) : (
            <PlayIcon className="h-3.5 w-3.5 translate-x-0.5" />
          )}
        </span>

        {/* Khu vực hiển thị tên bài hát chạy nhẹ khi tương tác hoặc nhãn trạng thái */}
        <div className="relative min-w-0 flex-1 overflow-hidden text-left leading-tight">
          <span
            className={`block truncate transition-transform duration-300 ${
              isHoveredOrTouched && displayTitle.length > 16
                ? 'animate-marquee whitespace-nowrap'
                : ''
            }`}
          >
            {isHoveredOrTouched ? displayTitle : isPlaying ? displayTitle : 'Bật nhạc'}
          </span>
          <span className="block text-[10px] opacity-70">
            {isPlaying ? 'Đang phát' : 'Đã tắt'}
          </span>
        </div>

        {/* Hiệu ứng sóng âm thanh nhẹ nhàng khi đang phát */}
        {isPlaying && (
          <span className="flex shrink-0 items-end gap-0.5 pr-1 opacity-80" aria-hidden="true">
            <span
              className="h-2.5 w-0.5 animate-pulse rounded-full"
              style={{ backgroundColor: `var(--t-accent, ${theme.primary_color})` }}
            />
            <span
              className="h-4 w-0.5 animate-pulse rounded-full [animation-delay:150ms]"
              style={{ backgroundColor: `var(--t-accent, ${theme.primary_color})` }}
            />
            <span
              className="h-2 w-0.5 animate-pulse rounded-full [animation-delay:300ms]"
              style={{ backgroundColor: `var(--t-accent, ${theme.primary_color})` }}
            />
          </span>
        )}
      </button>
    </div>
  );
}
