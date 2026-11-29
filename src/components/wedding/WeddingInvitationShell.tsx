'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimationProfileProvider } from '@/components/shared/ScrollReveal';
import { resolveEffectiveWeddingPackageType } from '@/config/pricing-packages';
import {
  getFontPairVariableClasses,
  getStaticTemplateFontVariableClasses,
} from '@/config/font-registry';
import { useGuestPersonalization } from '@/hooks/useGuestPersonalization';
import { useInvitationAudio } from '@/hooks/useInvitationAudio';
import { normalizeMusicConfig } from '@/validators/music.validator';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { AiDynamicTemplateConfig } from '@/types/ai-template.types';
import type { WeddingEventDetail } from '@/types/wedding.types';
import {
  parseGuestSideFromSearchString,
  type PreferredGuestSide,
} from '@/utils/guest-personalization';
import { MusicPlayerButton } from './MusicPlayerButton';
import { SplashEnvelope } from './SplashEnvelope';
import { WeddingVideoContext } from './WeddingVideoShowcase';
import {
  buildWeddingThemeCssVars,
  WeddingThemeCssVarsProvider,
} from './theme-css-vars';

interface WeddingInvitationShellProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
  aiConfig?: AiDynamicTemplateConfig | null;
  showEnvelope?: boolean;
  ambientOverlay?: ReactNode;
  children: (helpers: {
    primaryEvent: WeddingEventDetail;
    resolvedGuestName: string;
    resolvedSide: PreferredGuestSide;
    isOpened: boolean;
    isIntroReady: boolean;
  }) => ReactNode;
}

/**
 * Khung bao bọc dùng chung cho cả 4 mẫu tĩnh và mẫu cấu hình động:
 * - Gắn tập biến CSS (--t-*) và AnimationProfileProvider ở cấp khung gốc.
 * - Kết nối Hook cá nhân hóa URL (?name=...&side=...) và Hook nhạc nền/màn hình chờ.
 */
