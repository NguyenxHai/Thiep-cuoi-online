'use client';

import {
  AMBIENT_LABELS,
  ANIMATION_LABELS,
} from '@/components/admin/studio-constants';
import { Button, Card, Field, Label, Select, Textarea } from '@/components/ui';
import {
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  FONT_PAIR_IDS,
  FONT_PAIR_SPECS,
  type AmbientEffect,
  type AnimationProfile,
  type FontPairId,
} from '@/types/ai-template.types';

interface StudioAiGeneratorSectionProps {
  stylePrompt: string;
  preferredFontPair: FontPairId | 'auto';
  preferredAnimation: AnimationProfile | 'auto';
  preferredAmbient: AmbientEffect | 'auto';
  sectionDensity: 'compact' | 'standard' | 'full';
  isGenerating: boolean;
  isSaving: boolean;
  aiElapsedSeconds: number;
  hasCustomOrExistingConfig: boolean;
  onStylePromptChange: (value: string) => void;
  onPreferredFontPairChange: (value: FontPairId | 'auto') => void;
  onPreferredAnimationChange: (value: AnimationProfile | 'auto') => void;
  onPreferredAmbientChange: (value: AmbientEffect | 'auto') => void;
  onSectionDensityChange: (value: 'compact' | 'standard' | 'full') => void;
  onGenerate: () => void;
}

/**
 * Mục 2 trong Xưởng thiết kế: đề xuất cấu hình màu sắc, phông chữ và bố cục tự động từ ảnh nền.
 */
export function StudioAiGeneratorSection({
  stylePrompt,
  preferredFontPair,
  preferredAnimation,
  preferredAmbient,
  sectionDensity,
  isGenerating,
  isSaving,
  aiElapsedSeconds,
  hasCustomOrExistingConfig,
  onStylePromptChange,
  onPreferredFontPairChange,
  onPreferredAnimationChange,
  onPreferredAmbientChange,
  onSectionDensityChange,
  onGenerate,
}: StudioAiGeneratorSectionProps) {
  return (
    <Card as="section" className="space-y-4">
      <h2 className="font-serifEditorial text-lg font-semibold text-site-ink">
        2. Tạo Cấu Hình Tự Động Từ Ảnh Nền
      </h2>
      <Field>
        <Label>Mô tả phong cách mong muốn</Label>
        <Textarea
          rows={3}
          value={stylePrompt}
          onChange={(e) => onStylePromptChange(e.target.value)}
          placeholder="Ví dụ: Phong cách thiệp cưới vườn hoa lãng mạn, nền kem dịu nhẹ, điểm nhấn màu rượu vang sang trọng..."
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field>
          <Label>Cặp phông chữ tiếng Việt</Label>
          <Select
            value={preferredFontPair}
            onChange={(e) => onPreferredFontPairChange(e.target.value as FontPairId | 'auto')}
          >
            <option value="auto">Tự động chọn theo ảnh nền</option>
            {FONT_PAIR_IDS.map((id) => (
              <option key={id} value={id}>
                {FONT_PAIR_SPECS[id].label}
              </option>
            ))}
          </Select>
        </Field>

        <Field>
          <Label>Hồ sơ chuyển động</Label>
          <Select
            value={preferredAnimation}
            onChange={(e) =>
              onPreferredAnimationChange(e.target.value as AnimationProfile | 'auto')
            }
          >
            <option value="auto">Tự động chọn theo phong cách</option>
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
            value={preferredAmbient}
            onChange={(e) => onPreferredAmbientChange(e.target.value as AmbientEffect | 'auto')}
          >
            <option value="auto">Tự động chọn</option>
            {AMBIENT_EFFECTS.map((id) => (
              <option key={id} value={id}>
                {AMBIENT_LABELS[id]}
              </option>
            ))}
          </Select>
        </Field>

        <Field>
          <Label>Mức độ đầy đủ các khối</Label>
          <Select
            value={sectionDensity}
            onChange={(e) =>
              onSectionDensityChange(e.target.value as 'compact' | 'standard' | 'full')
            }
          >
            <option value="compact">Cô đọng (6 khối chính)</option>
            <option value="standard">Tiêu chuẩn (9-10 khối)</option>
            <option value="full">Đầy đủ toàn bộ tính năng</option>
          </Select>
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-site-muted">
          {isGenerating
            ? `Quá trình phân tích ảnh & phối màu thường mất khoảng 10–25 giây (${aiElapsedSeconds}s)...`
            : 'Hệ thống sẽ dựa theo ảnh phông nền và mô tả để đề xuất màu sắc, cặp phông chữ và bố cục phù hợp.'}
        </p>
        <Button
          type="button"
          variant="primary"
          disabled={isGenerating || isSaving}
          loading={isGenerating}
          loadingLabel={`Đang phân tích & tạo thiết kế (${aiElapsedSeconds}s)...`}
          onClick={onGenerate}
        >
          {hasCustomOrExistingConfig
            ? 'Tạo lại thiết kế gợi ý tự động'
            : 'Tạo thiết kế gợi ý tự động'}
        </Button>
      </div>
    </Card>
  );
}
