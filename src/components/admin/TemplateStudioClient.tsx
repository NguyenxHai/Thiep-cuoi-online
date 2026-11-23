'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TemplateBackgroundUploaderField } from '@/components/shared/TemplateBackgroundUploaderField';
import { StudioPhonePreviewPane } from '@/components/admin/StudioPhonePreviewPane';
import type {
  StudioPreviewMessage,
  StudioPreviewSyncMessage,
} from '@/components/admin/StudioPreviewFrameClient';
import { evaluateStudioLiveContrast } from '@/utils/color-contrast';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import {
  AI_TEMPLATE_SCHEMA_VERSION,
  ALBUM_VARIANTS,
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  EVENT_VARIANTS,
  FAMILY_VARIANTS,
  FONT_PAIR_IDS,
  FONT_PAIR_SPECS,
  HERO_VARIANTS,
  MAX_SEMANTIC_OVERLAY_OPACITY,
  OPTIONAL_SECTION_BLOCKS,
  REQUIRED_SECTION_BLOCKS,
  type AiDynamicTemplateConfig,
  type AlbumVariant,
  type AmbientEffect,
  type AnimationProfile,
  type EventVariant,
  type FamilyVariant,
  type FontPairId,
  type HeroVariant,
  type HexColor,
  type OptionalSectionBlock,
  type SectionBlockId,
  type SemanticColorTokens,
} from '@/types/ai-template.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';

