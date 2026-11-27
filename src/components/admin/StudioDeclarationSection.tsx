'use client';

import type { SlugCheckState } from '@/components/admin/studio-api';
import {
  Button,
  Card,
  Field,
  FieldHint,
  Input,
  Label,
  Notice,
  PriceTag,
  Select,
} from '@/components/ui';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import type { TemplateStyleCategory } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

interface StudioDeclarationSectionProps {
  name: string;
  slug: string;
  description: string;
  styleCategory: TemplateStyleCategory;
  thumbnailUrl: string;
  backgroundPath: string;
  backgroundPreviewUrl: string | null;
  slugCheckState: SlugCheckState;
  pricingPackages: PricingPackageSpec[];
  isLoadingPricing: boolean;
  pricingError: string | null;
  selectedPricingCode: PricingPackageSpec['code'];
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onStyleCategoryChange: (value: TemplateStyleCategory) => void;
  onThumbnailUrlChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSelectPricingCode: (code: PricingPackageSpec['code']) => void;
  onReloadPricing: () => void;
}

/**
 * Mục 1 trong Xưởng thiết kế: khai báo thông tin cửa hàng và chọn gói giá tham chiếu.
 */
export function StudioDeclarationSection({
  name,
  slug,
  description,
  styleCategory,
  thumbnailUrl,
  backgroundPath,
  backgroundPreviewUrl,
  slugCheckState,
  pricingPackages,
  isLoadingPricing,
  pricingError,
  selectedPricingCode,
  onNameChange,
  onSlugChange,
  onStyleCategoryChange,
  onThumbnailUrlChange,
  onDescriptionChange,
  onSelectPricingCode,
  onReloadPricing,
}: StudioDeclarationSectionProps) {
  return (
    <Card as="section" className="space-y-4">
      <h2 className="font-serifEditorial text-lg font-semibold text-site-ink">
        1. Thông Tin Khai Báo Cửa Hàng
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <Label>Tên mẫu hiển thị</Label>
          <Input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ví dụ: Cổ Điển Hồng Phấn"
          />
        </Field>

        <Field>
          <Label>Đường dẫn riêng mẫu thiệp</Label>
          <Input
            type="text"
            value={slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="co-dien-hong-phan"
          />
          {slugCheckState.message && (
            <FieldHint
              className={
                slugCheckState.status === 'taken' || slugCheckState.status === 'invalid'
                  ? 'font-medium text-danger'
                  : slugCheckState.status === 'available'
                    ? 'text-success'
                    : ''
              }
            >
              {slugCheckState.message}
            </FieldHint>
          )}
        </Field>

        <Field>
          <Label>Danh mục phong cách</Label>
          <Select
            value={styleCategory}
            onChange={(e) => onStyleCategoryChange(e.target.value as TemplateStyleCategory)}
          >
            <option value="modern">Hiện đại</option>
            <option value="traditional">Truyền thống</option>
            <option value="chibi">Chibi</option>
            <option value="minimalist">Tối giản</option>
          </Select>
        </Field>

        <Field>
          <div className="flex items-center justify-between gap-2">
            <Label>Ảnh đại diện thẻ mẫu</Label>
            {(backgroundPreviewUrl || backgroundPath) && (
              <button
                type="button"
                onClick={() => {
                  const resolvedBg =
                    backgroundPreviewUrl || resolveTemplateAssetPublicUrl(backgroundPath);
                  if (resolvedBg) {
                    onThumbnailUrlChange(resolvedBg);
                  }
                }}
                className="rounded text-xs font-semibold text-site-accent-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2"
              >
                Dùng ảnh phông nền
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg border border-site-line bg-site-surface-soft">
              {thumbnailUrl.trim() ? (
                <img
                  src={thumbnailUrl}
                  alt="Ảnh đại diện thẻ mẫu"
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <Input
              type="text"
              value={thumbnailUrl}
              onChange={(e) => onThumbnailUrlChange(e.target.value)}
              placeholder="Nhập liên kết ảnh đại diện..."
            />
          </div>
        </Field>
      </div>

      <Field>
        <Label>Mô tả ngắn giới thiệu mẫu</Label>
        <Input
          type="text"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Phong cách thanh lịch với sắc hoa nhẹ nhàng phù hợp tiệc ngoài trời..."
        />
      </Field>

      {/* Bảng giá đồng bộ trực tiếp theo cấu hình hai gói chuẩn của cửa hàng */}
      <div className="space-y-2.5 border-t border-site-line pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-site-ink">
              Bảng giá áp dụng trên cửa hàng (đồng bộ theo gói chuẩn)
            </p>
            <p className="text-xs text-site-muted">
              Mọi mẫu sử dụng thống nhất các gói giá niêm yết của cửa hàng, không nhập giá lẻ thủ công.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={isLoadingPricing}
            loadingLabel="Đang đồng bộ..."
            onClick={onReloadPricing}
          >
            Đồng bộ lại bảng giá
          </Button>
        </div>

        {pricingError && <Notice variant="danger">{pricingError}</Notice>}

        {pricingPackages.length > 0 && (
          <div className="grid gap-2.5 sm:grid-cols-3">
            {pricingPackages.map((pkg) => {
              const isSelected = selectedPricingCode === pkg.code;
              return (
                <button
                  key={pkg.code}
                  type="button"
                  onClick={() => onSelectPricingCode(pkg.code)}
                  className={`rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-2 ${
                    isSelected
                      ? 'border-site-accent bg-site-accent-soft/35'
                      : 'border-site-line bg-site-surface-soft hover:border-site-line-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-site-ink">{pkg.name}</span>
                    <PriceTag
                      priceText={pkg.price_display}
                      size="sm"
                      className="text-site-accent-text"
                    />
                  </div>
                  <p className="mt-1 text-xs text-site-muted">
                    {pkg.photo_limit_label} • {pkg.retention_label}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
