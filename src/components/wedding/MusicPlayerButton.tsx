'use client';

import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import { PauseIcon, PlayIcon } from './ButtonIcons';

interface MusicPlayerButtonProps {
  isPlaying: boolean;
  musicTitle?: string | null;
  theme: ResolvedWeddingTheme;
  onToggle: () => void;
}

/**
 * Nút điều khiển bật hoặc tắt bản nhạc nền cố định tại góc màn hình.
 */
export function MusicPlayerButton({
  isPlaying,
  musicTitle,
  theme,
  onToggle,
}: MusicPlayerButtonProps) {
  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPlaying}
        className="flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 sm:gap-2.5 sm:px-4 sm:py-2.5"
        style={{
          backgroundColor: `${theme.background_color}F0`,
          borderColor: `${theme.primary_color}55`,
          color: theme.text_color,
        }}
        aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
        title={musicTitle ?? 'Nhạc nền thiệp cưới'}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: theme.primary_color }}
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
