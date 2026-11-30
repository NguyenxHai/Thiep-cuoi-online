'use client';

import type { Dispatch, SetStateAction } from 'react';
import {
  ALBUM_VARIANT_LABELS,
  AMBIENT_LABELS,
  ANIMATION_LABELS,
  EVENT_VARIANT_LABELS,
  FAMILY_VARIANT_LABELS,
  HERO_VARIANT_LABELS,
  toTemplateSlug,
} from '@/components/admin/studio-constants';
import { StudioSortableBlocksPanel } from '@/components/admin/StudioSortableBlocksPanel';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { Badge, Button, Card, Field, Label, Select } from '@/components/ui';
import { DEFAULT_NONE_MUSIC_CONFIG, type MusicConfig } from '@/types/music.types';
import {
  ALBUM_VARIANTS,
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  EVENT_VARIANTS,
  FAMILY_VARIANTS,
  FONT_PAIR_IDS,
  FONT_PAIR_SPECS,
  HERO_VARIANTS,
  MAX_SEMANTIC_OVERLAY_OPACITY,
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
import type { evaluateStudioLiveContrast } from '@/utils/color-contrast';

interface StudioManualControlsSectionProps {
  studioIdPrefix: string;
  aiConfig: AiDynamicTemplateConfig;
  setAiConfig: Dispatch<SetStateAction<AiDynamicTemplateConfig>>;
  hasActiveStudioConfig: boolean;
  onActivateManualConfig: () => void;
  hasLowContrast: boolean;
  liveContrastItems: ReturnType<typeof evaluateStudioLiveContrast>;
  svgEnabled: boolean;
  onToggleSvgEnabled: (checked: boolean) => void;
  onVisualTokenChange: (patch: Partial<SemanticColorTokens>) => void;
  onToggleOptionalBlock: (blockId: OptionalSectionBlock) => void;
  onMoveSortableBlock: (blockId: SectionBlockId, direction: -1 | 1) => void;
  onDropSortableBlock: (sourceBlockId: SectionBlockId, targetBlockId: SectionBlockId) => void;
  draggedBlockId: SectionBlockId | null;
  setDraggedBlockId: (id: SectionBlockId | null) => void;
  dragOverBlockId: SectionBlockId | null;
  setDragOverBlockId: (id: SectionBlockId | null) => void;
  activeTemplateId: string | null;
  isDirty: boolean;
  isGeneratingQr: boolean;
  isSaving: boolean;
  isGenerating: boolean;
  isPublishedWithWeddings: boolean;
  onOpenMobileQrPreview: () => void;
  onSaveTemplate: (targetStatus: 'draft' | 'published', saveAsNewClone: boolean) => void;
  studioSlugHint: string;
  onChangeMusicConfig: (nextMusic: MusicConfig) => void;
  onMusicPreviewPlay: () => void;
}

/**
 * Mục 3 trong Xưởng thiết kế: tinh chỉnh màu sắc, tương phản, phông chữ, kéo thả khối nội dung và lưu/xuất bản mẫu.
 */
export function StudioManualControlsSection({
  studioIdPrefix,
  aiConfig,
  setAiConfig,
  hasActiveStudioConfig,
  onActivateManualConfig,
  hasLowContrast,
  liveContrastItems,
  svgEnabled,
  onToggleSvgEnabled,
  onVisualTokenChange,
  onToggleOptionalBlock,
  onMoveSortableBlock,
  onDropSortableBlock,
  draggedBlockId,
  setDraggedBlockId,
  dragOverBlockId,
  setDragOverBlockId,
  activeTemplateId,
  isDirty,
  isGeneratingQr,
  isSaving,
  isGenerating,
  isPublishedWithWeddings,
  onOpenMobileQrPreview,
  onSaveTemplate,
  studioSlugHint,
  onChangeMusicConfig,
  onMusicPreviewPlay,
}: StudioManualControlsSectionProps) {
  return (
    <Card as="section" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serifEditorial text-lg font-semibold text-site-ink">
          3. Khu Vực Chỉnh Tay Nhanh &amp; Lưu Mẫu
        </h2>
        {hasActiveStudioConfig && hasLowContrast && (
          <Badge variant="danger">Cảnh báo tương phản chữ/nền thấp</Badge>
        )}
      </div>

      {!hasActiveStudioConfig ? (
        <div className="rounded-2xl border border-dashed border-site-line-strong bg-site-surface-soft p-5 text-xs leading-relaxed text-site-ink">
          <p>
            Khu vực chỉnh tay màu sắc, độ mờ lớp phủ, phông chữ và kéo thả sắp xếp các khối sẽ tự động mở ngay sau khi hệ thống tạo xong thiết kế gợi ý từ ảnh phông nền hoặc khi nạp một bản nháp có sẵn.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onActivateManualConfig}
            className="mt-3"
          >
            Hoặc mở bảng chỉnh tay thủ công ngay
          </Button>
        </div>
      ) : (
        <>
          {/* Nhóm tùy chỉnh màu sắc & độ mờ lớp phủ (cập nhật trực tiếp tức thì không giật) */}
          <div className="space-y-4">
            <p className="text-xs font-semibold text-site-ink">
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
              ).map(([tokenKey, label]) => {
                const colorInputId = `${studioIdPrefix}-token-${tokenKey}`;
                return (
                  <div key={tokenKey} className="space-y-1">
                    <Label htmlFor={colorInputId}>{label}</Label>
                    <div className="flex items-center gap-2">
                      <input
                        id={colorInputId}
                        type="color"
                        value={aiConfig.tokens[tokenKey]}
                        onChange={(e) =>
                          onVisualTokenChange({
                            [tokenKey]: e.target.value.toUpperCase() as HexColor,
                          })
                        }
                        className="h-9 w-12 cursor-pointer rounded-lg border border-site-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2"
                      />
                      <span className="font-mono text-xs text-site-muted">
                        {aiConfig.tokens[tokenKey]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Nhãn báo độ tương phản chữ/nền trực tiếp */}
            <div className="space-y-2 rounded-2xl border border-site-line bg-site-surface-soft p-3.5">
              <p className="text-xs font-semibold text-site-ink">
                Kiểm tra độ tương phản chữ và nền trực tiếp (chuẩn tối thiểu 4.5:1)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {liveContrastItems.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      item.passed
                        ? 'border-success/30 bg-site-surface text-success'
                        : 'border-danger/40 bg-danger-soft font-medium text-danger'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-site-line-strong text-xs font-bold"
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

            <div className="space-y-1.5">
              <Label htmlFor={`${studioIdPrefix}-overlay-opacity`}>
                Độ mờ lớp phủ bảo vệ độ đọc chữ ({Math.round(aiConfig.tokens.overlayOpacity * 100)}%)
              </Label>
              <input
                id={`${studioIdPrefix}-overlay-opacity`}
                type="range"
                min={0}
                max={MAX_SEMANTIC_OVERLAY_OPACITY}
                step={0.05}
                value={aiConfig.tokens.overlayOpacity}
                onChange={(e) =>
                  onVisualTokenChange({
                    overlayOpacity: Number.parseFloat(e.target.value),
                  })
                }
                className="w-full accent-site-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2"
              />
            </div>

            <div className="pt-1">
              <label
                htmlFor={`${studioIdPrefix}-svg-enabled`}
                className="flex cursor-pointer items-center gap-2 text-xs font-medium text-site-ink"
              >
                <input
                  id={`${studioIdPrefix}-svg-enabled`}
                  type="checkbox"
                  checked={svgEnabled}
                  disabled={!aiConfig.decorativeSvg}
                  onChange={(e) => onToggleSvgEnabled(e.target.checked)}
                  className="h-4 w-4 accent-site-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2 disabled:opacity-40"
                />
                <span className={!aiConfig.decorativeSvg ? 'opacity-50' : ''}>
                  Hiển thị họa tiết trang trí đường nét
                  {!aiConfig.decorativeSvg ? ' (chưa có trong mẫu này)' : ''}
                </span>
              </label>
            </div>
          </div>

          {/* Nhóm đồng bộ toàn phần: phông chữ, hiệu ứng & biến thể bố cục */}
          <div className="space-y-3 border-t border-site-line pt-4">
            <p className="text-xs font-semibold text-site-ink">
              Phông chữ, Chuyển động &amp; Kiểu bố cục
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <Label>Cặp phông chữ đang áp dụng</Label>
                <Select
                  value={aiConfig.fontPair}
                  onChange={(e) =>
                    setAiConfig((prev) => ({
                      ...prev,
                      fontPair: e.target.value as FontPairId,
                    }))
                  }
                >
                  {FONT_PAIR_IDS.map((id) => (
                    <option key={id} value={id}>
                      {FONT_PAIR_SPECS[id].label}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Hiệu ứng chuyển động cuộn trang</Label>
                <Select
                  value={aiConfig.animationProfile}
                  onChange={(e) =>
                    setAiConfig((prev) => ({
                      ...prev,
                      animationProfile: e.target.value as AnimationProfile,
                    }))
                  }
                >
                  {ANIMATION_PROFILES.map((id) => (
                    <option key={id} value={id}>
                      {ANIMATION_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Hiệu ứng không khí nền</Label>
                <Select
                  value={aiConfig.ambientEffect}
                  onChange={(e) =>
                    setAiConfig((prev) => ({
                      ...prev,
                      ambientEffect: e.target.value as AmbientEffect,
                    }))
                  }
                >
                  {AMBIENT_EFFECTS.map((id) => (
                    <option key={id} value={id}>
                      {AMBIENT_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Kiểu bố cục phần mở đầu</Label>
                <Select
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
                >
                  {HERO_VARIANTS.map((id) => (
                    <option key={id} value={id}>
                      {HERO_VARIANT_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Kiểu hiển thị hai gia đình</Label>
                <Select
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
                >
                  {FAMILY_VARIANTS.map((id) => (
                    <option key={id} value={id}>
                      {FAMILY_VARIANT_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Kiểu hiển thị thời gian &amp; địa điểm</Label>
                <Select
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
                >
                  {EVENT_VARIANTS.map((id) => (
                    <option key={id} value={id}>
                      {EVENT_VARIANT_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field className="sm:col-span-2">
                <Label>Kiểu hiển thị album ảnh</Label>
                <Select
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
                >
                  {ALBUM_VARIANTS.map((id) => (
                    <option key={id} value={id}>
                      {ALBUM_VARIANT_LABELS[id]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>

          {/* Nhóm bật/tắt và kéo thả sắp xếp thứ tự các khối nội dung */}
          <StudioSortableBlocksPanel
            studioIdPrefix={studioIdPrefix}
            optionalSections={aiConfig.optionalSections}
            sectionOrder={aiConfig.sectionOrder}
            draggedBlockId={draggedBlockId}
            setDraggedBlockId={setDraggedBlockId}
            dragOverBlockId={dragOverBlockId}
            setDragOverBlockId={setDragOverBlockId}
            onToggleOptionalBlock={onToggleOptionalBlock}
            onMoveSortableBlock={onMoveSortableBlock}
            onDropSortableBlock={onDropSortableBlock}
          />
        </>
      )}

      {/* Nhóm chọn và cắt đoạn nhạc nền mặc định cho mẫu thiệp */}
      <div className="border-t border-site-line pt-4">
        <MusicLibrarySelector
          label="Nhạc nền mặc định của mẫu thiệp"
          value={aiConfig.musicConfig ?? DEFAULT_NONE_MUSIC_CONFIG}
          onChange={onChangeMusicConfig}
          allowCustomUpload={true}
          weddingSlug={toTemplateSlug(studioSlugHint) || 'studio-template'}
          suggestedMoodTag={aiConfig.suggestedMoodTag ?? null}
          onPreviewPlay={onMusicPreviewPlay}
          disabled={isSaving || isGenerating}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-site-line pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeTemplateId && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSaving || isGenerating}
              loading={isGeneratingQr}
              loadingLabel="Đang tạo mã QR..."
              onClick={onOpenMobileQrPreview}
            >
              Mở trên điện thoại (QR)
            </Button>
          )}
          {activeTemplateId && isDirty && (
            <span className="text-xs text-site-muted">
              Bấm Lưu bản nháp trước nếu muốn mã QR cập nhật sửa đổi mới nhất
            </span>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          {isPublishedWithWeddings ? (
            <Button
              type="button"
              variant="primary"
              disabled={isSaving || isGenerating}
              loading={isSaving}
              loadingLabel="Đang tạo bản nhân bản..."
              onClick={() => onSaveTemplate('draft', true)}
            >
              Lưu thành bản nhân bản mới
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={isSaving || isGenerating}
                loading={isSaving}
                loadingLabel="Đang lưu..."
                onClick={() => onSaveTemplate('draft', false)}
              >
                Lưu bản nháp
              </Button>

              <Button
                type="button"
                variant="primary"
                disabled={isSaving || isGenerating}
                loading={isSaving}
                loadingLabel="Đang đăng mẫu..."
                onClick={() => onSaveTemplate('published', false)}
              >
                Đăng lên cửa hàng
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
