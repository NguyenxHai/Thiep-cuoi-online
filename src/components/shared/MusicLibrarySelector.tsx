'use client';

import { useEffect, useRef, useState } from 'react';
import {
  findMusicTrackByUrl,
  WEDDING_MUSIC_LIBRARY,
} from '@/config/wedding-music-library';
import { PauseIcon, PlayIcon } from '@/components/wedding/ButtonIcons';

interface MusicLibrarySelectorProps {
  musicUrl: string;
  musicTitle: string;
  onChangeMusic: (nextUrl: string, nextTitle: string) => void;
  allowDisable?: boolean;
  label?: string;
}

const CUSTOM_MUSIC_VALUE = '__custom__';
const DISABLED_MUSIC_VALUE = '__none__';

/**
 * Bộ chọn nhạc nền dùng chung cho Trang Quản trị và Cổng chủ thiệp:
 * Cho phép chọn nhanh từ kho 12 bản nhạc chuẩn (đã cắt im lặng đầu & tối ưu dung lượng) kèm nút nghe thử.
 */
export function MusicLibrarySelector({
  musicUrl,
  musicTitle,
  onChangeMusic,
  allowDisable = true,
  label = 'Nhạc nền phát khi mở thiệp (Kho nhạc chuẩn không trễ nhịp)',
}: MusicLibrarySelectorProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const matchedTrack = findMusicTrackByUrl(musicUrl);
  const normalizedUrl = musicUrl.trim();
  const selectValue = !normalizedUrl
    ? DISABLED_MUSIC_VALUE
    : matchedTrack
      ? matchedTrack.url
      : CUSTOM_MUSIC_VALUE;

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  function stopPreviewAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPreviewPlaying(false);
  }

  function handleSelectChange(nextValue: string) {
    stopPreviewAudio();

    if (nextValue === DISABLED_MUSIC_VALUE) {
      onChangeMusic('', '');
      return;
    }

    if (nextValue === CUSTOM_MUSIC_VALUE) {
      return;
    }

    const picked = WEDDING_MUSIC_LIBRARY.find((item) => item.url === nextValue);
    if (picked) {
      onChangeMusic(picked.url, picked.title);
    }
  }

  async function handleTogglePreview() {
    if (!normalizedUrl) {
      return;
    }

    if (isPreviewPlaying && audioRef.current) {
      stopPreviewAudio();
      return;
    }

    try {
      if (!audioRef.current || audioRef.current.getAttribute('data-src') !== normalizedUrl) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const player = new Audio(normalizedUrl);
        player.setAttribute('data-src', normalizedUrl);
        player.loop = true;
        audioRef.current = player;
      }

      await audioRef.current.play();
      setIsPreviewPlaying(true);
    } catch {
      setIsPreviewPlaying(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-semibold text-[#2D2426]">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectValue}
          onChange={(e) => handleSelectChange(e.target.value)}
          className="min-w-[220px] flex-1 rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
        >
          {WEDDING_MUSIC_LIBRARY.map((track) => (
            <option key={track.id} value={track.url}>
              {track.title} — {track.mood} ({track.size_label})
            </option>
          ))}
          {selectValue === CUSTOM_MUSIC_VALUE && (
            <option value={CUSTOM_MUSIC_VALUE}>
              Bản nhạc tùy chỉnh hiện tại ({musicTitle || 'Liên kết riêng'})
            </option>
          )}
          {allowDisable && (
            <option value={DISABLED_MUSIC_VALUE}>Tắt nhạc nền (không phát nhạc)</option>
          )}
        </select>

        {normalizedUrl && (
          <button
            type="button"
            onClick={handleTogglePreview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#8C3B4A]/35 bg-[#FDF8F8] px-3 py-2 text-xs font-semibold text-[#8C3B4A] transition hover:bg-[#F7ECEE]"
          >
            {isPreviewPlaying ? (
              <>
                <PauseIcon className="h-3.5 w-3.5" />
                <span>Dừng nghe</span>
              </>
            ) : (
              <>
                <PlayIcon className="h-3.5 w-3.5" />
                <span>Nghe thử</span>
              </>
            )}
          </button>
        )}
      </div>

      {normalizedUrl && (
        <div>
          <label className="block text-[11px] font-medium opacity-75">
            Tên bài hát hiển thị trên nút nhạc
          </label>
          <input
            type="text"
            value={musicTitle}
            onChange={(e) => onChangeMusic(normalizedUrl, e.target.value)}
            placeholder="Tên bản nhạc nền"
            className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
          />
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-[#6E5D61]">
        Toàn bộ bản nhạc trong kho đã cắt khoảng lặng đầu bài và nén gọn nhẹ để phát ngay khi khách mở phong bì.
      </p>
    </div>
  );
}
