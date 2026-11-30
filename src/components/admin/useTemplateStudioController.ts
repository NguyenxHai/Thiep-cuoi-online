'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  checkTemplateSlugApi,
  fetchStorePricingPackagesApi,
  type MobileQrModalState,
  type SlugCheckState,
} from '@/components/admin/studio-api';
import {
  buildEditorSnapshotKey,
  getCompleteSortableOrder,
  isNonEmptyAiConfig,
  STUDIO_DEFAULT_AI_CONFIG,
  toTemplateSlug,
} from '@/components/admin/studio-constants';
import { useStudioActions } from '@/components/admin/useStudioActions';
import { useStudioPreviewSync } from '@/components/admin/useStudioPreviewSync';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import {
  type AiDynamicTemplateConfig,
  type AmbientEffect,
  type AnimationProfile,
  type FontPairId,
  type OptionalSectionBlock,
  type SectionBlockId,
  type SemanticColorTokens,
} from '@/types/ai-template.types';
import type { MusicConfig } from '@/types/music.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import { evaluateStudioLiveContrast } from '@/utils/color-contrast';

interface UseTemplateStudioControllerParams {
  initialTemplate: TemplateRecord | null;
  referencedWeddingCount: number;
}

/**
 * Hook quản lý toàn bộ state và điều phối các tác vụ của Xưởng thiết kế mẫu.
 */
