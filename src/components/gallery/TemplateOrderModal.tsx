'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { SilentHoneypotField } from '@/components/shared/SilentHoneypotField';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  buildFormShieldSubmission,
  prepareFormShield,
} from '@/security/client-human-shield';
import {
  Button,
  Dialog,
  Field,
  FieldHint,
  Input,
  Label,
  Notice,
  PriceTag,
  Textarea,
} from '@/components/ui';
import {
  PRICING_PACKAGE_LIST,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import type { TemplateSummary } from '@/types/template.types';
import { copyTextToClipboard } from '@/utils/clipboard';

interface TemplateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: TemplateSummary;
  initialPackageType?: PricingPackageType;
  pricingPackages?: PricingPackageSpec[];
  defaultZaloUrl: string;
}

interface SubmittedOrderState {
  clipboardMessage: string;
  zaloUrl: string;
  copiedAutomatically: boolean;
}

/**
 * Cửa sổ nổi tiếp nhận yêu cầu đặt làm mẫu thiệp:
 * - Lưu thông tin đơn hàng (Gói 199k/399k/799k, Tên, Số Zalo) xuống máy chủ và báo về Telegram Bot.
 * - Tự động sao chép ngữ cảnh "Mình muốn đặt mẫu [Tên mẫu] - Gói [Giá]" vào bộ nhớ máy để khách dán ngay khi mở Zalo.
 */
