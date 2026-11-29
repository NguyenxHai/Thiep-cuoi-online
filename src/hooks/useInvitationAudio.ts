'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MusicConfig } from '@/types/music.types';
import { normalizeMusicConfig } from '@/validators/music.validator';

export interface UseInvitationAudioOptions {
  musicUrl?: string | null;
  musicConfig?: MusicConfig | null;
  enabled: boolean;
  splashDurationMs?: number;
}

/**
 * Hook quản lý âm thanh thiệp cưới chuẩn hóa cho iPhone Safari và Zalo WebView:
 * - Khởi động đồng bộ play() ngay trong cú chạm mở phong bì (Zero delay, không async/await trước play)
 * - Quản lý mốc bắt đầu startTime và vòng lặp điệp khúc endTime qua cờ hasInitialSeekedRef
 * - Lắng nghe visibilitychange và pagehide để tự động tạm dừng khi rời ứng dụng hoặc có cuộc gọi
 * - Bắt lỗi mạng im lặng để không gây gián đoạn trải nghiệm xem thiệp
 */
export function useInvitationAudio({
  musicUrl,
  musicConfig,
  enabled,
  splashDurationMs = 650,
}: UseInvitationAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [isSplashMounted, setIsSplashMounted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // Cờ đánh dấu đã tua tới mốc startTime lần đầu sau khi tệp tải thông tin
  const hasInitialSeekedRef = useRef(false);

  // Chuẩn hóa cấu hình âm thanh đồng bộ
  const effectiveConfig = useMemo(() => {
    if (musicConfig) {
      return musicConfig;
    }
    return normalizeMusicConfig(musicUrl);
  }, [musicConfig, musicUrl]);

  const startTime = Math.max(0, effectiveConfig.startTime || 0);
  const endTime = effectiveConfig.endTime ?? null;
  const loop = effectiveConfig.loop ?? true;
  const autoplayOnOpen = effectiveConfig.autoplayOnOpen ?? true;

  // Đặt lại cờ khi đổi bài hát
  useEffect(() => {
    hasInitialSeekedRef.current = false;
  }, [effectiveConfig.url, startTime]);

  // 1. Tự động tạm dừng khi thoát ứng dụng / chuyển tab / có cuộc gọi đến
  useEffect(() => {
    const pauseAudioSafely = () => {
      const audioEl = audioRef.current;
      if (!audioEl || audioEl.paused) {
        return;
      }
      try {
        audioEl.pause();
      } catch {
        // Bỏ qua lỗi trình duyệt
      }
      setIsPlaying(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState !== 'visible') {
        pauseAudioSafely();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', pauseAudioSafely);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', pauseAudioSafely);
    };
  }, []);

  // 2. Thao tác tua mốc startTime lần đầu khi thông tin tệp tải xong (loadedmetadata)
  const handleLoadedMetadata = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      return;
    }

    if (!hasInitialSeekedRef.current && startTime > 0) {
      hasInitialSeekedRef.current = true;
      try {
        audioEl.currentTime = startTime;
      } catch {
        // Bỏ qua nếu trình duyệt chưa sẵn sàng tua
      }
    }
  }, [startTime]);

  // 3. Vòng lặp mượt mà tại mốc endTime (điệp khúc)
  const handleTimeUpdate = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      return;
    }

    if (endTime !== null && endTime > startTime) {
      if (audioEl.currentTime >= endTime) {
        try {
          audioEl.currentTime = startTime;
          if (audioEl.paused && isPlaying) {
            void audioEl.play().catch(() => setIsPlaying(false));
          }
        } catch {
          // Bỏ qua lỗi điều hướng thời gian
        }
      }
    }
  }, [endTime, startTime, isPlaying]);

  // 4. Xử lý khi bài hát kết thúc tự nhiên
  const handleEnded = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      setIsPlaying(false);
      return;
    }

    if (loop) {
      try {
        audioEl.currentTime = startTime;
        const playPromise = audioEl.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        } else {
          setIsPlaying(true);
        }
      } catch {
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(false);
    }
  }, [loop, startTime]);

  // 5. Khởi chạy đồng bộ ngay lập tức trong sự kiện chạm mở phong bì (Zero-delay play trên iOS Safari / Zalo)
  const openInvitation = useCallback(() => {
    const audioEl = audioRef.current;

    if (enabled && audioEl && autoplayOnOpen && effectiveConfig.mode !== 'none') {
      try {
        // Không đặt bất kỳ await hay setTimeout nào trước lệnh play()
        const playPromise = audioEl.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(() => {
              // Bị chặn autoplay hoặc mạng chậm: xử lý im lặng, không treo hiệu ứng mở phong bì
              setIsPlaying(false);
            });
        } else {
          setIsPlaying(true);
        }
      } catch {
        setIsPlaying(false);
      }
    }

    setIsOpened(true);
    window.setTimeout(() => {
      setIsSplashMounted(false);
    }, splashDurationMs);
  }, [enabled, autoplayOnOpen, effectiveConfig.mode, splashDurationMs]);

  // 6. Bật / Tắt thủ công qua nút bấm
  const toggleMusic = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      return;
    }

    if (isPlaying) {
      try {
        audioEl.pause();
      } catch {
        // Bỏ qua
      }
      setIsPlaying(false);
      return;
    }

    try {
      const playPromise = audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    } catch {
      setIsPlaying(false);
    }
  }, [isPlaying]);

  const pauseMusic = useCallback(() => {
    const audioEl = audioRef.current;
    if (audioEl && !audioEl.paused) {
      try {
        audioEl.pause();
      } catch {
        // Bỏ qua
      }
    }
    setIsPlaying(false);
  }, []);

  const handleAudioInactive = useCallback(() => {
    setIsPlaying(false);
  }, []);

  // Xử lý im lặng khi gặp sự cố mạng hoặc lỗi tệp âm thanh
  const handleAudioError = useCallback(() => {
    setIsPlaying(false);
  }, []);

  return {
    audioRef,
    isOpened,
    isSplashMounted,
    isPlaying,
    openInvitation,
    toggleMusic,
    pauseMusic,
    handleAudioInactive,
    handleAudioError,
    handleLoadedMetadata,
    handleTimeUpdate,
    handleEnded,
  };
}