export function useTemplateStudioController({
  initialTemplate,
  referencedWeddingCount,
}: UseTemplateStudioControllerParams) {
  const router = useRouter();

  const isFromPublishedOrReferenced = Boolean(
    initialTemplate &&
      (initialTemplate.status === 'published' ||
        initialTemplate.status === 'archived' ||
        referencedWeddingCount > 0),
  );

  const initialAiConfig = useMemo<AiDynamicTemplateConfig>(() => {
    if (initialTemplate && isNonEmptyAiConfig(initialTemplate.config)) {
      return initialTemplate.config;
    }
    if (initialTemplate?.default_config?.musicConfig) {
      return {
        ...STUDIO_DEFAULT_AI_CONFIG,
        musicConfig: initialTemplate.default_config.musicConfig,
      };
    }
    return STUDIO_DEFAULT_AI_CONFIG;
  }, [initialTemplate]);

  const initialName = initialTemplate
    ? isFromPublishedOrReferenced
      ? `${initialTemplate.name} (Phiên bản mới)`
      : initialTemplate.name
    : '';
  const initialSlug = initialTemplate
    ? isFromPublishedOrReferenced
      ? `${initialTemplate.slug}-ban-moi`
      : initialTemplate.slug
    : '';
  const initialThumb = initialTemplate?.thumbnail_url || '/assets/weddings/phuong-huan/cover.svg';
  const initialBgPath =
    initialTemplate?.background_path || initialAiConfig.backgroundLayers?.coverLayerPath || '';

  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [description, setDescription] = useState(initialTemplate?.description ?? '');
  const [styleCategory, setStyleCategory] = useState<TemplateStyleCategory>(
    initialTemplate?.style_category ?? 'modern',
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initialThumb);
  const [backgroundPath, setBackgroundPath] = useState(initialBgPath);
  const [backgroundPreviewUrl, setBackgroundPreviewUrl] = useState<string | null>(null);

  // Tùy chọn gọi tạo cấu hình tự động
  const [stylePrompt, setStylePrompt] = useState('');
  const [preferredFontPair, setPreferredFontPair] = useState<FontPairId | 'auto'>('auto');
  const [preferredAnimation, setPreferredAnimation] = useState<AnimationProfile | 'auto'>('auto');
  const [preferredAmbient, setPreferredAmbient] = useState<AmbientEffect | 'auto'>('auto');
  const [sectionDensity, setSectionDensity] = useState<'compact' | 'standard' | 'full'>('standard');

  const [aiConfig, setAiConfig] = useState<AiDynamicTemplateConfig>(initialAiConfig);
  const [hasUserPickedMusicManually, setHasUserPickedMusicManually] = useState<boolean>(() =>
    Boolean(initialAiConfig.musicConfig?.url),
  );
  const [bypassSplash, setBypassSplash] = useState(true);
  const [svgEnabled, setSvgEnabled] = useState(Boolean(initialAiConfig.decorativeSvg));
  const [fullSyncNonce, setFullSyncNonce] = useState(0);
  const [hasActiveStudioConfig, setHasActiveStudioConfig] = useState(Boolean(initialTemplate));
  const [lastAiGeneratedConfigKey, setLastAiGeneratedConfigKey] = useState<string>(() =>
    JSON.stringify(initialAiConfig),
  );
  const [persistedBgPath, setPersistedBgPath] = useState<string | null>(
    initialTemplate?.background_path ?? null,
  );
  const [savedSnapshotKey, setSavedSnapshotKey] = useState<string>(() =>
    buildEditorSnapshotKey({
      name: initialName,
      slug: initialSlug,
      description: initialTemplate?.description ?? '',
      styleCategory: initialTemplate?.style_category ?? 'modern',
      thumbnailUrl: initialThumb,
      backgroundPath: initialBgPath,
      aiConfig: initialAiConfig,
      svgEnabled: Boolean(initialAiConfig.decorativeSvg),
    }),
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [aiElapsedSeconds, setAiElapsedSeconds] = useState(0);
  const [confirmAiOverwriteOpen, setConfirmAiOverwriteOpen] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [draggedBlockId, setDraggedBlockId] = useState<SectionBlockId | null>(null);
  const [dragOverBlockId, setDragOverBlockId] = useState<SectionBlockId | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [contrastWarnings, setContrastWarnings] = useState<string[]>([]);

  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(
    initialTemplate?.id ?? null,
  );
  const [activeTemplateStatus, setActiveTemplateStatus] = useState<
    TemplateRecord['status'] | null
  >(initialTemplate?.status ?? null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(initialTemplate));
  const [slugCheckState, setSlugCheckState] = useState<SlugCheckState>({
    status: 'idle',
    message: null,
  });

  const [pricingPackages, setPricingPackages] = useState<PricingPackageSpec[]>([]);
  const [isLoadingPricing, setIsLoadingPricing] = useState(true);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [selectedPricingCode, setSelectedPricingCode] =
    useState<PricingPackageSpec['code']>('basic');

  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [mobileQrModal, setMobileQrModal] = useState<MobileQrModalState | null>(null);
  const [copiedPreviewUrl, setCopiedPreviewUrl] = useState(false);

  const isPublishedWithWeddings = Boolean(
    activeTemplateStatus === 'published' && referencedWeddingCount > 0,
  );

  const loadPricingPackagesFromStore = useCallback(async () => {
    setIsLoadingPricing(true);
    setPricingError(null);
    try {
      const result = await fetchStorePricingPackagesApi();
      if (!result.ok || !result.pricingPackages) {
        setPricingError(result.error || 'Chưa tải được bảng giá chuẩn từ hệ thống.');
        return;
      }
      setPricingPackages(result.pricingPackages);
    } catch {
      setPricingError('Lỗi kết nối khi đồng bộ bảng giá cửa hàng.');
    } finally {
      setIsLoadingPricing(false);
    }
  }, []);

  useEffect(() => {
    void loadPricingPackagesFromStore();
  }, [loadPricingPackagesFromStore]);

  useEffect(() => {
    const trimmed = slug.trim();
    if (!trimmed) {
      setSlugCheckState({ status: 'idle', message: null });
      return undefined;
    }
    const excludeIdForCheck =
      activeTemplateId && !isPublishedWithWeddings ? activeTemplateId : '';

    setSlugCheckState({
      status: 'checking',
      message: 'Đang kiểm tra tính duy nhất của mã đường dẫn...',
    });

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await checkTemplateSlugApi({
          slug: trimmed,
          excludeId: excludeIdForCheck,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setSlugCheckState(result);
      } catch {
        if (!controller.signal.aborted) setSlugCheckState({ status: 'idle', message: null });
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [slug, activeTemplateId, isPublishedWithWeddings]);

  const currentSnapshotKey = useMemo(
    () =>
      buildEditorSnapshotKey({
        name,
        slug,
        description,
        styleCategory,
        thumbnailUrl,
        backgroundPath,
        aiConfig,
        svgEnabled,
      }),
    [name, slug, description, styleCategory, thumbnailUrl, backgroundPath, aiConfig, svgEnabled],
  );

  const isDirty = currentSnapshotKey !== savedSnapshotKey;
  const liveContrastItems = useMemo(
    () => evaluateStudioLiveContrast(aiConfig.tokens),
    [aiConfig.tokens],
  );
  const hasLowContrast = liveContrastItems.some((item) => !item.passed);
  const hasCustomOrExistingConfig =
    hasActiveStudioConfig &&
    (Boolean(initialTemplate) || JSON.stringify(aiConfig) !== lastAiGeneratedConfigKey);

  useEffect(() => {
    if (!isGenerating) {
      setAiElapsedSeconds(0);
      return undefined;
    }
    const timer = window.setInterval(() => setAiElapsedSeconds((prev) => prev + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const previewSync = useStudioPreviewSync({
    aiConfig,
    styleCategory,
    backgroundPath,
    backgroundPreviewUrl,
    name,
    bypassSplash,
    svgEnabled,
    fullSyncNonce,
    isDirty,
  });

  const actions = useStudioActions({
    initialTemplate,
    referencedWeddingCount,
    name,
    setName,
    slug,
    setSlug,
    description,
    setDescription,
    styleCategory,
    thumbnailUrl,
    setThumbnailUrl,
    backgroundPath,
    setBackgroundPath,
    stylePrompt,
    preferredFontPair,
    preferredAnimation,
    preferredAmbient,
    sectionDensity,
    aiConfig,
    setAiConfig,
    svgEnabled,
    setSvgEnabled,
    activeTemplateId,
    setActiveTemplateId,
    activeTemplateStatus,
    setActiveTemplateStatus,
    slugCheckState,
    hasCustomOrExistingConfig,
    hasUserPickedMusicManually,
    hasLowContrast,
    liveContrastItems,
    currentSnapshotKey,
    setPersistedBgPath,
    setSavedSnapshotKey,
    setHasActiveStudioConfig,
    setLastAiGeneratedConfigKey,
    setFullSyncNonce,
    setIsGenerating,
    setConfirmAiOverwriteOpen,
    setIsSaving,
    setNotice,
    setErrorMsg,
    setContrastWarnings,
    setIsGeneratingQr,
    setMobileQrModal,
    setCopiedPreviewUrl,
  });

  function handleVisualTokenChange(patch: Partial<SemanticColorTokens>) {
    const nextTokens: SemanticColorTokens = { ...aiConfig.tokens, ...patch };
    setAiConfig((prev) => ({ ...prev, tokens: nextTokens }));
    previewSync.scheduleVisualVarsPatch({ tokens: nextTokens });
  }

  function handleToggleSvgEnabled(nextSvgEnabled: boolean) {
    setSvgEnabled(nextSvgEnabled);
    previewSync.scheduleVisualVarsPatch({ svgEnabled: nextSvgEnabled });
  }

  function handleChangeMusicConfig(nextMusicConfig: MusicConfig) {
    setHasUserPickedMusicManually(true);
    setAiConfig((prev) => {
      const hasMusic = nextMusicConfig.mode !== 'none' && Boolean(nextMusicConfig.url);
      const nextOptional = hasMusic
        ? prev.optionalSections.includes('music')
          ? prev.optionalSections
          : [...prev.optionalSections, 'music' as const]
        : prev.optionalSections.filter((id) => id !== 'music');
      return {
        ...prev,
        musicConfig: nextMusicConfig,
        optionalSections: nextOptional,
      };
    });
  }

  function handlePreviewPlayMusic() {
    previewSync.postToPreview({ type: 'STUDIO_PAUSE_AUDIO' });
  }

  function handleToggleBypassSplash(nextBypassSplash: boolean) {
    setBypassSplash(nextBypassSplash);
    if (previewSync.isIframeReady) {
      previewSync.postToPreview({ type: 'SET_PREVIEW_FLAGS', bypassSplash: nextBypassSplash });
    }
  }

  function handleToggleOptionalBlock(blockId: OptionalSectionBlock) {
    setAiConfig((prev) => {
      const exists = prev.optionalSections.includes(blockId);
      const nextOptional = exists
        ? prev.optionalSections.filter((item) => item !== blockId)
        : [...prev.optionalSections, blockId];
      const nextOrder = [...prev.sectionOrder];
      if (!exists && blockId !== 'envelope' && blockId !== 'music' && !nextOrder.includes(blockId)) {
        const thankYouIdx = nextOrder.indexOf('thankyou');
        if (thankYouIdx >= 0) nextOrder.splice(thankYouIdx, 0, blockId);
        else nextOrder.push(blockId);
      }
      return { ...prev, optionalSections: nextOptional, sectionOrder: nextOrder };
    });
  }

  function handleReorderBlock(fromIdx: number, toIdx: number) {
    setAiConfig((prev) => {
      const completeOrder = getCompleteSortableOrder(prev.sectionOrder);
      if (fromIdx < 0 || toIdx < 0 || toIdx >= completeOrder.length) return prev;
      const reordered = [...completeOrder];
      const [moved] = reordered.splice(fromIdx, 1);
      reordered.splice(toIdx, 0, moved!);
      const preservedFixed = prev.sectionOrder.filter((id) => id === 'envelope' || id === 'music');
      return { ...prev, sectionOrder: [...preservedFixed, ...reordered] };
    });
  }

  return {
    router,
    isFromPublishedOrReferenced,
    isPublishedWithWeddings,
    name,
    slug,
    description,
    setDescription,
    styleCategory,
    setStyleCategory,
    thumbnailUrl,
    setThumbnailUrl,
    backgroundPath,
    setBackgroundPath,
    backgroundPreviewUrl,
    setBackgroundPreviewUrl,
    stylePrompt,
    setStylePrompt,
    preferredFontPair,
    setPreferredFontPair,
    preferredAnimation,
    setPreferredAnimation,
    preferredAmbient,
    setPreferredAmbient,
    sectionDensity,
    setSectionDensity,
    aiConfig,
    setAiConfig,
    bypassSplash,
    svgEnabled,
    hasActiveStudioConfig,
    setHasActiveStudioConfig,
    persistedBgPath,
    isGenerating,
    aiElapsedSeconds,
    confirmAiOverwriteOpen,
    setConfirmAiOverwriteOpen,
    confirmLeaveOpen,
    setConfirmLeaveOpen,
    draggedBlockId,
    setDraggedBlockId,
    dragOverBlockId,
    setDragOverBlockId,
    isSaving,
    notice,
    errorMsg,
    contrastWarnings,
    activeTemplateId,
    activeTemplateStatus,
    slugCheckState,
    pricingPackages,
    isLoadingPricing,
    pricingError,
    selectedPricingCode,
    setSelectedPricingCode,
    isGeneratingQr,
    mobileQrModal,
    setMobileQrModal,
    copiedPreviewUrl,
    setCopiedPreviewUrl,
    isDirty,
    liveContrastItems,
    hasLowContrast,
    hasCustomOrExistingConfig,
    previewSync,
    loadPricingPackagesFromStore,
    handleVisualTokenChange,
    handleToggleSvgEnabled,
    handleChangeMusicConfig,
    handlePreviewPlayMusic,
    handleToggleBypassSplash,
    handleNameChange: (nextName: string) => {
      setName(nextName);
      if (!slugManuallyEdited && !activeTemplateId) setSlug(toTemplateSlug(nextName));
    },
    handleSlugChange: (nextSlug: string) => {
      setSlugManuallyEdited(true);
      setSlug(nextSlug);
    },
    handleToggleOptionalBlock,
    handleMoveSortableBlock: (blockId: SectionBlockId, direction: -1 | 1) => {
      const completeOrder = getCompleteSortableOrder(aiConfig.sectionOrder);
      const idx = completeOrder.indexOf(blockId);
      handleReorderBlock(idx, idx + direction);
    },
    handleDropSortableBlock: (sourceBlockId: SectionBlockId, targetBlockId: SectionBlockId) => {
      if (sourceBlockId === targetBlockId) return;
      const completeOrder = getCompleteSortableOrder(aiConfig.sectionOrder);
      handleReorderBlock(
        completeOrder.indexOf(sourceBlockId),
        completeOrder.indexOf(targetBlockId),
      );
    },
    ...actions,
    confirmLeaveWithoutSaving: () => {
      setSavedSnapshotKey(currentSnapshotKey);
      setConfirmLeaveOpen(false);
      router.push('/admin');
    },
  };
}
