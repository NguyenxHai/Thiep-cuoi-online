'use client';

import { useEffect, useRef, useState } from 'react';
import { buildSemanticTokenCssVars } from '@/components/wedding/theme-css-vars';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import { DynamicStudioTemplate } from '@/templates/DynamicStudioTemplate';
import type {
  AiDynamicTemplateConfig,
  SemanticColorTokens,
} from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

export type StudioPreviewMessage =
  | {
    type: 'PATCH_VISUAL_VARS';
    tokens?: SemanticColorTokens;
    svgEnabled?: boolean;
  }
  | {
    type: 'SYNC_FULL_CONFIG';
    config: AiDynamicTemplateConfig;
    styleCategory?: TemplateStyleCategory;
    backgroundPath?: string | null;
    backgroundPreviewUrl?: string | null;
    templateName?: string;
    bypassSplash?: boolean;
    svgEnabled?: boolean;
  }
  | {
    type: 'SET_PREVIEW_FLAGS';
    bypassSplash: boolean;
  }
  | {
    type: 'REPLAY_ANIMATIONS';
  }
  | {
    type: 'PING_PREVIEW';
  }
  | {
    type: 'STUDIO_PAUSE_AUDIO';
  };

export type StudioPreviewSyncMessage = Extract<
  StudioPreviewMessage,
  { type: 'SYNC_FULL_CONFIG' }
>;

interface StudioPreviewFrameClientProps {
  initialPayload: RenderedWeddingPayload;
}

function buildUpdatedPreviewPayload(
  basePayload: RenderedWeddingPayload,
  msg: StudioPreviewSyncMessage,
): RenderedWeddingPayload {
  const nextConfig = msg.config;
  const effectiveCoverPath =
    msg.backgroundPath?.trim() || nextConfig.backgroundLayers?.coverLayerPath || null;

  const resolvedMainBgUrl =
    msg.backgroundPreviewUrl ||
    resolveTemplateAssetPublicUrl(effectiveCoverPath) ||
    null;

  const effectiveSvg =
    msg.svgEnabled === false ? null : (nextConfig.decorativeSvg ?? null);

  const musicConfig = nextConfig.musicConfig;
  const nextWedding = musicConfig
    ? {
        ...basePayload.wedding,
        music_url: musicConfig.url,
        music_title: musicConfig.title || null,
        custom_config: {
          ...basePayload.wedding.custom_config,
          music_config: musicConfig,
          show_music: musicConfig.mode !== 'none' && Boolean(musicConfig.url),
        },
      }
    : basePayload.wedding;

  const nextSections = musicConfig
    ? {
        ...basePayload.sections,
        music:
          musicConfig.mode !== 'none' &&
          Boolean(musicConfig.url) &&
          nextConfig.optionalSections.includes('music'),
      }
    : basePayload.sections;

  return {
    ...basePayload,
    wedding: nextWedding,
    sections: nextSections,
    music_config: musicConfig ?? basePayload.music_config,
    template: {
      ...basePayload.template,
      name: msg.templateName?.trim() || basePayload.template.name,
      style_category: msg.styleCategory ?? basePayload.template.style_category,
      render_mode: 'ai_dynamic',
      background_path: effectiveCoverPath,
      config: nextConfig,
    },
    theme: {
      ...basePayload.theme,
      primary_color: nextConfig.tokens.accent,
      secondary_color: nextConfig.tokens.bgSurface,
      background_color: nextConfig.tokens.bgPrimary,
      text_color: nextConfig.tokens.textPrimary,
      heading_font: nextConfig.fontPair,
      body_font: nextConfig.fontPair,
    },
    ai_config: nextConfig,
    // Giữ nguyên SVG sạch từ config để công tắc bật/tắt qua --t-svg-display hoạt động tức thì 60fps
    ai_sanitized_svg: nextConfig.decorativeSvg ?? null,
    resolved_background_assets: {
      mainBackgroundUrl: resolvedMainBgUrl,
      coverLayerUrl: resolvedMainBgUrl,
      patternLayerUrl: basePayload.resolved_background_assets?.patternLayerUrl ?? null,
      frameLayerUrl: basePayload.resolved_background_assets?.frameLayerUrl ?? null,
      patternRepeat: nextConfig.backgroundLayers?.patternRepeat ?? 'cover',
    },
  };
}

function applyVisualVarsToDom(
  wrapperEl: HTMLElement | null,
  patch: { tokens?: SemanticColorTokens; svgEnabled?: boolean },
) {
  if (!wrapperEl) {
    return;
  }
  const themeRootEl =
    wrapperEl.querySelector<HTMLElement>('[data-wedding-theme-root="true"]') ?? wrapperEl;
  if (patch.tokens) {
    const cssVars = buildSemanticTokenCssVars(patch.tokens);
    for (const [key, value] of Object.entries(cssVars)) {
      themeRootEl.style.setProperty(key, value);
    }
  }
  if (typeof patch.svgEnabled === 'boolean') {
    themeRootEl.style.setProperty('--t-svg-display', patch.svgEnabled ? 'block' : 'none');
  }
}

