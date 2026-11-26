'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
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
 * - Lưu thông tin đơn hàng (Gói 199k/399k, Tên, Số Zalo) xuống máy chủ và báo về Telegram Bot.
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<SubmittedOrderState | null>(null);
  const [manualCopied, setManualCopied] = useState(false);

  useEffect(() => {
    setSelectedPackage(initialPackageType);
  }, [initialPackageType, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const primaryColor = template.default_config.primary_color ?? '#8C3B4A';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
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
    setManualCopied(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={handleResetAndClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: primaryColor }}
            >
              Đặt Làm Mẫu Thiệp
            </p>
            <h3
              id="order-modal-title"
              className="mt-1 text-xl font-semibold text-[#2D2426] sm:text-2xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              {template.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-full border border-black/15 px-3.5 py-1.5 text-xs font-semibold text-[#2D2426] transition hover:bg-black/5"
          >
            Đóng
          </button>
        </div>

        {!submittedState ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Bước 1: Chọn gói dịch vụ */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]/80">
                Chọn gói dịch vụ
              </p>
              <div className="mt-2.5 grid gap-2.5">
                {pricingPackages.map((pkg) => {
                  const isSelected = selectedPackage === pkg.code;
                  return (
                    <button
                      key={pkg.code}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.code)}
                      aria-pressed={isSelected}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[#8C3B4A] bg-[#FFF9FA] ring-1 ring-[#8C3B4A]'
                          : 'border-black/15 bg-[#FAF8F5] hover:border-black/30'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-[#2D2426]">{pkg.name}</span>
                        <span className="text-sm font-bold text-[#8C3B4A]">
                          {pkg.price_display}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#2D2426]/75">
                        {pkg.photo_limit_label} - {pkg.retention_label}
                        {pkg.allow_video ? ' - Kèm 1 video dưới 30s' : ''}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedPackage === 'vip' && (
              <div className="rounded-2xl border border-[#8C3B4A]/25 bg-[#FFF9FA] p-4">
                <label
                  htmlFor="order-custom-idea"
                  className="block text-xs font-semibold text-[#2D2426]"
                >
                  Ý tưởng làm thiệp theo yêu cầu (tùy chọn số lượng ảnh &amp; video dưới 30s)
                </label>
                <p className="mt-1 text-[11px] leading-relaxed text-[#2D2426]/70">
                  Bạn có thể mô tả phong cách mong muốn, dự kiến số lượng ảnh và video sẽ gửi qua Zalo để cửa hàng hoàn thiện và gắn video lên thiệp cho bạn.
                </p>
                <textarea
                  id="order-custom-idea"
                  rows={3}
                  maxLength={1000}
                  value={customIdea}
                  onChange={(event) => setCustomIdea(event.target.value)}
                  placeholder="Ví dụ: Thiết kế theo tông đỏ truyền thống, khoảng 40 ảnh cưới và gắn 1 video kỷ niệm 25 giây ở trên phần lời chúc..."
                  className="mt-2 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>
            )}

            {/* Bước 2: Nhập Tên và Số điện thoại (Zalo) */}
            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-xs font-semibold text-[#2D2426]"
              >
                Tên của bạn (hoặc tên cặp đôi)
              </label>
              <input
                id="order-customer-name"
                type="text"
                required
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Ví dụ: Nguyễn Văn Huấn"
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
              />
            </div>

            <div>
              <label
                htmlFor="order-customer-phone"
                className="block text-xs font-semibold text-[#2D2426]"
              >
                Số điện thoại (Zalo) để nhận tư vấn và nhận thiệp
              </label>
              <input
                id="order-customer-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder="Ví dụ: 0912345678"
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
              />
            </div>

            {errorMessage && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: primaryColor }}
            >
              {isSubmitting ? 'Đang gửi yêu cầu...' : 'Gửi Yêu Cầu'}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
              Đã gửi thông tin! Chuyển sang Zalo để nhận tư vấn...
            </div>

            <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#2D2426]/80">
                  {submittedState.copiedAutomatically
                    ? 'Nội dung đã được tự động sao chép, bạn chỉ cần Dán vào khung chat Zalo:'
                    : 'Vui lòng sao chép nội dung dưới đây và Dán vào khung chat Zalo:'}
                </p>
                <button
                  type="button"
                  onClick={handleCopyAgain}
                  className="shrink-0 rounded-full border border-black/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#2D2426] transition hover:border-[#8C3B4A]"
                >
                  {manualCopied ? 'Đã sao chép' : 'Sao chép lại'}
                </button>
              </div>
              <p className="mt-2.5 rounded-xl border border-black/10 bg-white p-3 text-xs font-medium text-[#2D2426]">
                {submittedState.clipboardMessage}
              </p>
            </div>

            <ZaloConsultButton
              href={submittedState.zaloUrl}
              label="Nhắn Zalo ngay"
              className="w-full py-3.5"
            />

            <button
              type="button"
              onClick={handleResetAndClose}
              className="inline-flex w-full items-center justify-center rounded-full border border-black/15 px-6 py-2.5 text-xs font-semibold text-[#2D2426] transition hover:bg-black/5"
            >
              Đóng cửa sổ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
