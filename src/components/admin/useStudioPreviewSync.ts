'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  StudioPreviewMessage,
  StudioPreviewSyncMessage,
} from '@/components/admin/StudioPreviewFrameClient';
import type { AiDynamicTemplateConfig, SemanticColorTokens } from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';

interface UseStudioPreviewSyncParams {
  aiConfig: AiDynamicTemplateConfig;
  styleCategory: TemplateStyleCategory;
  backgroundPath: string;
  backgroundPreviewUrl: string | null;
  name: string;
  bypassSplash: boolean;
  svgEnabled: boolean;
  fullSyncNonce: number;
  isDirty: boolean;
}

/**
 * Điều phối đồng bộ cấu hình trực tiếp giữa Xưởng thiết kế và khung xem trước cùng nguồn gốc.
 */
export function useStudioPreviewSync({
  aiConfig,
  styleCategory,
  backgroundPath,
  backgroundPreviewUrl,
  name,
  bypassSplash,
  svgEnabled,
  fullSyncNonce,
  isDirty,
}: UseStudioPreviewSyncParams) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isIframeReady, setIsIframeReady] = useState(false);

  const pendingVisualPatchRef = useRef<{
    tokens?: SemanticColorTokens;
    svgEnabled?: boolean;
  } | null>(null);
  const patchRafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isDirty) {
      return undefined;
    }
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    return () => {
      if (patchRafIdRef.current !== null) {
        window.cancelAnimationFrame(patchRafIdRef.current);
      }
    };
  }, []);

  const latestFullSyncSnapshotRef = useRef<{
    config: AiDynamicTemplateConfig;
    styleCategory: TemplateStyleCategory;
    backgroundPath: string | null;
    backgroundPreviewUrl: string | null;
    templateName: string | undefined;
    bypassSplash: boolean;
    svgEnabled: boolean;
  }>({
    config: aiConfig,
    styleCategory,
    backgroundPath: backgroundPath || null,
    backgroundPreviewUrl,
    templateName: name || undefined,
    bypassSplash,
    svgEnabled,
  });

  latestFullSyncSnapshotRef.current = {
    config: aiConfig,
    styleCategory,
    backgroundPath: backgroundPath || null,
    backgroundPreviewUrl,
    templateName: name || undefined,
    bypassSplash,
    svgEnabled,
  };

  // Không đưa tokens và svgEnabled vào khóa đồng bộ toàn phần để màu sắc, độ mờ lớp phủ và bật/tắt họa tiết
  // đi qua luồng PATCH_VISUAL_VARS với requestAnimationFrame mượt ở 60fps.
  const fullSyncStructureKey = useMemo(
    () =>
      JSON.stringify({
        fontPair: aiConfig.fontPair,
        animationProfile: aiConfig.animationProfile,
        ambientEffect: aiConfig.ambientEffect,
        layoutVariants: aiConfig.layoutVariants,
        requiredSections: aiConfig.requiredSections,
        optionalSections: aiConfig.optionalSections,
        sectionOrder: aiConfig.sectionOrder,
        backgroundLayers: aiConfig.backgroundLayers,
        decorativeSvg: aiConfig.decorativeSvg,
        suggestedMoodTag: aiConfig.suggestedMoodTag,
        musicConfig: aiConfig.musicConfig,
        styleCopy: aiConfig.styleCopy,
        styleCategory,
        backgroundPath,
        backgroundPreviewUrl,
        name,
        fullSyncNonce,
      }),
    [
      aiConfig.fontPair,
      aiConfig.animationProfile,
      aiConfig.ambientEffect,
      aiConfig.layoutVariants,
      aiConfig.requiredSections,
      aiConfig.optionalSections,
      aiConfig.sectionOrder,
      aiConfig.backgroundLayers,
      aiConfig.decorativeSvg,
      aiConfig.suggestedMoodTag,
      aiConfig.musicConfig,
      aiConfig.styleCopy,
      styleCategory,
      backgroundPath,
      backgroundPreviewUrl,
      name,
      fullSyncNonce,
    ],
  );

  const postToPreview = useCallback((message: StudioPreviewMessage) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) {
      return;
    }
    win.postMessage(message, window.location.origin);
  }, []);

  const scheduleVisualVarsPatch = useCallback(
    (patch: { tokens?: SemanticColorTokens; svgEnabled?: boolean }) => {
      pendingVisualPatchRef.current = {
        ...pendingVisualPatchRef.current,
        ...patch,
      };
      if (!isIframeReady || patchRafIdRef.current !== null) {
        return;
      }
      patchRafIdRef.current = window.requestAnimationFrame(() => {
        patchRafIdRef.current = null;
        const nextPatch = pendingVisualPatchRef.current;
        pendingVisualPatchRef.current = null;
        if (nextPatch) {
          postToPreview({
            type: 'PATCH_VISUAL_VARS',
            tokens: nextPatch.tokens,
            svgEnabled: nextPatch.svgEnabled,
          });
        }
      });
    },
    [isIframeReady, postToPreview],
  );

  const sendLatestFullConfig = useCallback(() => {
    const snap = latestFullSyncSnapshotRef.current;
    const msg: StudioPreviewSyncMessage = {
      type: 'SYNC_FULL_CONFIG',
      config: snap.config,
      styleCategory: snap.styleCategory,
      backgroundPath: snap.backgroundPath,
      backgroundPreviewUrl: snap.backgroundPreviewUrl,
      templateName: snap.templateName,
      bypassSplash: snap.bypassSplash,
      svgEnabled: snap.svgEnabled,
    };
    postToPreview(msg);
  }, [postToPreview]);

  useEffect(() => {
    function handleFrameReady(event: MessageEvent<unknown>) {
      if (event.origin !== window.location.origin) {
        return;
      }
      const data = event.data as { type?: string } | null;
      if (data?.type === 'PREVIEW_READY') {
        setIsIframeReady((alreadyReady) => {
          if (alreadyReady) {
            sendLatestFullConfig();
          }
          return true;
        });
      }
    }
    window.addEventListener('message', handleFrameReady);
    return () => window.removeEventListener('message', handleFrameReady);
  }, [sendLatestFullConfig]);

  useEffect(() => {
    if (isIframeReady) {
      sendLatestFullConfig();
    }
  }, [isIframeReady, fullSyncStructureKey, sendLatestFullConfig]);

  return {
    iframeRef,
    isIframeReady,
    postToPreview,
    scheduleVisualVarsPatch,
  };
}
