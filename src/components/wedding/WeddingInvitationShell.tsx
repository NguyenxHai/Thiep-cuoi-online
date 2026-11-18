'use client';

import type { ReactNode } from 'react';
import { useGuestPersonalization } from '@/hooks/useGuestPersonalization';
import { useInvitationAudio } from '@/hooks/useInvitationAudio';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { WeddingEventDetail } from '@/types/wedding.types';
import { MusicPlayerButton } from './MusicPlayerButton';
import { SplashEnvelope } from './SplashEnvelope';

interface WeddingInvitationShellProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  children: (helpers: { primaryEvent: WeddingEventDetail; resolvedGuestName: string }) => ReactNode;
}

/**
 * Khung bao bọc dùng chung cho cả 3 mẫu thiệp: kết nối Hook cá nhân hóa URL và Hook nhạc nền/màn hình chờ.
 */
export function WeddingInvitationShell({
  payload,
  guestName,
  children,
}: WeddingInvitationShellProps) {
  const { wedding, template, theme, sections } = payload;
  const resolvedGuestName = useGuestPersonalization(guestName);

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

  const primaryEvent =
    wedding.custom_config?.countdown_target_side === 'bride'
      ? wedding.bride_event
      : wedding.groom_event;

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
        {children({ primaryEvent, resolvedGuestName })}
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