export function WeddingInvitationShell({
  payload,
  guestName,
  preferredSide = null,
  aiConfig = null,
  showEnvelope = true,
  ambientOverlay = null,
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

  const layoutVariant = template.default_config?.layout_variant;

  // Chuẩn hóa cấu hình âm thanh tự động tương thích ngược
  const effectiveMusicConfig = useMemo(() => {
    return normalizeMusicConfig(
      wedding.custom_config?.music_config ?? {
        music_url: wedding.music_url,
        music_title: wedding.music_title,
        show_music: sections.music,
        autoplay_music: wedding.custom_config?.autoplay_music ?? true,
      },
    );
  }, [wedding.custom_config, wedding.music_url, wedding.music_title, sections.music]);

  const {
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
  } = useInvitationAudio({
    musicUrl: effectiveMusicConfig.url,
    musicConfig: effectiveMusicConfig,
    enabled: sections.music && effectiveMusicConfig.mode !== 'none',
    splashDurationMs:
      layoutVariant === 'love-letter-toast'
        ? 1750
        : layoutVariant === 'long-phung-red' ||
          layoutVariant === 'baroque-crimson' ||
          layoutVariant === 'long-phung-green' ||
          layoutVariant === 'livestream-on-air' ||
          layoutVariant === 'vintage-collage' ||
          layoutVariant === 'crimson-double-happiness'
          ? 750
          : 650,
  });

  // Chỉ cho phép hiệu ứng phần mở đầu bắt đầu chạy sau khi phong bì đã mở (tránh chạy ngầm phía sau lớp phủ)
  const [isIntroReady, setIsIntroReady] = useState(false);

  useEffect(() => {
    if (!isOpened) {
      setIsIntroReady(false);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIsIntroReady(true);
    }, 360);

    return () => window.clearTimeout(timer);
  }, [isOpened]);

  const effectiveOpened = showEnvelope ? isOpened : true;
  const effectiveIntroReady = showEnvelope ? isIntroReady : true;
  const shouldLockScroll = showEnvelope && !isOpened;

  // Khóa thanh cuộn toàn trang khi màn hình bìa phong bì chưa mở (tương thích iOS/Android WebView)
  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }

    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (shouldLockScroll) {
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
  }, [shouldLockScroll]);

  const effectiveSide = resolvedSide ?? wedding.custom_config?.countdown_target_side ?? 'groom';
  const primaryEvent =
    effectiveSide === 'bride' ? wedding.bride_event : wedding.groom_event;
  const effectiveAiConfig = aiConfig ?? payload.ai_config ?? null;
  const fontClassName = effectiveAiConfig
    ? getFontPairVariableClasses(effectiveAiConfig.fontPair)
    : getStaticTemplateFontVariableClasses(template.style_category, layoutVariant);

  const cssVars = buildWeddingThemeCssVars({
    theme,
    styleCategory: template.style_category,
    layoutVariant,
    aiConfig: effectiveAiConfig,
  });

  const effectivePackageType = resolveEffectiveWeddingPackageType(
    wedding.package_type,
    wedding.custom_config,
  );
  const videoContextValue = useMemo(
    () => ({
      allowVideo: effectivePackageType === 'vip',
      videoUrl: wedding.custom_config?.video_url?.trim() || null,
      videoTitle: wedding.custom_config?.video_title?.trim() || null,
      videoDurationSeconds: wedding.custom_config?.video_duration_seconds ?? null,
      pauseBackgroundMusic: pauseMusic,
    }),
    [
      effectivePackageType,
      wedding.custom_config?.video_url,
      wedding.custom_config?.video_title,
      wedding.custom_config?.video_duration_seconds,
      pauseMusic,
    ],
  );

  return (
    <WeddingThemeCssVarsProvider cssVars={cssVars} fontClassName={fontClassName}>
      <AnimationProfileProvider profile={effectiveAiConfig?.animationProfile ?? 'editorial-slide'}>
        <WeddingVideoContext.Provider value={videoContextValue}>
          <div
          data-wedding-theme-root="true"
          className={`relative min-h-[100dvh] overflow-x-clip transition-colors duration-300 ${fontClassName}`}
          style={{
            ...cssVars,
            backgroundColor: 'var(--t-bg-primary)',
            color: 'var(--t-text-primary)',
            fontFamily: 'var(--t-font-body)',
          }}
        >
          {ambientOverlay}

          {sections.music && effectiveMusicConfig.mode !== 'none' && effectiveMusicConfig.url && (
            <audio
              ref={audioRef}
              src={effectiveMusicConfig.url}
              loop={!effectiveMusicConfig.endTime && effectiveMusicConfig.loop}
              preload="none"
              playsInline
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleEnded}
              onPause={handleAudioInactive}
              onError={handleAudioError}
            />
          )}

          {showEnvelope && isSplashMounted && (
            <SplashEnvelope
              groomName={wedding.groom_info.short_name}
              brideName={wedding.bride_info.short_name}
              guestName={resolvedGuestName}
              solarDate={primaryEvent.solar_date}
              lunarDate={primaryEvent.lunar_date}
              openingEyebrow={effectiveAiConfig?.styleCopy.openingEyebrow}
              theme={theme}
              styleCategory={template.style_category}
              layoutVariant={layoutVariant}
              onOpen={openInvitation}
            />
          )}

          <main className={!shouldLockScroll ? 'overflow-x-clip' : 'h-[100dvh] overflow-hidden'}>
            {children({
              primaryEvent,
              resolvedGuestName,
              resolvedSide,
              isOpened: effectiveOpened,
              isIntroReady: effectiveIntroReady,
            })}
          </main>

          {effectiveOpened && sections.music && effectiveMusicConfig.mode !== 'none' && (
            <MusicPlayerButton
              isPlaying={isPlaying}
              musicTitle={effectiveMusicConfig.title || wedding.music_title}
              musicConfig={effectiveMusicConfig}
              mode={effectiveMusicConfig.mode}
              theme={theme}
              onToggle={toggleMusic}
              hidden={isTypingOrKeyboardOpen}
              position={
                layoutVariant === 'love-letter-toast' ||
                  layoutVariant === 'vintage-collage' ||
                  layoutVariant === 'crimson-double-happiness'
                  ? 'top-right'
                  : 'bottom-right'
              }
            />
          )}
        </div>
        </WeddingVideoContext.Provider>
      </AnimationProfileProvider>
    </WeddingThemeCssVarsProvider>
  );
}