/**
 * Khung xem trước thiệp chạy trong tuyến trắng trơn /admin/studio/preview.
 * Chấp nhận thông điệp đồng bộ cấu hình trực tiếp chỉ từ cùng nguồn gốc tên miền (SAMEORIGIN).
 */
export function StudioPreviewFrameClient({ initialPayload }: StudioPreviewFrameClientProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestPatchedTokensRef = useRef<SemanticColorTokens | null>(null);
  const latestPatchedSvgEnabledRef = useRef<boolean | null>(null);

  const [payload, setPayload] = useState<RenderedWeddingPayload>(initialPayload);
  // Mặc định bỏ qua màn hình chờ mở phong bì trong Xưởng để chỉnh nhanh các khối bên dưới
  const [bypassSplash, setBypassSplash] = useState(true);
  const [renderKey, setRenderKey] = useState(0);

  useEffect(() => {
    latestPatchedTokensRef.current = null;
    latestPatchedSvgEnabledRef.current = null;
    setPayload(initialPayload);
  }, [initialPayload]);

  // Bảo toàn màu sắc/độ mờ đã kéo trực tiếp nếu người dùng bấm phát lại hiệu ứng hoặc bật lại màn hình chờ
  function flushPatchedTokensIntoPayload() {
    const pendingTokens = latestPatchedTokensRef.current;
    if (!pendingTokens) {
      return;
    }
    latestPatchedTokensRef.current = null;
    setPayload((prev) => {
      if (!prev.ai_config) {
        return prev;
      }
      const mergedConfig: AiDynamicTemplateConfig = {
        ...prev.ai_config,
        tokens: pendingTokens,
      };
      return {
        ...prev,
        template: {
          ...prev.template,
          config: mergedConfig,
        },
        theme: {
          ...prev.theme,
          primary_color: pendingTokens.accent,
          secondary_color: pendingTokens.bgSurface,
          background_color: pendingTokens.bgPrimary,
          text_color: pendingTokens.textPrimary,
        },
        ai_config: mergedConfig,
      };
    });
  }

  useEffect(() => {
    if (typeof latestPatchedSvgEnabledRef.current === 'boolean') {
      applyVisualVarsToDom(containerRef.current, {
        svgEnabled: latestPatchedSvgEnabledRef.current,
      });
    }
  }, [renderKey, payload, bypassSplash]);

  useEffect(() => {
    let rafId: number | null = null;

    function replayAnimationsFromTop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      flushPatchedTokensIntoPayload();
      window.scrollTo({ top: 0, behavior: 'auto' });
      rafId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setRenderKey((prev) => prev + 1);
      });
    }

    function handleMessage(event: MessageEvent<unknown>) {
      if (event.origin !== window.location.origin) {
        return;
      }

      const data = event.data as Partial<StudioPreviewMessage> | null;
      if (!data || typeof data !== 'object' || !data.type) {
        return;
      }

      switch (data.type) {
        case 'PING_PREVIEW': {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: 'PREVIEW_READY' }, window.location.origin);
          }
          break;
        }

        case 'PATCH_VISUAL_VARS': {
          if (data.tokens) {
            latestPatchedTokensRef.current = data.tokens;
          }
          if (typeof data.svgEnabled === 'boolean') {
            latestPatchedSvgEnabledRef.current = data.svgEnabled;
          }
          applyVisualVarsToDom(containerRef.current, {
            tokens: data.tokens,
            svgEnabled: data.svgEnabled,
          });
          break;
        }

        case 'SYNC_FULL_CONFIG': {
          if (!data.config) {
            return;
          }
          latestPatchedTokensRef.current = null;
          latestPatchedSvgEnabledRef.current =
            typeof data.svgEnabled === 'boolean' ? data.svgEnabled : null;
          if (typeof data.bypassSplash === 'boolean') {
            setBypassSplash(data.bypassSplash);
          }
          setPayload((prev) => buildUpdatedPreviewPayload(prev, data as StudioPreviewSyncMessage));
          applyVisualVarsToDom(containerRef.current, {
            svgEnabled: data.svgEnabled,
          });
          break;
        }

        case 'SET_PREVIEW_FLAGS': {
          if (typeof data.bypassSplash !== 'boolean') {
            return;
          }
          const nextBypassSplash = data.bypassSplash;
          setBypassSplash(nextBypassSplash);
          if (!nextBypassSplash) {
            replayAnimationsFromTop();
          }
          break;
        }

        case 'REPLAY_ANIMATIONS': {
          replayAnimationsFromTop();
          break;
        }
      }
    }

    window.addEventListener('message', handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'PREVIEW_READY' }, window.location.origin);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen w-full">
      <DynamicStudioTemplate
        key={renderKey}
        payload={payload}
        guestName="Anh Tuấn"
        preferredSide={null}
        bypassSplash={bypassSplash}
        isStudioPreview={true}
      />
    </div>
  );
}
