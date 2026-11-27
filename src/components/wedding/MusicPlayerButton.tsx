'use client';

import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import { PauseIcon, PlayIcon } from './ButtonIcons';

interface MusicPlayerButtonProps {
  isPlaying: boolean;
  musicTitle?: string | null;
  theme: ResolvedWeddingTheme;
  onToggle: () => void;
  hidden?: boolean;
  position?: 'bottom-right' | 'top-right';
}

/**
 * Nút điều khiển bật hoặc tắt bản nhạc nền cố định tại góc màn hình (đọc biến CSS --t-*).
 */
export function MusicPlayerButton({
  isPlaying,
  musicTitle,
  theme,
  onToggle,
  hidden = false,
  position = 'bottom-right',
}: MusicPlayerButtonProps) {
  if (hidden) {
    return null;
  }

  const wrapperPositionClass =
    position === 'top-right'
      ? 'fixed right-4 top-4 z-40 sm:right-5 sm:top-5'
      : 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 sm:bottom-5 sm:right-5';

  return (
    <div className={wrapperPositionClass}>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPlaying}
        className="flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2 sm:gap-2.5 sm:px-4 sm:py-2.5"
        style={{
          backgroundColor: `var(--t-bg-surface, ${theme.background_color})`,
          borderColor: 'var(--t-border-color)',
          color: `var(--t-text-primary, ${theme.text_color})`,
        }}
        aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
        title={musicTitle ?? 'Nhạc nền thiệp cưới'}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: `var(--t-accent, ${theme.primary_color})`,
            color: 'var(--t-accent-text, #FFFFFF)',
          }}
        >
          {isPlaying ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
        </span>
        <span className="max-w-[145px] truncate">
          {isPlaying ? 'Tắt nhạc' : 'Bật nhạc'}
        </span>
      </button>
    </div>
  );
}
