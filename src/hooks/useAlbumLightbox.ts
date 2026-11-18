'use client';

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import type { AlbumPhoto } from '@/types/wedding.types';

export function resolveAlbumThumbUrl(photo: AlbumPhoto): string {
  return photo.thumb_url || photo.url || photo.full_url || '';
}

export function resolveAlbumFullUrl(photo: AlbumPhoto): string {
  return photo.full_url || photo.url || photo.thumb_url || '';
}

/**
 * Hook quản lý trình xem ảnh phóng to Lightbox (phím điều hướng, vuốt cảm ứng, tải ảnh gốc theo nhu cầu).
 */
export function useAlbumLightbox(photos: AlbumPhoto[]) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isLoadingFull, setIsLoadingFull] = useState(false);
  const [useThumbFallback, setUseThumbFallback] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const openAt = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || photos.length === 0) return null;
      return (prev - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || photos.length === 0) return null;
      return (prev + 1) % photos.length;
    });
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) {
      setIsLoadingFull(false);
      setUseThumbFallback(false);
      return undefined;
    }

    const currentPhoto = photos[activeIndex];
    if (currentPhoto) {
      const thumb = resolveAlbumThumbUrl(currentPhoto);
      const full = resolveAlbumFullUrl(currentPhoto);
      setUseThumbFallback(false);
      setIsLoadingFull(Boolean(full && full !== thumb));
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos, close, showPrev, showNext]);

  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (touchStartXRef.current === null) return;
      const endX = e.changedTouches[0]?.clientX;
      if (endX === undefined) return;
      const deltaX = endX - touchStartXRef.current;

      if (deltaX > 45) {
        showPrev();
      } else if (deltaX < -45) {
        showNext();
      }
      touchStartXRef.current = null;
    },
    [showPrev, showNext],
  );

  const activePhoto = activeIndex !== null ? photos[activeIndex] : undefined;
  const activeThumbUrl = activePhoto ? resolveAlbumThumbUrl(activePhoto) : '';
  const activeFullUrl = activePhoto ? resolveAlbumFullUrl(activePhoto) : '';

  return {
    activeIndex,
    activePhoto,
    activeThumbUrl,
    activeFullUrl,
    isLoadingFull,
    useThumbFallback,
    setIsLoadingFull,
    setUseThumbFallback,
    openAt,
    close,
    showPrev,
    showNext,
    handleTouchStart,
    handleTouchEnd,
  };
}
