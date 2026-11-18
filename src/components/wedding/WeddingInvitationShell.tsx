'use client';

import { useEffect, useState, type ReactNode } from 'react';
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

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      const sideFromUrl = parseGuestSideFromSearchString(window.location.search);
      if (sideFromUrl) {
        setResolvedSide(sideFromUrl);
      }
    }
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

  const effectiveSide = resolvedSide ?? wedding.custom_config?.countdown_target_side ?? 'groom';
  const primaryEvent =
    effectiveSide === 'bride' ? wedding.bride_event : wedding.groom_event;

  return (
    <div
      className="min-h-screen transition-colors duration-300"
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
          preload="metadata"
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

      <main className={isOpened ? 'animate-fade-in-up' : 'h-screen overflow-hidden'}>
        {children({ primaryEvent, resolvedGuestName, resolvedSide })}
      </main>

      {isOpened && sections.music && wedding.music_url && (
        <MusicPlayerButton
          isPlaying={isPlaying}
          musicTitle={wedding.music_title}
          theme={theme}
          onToggle={toggleMusic}
        />
      )}
    </div>
  );
}
