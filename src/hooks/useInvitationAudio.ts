'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseInvitationAudioOptions {
  musicUrl?: string | null;
  enabled: boolean;
  splashDurationMs?: number;
}

/**
 * Hook quản lý màn hình chờ mở phong bì, phát nhạc nền hợp lệ trên trình duyệt In-App
 * và tự động tạm dừng nhạc khi khách thoát màn hình hoặc chuyển tab.
 */
export function useInvitationAudio({
  musicUrl,
  enabled,
  splashDurationMs = 650,
}: UseInvitationAudioOptions) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isOpened, setIsOpened] = useState(false);
  const [isSplashMounted, setIsSplashMounted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const pauseAudioSafely = () => {
      const audioEl = audioRef.current;
      if (!audioEl || audioEl.paused) {
        return;
      }
      audioEl.pause();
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

  const attemptPlayAudio = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      return;
    }

    try {
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Trình duyệt In-App chặn hoặc chưa tải xong nhạc vẫn không làm treo hiệu ứng mở thiệp
            setIsPlaying(false);
          });
      } else {
        setIsPlaying(true);
      }
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const openInvitation = useCallback(() => {
    // Gọi audio.play() đồng bộ ngay lập tức trong sự kiện onClick để hợp lệ chính sách phát âm thanh của iOS Zalo / Messenger WebView
    if (enabled && musicUrl) {
      attemptPlayAudio();
    }

    setIsOpened(true);
    window.setTimeout(() => {
      setIsSplashMounted(false);
    }, splashDurationMs);
  }, [enabled, musicUrl, splashDurationMs, attemptPlayAudio]);

  const toggleMusic = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) {
      return;
    }

    if (isPlaying) {
      audioEl.pause();
      setIsPlaying(false);
      return;
    }

    attemptPlayAudio();
  }, [isPlaying, attemptPlayAudio]);

  const handleAudioInactive = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const pauseMusic = useCallback(() => {
    const audioEl = audioRef.current;
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
    }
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
  };
}