function toTemplateSlug(rawText: string): string {
  return rawText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

interface TemplateStudioClientProps {
  initialTemplate: TemplateRecord | null;
  referencedWeddingCount: number;
  requestedTemplateId?: string | null;
}

const STUDIO_DEFAULT_AI_CONFIG: AiDynamicTemplateConfig = {
  schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
  fontPair: 'playfair-be-vietnam',
  animationProfile: 'editorial-slide',
  ambientEffect: 'none',
  tokens: {
    bgPrimary: '#FAF6F2',
    bgSurface: '#FFFFFF',
    textPrimary: '#2D2426',
    textMuted: '#6A5C5F',
    accent: '#8C3B4A',
    accentText: '#FFFFFF',
    overlayOpacity: 0.35,
  },
  layoutVariants: {
    heroVariant: 'centered-crest',
    albumVariant: 'masonry-grid',
    familyVariant: 'side-by-side',
    eventVariant: 'timeline-cards',
  },
  requiredSections: [...REQUIRED_SECTION_BLOCKS],
  optionalSections: ['envelope', 'countdown', 'calendar', 'family', 'album', 'music', 'map', 'thankyou'],
  sectionOrder: [
    'envelope',
    'hero',
    'countdown',
    'family',
    'events',
    'calendar',
    'album',
    'map',
    'rsvp',
    'giftbox',
    'music',
    'thankyou',
  ],
  backgroundLayers: {
    coverLayerPath: null,
    patternLayerPath: null,
    frameLayerPath: null,
    patternRepeat: 'cover',
  },
  decorativeSvg: null,
  styleCopy: {
    openingEyebrow: 'Trân Trọng Báo Tin Lễ Thành Hôn',
    openingSubtitle: 'Hạnh phúc lớn nhất là được đón tiếp người thương trong ngày trọng đại.',
    invitationHeadline: 'Trân Trọng Kính Mời',
    eventsSectionTitle: 'Thời Gian & Địa Điểm Tổ Chức',
    familySectionTitle: 'Thông Tin Hai Gia Đình',
    albumSectionTitle: 'Khoảnh Khắc Hạnh Phúc',
    rsvpSectionTitle: 'Xác Nhận Tham Dự & Gửi Lời Chúc',
    giftSectionTitle: 'Hộp Mừng Cưới',
    thankYouNote: 'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.',
  },
};

const ANIMATION_LABELS: Record<AnimationProfile, string> = {
  'gentle-fade': 'Trượt mờ nhẹ nhàng',
  'editorial-slide': 'Trượt chậm sang trọng',
  'romantic-scale': 'Phóng nhẹ lãng mạn',
  'festive-stagger': 'Bật nảy trẻ trung',
  'minimal-still': 'Dứt khoát tối giản',
};

const AMBIENT_LABELS: Record<AmbientEffect, string> = {
  none: 'Không hiệu ứng nền',
  'floating-petals': 'Cánh hoa bay nhẹ',
  'soft-sparkles': 'Ánh nhũ lấp lánh',
  'floating-hearts': 'Trái tim bay dịu',
  'warm-dust': 'Hạt nắng ấm áp',
};

const HERO_VARIANT_LABELS: Record<HeroVariant, string> = {
  'centered-crest': 'Huy hiệu cân giữa cổ điển',
  'editorial-split': 'Chia cột hiện đại',
  'full-bleed-frame': 'Ảnh tràn khung nổi bật',
  'classic-arch': 'Khung vòm trang nhã',
};

const FAMILY_VARIANT_LABELS: Record<FamilyVariant, string> = {
  'side-by-side': 'Hai bên song song',
  'stacked-cards': 'Thẻ xếp dọc',
  'classic-columns': 'Cột đối xứng truyền thống',
};

const EVENT_VARIANT_LABELS: Record<EventVariant, string> = {
  'timeline-cards': 'Thẻ dòng thời gian',
  'dual-invitations': 'Hai tấm thiệp song hành',
  'minimal-rows': 'Dòng tối giản thanh lịch',
};

const ALBUM_VARIANT_LABELS: Record<AlbumVariant, string> = {
  'masonry-grid': 'Lưới nghệ thuật so le',
  'polaroid-cards': 'Khung ảnh Polaroid',
  'editorial-carousel': 'Trình diễn ngang',
  'clean-two-col': 'Lưới hai cột gọn gàng',
};

const SECTION_BLOCK_LABELS: Record<SectionBlockId, string> = {
  envelope: 'Màn hình chờ mở phong bì',
  hero: 'Phần mở đầu thiệp',
  countdown: 'Đồng hồ đếm ngược',
  family: 'Thông tin hai gia đình',
  love_story: 'Câu chuyện tình yêu',
  events: 'Thời gian & Địa điểm',
  calendar: 'Lịch đánh dấu ngày cưới',
  timeline: 'Lịch trình buổi lễ',
  dresscode: 'Quy định trang phục',
  album: 'Album ảnh cưới',
  map: 'Bản đồ chỉ đường',
  rsvp: 'Xác nhận tham dự & Lời chúc',
  giftbox: 'Hộp mừng cưới',
  music: 'Nút nhạc nền nổi',
  thankyou: 'Lời cảm ơn cuối thiệp',
};

const SORTABLE_SECTION_BLOCKS: SectionBlockId[] = [
  'hero',
  'countdown',
  'family',
  'love_story',
  'events',
  'calendar',
  'timeline',
  'dresscode',
  'album',
  'map',
  'rsvp',
  'giftbox',
  'thankyou',
];

function isNonEmptyAiConfig(config: unknown): config is AiDynamicTemplateConfig {
  return (
    config !== null &&
    typeof config === 'object' &&
    !Array.isArray(config) &&
    'fontPair' in config &&
    'tokens' in config
  );
}

function buildEditorSnapshotKey(params: {
  name: string;
  slug: string;
  description: string;
  styleCategory: TemplateStyleCategory;
  thumbnailUrl: string;
  backgroundPath: string;
  aiConfig: AiDynamicTemplateConfig;
  svgEnabled: boolean;
}): string {
  return JSON.stringify(params);
}

/**
 * Giao diện Xưởng thiết kế mẫu thiệp tại /admin/studio:
 * - Hỗ trợ tạo mẫu mới, nạp lại bản nháp (?id=<draft_id>) hoặc chế độ nhân bản từ mẫu đã xuất bản.
 * - Nhúng iframe /admin/studio/preview cùng nguồn gốc và đồng bộ cấu hình tức thời.
 */
export function TemplateStudioClient({
  initialTemplate,
  referencedWeddingCount,
  requestedTemplateId,
}: TemplateStudioClientProps) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isIframeReady, setIsIframeReady] = useState(false);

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
    return STUDIO_DEFAULT_AI_CONFIG;
  }, [initialTemplate]);

  const [name, setName] = useState(
    initialTemplate
      ? isFromPublishedOrReferenced
        ? `${initialTemplate.name} (Phiên bản mới)`
        : initialTemplate.name
      : '',
  );
  const [slug, setSlug] = useState(
    initialTemplate
      ? isFromPublishedOrReferenced
        ? `${initialTemplate.slug}-ban-moi`
        : initialTemplate.slug
      : '',
  );
  const [description, setDescription] = useState(initialTemplate?.description ?? '');
  const [styleCategory, setStyleCategory] = useState<TemplateStyleCategory>(
    initialTemplate?.style_category ?? 'modern',
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialTemplate?.thumbnail_url || '/assets/weddings/phuong-huan/cover.svg',
  );
  const [backgroundPath, setBackgroundPath] = useState(
    initialTemplate?.background_path || initialAiConfig.backgroundLayers?.coverLayerPath || '',
  );
  const [backgroundPreviewUrl, setBackgroundPreviewUrl] = useState<string | null>(null);

  // Tùy chọn gọi AI
  const [stylePrompt, setStylePrompt] = useState('');
  const [preferredFontPair, setPreferredFontPair] = useState<FontPairId | 'auto'>('auto');
  const [preferredAnimation, setPreferredAnimation] = useState<AnimationProfile | 'auto'>('auto');
  const [preferredAmbient, setPreferredAmbient] = useState<AmbientEffect | 'auto'>('auto');
  const [sectionDensity, setSectionDensity] = useState<'compact' | 'standard' | 'full'>('standard');

  const [aiConfig, setAiConfig] = useState<AiDynamicTemplateConfig>(initialAiConfig);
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
      name: initialTemplate
        ? isFromPublishedOrReferenced
          ? `${initialTemplate.name} (Phiên bản mới)`
          : initialTemplate.name
        : '',
      slug: initialTemplate
        ? isFromPublishedOrReferenced
          ? `${initialTemplate.slug}-ban-moi`
          : initialTemplate.slug
        : '',
      description: initialTemplate?.description ?? '',
      styleCategory: initialTemplate?.style_category ?? 'modern',
      thumbnailUrl: initialTemplate?.thumbnail_url || '/assets/weddings/phuong-huan/cover.svg',
      backgroundPath:
        initialTemplate?.background_path || initialAiConfig.backgroundLayers?.coverLayerPath || '',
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
  const [slugCheckState, setSlugCheckState] = useState<{
    status: 'idle' | 'checking' | 'available' | 'taken' | 'invalid';
    message: string | null;
  }>({ status: 'idle', message: null });

  const [pricingPackages, setPricingPackages] = useState<PricingPackageSpec[]>([]);
  const [isLoadingPricing, setIsLoadingPricing] = useState(true);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [selectedPricingCode, setSelectedPricingCode] = useState<'basic' | 'premium'>('basic');

  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [mobileQrModal, setMobileQrModal] = useState<{
    previewUrl: string;
    qrDataUrl: string;
    expiresAt: string;
    templateSlug: string;
  } | null>(null);
  const [copiedPreviewUrl, setCopiedPreviewUrl] = useState(false);

  const isPublishedWithWeddings = Boolean(
    activeTemplateStatus === 'published' && referencedWeddingCount > 0,
  );

  const loadPricingPackagesFromStore = useCallback(async () => {
    setIsLoadingPricing(true);
    setPricingError(null);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'GET',
        cache: 'no-store',
      });
      const body = (await res.json()) as {
        pricing_packages?: PricingPackageSpec[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(body.pricing_packages)) {
        setPricingError(body.error || 'Chưa tải được bảng giá chuẩn từ hệ thống.');
        return;
      }
      setPricingPackages(body.pricing_packages);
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
        const params = new URLSearchParams({
          check_slug: trimmed,
          ...(excludeIdForCheck ? { exclude_id: excludeIdForCheck } : {}),
        });
        const res = await fetch(`/api/admin/templates?${params.toString()}`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });
        const body = (await res.json()) as {
          available?: boolean;
          normalized_slug?: string;
          existing_template_name?: string;
          error?: string;
        };
        if (controller.signal.aborted) {
          return;
        }
        if (body.error && !body.available) {
          setSlugCheckState({ status: 'invalid', message: body.error });
          return;
        }
        if (body.available) {
          setSlugCheckState({
            status: 'available',
            message: `Mã đường dẫn "${body.normalized_slug}" hợp lệ và chưa bị trùng.`,
          });
        } else {
          setSlugCheckState({
            status: 'taken',
            message: body.existing_template_name
              ? `Mã "${body.normalized_slug}" đã được dùng cho mẫu "${body.existing_template_name}".`
              : `Mã "${body.normalized_slug}" đã tồn tại trong cửa hàng.`,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSlugCheckState({ status: 'idle', message: null });
        }
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [slug, activeTemplateId, isPublishedWithWeddings]);

  const pendingVisualPatchRef = useRef<{
    tokens?: SemanticColorTokens;
    svgEnabled?: boolean;
  } | null>(null);
  const patchRafIdRef = useRef<number | null>(null);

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
    if (!isGenerating) {
      setAiElapsedSeconds(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setAiElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    return () => {
      if (patchRafIdRef.current !== null) {
        window.cancelAnimationFrame(patchRafIdRef.current);
      }
    };
  }, []);

  const previewQueryUrl = initialTemplate
    ? `/admin/studio/preview?id=${encodeURIComponent(initialTemplate.id)}`
    : '/admin/studio/preview';

  const latestFullSyncSnapshotRef = useRef<{
    config: AiDynamicTemplateConfig;
    styleCategory: TemplateStyleCategory;
    backgroundPath: string | null;
    backgroundPreviewUrl: string | null;
    templateName: string | undefined;
    bypassSplash: boolean;
    svgEnabled: boolean;
  }>({
    config: initialAiConfig,
    styleCategory,
    backgroundPath: backgroundPath || null,
    backgroundPreviewUrl,
    templateName: name || undefined,
    bypassSplash: true,
    svgEnabled: Boolean(initialAiConfig.decorativeSvg),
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

  function handleVisualTokenChange(patch: Partial<SemanticColorTokens>) {
    const nextTokens: SemanticColorTokens = {
      ...aiConfig.tokens,
      ...patch,
    };
    setAiConfig((prev) => ({
      ...prev,
      tokens: nextTokens,
    }));
    scheduleVisualVarsPatch({ tokens: nextTokens });
  }

  function handleToggleSvgEnabled(nextSvgEnabled: boolean) {
    setSvgEnabled(nextSvgEnabled);
    scheduleVisualVarsPatch({ svgEnabled: nextSvgEnabled });
  }

  function handleToggleBypassSplash(nextBypassSplash: boolean) {
    setBypassSplash(nextBypassSplash);
    if (isIframeReady) {
      postToPreview({
        type: 'SET_PREVIEW_FLAGS',
        bypassSplash: nextBypassSplash,
      });
    }
  }

  function handleReplayAnimations() {
    if (isIframeReady) {
      postToPreview({ type: 'REPLAY_ANIMATIONS' });
    }
  }

  function handleToggleOptionalBlock(blockId: OptionalSectionBlock) {
    setAiConfig((prev) => {
      const exists = prev.optionalSections.includes(blockId);
      const nextOptional = exists
        ? prev.optionalSections.filter((item) => item !== blockId)
        : [...prev.optionalSections, blockId];

      let nextOrder = [...prev.sectionOrder];
      if (!exists && blockId !== 'envelope' && blockId !== 'music' && !nextOrder.includes(blockId)) {
        const thankYouIdx = nextOrder.indexOf('thankyou');
        if (thankYouIdx >= 0) {
          nextOrder.splice(thankYouIdx, 0, blockId);
        } else {
          nextOrder.push(blockId);
        }
      }

      return {
        ...prev,
        optionalSections: nextOptional,
        sectionOrder: nextOrder,
      };
    });
  }

  function getCompleteSortableOrder(sectionOrder: readonly SectionBlockId[]): SectionBlockId[] {
    const fixedOrder = sectionOrder.filter(
      (id): id is SectionBlockId => id !== 'envelope' && id !== 'music',
    );
    const presentSet = new Set(fixedOrder);
    return [
      ...fixedOrder,
      ...SORTABLE_SECTION_BLOCKS.filter((id) => !presentSet.has(id)),
    ];
  }

  function handleMoveSortableBlock(blockId: SectionBlockId, direction: -1 | 1) {
    setAiConfig((prev) => {
      const completeOrder = getCompleteSortableOrder(prev.sectionOrder);
      const idx = completeOrder.indexOf(blockId);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= completeOrder.length) {
        return prev;
      }

      const reordered = [...completeOrder];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved!);

      const preservedFixed = prev.sectionOrder.filter(
        (id) => id === 'envelope' || id === 'music',
      );

      return {
        ...prev,
        sectionOrder: [...preservedFixed, ...reordered],
      };
    });
  }

  function handleDropSortableBlock(sourceBlockId: SectionBlockId, targetBlockId: SectionBlockId) {
    if (sourceBlockId === targetBlockId) {
      return;
    }
    setAiConfig((prev) => {
      const completeOrder = getCompleteSortableOrder(prev.sectionOrder);
      const fromIdx = completeOrder.indexOf(sourceBlockId);
      const toIdx = completeOrder.indexOf(targetBlockId);
      if (fromIdx < 0 || toIdx < 0) {
        return prev;
      }

      const reordered = [...completeOrder];
      const [moved] = reordered.splice(fromIdx, 1);
      reordered.splice(toIdx, 0, moved!);

      const preservedFixed = prev.sectionOrder.filter(
        (id) => id === 'envelope' || id === 'music',
      );

      return {
        ...prev,
        sectionOrder: [...preservedFixed, ...reordered],
      };
    });
  }

  function handleNameChange(nextName: string) {
    setName(nextName);
    if (!slugManuallyEdited && !activeTemplateId) {
      setSlug(toTemplateSlug(nextName));
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugManuallyEdited(true);
    setSlug(nextSlug);
  }

  async function handleOpenMobileQrPreview(overrideTemplateId?: string) {
    const targetId = overrideTemplateId || activeTemplateId;
    if (!targetId) {
      setErrorMsg('Hãy bấm Lưu bản nháp trước khi tạo mã QR xem thử trên điện thoại.');
      return;
    }

    setErrorMsg(null);
    setCopiedPreviewUrl(false);
    setIsGeneratingQr(true);
    try {
      const res = await fetch('/api/admin/templates/preview-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template_id: targetId }),
      });
      const body = (await res.json()) as {
        preview_url?: string;
        qr_data_url?: string;
        expires_at?: string;
        template_slug?: string;
        error?: string;
      };
      if (!res.ok || !body.preview_url || !body.qr_data_url) {
        setErrorMsg(body.error || 'Chưa thể tạo mã QR xem thử lúc này.');
        return;
      }
      setMobileQrModal({
        previewUrl: body.preview_url,
        qrDataUrl: body.qr_data_url,
        expiresAt: body.expires_at ?? '',
        templateSlug: body.template_slug ?? slug,
      });
    } catch {
      setErrorMsg('Lỗi kết nối khi tạo mã QR xem thử trên điện thoại.');
    } finally {
      setIsGeneratingQr(false);
    }
  }

  function handleRequestGenerateWithAi() {
    setErrorMsg(null);
    setNotice(null);
    setContrastWarnings([]);

    if (!backgroundPath.trim()) {
      setErrorMsg('Vui lòng chọn và tải lên ảnh phông nền WebP trước khi yêu cầu tạo thiết kế tự động.');
      return;
    }
    if (stylePrompt.trim().length < 3) {
      setErrorMsg('Vui lòng nhập mô tả phong cách tối thiểu 3 ký tự.');
      return;
    }

    if (hasCustomOrExistingConfig) {
      setConfirmAiOverwriteOpen(true);
      return;
    }

    void executeGenerateWithAi();
  }

  async function executeGenerateWithAi() {
    setConfirmAiOverwriteOpen(false);
    setErrorMsg(null);
    setNotice(null);
    setContrastWarnings([]);

    setIsGenerating(true);
    try {
      const res = await fetch('/api/admin/templates/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          background_path: backgroundPath,
          stylePrompt: stylePrompt.trim(),
          fontPair: preferredFontPair,
          animationProfile: preferredAnimation,
          ambientEffect: preferredAmbient,
          sectionCount: sectionDensity,
          styleCategory,
        }),
      });

      const body = (await res.json()) as {
        config?: AiDynamicTemplateConfig;
        warnings?: Array<{ message: string }>;
        auto_remediated_contrast?: boolean;
        error?: string;
      };

      if (!res.ok || !body.config) {
        setErrorMsg(body.error || 'Chưa thể tạo cấu hình mẫu tự động lúc này.');
        return;
      }

      setAiConfig(body.config);
      setSvgEnabled(Boolean(body.config.decorativeSvg));
      setHasActiveStudioConfig(true);
      setLastAiGeneratedConfigKey(JSON.stringify(body.config));
      setFullSyncNonce((n) => n + 1);
      setContrastWarnings((body.warnings ?? []).map((w) => w.message));
      setNotice(
        body.auto_remediated_contrast
          ? 'Đã tạo xong cấu hình mẫu và tự động cân chỉnh lại độ tương phản chữ/nền cho dễ đọc.'
          : 'Đã tạo xong cấu hình mẫu tự động. Khung xem trước bên cạnh và khu vực chỉnh tay nhanh đã được cập nhật.',
      );
    } catch {
      setErrorMsg('Kết nối tới dịch vụ tạo mẫu bị gián đoạn. Vui lòng thử lại.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCloneExistingTemplate() {
    if (!initialTemplate) {
      return;
    }
    setErrorMsg(null);
    setNotice(null);
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'clone',
          id: initialTemplate.id,
        }),
      });
      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        setErrorMsg(body.error || 'Không thể nhân bản mẫu thiệp lúc này.');
        return;
      }
      setSavedSnapshotKey(currentSnapshotKey);
      setNotice(`Đã nhân bản thành bản nháp "${body.template.name}". Đang mở bản nháp mới...`);
      router.push(`/admin/studio?id=${encodeURIComponent(body.template.id)}`);
    } catch {
      setErrorMsg('Lỗi kết nối khi nhân bản mẫu thiệp.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveTemplate(targetStatus: 'draft' | 'published', saveAsNewClone = false) {
    setErrorMsg(null);
    setNotice(null);
    setContrastWarnings([]);

    const cleanName = name.trim();
    const cleanSlug = toTemplateSlug(slug || name);
    const cleanThumb = thumbnailUrl.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Tên mẫu cần ít nhất 2 ký tự.');
      return;
    }
    if (cleanSlug.length < 2) {
      setErrorMsg('Mã đường dẫn mẫu cần ít nhất 2 ký tự hợp lệ.');
      return;
    }

    if (targetStatus === 'published' && !saveAsNewClone) {
      if (slugCheckState.status === 'taken') {
        setErrorMsg(slugCheckState.message || 'Mã đường dẫn mẫu đã tồn tại. Vui lòng chọn mã khác.');
        return;
      }
      if (!cleanThumb) {
        setErrorMsg('Vui lòng nhập hoặc chọn ảnh đại diện thẻ mẫu trước khi đăng lên cửa hàng.');
        return;
      }
      if (!backgroundPath.trim()) {
        setErrorMsg('Vui lòng tải lên ảnh phông nền mẫu trước khi đăng lên cửa hàng.');
        return;
      }
      if (hasLowContrast) {
        const firstLow = liveContrastItems.find((item) => !item.passed);
        setErrorMsg(
          firstLow
            ? `Độ tương phản màu "${firstLow.label}" hiện đạt ${firstLow.ratio.toFixed(
                2,
              )}:1 (dưới chuẩn 4.5:1). Vui lòng chỉnh lại màu chữ/nền trước khi đăng lên cửa hàng.`
            : 'Một số cặp màu chữ và nền đang có độ tương phản thấp dưới 4.5:1. Vui lòng điều chỉnh trước khi đăng lên cửa hàng.',
        );
        return;
      }
    }

    const effectiveConfig: AiDynamicTemplateConfig = {
      ...aiConfig,
      decorativeSvg: svgEnabled ? (aiConfig.decorativeSvg ?? null) : null,
      backgroundLayers: {
        ...(aiConfig.backgroundLayers ?? { patternRepeat: 'cover' }),
        coverLayerPath:
          backgroundPath && backgroundPath.startsWith('templates/')
            ? (backgroundPath as NonNullable<AiDynamicTemplateConfig['backgroundLayers']>['coverLayerPath'])
            : null,
      },
    };

    const isCreatingNew =
      !activeTemplateId ||
      saveAsNewClone ||
      (activeTemplateStatus !== 'draft' && referencedWeddingCount > 0);
    setIsSaving(true);
    try {
      const endpoint = '/api/admin/templates';
      const method = isCreatingNew ? 'POST' : 'PATCH';
      const resolvedThumbnailForSave =
        cleanThumb || '/assets/weddings/phuong-huan/cover.svg';

      const payload = isCreatingNew
        ? {
            name: cleanName,
            slug: cleanSlug,
            description: description.trim() || null,
            thumbnail_url: resolvedThumbnailForSave,
            style_category: styleCategory,
            primary_color: effectiveConfig.tokens.accent,
            secondary_color: effectiveConfig.tokens.bgSurface,
            background_color: effectiveConfig.tokens.bgPrimary,
            text_color: effectiveConfig.tokens.textPrimary,
            status: targetStatus,
            render_mode: 'ai_dynamic',
            schema_version: AI_TEMPLATE_SCHEMA_VERSION,
            config: effectiveConfig,
            background_path: backgroundPath || null,
          }
        : {
            id: activeTemplateId,
            name: cleanName,
            slug: cleanSlug,
            description: description.trim() || null,
            thumbnail_url: resolvedThumbnailForSave,
            style_category: styleCategory,
            primary_color: effectiveConfig.tokens.accent,
            secondary_color: effectiveConfig.tokens.bgSurface,
            background_color: effectiveConfig.tokens.bgPrimary,
            text_color: effectiveConfig.tokens.textPrimary,
            status: targetStatus,
            render_mode: 'ai_dynamic',
            schema_version: AI_TEMPLATE_SCHEMA_VERSION,
            config: effectiveConfig,
            background_path: backgroundPath || null,
          };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json()) as {
        template?: TemplateRecord;
        warnings?: Array<{ message: string }>;
        error?: string;
      };

      if (!res.ok || !body.template) {
        setErrorMsg(body.error || 'Chưa thể lưu mẫu thiết kế lúc này.');
        return;
      }

      const savedRecord = body.template;
      const nextSavedBgPath = savedRecord.background_path ?? (backgroundPath || null);
      const cleanDescription = description.trim();
      const nextEffectiveThumbnail = savedRecord.thumbnail_url || resolvedThumbnailForSave;

      setName(cleanName);
      setSlug(savedRecord.slug || cleanSlug);
      setDescription(cleanDescription);
      setThumbnailUrl(nextEffectiveThumbnail);
      setBackgroundPath(nextSavedBgPath ?? '');
      setActiveTemplateId(savedRecord.id);
      setActiveTemplateStatus(savedRecord.status);
      setPersistedBgPath(nextSavedBgPath);
      setSavedSnapshotKey(
        buildEditorSnapshotKey({
          name: cleanName,
          slug: savedRecord.slug || cleanSlug,
          description: cleanDescription,
          styleCategory,
          thumbnailUrl: nextEffectiveThumbnail,
          backgroundPath: nextSavedBgPath ?? '',
          aiConfig,
          svgEnabled,
        }),
      );

      setContrastWarnings((body.warnings ?? []).map((w) => w.message));
      setNotice(
        targetStatus === 'published'
          ? `Đã đăng công khai mẫu "${savedRecord.name}" lên cửa hàng và làm mới danh mục hiển thị!`
          : `Đã lưu bản nháp "${savedRecord.name}" thành công. Bạn có thể bấm "Mở trên điện thoại (QR)" để kiểm tra trực tiếp trên thiết bị di động.`,
      );

      if (savedRecord.id !== initialTemplate?.id) {
        router.replace(`/admin/studio?id=${encodeURIComponent(savedRecord.id)}`);
      }
    } catch {
      setErrorMsg('Lỗi kết nối khi lưu mẫu thiết kế.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Tiêu đề & trạng thái làm việc của Xưởng */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C3B4A]">
            {initialTemplate
              ? isFromPublishedOrReferenced
                ? 'Chế Độ Nhân Bản Từ Mẫu Đã Xuất Bản'
                : 'Chỉnh Sửa Bản Nháp Mẫu Thiết Kế'
              : 'Tạo Mẫu Thiệp Tự Động Mới'}
          </p>
          <h1
            className="mt-1 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {initialTemplate ? initialTemplate.name : 'Xưởng Thiết Kế Mẫu Thiệp'}
          </h1>
          <p className="mt-1 text-xs text-[#2D2426]/70">
            Tải ảnh phông nền WebP, sinh bố cục gợi ý tự động, tinh chỉnh màu sắc và xem trực tiếp trên khung di động trước khi xuất bản.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDirty && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-900">
              Có thay đổi chưa lưu
            </span>
          )}
          {initialTemplate && isFromPublishedOrReferenced && (
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCloneExistingTemplate}
              className="rounded-full border border-[#8C3B4A] bg-[#FFF9FA] px-4 py-2 text-xs font-semibold text-[#8C3B4A] transition hover:bg-[#8C3B4A] hover:text-white disabled:opacity-50"
            >
              Nhân bản sang bản nháp mới
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (isDirty) {
                setConfirmLeaveOpen(true);
              } else {
                router.push('/admin');
              }
            }}
            className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A]"
          >
            Về danh sách kho mẫu
          </button>
        </div>
      </div>

      {requestedTemplateId && !initialTemplate && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs text-amber-900">
          Không tìm thấy mẫu tương ứng với mã yêu cầu. Xưởng đã chuyển sang chế độ tạo mẫu mới.
        </div>
      )}

      {initialTemplate && isFromPublishedOrReferenced && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs leading-relaxed text-amber-950">
          {referencedWeddingCount > 0
            ? `Mẫu gốc hiện đang có ${referencedWeddingCount} thiệp cưới khách hàng sử dụng. Mọi thao tác lưu từ đây sẽ tạo bản nháp mới tách biệt để không làm thay đổi giao diện thiệp đang chạy.`
            : 'Mẫu gốc đang ở trạng thái đã xuất bản. Khuyến nghị bấm Nhân bản sang bản nháp mới hoặc Lưu thành bản nháp mới trước khi điều chỉnh cấu hình.'}
        </div>
      )}

      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-medium text-emerald-900">
          <span>{notice}</span>
          {activeTemplateId && activeTemplateStatus === 'draft' && (
            <button
              type="button"
              disabled={isGeneratingQr}
              onClick={() => void handleOpenMobileQrPreview(activeTemplateId)}
              className="rounded-full bg-[#8C3B4A] px-4 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {isGeneratingQr ? 'Đang tạo mã QR...' : 'Mở trên điện thoại (QR)'}
            </button>
          )}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}
      {contrastWarnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs text-amber-900">
          <p className="font-semibold">Cảnh báo độ tương phản màu chữ:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {contrastWarnings.map((warn) => (
              <li key={warn}>{warn}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cột trái: Cấu hình mẫu, tải ảnh nền và tạo tự động */}
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold">1. Thông Tin Khai Báo Cửa Hàng</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium">
                Tên mẫu hiển thị
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ví dụ: Cổ Điển Hồng Phấn"
                  className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                />
              </label>

              <div className="block text-xs font-medium">
                <label className="block">
                  Mã đường dẫn cửa hàng
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder="co-dien-hong-phan"
                    className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                  />
                </label>
                {slugCheckState.message && (
                  <p
                    className={`mt-1 text-[11px] ${
                      slugCheckState.status === 'taken' || slugCheckState.status === 'invalid'
                        ? 'font-medium text-red-600'
                        : slugCheckState.status === 'available'
                          ? 'text-emerald-700'
                          : 'text-[#2D2426]/65'
                    }`}
                  >
                    {slugCheckState.message}
                  </p>
                )}
              </div>

              <label className="block text-xs font-medium">
                Danh mục phong cách
                <select
                  value={styleCategory}
                  onChange={(e) => setStyleCategory(e.target.value as TemplateStyleCategory)}
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                >
                  <option value="modern">Hiện đại</option>
                  <option value="traditional">Truyền thống</option>
                  <option value="chibi">Chibi</option>
                  <option value="minimalist">Tối giản</option>
                </select>
              </label>

              <div className="block text-xs font-medium">
                <div className="flex items-center justify-between gap-2">
                  <span>Ảnh đại diện thẻ mẫu</span>
                  {(backgroundPreviewUrl || backgroundPath) && (
                    <button
                      type="button"
                      onClick={() => {
                        const resolvedBg =
                          backgroundPreviewUrl || resolveTemplateAssetPublicUrl(backgroundPath);
                        if (resolvedBg) {
                          setThumbnailUrl(resolvedBg);
                        }
                      }}
                      className="text-[11px] font-semibold text-[#8C3B4A] hover:underline"
                    >
                      Dùng ảnh phông nền
                    </button>
                  )}
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-[#FAF7F5]">
                    {thumbnailUrl.trim() ? (
                      <img
                        src={thumbnailUrl}
                        alt="Ảnh đại diện thẻ mẫu"
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <input
                    type="text"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="/assets/weddings/phuong-huan/cover.svg"
                    className="w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                  />
                </div>
              </div>
            </div>

            <label className="block text-xs font-medium">
              Mô tả ngắn giới thiệu mẫu
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Phong cách thanh lịch với sắc hoa nhẹ nhàng phù hợp tiệc ngoài trời..."
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
              />
            </label>

            {/* Bảng giá đồng bộ trực tiếp theo cấu hình hai gói chuẩn của cửa hàng */}
            <div className="space-y-2.5 border-t border-black/10 pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#2D2426]">
                    Bảng giá áp dụng trên cửa hàng (đồng bộ theo gói chuẩn)
                  </p>
                  <p className="text-[11px] text-[#2D2426]/65">
                    Mọi mẫu sử dụng thống nhất hai gói giá niêm yết của cửa hàng, không nhập giá lẻ thủ công.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isLoadingPricing}
                  onClick={() => void loadPricingPackagesFromStore()}
                  className="rounded-full border border-black/15 px-3 py-1 text-[11px] font-semibold text-[#2D2426] hover:border-[#8C3B4A] disabled:opacity-45"
                >
                  {isLoadingPricing ? 'Đang đồng bộ...' : 'Đồng bộ lại bảng giá'}
                </button>
              </div>

              {pricingError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {pricingError}
                </p>
              )}

              {pricingPackages.length > 0 && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {pricingPackages.map((pkg) => {
                    const isSelected = selectedPricingCode === pkg.code;
                    return (
                      <button
                        key={pkg.code}
                        type="button"
                        onClick={() => setSelectedPricingCode(pkg.code)}
                        className={`rounded-2xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-[#8C3B4A] bg-[#FFF9FA]'
                            : 'border-black/10 bg-[#FAF7F5] hover:border-black/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#2D2426]">{pkg.name}</span>
                          <span className="text-xs font-bold text-[#8C3B4A]">
                            {pkg.price_display}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#2D2426]/70">
                          {pkg.photo_limit_label} • {pkg.retention_label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <TemplateBackgroundUploaderField
            backgroundPath={backgroundPath}
            persistedBackgroundPath={persistedBgPath}
            templateSlugHint={slug || name || 'mau-studio'}
            onChange={(nextPath, nextPreviewUrl) => {
              setBackgroundPath(nextPath);
              setBackgroundPreviewUrl(nextPreviewUrl ?? null);
              if (nextPreviewUrl) {
                setThumbnailUrl((prev) =>
                  prev === '/assets/weddings/phuong-huan/cover.svg' ? nextPreviewUrl : prev,
                );
              }
            }}
          />

          <section className="space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold">2. Tạo Cấu Hình Tự Động Từ Ảnh Nền</h2>
            <label className="block text-xs font-medium">
              Mô tả phong cách mong muốn
              <textarea
                rows={3}
                value={stylePrompt}
                onChange={(e) => setStylePrompt(e.target.value)}
                placeholder="Ví dụ: Phong cách thiệp cưới vườn hoa lãng mạn, nền kem dịu nhẹ, điểm nhấn màu rượu vang sang trọng..."
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium">
                Cặp phông chữ tiếng Việt
                <select
                  value={preferredFontPair}
                  onChange={(e) => setPreferredFontPair(e.target.value as FontPairId | 'auto')}
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                >
                  <option value="auto">Tự động chọn theo ảnh nền</option>
                  {FONT_PAIR_IDS.map((id) => (
                    <option key={id} value={id}>
                      {FONT_PAIR_SPECS[id].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium">
                Hồ sơ chuyển động
                <select
                  value={preferredAnimation}
                  onChange={(e) =>
                    setPreferredAnimation(e.target.value as AnimationProfile | 'auto')
                  }
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                >
                  <option value="auto">Tự động chọn theo phong cách</option>
                  {ANIMATION_PROFILES.map((id) => (
                    <option key={id} value={id}>
                      {ANIMATION_LABELS[id]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium">
                Hiệu ứng không khí nền
                <select
                  value={preferredAmbient}
                  onChange={(e) => setPreferredAmbient(e.target.value as AmbientEffect | 'auto')}
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                >
                  <option value="auto">Tự động chọn</option>
                  {AMBIENT_EFFECTS.map((id) => (
                    <option key={id} value={id}>
                      {AMBIENT_LABELS[id]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium">
                Mức độ đầy đủ các khối
                <select
                  value={sectionDensity}
                  onChange={(e) =>
                    setSectionDensity(e.target.value as 'compact' | 'standard' | 'full')
                  }
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                >
                  <option value="compact">Cô đọng (6 khối chính)</option>
                  <option value="standard">Tiêu chuẩn (9-10 khối)</option>
                  <option value="full">Đầy đủ toàn bộ tính năng</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-[#2D2426]/65">
                {isGenerating
                  ? `Quá trình phân tích ảnh & phối màu thường mất khoảng 10–25 giây (${aiElapsedSeconds}s)...`
                  : 'Hệ thống sẽ dựa theo ảnh phông nền và mô tả để đề xuất màu sắc, cặp phông chữ và bố cục phù hợp.'}
              </p>
              <button
                type="button"
                disabled={isGenerating || isSaving}
                onClick={handleRequestGenerateWithAi}
                className="rounded-full bg-[#8C3B4A] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating
                  ? `Đang phân tích & tạo thiết kế (${aiElapsedSeconds}s)...`
                  : hasCustomOrExistingConfig
                    ? 'Tạo lại thiết kế gợi ý tự động'
                    : 'Tạo thiết kế gợi ý tự động'}
              </button>
            </div>
          </section>

          <section className="space-y-5 rounded-3xl border border-black/10 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">3. Khu Vực Chỉnh Tay Nhanh &amp; Lưu Mẫu</h2>
              {hasActiveStudioConfig && hasLowContrast && (
                <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700">
                  Cảnh báo tương phản chữ/nền thấp
                </span>
              )}
            </div>

            {!hasActiveStudioConfig ? (
              <div className="rounded-2xl border border-dashed border-black/20 bg-[#FAF7F5] p-5 text-xs leading-relaxed text-[#2D2426]/80">
                <p>
                  Khu vực chỉnh tay màu sắc, độ mờ lớp phủ, phông chữ và kéo thả sắp xếp các khối sẽ tự động mở ngay sau khi hệ thống tạo xong thiết kế gợi ý từ ảnh phông nền hoặc khi nạp một bản nháp có sẵn.
                </p>
                <button
                  type="button"
                  onClick={() => setHasActiveStudioConfig(true)}
                  className="mt-3 rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A]"
                >
                  Hoặc mở bảng chỉnh tay thủ công ngay
                </button>
              </div>
            ) : (
              <>
                {/* Nhóm tùy chỉnh màu sắc & độ mờ lớp phủ (cập nhật trực tiếp tức thì không giật) */}
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#2D2426]/80">
                    Bảng màu sắc &amp; Lớp phủ nền
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(
                      [
                        ['bgPrimary', 'Nền tổng thể'],
                        ['bgSurface', 'Nền thẻ nội dung'],
                        ['accent', 'Màu nhấn chủ đạo'],
                        ['accentText', 'Chữ trên nút nhấn'],
                        ['textPrimary', 'Màu chữ chính'],
                        ['textMuted', 'Màu chữ phụ'],
                      ] as const
                    ).map(([tokenKey, label]) => (
                      <label key={tokenKey} className="block text-xs font-medium">
                        {label}
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="color"
                            value={aiConfig.tokens[tokenKey]}
                            onChange={(e) =>
                              handleVisualTokenChange({
                                [tokenKey]: e.target.value.toUpperCase() as HexColor,
                              })
                            }
                            className="h-9 w-12 cursor-pointer rounded-lg border border-black/15"
                          />
                          <span className="font-mono text-[11px] opacity-75">
                            {aiConfig.tokens[tokenKey]}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Nhãn báo độ tương phản chữ/nền trực tiếp */}
                  <div className="space-y-2 rounded-2xl border border-black/10 bg-[#FAF7F5] p-3.5">
                    <p className="text-[11px] font-semibold text-[#2D2426]/80">
                      Kiểm tra độ tương phản chữ và nền trực tiếp (chuẩn tối thiểu 4.5:1)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {liveContrastItems.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] ${
                            item.passed
                              ? 'border-emerald-200 bg-white text-emerald-900'
                              : 'border-red-300 bg-red-50 font-medium text-red-700'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-black/15 text-[9px] font-bold"
                              style={{
                                backgroundColor: item.background,
                                color: item.foreground,
                              }}
                            >
                              A
                            </span>
                            <span className="truncate">{item.label}</span>
                          </div>
                          <span className="shrink-0 font-semibold">
                            {item.ratio.toFixed(2)}:1 {item.passed ? '(Đạt)' : '(Thấp < 4.5)'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <label className="block text-xs font-medium">
                    Độ mờ lớp phủ bảo vệ độ đọc chữ ({Math.round(aiConfig.tokens.overlayOpacity * 100)}%)
                    <input
                      type="range"
                      min={0}
                      max={MAX_SEMANTIC_OVERLAY_OPACITY}
                      step={0.05}
                      value={aiConfig.tokens.overlayOpacity}
                      onChange={(e) =>
                        handleVisualTokenChange({
                          overlayOpacity: Number.parseFloat(e.target.value),
                        })
                      }
                      className="mt-1.5 w-full accent-[#8C3B4A]"
                    />
                  </label>

                  <div className="pt-1">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={svgEnabled}
                        disabled={!aiConfig.decorativeSvg}
                        onChange={(e) => handleToggleSvgEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#8C3B4A] disabled:opacity-40"
                      />
                      <span className={!aiConfig.decorativeSvg ? 'opacity-50' : ''}>
                        Hiển thị họa tiết trang trí đường nét
                        {!aiConfig.decorativeSvg ? ' (chưa có trong mẫu này)' : ''}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Nhóm đồng bộ toàn phần: phông chữ, hiệu ứng & biến thể bố cục */}
                <div className="space-y-3 border-t border-black/10 pt-4">
                  <p className="text-xs font-semibold text-[#2D2426]/80">
                    Phông chữ, Chuyển động &amp; Kiểu bố cục
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-medium">
                      Cặp phông chữ đang áp dụng
                      <select
                        value={aiConfig.fontPair}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            fontPair: e.target.value as FontPairId,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {FONT_PAIR_IDS.map((id) => (
                          <option key={id} value={id}>
                            {FONT_PAIR_SPECS[id].label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium">
                      Hiệu ứng chuyển động cuộn trang
                      <select
                        value={aiConfig.animationProfile}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            animationProfile: e.target.value as AnimationProfile,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {ANIMATION_PROFILES.map((id) => (
                          <option key={id} value={id}>
                            {ANIMATION_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium">
                      Hiệu ứng không khí nền
                      <select
                        value={aiConfig.ambientEffect}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            ambientEffect: e.target.value as AmbientEffect,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {AMBIENT_EFFECTS.map((id) => (
                          <option key={id} value={id}>
                            {AMBIENT_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium">
                      Kiểu bố cục phần mở đầu
                      <select
                        value={aiConfig.layoutVariants.heroVariant}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            layoutVariants: {
                              ...prev.layoutVariants,
                              heroVariant: e.target.value as HeroVariant,
                            },
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {HERO_VARIANTS.map((id) => (
                          <option key={id} value={id}>
                            {HERO_VARIANT_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium">
                      Kiểu hiển thị hai gia đình
                      <select
                        value={aiConfig.layoutVariants.familyVariant}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            layoutVariants: {
                              ...prev.layoutVariants,
                              familyVariant: e.target.value as FamilyVariant,
                            },
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {FAMILY_VARIANTS.map((id) => (
                          <option key={id} value={id}>
                            {FAMILY_VARIANT_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium">
                      Kiểu hiển thị thời gian &amp; địa điểm
                      <select
                        value={aiConfig.layoutVariants.eventVariant}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            layoutVariants: {
                              ...prev.layoutVariants,
                              eventVariant: e.target.value as EventVariant,
                            },
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {EVENT_VARIANTS.map((id) => (
                          <option key={id} value={id}>
                            {EVENT_VARIANT_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium sm:col-span-2">
                      Kiểu hiển thị album ảnh
                      <select
                        value={aiConfig.layoutVariants.albumVariant}
                        onChange={(e) =>
                          setAiConfig((prev) => ({
                            ...prev,
                            layoutVariants: {
                              ...prev.layoutVariants,
                              albumVariant: e.target.value as AlbumVariant,
                            },
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                      >
                        {ALBUM_VARIANTS.map((id) => (
                          <option key={id} value={id}>
                            {ALBUM_VARIANT_LABELS[id]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {/* Nhóm bật/tắt và kéo thả sắp xếp thứ tự các khối nội dung */}
                <div className="space-y-3 border-t border-black/10 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#2D2426]/80">
                      Bật / Tắt &amp; Kéo thả thứ tự các khối nội dung
                    </p>
                    <span className="text-[11px] text-[#2D2426]/60">
                      Kéo từng hàng để đổi vị trí; các khối bắt buộc được khóa công tắc
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    {(['envelope', 'music'] as const).map((fixedId) => (
                      <label
                        key={fixedId}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-[#FAF7F5] px-3 py-2 text-xs font-medium"
                      >
                        <input
                          type="checkbox"
                          checked={aiConfig.optionalSections.includes(fixedId)}
                          onChange={() => handleToggleOptionalBlock(fixedId)}
                          className="h-4 w-4 accent-[#8C3B4A]"
                        />
                        <span>{SECTION_BLOCK_LABELS[fixedId]}</span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    {(() => {
                      const allSortableRows = getCompleteSortableOrder(aiConfig.sectionOrder);

                      return allSortableRows.map((blockId, index) => {
                        const isRequired = (REQUIRED_SECTION_BLOCKS as readonly string[]).includes(blockId);
                        const isEnabled =
                          isRequired ||
                          aiConfig.optionalSections.includes(blockId as OptionalSectionBlock);
                        const isDropTarget = dragOverBlockId === blockId && draggedBlockId !== blockId;

                        return (
                          <div
                            key={blockId}
                            draggable
                            onDragStart={(e) => {
                              setDraggedBlockId(blockId);
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', blockId);
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverBlockId !== blockId) {
                                setDragOverBlockId(blockId);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragOverBlockId === blockId) {
                                setDragOverBlockId(null);
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const sourceId =
                                draggedBlockId ||
                                (e.dataTransfer.getData('text/plain') as SectionBlockId);
                              if (sourceId) {
                                handleDropSortableBlock(sourceId, blockId);
                              }
                              setDraggedBlockId(null);
                              setDragOverBlockId(null);
                            }}
                            onDragEnd={() => {
                              setDraggedBlockId(null);
                              setDragOverBlockId(null);
                            }}
                            className={`flex cursor-grab items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition active:cursor-grabbing ${
                              isDropTarget
                                ? 'border-[#8C3B4A] bg-[#FFF5F7]'
                                : draggedBlockId === blockId
                                  ? 'border-dashed border-black/30 bg-[#FAF7F5] opacity-60'
                                  : 'border-black/10 bg-white'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="rounded-md bg-[#FAF7F5] px-2 py-0.5 text-[10px] font-semibold text-[#2D2426]/65">
                                Kéo
                              </span>
                              <label className="flex cursor-pointer items-center gap-2 font-medium">
                                <input
                                  type="checkbox"
                                  checked={isEnabled}
                                  disabled={isRequired}
                                  onChange={() =>
                                    !isRequired &&
                                    handleToggleOptionalBlock(blockId as OptionalSectionBlock)
                                  }
                                  className="h-4 w-4 accent-[#8C3B4A] disabled:cursor-not-allowed disabled:opacity-50"
                                />
                                <span className={!isEnabled ? 'opacity-50' : ''}>
                                  {SECTION_BLOCK_LABELS[blockId]}
                                  {isRequired ? ' (Bắt buộc — luôn hiển thị)' : ''}
                                </span>
                              </label>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => handleMoveSortableBlock(blockId, -1)}
                                className="rounded-lg border border-black/15 px-2 py-1 text-[11px] font-medium hover:border-[#8C3B4A] disabled:opacity-35"
                              >
                                Lên
                              </button>
                              <button
                                type="button"
                                disabled={index === allSortableRows.length - 1}
                                onClick={() => handleMoveSortableBlock(blockId, 1)}
                                className="rounded-lg border border-black/15 px-2 py-1 text-[11px] font-medium hover:border-[#8C3B4A] disabled:opacity-35"
                              >
                                Xuống
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeTemplateId && (
                  <button
                    type="button"
                    disabled={isGeneratingQr || isSaving || isGenerating}
                    onClick={() => void handleOpenMobileQrPreview(activeTemplateId)}
                    className="rounded-full border border-[#8C3B4A]/40 bg-[#FFF9FA] px-4 py-2 text-xs font-semibold text-[#8C3B4A] transition hover:bg-[#8C3B4A] hover:text-white disabled:opacity-45"
                  >
                    {isGeneratingQr ? 'Đang tạo mã QR...' : 'Mở trên điện thoại (QR)'}
                  </button>
                )}
                {activeTemplateId && isDirty && (
                  <span className="text-[11px] text-[#2D2426]/65">
                    Bấm Lưu bản nháp trước nếu muốn mã QR cập nhật sửa đổi mới nhất
                  </span>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                {isPublishedWithWeddings ? (
                  <button
                    type="button"
                    disabled={isSaving || isGenerating}
                    onClick={() => handleSaveTemplate('draft', true)}
                    className="rounded-full bg-[#8C3B4A] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {isSaving ? 'Đang tạo bản nhân bản...' : 'Lưu thành bản nhân bản mới'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={isSaving || isGenerating}
                      onClick={() => handleSaveTemplate('draft', false)}
                      className="rounded-full border border-black/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] disabled:opacity-50"
                    >
                      {isSaving ? 'Đang lưu...' : 'Lưu bản nháp'}
                    </button>

                    <button
                      type="button"
                      disabled={isSaving || isGenerating}
                      onClick={() => handleSaveTemplate('published', false)}
                      className="rounded-full bg-[#8C3B4A] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                      {isSaving ? 'Đang đăng mẫu...' : 'Đăng lên cửa hàng'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Cột phải: Khung giả lập điện thoại co giãn tự động theo màn hình */}
        <StudioPhonePreviewPane
          iframeRef={iframeRef}
          previewUrl={previewQueryUrl}
          isIframeReady={isIframeReady}
          showSplash={!bypassSplash}
          onToggleShowSplash={(nextShowSplash) => handleToggleBypassSplash(!nextShowSplash)}
          onReplayAnimations={handleReplayAnimations}
          onIframeLoad={() => {
            if (!isIframeReady) {
              postToPreview({ type: 'PING_PREVIEW' });
            }
          }}
        />
      </div>

      {/* Hộp thoại xác nhận khi gọi tạo thiết kế mới đè lên cấu hình đã chỉnh sửa */}
      {confirmAiOverwriteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-ai-overwrite-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xl">
            <h3 id="confirm-ai-overwrite-title" className="text-base font-semibold text-[#2D2426]">
              Xác nhận tạo lại cấu hình thiết kế
            </h3>
            <p className="text-xs leading-relaxed text-[#2D2426]/80">
              Bạn đang có các thiết lập màu sắc, phông chữ hoặc bố cục hiện tại. Khi tiếp tục tạo phương án gợi ý mới, các tùy chỉnh hiện tại sẽ được thay thế bằng kết quả mới. Bạn có muốn tiếp tục?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAiOverwriteOpen(false)}
                className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-[#2D2426] hover:border-[#8C3B4A]"
              >
                Giữ lại hiện tại
              </button>
              <button
                type="button"
                onClick={() => void executeGenerateWithAi()}
                className="rounded-full bg-[#8C3B4A] px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Tiếp tục tạo mới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp thoại xác nhận rời trang khi đang có thay đổi chưa lưu */}
      {confirmLeaveOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-leave-studio-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xl">
            <h3 id="confirm-leave-studio-title" className="text-base font-semibold text-[#2D2426]">
              Bạn có thay đổi chưa được lưu
            </h3>
            <p className="text-xs leading-relaxed text-[#2D2426]/80">
              Nếu quay về danh sách kho mẫu ngay lúc này, các chỉnh sửa vừa thực hiện trong xưởng sẽ không được giữ lại. Bạn muốn ở lại lưu bản nháp hay rời đi?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLeaveOpen(false)}
                className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-[#2D2426] hover:border-[#8C3B4A]"
              >
                Ở lại chỉnh tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  setSavedSnapshotKey(currentSnapshotKey);
                  setConfirmLeaveOpen(false);
                  router.push('/admin');
                }}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Rời khỏi xưởng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Hộp thoại hiển thị mã QR kiểm tra bản nháp trực tiếp trên điện thoại thật */}
      {mobileQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-qr-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-black/10 bg-white p-6 text-center shadow-xl">
            <h3 id="mobile-qr-preview-title" className="text-base font-semibold text-[#2D2426]">
              Mở Bản Nháp Trên Điện Thoại Thật
            </h3>
            <p className="text-xs leading-relaxed text-[#2D2426]/75">
              Dùng camera điện thoại, Zalo hoặc Messenger quét mã QR bên dưới để trải nghiệm cảm giác cuộn trang, hiệu ứng chuyển động và nhạc nền trực tiếp mà không cần đăng nhập quản trị.
            </p>

            <div className="mx-auto inline-flex rounded-2xl border border-black/10 bg-white p-3 shadow-xs">
              <img
                data-qr-image="true"
                src={mobileQrModal.qrDataUrl}
                alt={`Mã QR xem thử mẫu ${mobileQrModal.templateSlug}`}
                className="h-56 w-56 object-contain"
              />
            </div>

            <p className="text-[11px] font-medium text-[#8C3B4A]">
              Liên kết có hiệu lực trong 30 phút và chỉ cho phép xem đúng bản mẫu này.
            </p>

            <div className="rounded-xl border border-black/10 bg-[#FAF7F5] px-3 py-2 text-left text-[11px] text-[#2D2426]/75 break-all">
              {mobileQrModal.previewUrl}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(mobileQrModal.previewUrl);
                    setCopiedPreviewUrl(true);
                  } catch {
                    setCopiedPreviewUrl(false);
                  }
                }}
                className="rounded-full border border-black/15 px-4 py-2 text-xs font-semibold text-[#2D2426] hover:border-[#8C3B4A]"
              >
                {copiedPreviewUrl ? 'Đã sao chép đường dẫn' : 'Sao chép đường dẫn'}
              </button>

              <a
                href={mobileQrModal.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#8C3B4A]/40 bg-[#FFF9FA] px-4 py-2 text-xs font-semibold text-[#8C3B4A] hover:bg-[#8C3B4A] hover:text-white"
              >
                Mở tab xem thử
              </a>

              <button
                type="button"
                onClick={() => setMobileQrModal(null)}
                className="rounded-full bg-[#8C3B4A] px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
