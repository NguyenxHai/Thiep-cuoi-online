'use client';

import { useState } from 'react';
import { Button, Card, Field, Input, Label, Textarea } from '@/components/ui';
import type { PricingPackageSpec, PricingPackageType } from '@/config/pricing-packages';

interface AdminPricingTabProps {
  pricingPackages: PricingPackageSpec[];
  onPricingPackagesChange: (nextPackages: PricingPackageSpec[]) => void;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab cấu hình bảng giá chung các gói dịch vụ áp dụng trên trang chủ và trang chi tiết mẫu.
 */
export function AdminPricingTab({
  pricingPackages,
  onPricingPackagesChange,
  onNotice,
  onError,
}: AdminPricingTabProps) {
  const initialBasic = pricingPackages.find((p) => p.code === 'basic') ?? pricingPackages[0];
  const initialPremium = pricingPackages.find((p) => p.code === 'premium') ?? pricingPackages[1];
  const initialVip = pricingPackages.find((p) => p.code === 'vip') ?? pricingPackages[2];

  const [basicName, setBasicName] = useState(initialBasic?.name ?? 'Gói Cơ bản');
  const [basicPrice, setBasicPrice] = useState(String(initialBasic?.price_vnd ?? 199000));
  const [basicMaxPhotos, setBasicMaxPhotos] = useState(
    String(initialBasic?.max_album_photos ?? 10),
  );
  const [basicSummary, setBasicSummary] = useState(initialBasic?.summary ?? '');
  const [basicHighlights, setBasicHighlights] = useState(
    (initialBasic?.highlights ?? []).join('\n'),
  );

  const [premiumName, setPremiumName] = useState(initialPremium?.name ?? 'Gói Nâng cao');
  const [premiumPrice, setPremiumPrice] = useState(String(initialPremium?.price_vnd ?? 399000));
  const [premiumMaxPhotos, setPremiumMaxPhotos] = useState(
    String(initialPremium?.max_album_photos ?? 30),
  );
  const [premiumSummary, setPremiumSummary] = useState(initialPremium?.summary ?? '');
  const [premiumHighlights, setPremiumHighlights] = useState(
    (initialPremium?.highlights ?? []).join('\n'),
  );

  const [vipName, setVipName] = useState(initialVip?.name ?? 'Gói Premium');
  const [vipPrice, setVipPrice] = useState(String(initialVip?.price_vnd ?? 799000));
  const [vipSummary, setVipSummary] = useState(initialVip?.summary ?? '');
  const [vipHighlights, setVipHighlights] = useState((initialVip?.highlights ?? []).join('\n'));
  const [isSavingPricing, setIsSavingPricing] = useState(false);

  async function handleSavePricingPackage(packageType: PricingPackageType) {
    onError(null);
    onNotice(null);
    setIsSavingPricing(true);

    const payload =
      packageType === 'basic'
        ? {
            package_type: 'basic' as const,
            name: basicName,
            price_vnd: Number.parseInt(basicPrice, 10) || 0,
            max_album_photos: Math.max(1, Number.parseInt(basicMaxPhotos, 10) || 10),
            retention_months: null,
            summary: basicSummary,
            highlights: basicHighlights
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          }
        : packageType === 'premium'
          ? {
              package_type: 'premium' as const,
              name: premiumName,
              price_vnd: Number.parseInt(premiumPrice, 10) || 0,
              max_album_photos: Math.max(1, Number.parseInt(premiumMaxPhotos, 10) || 30),
              retention_months: null,
              summary: premiumSummary,
              highlights: premiumHighlights
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : {
              package_type: 'vip' as const,
              name: vipName,
              price_vnd: Number.parseInt(vipPrice, 10) || 0,
              max_album_photos: null,
              retention_months: null,
              summary: vipSummary,
              highlights: vipHighlights
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            };

    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as {
        pricing_packages?: PricingPackageSpec[];
        warning?: string;
        error?: string;
      };
      if (!res.ok || !body.pricing_packages) {
        onError(body.error || 'Chưa thể lưu cấu hình bảng giá.');
        return;
      }

      onPricingPackagesChange(body.pricing_packages);
      onNotice(body.warning || 'Đã cập nhật Bảng giá chung và đồng bộ sang trang chủ.');
    } catch {
      onError('Lỗi kết nối khi lưu bảng giá.');
    } finally {
      setIsSavingPricing(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* Gói Cơ bản */}
      <Card variant="surface" className="space-y-4 rounded-3xl">
        <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
          Cấu hình {basicName}
        </h2>
        <Field>
          <Label>Tên hiển thị gói</Label>
          <Input
            type="text"
            value={basicName}
            onChange={(e) => setBasicName(e.target.value)}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field>
            <Label>Giá bán (VNĐ)</Label>
            <Input
              type="number"
              min={0}
              value={basicPrice}
              onChange={(e) => setBasicPrice(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Số ảnh tối đa</Label>
            <Input
              type="number"
              min={1}
              value={basicMaxPhotos}
              onChange={(e) => setBasicMaxPhotos(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Thời hạn</Label>
            <Input type="text" disabled value="Vĩnh viễn" />
          </Field>
        </div>
        <Field>
          <Label>Mô tả tóm tắt</Label>
          <Textarea
            rows={2}
            value={basicSummary}
            onChange={(e) => setBasicSummary(e.target.value)}
          />
        </Field>
        <Field>
          <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
          <Textarea
            rows={4}
            value={basicHighlights}
            onChange={(e) => setBasicHighlights(e.target.value)}
          />
        </Field>
        <Button
          variant="primary"
          size="md"
          fullWidth
          loading={isSavingPricing}
          loadingLabel="Đang lưu..."
          onClick={() => handleSavePricingPackage('basic')}
        >
          Lưu cấu hình gói 1
        </Button>
      </Card>

      {/* Gói Nâng cao */}
      <Card variant="soft" className="space-y-4 rounded-3xl border border-site-line">
        <h2 className="font-serifEditorial text-xl font-semibold text-site-accent-text">
          Cấu hình {premiumName}
        </h2>
        <Field>
          <Label>Tên hiển thị gói</Label>
          <Input
            type="text"
            value={premiumName}
            onChange={(e) => setPremiumName(e.target.value)}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field>
            <Label>Giá bán (VNĐ)</Label>
            <Input
              type="number"
              min={0}
              value={premiumPrice}
              onChange={(e) => setPremiumPrice(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Số ảnh tối đa</Label>
            <Input
              type="number"
              min={1}
              max={200}
              value={premiumMaxPhotos}
              onChange={(e) => setPremiumMaxPhotos(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Thời hạn</Label>
            <Input type="text" disabled value="Vĩnh viễn" />
          </Field>
        </div>
        <Field>
          <Label>Mô tả tóm tắt</Label>
          <Textarea
            rows={2}
            value={premiumSummary}
            onChange={(e) => setPremiumSummary(e.target.value)}
          />
        </Field>
        <Field>
          <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
          <Textarea
            rows={4}
            value={premiumHighlights}
            onChange={(e) => setPremiumHighlights(e.target.value)}
          />
        </Field>
        <Button
          variant="primary"
          size="md"
          fullWidth
          loading={isSavingPricing}
          loadingLabel="Đang lưu..."
          onClick={() => handleSavePricingPackage('premium')}
        >
          Lưu cấu hình gói 2
        </Button>
      </Card>

      {/* Gói Premium (799k) */}
      <Card variant="highlight" className="space-y-4 rounded-3xl">
        <h2 className="font-serifEditorial text-xl font-semibold text-site-accent-text">
          Cấu hình {vipName}
        </h2>
        <Field>
          <Label>Tên hiển thị gói</Label>
          <Input
            type="text"
            value={vipName}
            onChange={(e) => setVipName(e.target.value)}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field>
            <Label>Giá bán (VNĐ)</Label>
            <Input
              type="number"
              min={0}
              value={vipPrice}
              onChange={(e) => setVipPrice(e.target.value)}
            />
          </Field>
          <Field>
            <Label>Số ảnh tối đa</Label>
            <Input type="text" disabled value="Tùy chọn" />
          </Field>
          <Field>
            <Label>Video gắn kèm</Label>
            <Input type="text" disabled value="1 video <30s" />
          </Field>
        </div>
        <Field>
          <Label>Mô tả tóm tắt</Label>
          <Textarea
            rows={2}
            value={vipSummary}
            onChange={(e) => setVipSummary(e.target.value)}
          />
        </Field>
        <Field>
          <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
          <Textarea
            rows={4}
            value={vipHighlights}
            onChange={(e) => setVipHighlights(e.target.value)}
          />
        </Field>
        <Button
          variant="primary"
          size="md"
          fullWidth
          loading={isSavingPricing}
          loadingLabel="Đang lưu..."
          onClick={() => handleSavePricingPackage('vip')}
        >
          Lưu cấu hình gói 3
        </Button>
      </Card>
    </div>
  );
}
