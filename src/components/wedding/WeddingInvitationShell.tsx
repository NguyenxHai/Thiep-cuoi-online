'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import { useGuestPersonalization } from '@/hooks/useGuestPersonalization';
import { useInvitationAudio } from '@/hooks/useInvitationAudio';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import {
  parseGuestSideFromSearchString,
  type PreferredGuestSide,
} from '@/utils/guest-personalization';
import { MusicPlayerButton } from './MusicPlayerButton';
import { SplashEnvelope } from './SplashEnvelope';

interface WeddingInvitationShellProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
  children: (helpers: {
    primaryEvent: WeddingEventDetail;
    resolvedGuestName: string;
    resolvedSide: PreferredGuestSide;
    isOpened: boolean;
  }) => ReactNode;
}

/**
 * Khung bao bọc dùng chung cho cả 4 mẫu thiệp: kết nối Hook cá nhân hóa URL (?name=...&side=...)
 * và Hook nhạc nền/màn hình chờ.
 */
export function WeddingInvitationShell({
  payload,
  guestName,
  preferredSide = null,
  children,
}: WeddingInvitationShellProps) {
  const { wedding, template, theme, sections } = payload;
  const resolvedGuestName = useGuestPersonalization(guestName);
  const [resolvedSide, setResolvedSide] = useState<PreferredGuestSide>(preferredSide);
  const [isTypingOrKeyboardOpen, setIsTypingOrKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      const sideFromUrl = parseGuestSideFromSearchString(window.location.search);
      if (sideFromUrl) {
        setResolvedSide(sideFromUrl);
      }
    }
  }, []);

  // Ẩn nút nổi điều khiển nhạc khi bàn phím ảo trên Android / iOS mở ra để tránh che ô nhập liệu RSVP
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const isTextControl = (target: EventTarget | null) =>
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement;

    const handleFocusIn = (event: FocusEvent) => {
      if (isTextControl(event.target)) {
        setIsTypingOrKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (!isTextControl(document.activeElement)) {
          setIsTypingOrKeyboardOpen(false);
        }
      }, 120);
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const {
    audioRef,
    isOpened,
    isSplashMounted,
    isPlaying,
    openInvitation,
    toggleMusic,
    handleAudioInactive,
  } = useInvitationAudio({
    musicUrl: wedding.music_url,
    enabled: sections.music,
  });

  // Khóa thanh cuộn toàn trang khi màn hình bìa phong bì chưa mở (tương thích iOS/Android WebView)
  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }

    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (!isOpened) {
      const prevHtmlOverflow = htmlEl.style.overflow;
      const prevBodyOverflow = bodyEl.style.overflow;
      const prevBodyTouchAction = bodyEl.style.touchAction;

      htmlEl.style.overflow = 'hidden';
      bodyEl.style.overflow = 'hidden';
      bodyEl.style.touchAction = 'none';

      return () => {
        htmlEl.style.overflow = prevHtmlOverflow;
        bodyEl.style.overflow = prevBodyOverflow;
        bodyEl.style.touchAction = prevBodyTouchAction;
      };
    }

    htmlEl.style.overflow = '';
    bodyEl.style.overflow = '';
    bodyEl.style.touchAction = '';
    return undefined;
  }, [isOpened]);

  const effectiveSide = resolvedSide ?? wedding.custom_config?.countdown_target_side ?? 'groom';
  const primaryEvent =
    effectiveSide === 'bride' ? wedding.bride_event : wedding.groom_event;

  return (
    <div
      className="min-h-[100dvh] overflow-x-clip transition-colors duration-300"
      style={{
        backgroundColor: theme.background_color,
        color: theme.text_color,
        fontFamily: 'var(--font-be-vietnam), system-ui, sans-serif',
      }}
    >
      {sections.music && wedding.music_url && (
        <audio
          ref={audioRef}
          src={wedding.music_url}
          loop
          preload="auto"
          playsInline
          onEnded={handleAudioInactive}
          onPause={handleAudioInactive}
          onError={handleAudioInactive}
        />
      )}

      {isSplashMounted && (
        <SplashEnvelope
          groomName={wedding.groom_info.short_name}
          brideName={wedding.bride_info.short_name}
          guestName={resolvedGuestName}
          solarDate={primaryEvent.solar_date}
          lunarDate={primaryEvent.lunar_date}
          theme={theme}
          styleCategory={template.style_category}
          onOpen={openInvitation}
        />
      )}

      <main className={isOpened ? 'overflow-x-clip animate-fade-in-up' : 'h-[100dvh] overflow-hidden'}>
        <ViewportAnimationPause>
          {children({ primaryEvent, resolvedGuestName, resolvedSide, isOpened })}
        </ViewportAnimationPause>
      </main>

      {isOpened && sections.music && wedding.music_url && (
        <MusicPlayerButton
          isPlaying={isPlaying}
          musicTitle={wedding.music_title}
          theme={theme}
          onToggle={toggleMusic}
          hidden={isTypingOrKeyboardOpen}
        />
      )}
    </div>
  );
}
