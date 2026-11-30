'use client';

import { useId } from 'react';
import { StudioAiGeneratorSection } from '@/components/admin/StudioAiGeneratorSection';
import { StudioDeclarationSection } from '@/components/admin/StudioDeclarationSection';
import { StudioDialogs } from '@/components/admin/StudioDialogs';
import { StudioManualControlsSection } from '@/components/admin/StudioManualControlsSection';
import { StudioPhonePreviewPane } from '@/components/admin/StudioPhonePreviewPane';
import { useTemplateStudioController } from '@/components/admin/useTemplateStudioController';
import { TemplateBackgroundUploaderField } from '@/components/shared/TemplateBackgroundUploaderField';
import { Badge, Button, Card, Notice, SectionHeading } from '@/components/ui';
import type { TemplateRecord } from '@/types/template.types';

interface TemplateStudioClientProps {
  initialTemplate: TemplateRecord | null;
  referencedWeddingCount: number;
  requestedTemplateId?: string | null;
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
  const studioIdPrefix = useId();
  const s = useTemplateStudioController({ initialTemplate, referencedWeddingCount });

  const previewQueryUrl = initialTemplate
    ? `/admin/studio/preview?id=${encodeURIComponent(initialTemplate.id)}`
    : '/admin/studio/preview';

  return (
    <div className="space-y-6">
      {/* Tiêu đề & trạng thái làm việc của Xưởng */}
      <Card className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeading
          as="h1"
          eyebrow={
            initialTemplate
              ? s.isFromPublishedOrReferenced
                ? 'Chế Độ Nhân Bản Từ Mẫu Đã Xuất Bản'
                : 'Chỉnh Sửa Bản Nháp Mẫu Thiết Kế'
              : 'Tạo Mẫu Thiệp Tự Động Mới'
          }
          title={initialTemplate ? initialTemplate.name : 'Xưởng Thiết Kế Mẫu Thiệp'}
          description="Tải ảnh phông nền, sinh bố cục gợi ý tự động, tinh chỉnh màu sắc và xem trực tiếp trên khung di động trước khi xuất bản."
          className="max-w-2xl"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          {s.isDirty && <Badge variant="warning">Có thay đổi chưa lưu</Badge>}
          {initialTemplate && s.isFromPublishedOrReferenced && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={s.isSaving}
              onClick={s.handleCloneExistingTemplate}
            >
              Nhân bản sang bản nháp mới
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => (s.isDirty ? s.setConfirmLeaveOpen(true) : s.router.push('/admin'))}
            className="border border-site-line-strong"
          >
            Về danh sách kho mẫu
          </Button>
        </div>
      </Card>

      {requestedTemplateId && !initialTemplate && (
        <Notice variant="warning">
          Không tìm thấy mẫu tương ứng với mã yêu cầu. Xưởng đã chuyển sang chế độ tạo mẫu mới.
        </Notice>
      )}

      {initialTemplate && s.isFromPublishedOrReferenced && (
        <Notice variant="warning">
          {referencedWeddingCount > 0
            ? `Mẫu gốc hiện đang có ${referencedWeddingCount} thiệp cưới khách hàng sử dụng. Mọi thao tác lưu từ đây sẽ tạo bản nháp mới tách biệt để không làm thay đổi giao diện thiệp đang chạy.`
            : 'Mẫu gốc đang ở trạng thái đã xuất bản. Khuyến nghị bấm Nhân bản sang bản nháp mới hoặc Lưu thành bản nháp mới trước khi điều chỉnh cấu hình.'}
        </Notice>
      )}

      {s.notice && (
        <Notice variant="success" className="flex flex-wrap items-center justify-between gap-3">
          <span>{s.notice}</span>
          {s.activeTemplateId && s.activeTemplateStatus === 'draft' && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={s.isGeneratingQr}
              loadingLabel="Đang tạo mã QR..."
              onClick={() => void s.handleOpenMobileQrPreview(s.activeTemplateId ?? undefined)}
            >
              Mở trên điện thoại (QR)
            </Button>
          )}
        </Notice>
      )}
      {s.errorMsg && <Notice variant="danger">{s.errorMsg}</Notice>}
      {s.contrastWarnings.length > 0 && (
        <Notice variant="warning" title="Cảnh báo độ tương phản màu chữ:">
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs">
            {s.contrastWarnings.map((warn) => (
              <li key={warn}>{warn}</li>
            ))}
          </ul>
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cột trái: Cấu hình mẫu, tải ảnh nền và tạo tự động */}
        <div className="space-y-6 lg:col-span-7">
          <StudioDeclarationSection
            name={s.name}
            slug={s.slug}
            description={s.description}
            styleCategory={s.styleCategory}
            thumbnailUrl={s.thumbnailUrl}
            backgroundPath={s.backgroundPath}
            backgroundPreviewUrl={s.backgroundPreviewUrl}
            slugCheckState={s.slugCheckState}
            pricingPackages={s.pricingPackages}
            isLoadingPricing={s.isLoadingPricing}
            pricingError={s.pricingError}
            selectedPricingCode={s.selectedPricingCode}
            onNameChange={s.handleNameChange}
            onSlugChange={s.handleSlugChange}
            onStyleCategoryChange={s.setStyleCategory}
            onThumbnailUrlChange={s.setThumbnailUrl}
            onDescriptionChange={s.setDescription}
            onSelectPricingCode={s.setSelectedPricingCode}
            onReloadPricing={() => void s.loadPricingPackagesFromStore()}
          />

          <TemplateBackgroundUploaderField
            backgroundPath={s.backgroundPath}
            persistedBackgroundPath={s.persistedBgPath}
            templateSlugHint={s.slug || s.name || 'mau-studio'}
            onChange={(nextPath, nextPreviewUrl) => {
              s.setBackgroundPath(nextPath);
              s.setBackgroundPreviewUrl(nextPreviewUrl ?? null);
              if (nextPreviewUrl) {
                s.setThumbnailUrl((prev) =>
                  prev === '/assets/weddings/phuong-huan/cover.svg' ? nextPreviewUrl : prev,
                );
              }
            }}
          />

          <StudioAiGeneratorSection
            stylePrompt={s.stylePrompt}
            preferredFontPair={s.preferredFontPair}
            preferredAnimation={s.preferredAnimation}
            preferredAmbient={s.preferredAmbient}
            sectionDensity={s.sectionDensity}
            isGenerating={s.isGenerating}
            isSaving={s.isSaving}
            aiElapsedSeconds={s.aiElapsedSeconds}
            hasCustomOrExistingConfig={s.hasCustomOrExistingConfig}
            onStylePromptChange={s.setStylePrompt}
            onPreferredFontPairChange={s.setPreferredFontPair}
            onPreferredAnimationChange={s.setPreferredAnimation}
            onPreferredAmbientChange={s.setPreferredAmbient}
            onSectionDensityChange={s.setSectionDensity}
            onGenerate={s.handleRequestGenerateWithAi}
          />

          <StudioManualControlsSection
            studioIdPrefix={studioIdPrefix}
            aiConfig={s.aiConfig}
            setAiConfig={s.setAiConfig}
            hasActiveStudioConfig={s.hasActiveStudioConfig}
            onActivateManualConfig={() => s.setHasActiveStudioConfig(true)}
            hasLowContrast={s.hasLowContrast}
            liveContrastItems={s.liveContrastItems}
            svgEnabled={s.svgEnabled}
            onToggleSvgEnabled={s.handleToggleSvgEnabled}
            onVisualTokenChange={s.handleVisualTokenChange}
            onToggleOptionalBlock={s.handleToggleOptionalBlock}
            onMoveSortableBlock={s.handleMoveSortableBlock}
            onDropSortableBlock={s.handleDropSortableBlock}
            draggedBlockId={s.draggedBlockId}
            setDraggedBlockId={s.setDraggedBlockId}
            dragOverBlockId={s.dragOverBlockId}
            setDragOverBlockId={s.setDragOverBlockId}
            activeTemplateId={s.activeTemplateId}
            isDirty={s.isDirty}
            isGeneratingQr={s.isGeneratingQr}
            isSaving={s.isSaving}
            isGenerating={s.isGenerating}
            isPublishedWithWeddings={s.isPublishedWithWeddings}
            onOpenMobileQrPreview={() => void s.handleOpenMobileQrPreview()}
            onSaveTemplate={s.handleSaveTemplate}
            studioSlugHint={s.slug || s.name || 'studio-template'}
            onChangeMusicConfig={s.handleChangeMusicConfig}
            onMusicPreviewPlay={s.handlePreviewPlayMusic}
          />
        </div>

        {/* Cột phải: Khung giả lập điện thoại co giãn tự động theo màn hình */}
        <StudioPhonePreviewPane
          iframeRef={s.previewSync.iframeRef}
          previewUrl={previewQueryUrl}
          isIframeReady={s.previewSync.isIframeReady}
          showSplash={!s.bypassSplash}
          onToggleShowSplash={(nextShowSplash) => s.handleToggleBypassSplash(!nextShowSplash)}
          onReplayAnimations={() => {
            if (s.previewSync.isIframeReady) {
              s.previewSync.postToPreview({ type: 'REPLAY_ANIMATIONS' });
            }
          }}
          onIframeLoad={() => {
            if (!s.previewSync.isIframeReady) {
              s.previewSync.postToPreview({ type: 'PING_PREVIEW' });
            }
          }}
        />
      </div>

      <StudioDialogs
        confirmAiOverwriteOpen={s.confirmAiOverwriteOpen}
        onCloseAiOverwrite={() => s.setConfirmAiOverwriteOpen(false)}
        onConfirmAiOverwrite={() => void s.executeGenerateWithAi()}
        confirmLeaveOpen={s.confirmLeaveOpen}
        onCloseLeave={() => s.setConfirmLeaveOpen(false)}
        onConfirmLeave={s.confirmLeaveWithoutSaving}
        mobileQrModal={s.mobileQrModal}
        copiedPreviewUrl={s.copiedPreviewUrl}
        onCopiedPreviewUrlChange={s.setCopiedPreviewUrl}
        onCloseMobileQr={() => s.setMobileQrModal(null)}
      />
    </div>
  );
}
