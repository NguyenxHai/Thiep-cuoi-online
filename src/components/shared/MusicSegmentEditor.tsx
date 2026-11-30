'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { formatSecondsToMmSs } from '@/components/admin/music-library-constants';
import { Button, FieldError, Input, Label } from '@/components/ui';
import type { MusicConfig } from '@/types/music.types';
import { MIN_LOOP_DURATION_SECONDS } from '@/validators/music.validator';

interface MusicSegmentEditorProps {
  value: MusicConfig;
  onChange: (next: MusicConfig) => void;
  onPreviewPlay?: () => void;
  disabled?: boolean;
}

/**
 * Khối Cắt đoạn điệp khúc & Cài đặt phát dùng chung cho cả Kho nhạc chung và Nhạc tải riêng.
 */
export function MusicSegmentEditor({
  value,
  onChange,
  onPreviewPlay,
  disabled = false,
}: MusicSegmentEditorProps) {
  const uid = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const segmentModeRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isSegmentPlaying, setIsSegmentPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const startTime = Math.max(0, Math.floor(value.startTime || 0));
  const endTime =
    value.endTime !== null && value.endTime !== undefined ? Math.floor(value.endTime) : null;

  const isInvalidRange = endTime !== null && endTime < startTime + MIN_LOOP_DURATION_SECONDS;
  const isStartOutOfDuration = duration > 0 && startTime >= Math.floor(duration);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    segmentModeRef.current = false;
    setIsPlaying(false);
    setIsSegmentPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
  }, [value.url]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  function stopPlayback(resetToStart = false) {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (resetToStart) {
        audio.currentTime = Math.min(startTime, duration > 0 ? duration : startTime);
      }
    }
    segmentModeRef.current = false;
    setIsPlaying(false);
    setIsSegmentPlaying(false);
  }

  async function handleTogglePlayPause() {
    if (disabled || !value.url) {
      return;
    }
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying) {
      stopPlayback(false);
      return;
    }

    setAudioError(null);
    segmentModeRef.current = false;
    setIsSegmentPlaying(false);
    onPreviewPlay?.();
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setAudioError('Không thể phát tệp nhạc xem trước trên trình duyệt.');
    }
  }

  async function handleToggleSegmentPreview() {
    if (disabled || !value.url || isInvalidRange) {
      return;
    }
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (isPlaying && isSegmentPlaying) {
      stopPlayback(false);
      return;
    }

    setAudioError(null);
    const maxSeek = Number.isFinite(audio.duration) && audio.duration > 0 ? Math.max(0, audio.duration - 0.5) : startTime;
    const seekPoint = Math.min(startTime, maxSeek);

    audio.currentTime = seekPoint;
    setCurrentTime(seekPoint);
    segmentModeRef.current = true;
    setIsSegmentPlaying(true);
    onPreviewPlay?.();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      segmentModeRef.current = false;
      setIsPlaying(false);
      setIsSegmentPlaying(false);
      setAudioError('Không thể phát đoạn cắt xem trước trên trình duyệt.');
    }
  }

  function handleSeek(nextSec: number) {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.currentTime = nextSec;
    setCurrentTime(nextSec);
  }

  function handleTimeUpdate() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    const now = audio.currentTime;
    setCurrentTime(now);

    if (segmentModeRef.current && endTime !== null && now >= endTime) {
      if (value.loop) {
        audio.currentTime = Math.min(startTime, Number.isFinite(audio.duration) ? audio.duration : startTime);
      } else {
        stopPlayback(true);
      }
    }
  }

  function handleAudioEnded() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (segmentModeRef.current && value.loop) {
      audio.currentTime = Math.min(startTime, Number.isFinite(audio.duration) ? audio.duration : startTime);
      void audio.play().catch(() => stopPlayback(false));
      return;
    }
    stopPlayback(false);
  }

  function updateStartTime(nextRaw: string) {
    const parsed = Number.parseInt(nextRaw, 10);
    const sanitized = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    onChange({
      ...value,
      startTime: sanitized,
    });
  }

  function updateEndTime(nextRaw: string) {
    const trimmed = nextRaw.trim();
    if (!trimmed) {
      onChange({
        ...value,
        endTime: null,
      });
      return;
    }
    const parsed = Number.parseInt(trimmed, 10);
    const sanitized = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    onChange({
      ...value,
      endTime: sanitized,
    });
  }

  function assignCurrentPosition(target: 'startTime' | 'endTime') {
    const sec = Math.floor(audioRef.current?.currentTime ?? currentTime);
    onChange({
      ...value,
      [target]: sec,
    });
  }

  if (!value.url) {
    return null;
  }

  const sliderMax = duration > 0 ? duration : Math.max(startTime + 60, endTime ?? 0, 120);

  return (
    <div className="space-y-4 rounded-2xl border border-site-line bg-site-surface-soft/80 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-site-accent-text">
            Cắt đoạn điệp khúc &amp; Cài đặt phát
          </p>
          <p className="mt-0.5 text-xs text-site-muted">
            Đang chọn: <strong className="text-site-ink">{value.title || 'Bản nhạc cưới'}</strong>
            {value.artist ? ` — ${value.artist}` : ''}
          </p>
        </div>
        <span className="font-mono text-xs text-site-muted">
          {formatSecondsToMmSs(currentTime)} / {formatSecondsToMmSs(duration > 0 ? duration : null)}
        </span>
      </div>

      <audio
        ref={audioRef}
        src={value.url}
        preload="metadata"
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          if (audio && Number.isFinite(audio.duration)) {
            setDuration(audio.duration);
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
        onPause={() => {
          if (!segmentModeRef.current) {
            setIsPlaying(false);
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setIsSegmentPlaying(false);
          setAudioError('Không tải được nguồn âm thanh để nghe thử.');
        }}
        className="hidden"
      />

      {/* Trình phát mini và thanh kéo thời gian */}
      <div className="flex items-center gap-3 rounded-xl border border-site-line bg-site-surface px-3 py-2.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => void handleTogglePlayPause()}
          aria-label={isPlaying ? 'Tạm dừng nghe thử' : 'Phát nghe thử'}
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-site-accent text-site-accent-contrast transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPlaying && !isSegmentPlaying ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true">
              <path d="M8 5.5v13l10-6.5-10-6.5z" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <input
            type="range"
            min={0}
            max={sliderMax}
            step={0.5}
            disabled={disabled}
            value={Math.min(currentTime, sliderMax)}
            onChange={(e) => handleSeek(Number.parseFloat(e.target.value))}
            aria-label="Thanh tua thời gian nghe thử"
            className="w-full cursor-pointer accent-site-accent"
          />
          <div className="flex justify-between text-[11px] font-mono text-site-muted">
            <span>Mốc bắt đầu: {formatSecondsToMmSs(startTime)}</span>
            <span>
              {endTime !== null ? `Mốc kết thúc: ${formatSecondsToMmSs(endTime)}` : 'Phát hết bài'}
            </span>
          </div>
        </div>
      </div>

      {audioError && <FieldError>{audioError}</FieldError>}

      {/* Hai ô nhập startTime & endTime kèm nút Gán mốc hiện tại */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${uid}-start-time`}>Giây bắt đầu (giây)</Label>
          <div className="flex items-center gap-2">
            <Input
              id={`${uid}-start-time`}
              type="number"
              min={0}
              step={1}
              disabled={disabled}
              value={startTime}
              onChange={(e) => updateStartTime(e.target.value)}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={disabled}
              className="shrink-0 whitespace-nowrap"
              onClick={() => assignCurrentPosition('startTime')}
            >
              Gán mốc hiện tại
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`${uid}-end-time`}>Giây kết thúc (trống = hết bài)</Label>
          <div className="flex items-center gap-2">
            <Input
              id={`${uid}-end-time`}
              type="number"
              min={0}
              step={1}
              disabled={disabled}
              value={endTime === null ? '' : endTime}
              placeholder="Để trống nếu phát hết bài"
              onChange={(e) => updateEndTime(e.target.value)}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={disabled}
              className="shrink-0 whitespace-nowrap"
              onClick={() => assignCurrentPosition('endTime')}
            >
              Gán mốc hiện tại
            </Button>
          </div>
        </div>
      </div>

      {isInvalidRange && (
        <p role="alert" className="text-xs font-medium text-danger">
          Giây kết thúc phải lớn hơn giây bắt đầu ít nhất {MIN_LOOP_DURATION_SECONDS} giây (tối thiểu{' '}
          {startTime + MIN_LOOP_DURATION_SECONDS}s), hoặc để trống để phát hết bài.
        </p>
      )}

      {!isInvalidRange && isStartOutOfDuration && (
        <p className="text-xs font-medium text-warning">
          Giây bắt đầu hiện vượt quá tổng thời lượng bài hát ({Math.floor(duration)}s).
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-site-line pt-3">
        <Button
          type="button"
          variant={isPlaying && isSegmentPlaying ? 'primary' : 'secondary'}
          size="sm"
          disabled={disabled || isInvalidRange}
          onClick={() => void handleToggleSegmentPreview()}
        >
          {isPlaying && isSegmentPlaying ? 'Dừng nghe đoạn cắt' : 'Nghe thử đúng đoạn cắt'}
        </Button>

        {/* Hai công tắc cài đặt phát nhạc */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              id={`${uid}-autoplay`}
              type="button"
              role="switch"
              aria-checked={value.autoplayOnOpen}
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...value,
                  autoplayOnOpen: !value.autoplayOnOpen,
                })
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                value.autoplayOnOpen ? 'bg-site-accent' : 'bg-site-line-strong'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                  value.autoplayOnOpen ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <Label htmlFor={`${uid}-autoplay`} className="cursor-pointer text-xs font-medium">
              Tự phát khi mở phong bì
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <button
              id={`${uid}-loop`}
              type="button"
              role="switch"
              aria-checked={value.loop}
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...value,
                  loop: !value.loop,
                })
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                value.loop ? 'bg-site-accent' : 'bg-site-line-strong'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                  value.loop ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <Label htmlFor={`${uid}-loop`} className="cursor-pointer text-xs font-medium">
              Lặp vô hạn
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}
