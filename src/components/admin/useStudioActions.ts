'use client';

import type { Dispatch, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import {
  cloneTemplateInStudioApi,
  generateTemplateConfigWithAiApi,
  requestMobileQrPreviewApi,
  saveStudioTemplateApi,
  type MobileQrModalState,
  type SlugCheckState,
} from '@/components/admin/studio-api';
import {
  buildEditorSnapshotKey,
  buildEffectiveStudioConfig,
  buildStudioSavePayload,
  toTemplateSlug,
} from '@/components/admin/studio-constants';
import type {
  AiDynamicTemplateConfig,
  AmbientEffect,
  AnimationProfile,
  FontPairId,
} from '@/types/ai-template.types';
import type { AdminMusicTrackItem } from '@/services/wedding-music.service';
import type { MusicTrackMoodTag } from '@/types/database.types';
import type { MusicConfig } from '@/types/music.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import type { evaluateStudioLiveContrast } from '@/utils/color-contrast';

async function resolveAiSuggestedMusicConfig(
  moodTag: MusicTrackMoodTag,
): Promise<MusicConfig | null> {
  try {
    const res = await fetch(`/api/music?mood=${encodeURIComponent(moodTag)}`, {
      cache: 'no-store',
    });
    const body = (await res.json()) as { tracks?: AdminMusicTrackItem[] };
    let candidate = res.ok ? body.tracks?.[0] : undefined;

    if (!candidate) {
      const fallbackRes = await fetch('/api/music', { cache: 'no-store' });
      const fallbackBody = (await fallbackRes.json()) as { tracks?: AdminMusicTrackItem[] };
      candidate = fallbackRes.ok ? fallbackBody.tracks?.[0] : undefined;
    }

    if (!candidate || !candidate.public_url) {
      return null;
    }

    return {
      mode: 'library',
      trackId: candidate.id,
      storagePath: candidate.storage_path || null,
      url: candidate.public_url,
      title: candidate.title,
      artist: candidate.artist || '',
      startTime: candidate.default_start_time ?? 0,
      endTime: null,
      autoplayOnOpen: true,
      loop: true,
    };
  } catch {
    return null;
  }
}

interface UseStudioActionsParams {
  initialTemplate: TemplateRecord | null;
  referencedWeddingCount: number;
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  slug: string;
  setSlug: Dispatch<SetStateAction<string>>;
  description: string;
  setDescription: Dispatch<SetStateAction<string>>;
  styleCategory: TemplateStyleCategory;
  thumbnailUrl: string;
  setThumbnailUrl: Dispatch<SetStateAction<string>>;
  backgroundPath: string;
  setBackgroundPath: Dispatch<SetStateAction<string>>;
  stylePrompt: string;
  preferredFontPair: FontPairId | 'auto';
  preferredAnimation: AnimationProfile | 'auto';
  preferredAmbient: AmbientEffect | 'auto';
  sectionDensity: 'compact' | 'standard' | 'full';
  aiConfig: AiDynamicTemplateConfig;
  setAiConfig: Dispatch<SetStateAction<AiDynamicTemplateConfig>>;
  svgEnabled: boolean;
  setSvgEnabled: Dispatch<SetStateAction<boolean>>;
  activeTemplateId: string | null;
  setActiveTemplateId: Dispatch<SetStateAction<string | null>>;
  activeTemplateStatus: TemplateRecord['status'] | null;
  setActiveTemplateStatus: Dispatch<SetStateAction<TemplateRecord['status'] | null>>;
  slugCheckState: SlugCheckState;
  hasCustomOrExistingConfig: boolean;
  hasUserPickedMusicManually: boolean;
  hasLowContrast: boolean;
  liveContrastItems: ReturnType<typeof evaluateStudioLiveContrast>;
  currentSnapshotKey: string;
  setPersistedBgPath: Dispatch<SetStateAction<string | null>>;
  setSavedSnapshotKey: Dispatch<SetStateAction<string>>;
  setHasActiveStudioConfig: Dispatch<SetStateAction<boolean>>;
  setLastAiGeneratedConfigKey: Dispatch<SetStateAction<string>>;
  setFullSyncNonce: Dispatch<SetStateAction<number>>;
  setIsGenerating: Dispatch<SetStateAction<boolean>>;
  setConfirmAiOverwriteOpen: Dispatch<SetStateAction<boolean>>;
  setIsSaving: Dispatch<SetStateAction<boolean>>;
  setNotice: Dispatch<SetStateAction<string | null>>;
  setErrorMsg: Dispatch<SetStateAction<string | null>>;
  setContrastWarnings: Dispatch<SetStateAction<string[]>>;
  setIsGeneratingQr: Dispatch<SetStateAction<boolean>>;
  setMobileQrModal: Dispatch<SetStateAction<MobileQrModalState | null>>;
  setCopiedPreviewUrl: Dispatch<SetStateAction<boolean>>;
}

/**
 * Các thao tác bất đồng bộ chính trong Xưởng: sinh cấu hình tự động, nhân bản, lưu/xuất bản mẫu và mở mã QR di động.
 */
export function useStudioActions(p: UseStudioActionsParams) {
  const router = useRouter();

  async function handleOpenMobileQrPreview(overrideTemplateId?: string) {
    const targetId = overrideTemplateId || p.activeTemplateId;
    if (!targetId) {
      p.setErrorMsg('Hãy bấm Lưu bản nháp trước khi tạo mã QR xem thử trên điện thoại.');
      return;
    }
    p.setErrorMsg(null);
    p.setCopiedPreviewUrl(false);
    p.setIsGeneratingQr(true);
    try {
      const { ok, body } = await requestMobileQrPreviewApi(targetId);
      if (!ok || !body.preview_url || !body.qr_data_url) {
        p.setErrorMsg(body.error || 'Chưa thể tạo mã QR xem thử lúc này.');
        return;
      }
      p.setMobileQrModal({
        previewUrl: body.preview_url,
        qrDataUrl: body.qr_data_url,
        expiresAt: body.expires_at ?? '',
        templateSlug: body.template_slug ?? p.slug,
      });
    } catch {
      p.setErrorMsg('Lỗi kết nối khi tạo mã QR xem thử trên điện thoại.');
    } finally {
      p.setIsGeneratingQr(false);
    }
  }

  function handleRequestGenerateWithAi() {
    p.setErrorMsg(null);
    p.setNotice(null);
    p.setContrastWarnings([]);
    if (!p.backgroundPath.trim()) {
      p.setErrorMsg('Vui lòng chọn và tải lên ảnh phông nền trước khi yêu cầu tạo thiết kế tự động.');
      return;
    }
    if (p.stylePrompt.trim().length < 3) {
      p.setErrorMsg('Vui lòng nhập mô tả phong cách tối thiểu 3 ký tự.');
      return;
    }
    if (p.hasCustomOrExistingConfig) {
      p.setConfirmAiOverwriteOpen(true);
      return;
    }
    void executeGenerateWithAi();
  }

  async function executeGenerateWithAi() {
    p.setConfirmAiOverwriteOpen(false);
    p.setErrorMsg(null);
    p.setNotice(null);
    p.setContrastWarnings([]);
    p.setIsGenerating(true);
    try {
      const { ok, body } = await generateTemplateConfigWithAiApi({
        backgroundPath: p.backgroundPath,
        stylePrompt: p.stylePrompt.trim(),
        preferredFontPair: p.preferredFontPair,
        preferredAnimation: p.preferredAnimation,
        preferredAmbient: p.preferredAmbient,
        sectionDensity: p.sectionDensity,
        styleCategory: p.styleCategory,
      });
      if (!ok || !body.config) {
        p.setErrorMsg(body.error || 'Chưa thể tạo cấu hình mẫu tự động lúc này.');
        return;
      }

      let resolvedConfig: AiDynamicTemplateConfig = body.config;
      if (!p.hasUserPickedMusicManually && resolvedConfig.suggestedMoodTag) {
        const autoMusic = await resolveAiSuggestedMusicConfig(resolvedConfig.suggestedMoodTag);
        if (autoMusic) {
          const nextOptional = resolvedConfig.optionalSections.includes('music')
            ? resolvedConfig.optionalSections
            : [...resolvedConfig.optionalSections, 'music' as const];
          resolvedConfig = {
            ...resolvedConfig,
            musicConfig: autoMusic,
            optionalSections: nextOptional,
          };
        }
      } else if (p.hasUserPickedMusicManually && p.aiConfig.musicConfig) {
        resolvedConfig = {
          ...resolvedConfig,
          musicConfig: p.aiConfig.musicConfig,
        };
      }

      p.setAiConfig(resolvedConfig);
      p.setSvgEnabled(Boolean(resolvedConfig.decorativeSvg));
      p.setHasActiveStudioConfig(true);
      p.setLastAiGeneratedConfigKey(JSON.stringify(resolvedConfig));
      p.setFullSyncNonce((n) => n + 1);
      p.setContrastWarnings((body.warnings ?? []).map((w) => w.message));
      p.setNotice(
        body.auto_remediated_contrast
          ? 'Đã tạo xong cấu hình mẫu và tự động cân chỉnh lại độ tương phản chữ/nền cho dễ đọc.'
          : 'Đã tạo xong cấu hình mẫu tự động. Khung xem trước bên cạnh và khu vực chỉnh tay nhanh đã được cập nhật.',
      );
    } catch {
      p.setErrorMsg('Kết nối tới dịch vụ tạo mẫu bị gián đoạn. Vui lòng thử lại.');
    } finally {
      p.setIsGenerating(false);
    }
  }

  async function handleCloneExistingTemplate() {
    if (!p.initialTemplate) return;
    p.setErrorMsg(null);
    p.setNotice(null);
    p.setIsSaving(true);
    try {
      const { ok, body } = await cloneTemplateInStudioApi(p.initialTemplate.id);
      if (!ok || !body.template) {
        p.setErrorMsg(body.error || 'Không thể nhân bản mẫu thiệp lúc này.');
        return;
      }
      p.setSavedSnapshotKey(p.currentSnapshotKey);
      p.setNotice(`Đã nhân bản thành bản nháp "${body.template.name}". Đang mở bản nháp mới...`);
      router.push(`/admin/studio?id=${encodeURIComponent(body.template.id)}`);
    } catch {
      p.setErrorMsg('Lỗi kết nối khi nhân bản mẫu thiệp.');
    } finally {
      p.setIsSaving(false);
    }
  }

  async function handleSaveTemplate(targetStatus: 'draft' | 'published', saveAsNewClone = false) {
    p.setErrorMsg(null);
    p.setNotice(null);
    p.setContrastWarnings([]);
    const cleanName = p.name.trim();
    const cleanSlug = toTemplateSlug(p.slug || p.name);
    const cleanThumb = p.thumbnailUrl.trim();

    if (cleanName.length < 2) return p.setErrorMsg('Tên mẫu cần ít nhất 2 ký tự.');
    if (cleanSlug.length < 2) return p.setErrorMsg('Mã đường dẫn mẫu cần ít nhất 2 ký tự hợp lệ.');

    if (targetStatus === 'published' && !saveAsNewClone) {
      if (p.slugCheckState.status === 'taken') {
        return p.setErrorMsg(
          p.slugCheckState.message || 'Mã đường dẫn mẫu đã tồn tại. Vui lòng chọn mã khác.',
        );
      }
      if (!cleanThumb) {
        return p.setErrorMsg(
          'Vui lòng nhập hoặc chọn ảnh đại diện thẻ mẫu trước khi đăng lên cửa hàng.',
        );
      }
      if (!p.backgroundPath.trim()) {
        return p.setErrorMsg('Vui lòng tải lên ảnh phông nền mẫu trước khi đăng lên cửa hàng.');
      }
      if (p.hasLowContrast) {
        const firstLow = p.liveContrastItems.find((item) => !item.passed);
        return p.setErrorMsg(
          firstLow
            ? `Độ tương phản màu "${firstLow.label}" hiện đạt ${firstLow.ratio.toFixed(2)}:1 (dưới chuẩn 4.5:1). Vui lòng chỉnh lại màu chữ/nền trước khi đăng lên cửa hàng.`
            : 'Một số cặp màu chữ và nền đang có độ tương phản thấp dưới 4.5:1. Vui lòng điều chỉnh trước khi đăng lên cửa hàng.',
        );
      }
    }

    const effectiveConfig = buildEffectiveStudioConfig({
      aiConfig: p.aiConfig,
      svgEnabled: p.svgEnabled,
      backgroundPath: p.backgroundPath,
    });
    const isCreatingNew =
      !p.activeTemplateId ||
      saveAsNewClone ||
      (p.activeTemplateStatus !== 'draft' && p.referencedWeddingCount > 0);
    p.setIsSaving(true);
    try {
      const resolvedThumbnailForSave = cleanThumb || '/assets/weddings/phuong-huan/cover.svg';
      const payload = buildStudioSavePayload({
        isCreatingNew,
        activeTemplateId: p.activeTemplateId,
        cleanName,
        cleanSlug,
        description: p.description,
        thumbnailUrl: resolvedThumbnailForSave,
        styleCategory: p.styleCategory,
        targetStatus,
        effectiveConfig,
        backgroundPath: p.backgroundPath,
      });
      const { ok, body } = await saveStudioTemplateApi({ isCreatingNew, payload });
      if (!ok || !body.template) {
        p.setErrorMsg(body.error || 'Chưa thể lưu mẫu thiết kế lúc này.');
        return;
      }
      const savedRecord = body.template;
      const nextSavedBgPath = savedRecord.background_path ?? (p.backgroundPath || null);
      const cleanDescription = p.description.trim();
      const nextEffectiveThumbnail = savedRecord.thumbnail_url || resolvedThumbnailForSave;

      p.setName(cleanName);
      p.setSlug(savedRecord.slug || cleanSlug);
      p.setDescription(cleanDescription);
      p.setThumbnailUrl(nextEffectiveThumbnail);
      p.setBackgroundPath(nextSavedBgPath ?? '');
      p.setActiveTemplateId(savedRecord.id);
      p.setActiveTemplateStatus(savedRecord.status);
      p.setPersistedBgPath(nextSavedBgPath);
      p.setSavedSnapshotKey(
        buildEditorSnapshotKey({
          name: cleanName,
          slug: savedRecord.slug || cleanSlug,
          description: cleanDescription,
          styleCategory: p.styleCategory,
          thumbnailUrl: nextEffectiveThumbnail,
          backgroundPath: nextSavedBgPath ?? '',
          aiConfig: p.aiConfig,
          svgEnabled: p.svgEnabled,
        }),
      );
      p.setContrastWarnings((body.warnings ?? []).map((w) => w.message));
      p.setNotice(
        targetStatus === 'published'
          ? `Đã đăng công khai mẫu "${savedRecord.name}" lên cửa hàng và làm mới danh mục hiển thị!`
          : `Đã lưu bản nháp "${savedRecord.name}" thành công. Bạn có thể bấm "Mở trên điện thoại (QR)" để kiểm tra trực tiếp trên thiết bị di động.`,
      );
      if (savedRecord.id !== p.initialTemplate?.id) {
        router.replace(`/admin/studio?id=${encodeURIComponent(savedRecord.id)}`);
      }
    } catch {
      p.setErrorMsg('Lỗi kết nối khi lưu mẫu thiết kế.');
    } finally {
      p.setIsSaving(false);
    }
  }

  return {
    handleOpenMobileQrPreview,
    handleRequestGenerateWithAi,
    executeGenerateWithAi,
    handleCloneExistingTemplate,
    handleSaveTemplate,
  };
}