export function TemplateOrderModal({
  isOpen,
  onClose,
  template,
  initialPackageType = 'basic',
  pricingPackages = PRICING_PACKAGE_LIST,
  defaultZaloUrl,
}: TemplateOrderModalProps) {
  const [selectedPackage, setSelectedPackage] = useState<PricingPackageType>(initialPackageType);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customIdea, setCustomIdea] = useState('');
  const [honeypotValue, setHoneypotValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<SubmittedOrderState | null>(null);
  const [manualCopied, setManualCopied] = useState(false);

  useEffect(() => {
    setSelectedPackage(initialPackageType);
    if (isOpen) {
      void prepareFormShield('order');
    }
  }, [initialPackageType, isOpen]);

  const hasUnsavedInput = Boolean(
    !submittedState &&
      (customerName.trim() || customerPhone.trim() || customIdea.trim()),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const shieldProof = await buildFormShieldSubmission('order', honeypotValue);
      if (!shieldProof) {
        setErrorMessage('Chưa thể xác nhận phiên thao tác trên trình duyệt. Vui lòng thử lại.');
        return;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_id: template.id,
          template_slug: template.slug,
          template_name: template.name,
          package_type: selectedPackage,
          customer_name: customerName,
          customer_zalo_phone: customerPhone,
          ...(customIdea.trim() ? { custom_idea: customIdea.trim() } : {}),
          _shield: shieldProof,
        }),
      });

      const payload = (await response.json()) as {
        clipboard_message?: string;
        zalo_url?: string;
        error?: string;
      };

      if (!response.ok || !payload.clipboard_message) {
        setErrorMessage(payload.error || 'Chưa thể gửi yêu cầu lúc này. Vui lòng thử lại.');
        return;
      }

      const copied = await copyTextToClipboard(payload.clipboard_message);
      setSubmittedState({
        clipboardMessage: payload.clipboard_message,
        zaloUrl: payload.zalo_url || defaultZaloUrl,
        copiedAutomatically: copied,
      });
    } catch {
      setErrorMessage('Kết nối tạm gián đoạn. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyAgain() {
    if (!submittedState) {
      return;
    }
    const ok = await copyTextToClipboard(submittedState.clipboardMessage);
    if (ok) {
      setManualCopied(true);
      setTimeout(() => setManualCopied(false), 2500);
    }
  }

  function handleResetAndClose() {
    setErrorMessage(null);
    setSubmittedState(null);
    setCustomIdea('');
    setHoneypotValue('');
    setManualCopied(false);
    onClose();
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleResetAndClose}
      title={template.name}
      description="Đặt làm mẫu thiệp cưới trực tuyến"
      closeOnBackdropClick={!hasUnsavedInput}
    >
      {!submittedState ? (
        <form
          onSubmit={handleSubmit}
          onFocusCapture={() => {
            void prepareFormShield('order');
          }}
          className="space-y-5"
        >
          <SilentHoneypotField value={honeypotValue} onChange={setHoneypotValue} />
          {/* Bước 1: Chọn gói dịch vụ */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-site-ink">
              Chọn gói dịch vụ
            </legend>
            <div className="grid gap-2.5">
              {pricingPackages.map((pkg) => {
                const isSelected = selectedPackage === pkg.code;
                return (
                  <button
                    key={pkg.code}
                    type="button"
                    onClick={() => setSelectedPackage(pkg.code)}
                    aria-pressed={isSelected}
                    className={`rounded-2xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-surface ${
                      isSelected
                        ? 'border-site-accent bg-site-accent-soft/50 ring-1 ring-site-accent'
                        : 'border-site-line-strong bg-site-surface-soft hover:border-site-accent/60'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-site-ink">{pkg.name}</span>
                      <PriceTag
                        priceText={pkg.price_display}
                        size="sm"
                        className="text-site-accent-text"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-site-muted">
                      {pkg.photo_limit_label} - {pkg.retention_label}
                      {pkg.allow_video ? ' - Kèm 1 video dưới 30s' : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {selectedPackage === 'vip' && (
            <div className="rounded-2xl border border-site-line bg-site-accent-soft/40 p-4">
              <Field id="order-custom-idea">
                <Label>
                  Ý tưởng làm thiệp theo yêu cầu (tùy chọn số lượng ảnh &amp; video dưới 30s)
                </Label>
                <FieldHint>
                  Bạn có thể mô tả phong cách mong muốn, dự kiến số lượng ảnh và video sẽ gửi qua Zalo để cửa hàng hoàn thiện và gắn video lên thiệp cho bạn.
                </FieldHint>
                <Textarea
                  rows={3}
                  maxLength={1000}
                  value={customIdea}
                  onChange={(event) => setCustomIdea(event.target.value)}
                  placeholder="Ví dụ: Thiết kế theo tông đỏ truyền thống, khoảng 40 ảnh cưới và gắn 1 video kỷ niệm 25 giây ở trên phần lời chúc..."
                />
              </Field>
            </div>
          )}

          {/* Bước 2: Nhập Tên và Số điện thoại (Zalo) */}
          <Field id="order-customer-name" required>
            <Label>Tên của bạn (hoặc tên cặp đôi)</Label>
            <Input
              type="text"
              data-autofocus
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Ví dụ: Nguyễn Văn Huấn"
            />
          </Field>

          <Field id="order-customer-phone" required>
            <Label>Số điện thoại (Zalo) để nhận tư vấn và nhận thiệp</Label>
            <Input
              type="tel"
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              placeholder="Ví dụ: 0912345678"
            />
          </Field>

          {errorMessage && <Notice variant="danger">{errorMessage}</Notice>}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            loadingLabel="Đang gửi yêu cầu..."
          >
            Gửi yêu cầu
          </Button>
        </form>
      ) : (
        <div className="space-y-5">
          <Notice variant="success">
            Đã gửi thông tin thành công. Bạn có thể mở Zalo để cửa hàng tư vấn và tiếp nhận thông tin cưới ngay.
          </Notice>

          <div className="rounded-2xl border border-site-line bg-site-surface-soft p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-site-ink">
                {submittedState.copiedAutomatically
                  ? 'Nội dung đã được tự động sao chép, bạn chỉ cần Dán vào khung chat Zalo:'
                  : 'Vui lòng sao chép nội dung dưới đây và Dán vào khung chat Zalo:'}
              </p>
              <Button variant="secondary" size="sm" onClick={handleCopyAgain}>
                {manualCopied ? 'Đã sao chép' : 'Sao chép lại'}
              </Button>
            </div>
            <p className="mt-2.5 rounded-xl border border-site-line bg-site-surface p-3 text-sm font-medium text-site-ink">
              {submittedState.clipboardMessage}
            </p>
          </div>

          <ZaloConsultButton
            href={submittedState.zaloUrl}
            label="Nhắn Zalo ngay"
            className="w-full"
          />

          <Button variant="secondary" size="md" fullWidth onClick={handleResetAndClose}>
            Đóng cửa sổ
          </Button>
        </div>
      )}
    </Dialog>
  );
}
