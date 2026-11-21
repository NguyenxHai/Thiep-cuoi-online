'use client';

import { useState } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useClipboardCopy } from '@/hooks/useClipboardCopy';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { WeddingBankInfo } from '@/types/wedding.types';
import { downloadQrImage } from '@/utils/download-qr';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, GiftIcon } from './ButtonIcons';

interface GiftBoxModalProps {
  bankInfo: WeddingBankInfo;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  preferredSide?: PreferredGuestSide;
  revealOnScroll?: boolean;
  revealReady?: boolean;
}

/**
 * Hộp mừng cưới hiển thị ảnh mã QR thuần và thông tin ngân hàng Nhà Trai - Nhà Gái,
 * kèm nút sao chép số tài khoản tương thích Webview và nút tải ảnh mã QR về điện thoại.
 */
export function GiftBoxModal({
  bankInfo,
  theme,
  styleCategory,
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
}: GiftBoxModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [downloadingSide, setDownloadingSide] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const { copiedKey, notice: copyNotice, copy } = useClipboardCopy();

  if (!bankInfo || bankInfo.length === 0) {
    return null;
  }

  const orderedBankInfo = preferredSide
    ? [...bankInfo].sort((a, b) => {
        if (a.side === preferredSide && b.side !== preferredSide) return -1;
        if (b.side === preferredSide && a.side !== preferredSide) return 1;
        return 0;
      })
    : bankInfo;

  const handleDownloadQr = async (qrUrl: string, side: 'groom' | 'bride', accountNumber: string) => {
    const sideKey = `${side}-${accountNumber}`;
    const sideFilePrefix = side === 'groom' ? 'qr-nha-trai' : 'qr-nha-gai';
    setDownloadingSide(sideKey);
    setDownloadNotice(null);

    try {
      await downloadQrImage(qrUrl, `${sideFilePrefix}-${accountNumber}`);
      setDownloadNotice(
        `Đã chuẩn bị ảnh mã QR (${side === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}). Nếu trình duyệt chưa tự lưu, quý khách có thể nhấn giữ trực tiếp vào ảnh mã QR để lưu.`,
      );
    } finally {
      setDownloadingSide(null);
    }
  };

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';

  return (
    <section className="py-12 px-4">
      <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="scale-pop">
      <div
        className={`mx-auto max-w-3xl p-8 text-center ${
          isTraditional
            ? 'border-2 border-[#D4AF37]/70 bg-[#FFFDF8]'
            : isMinimalist
              ? 'border border-[#DCD8CF] bg-white'
              : 'rounded-2xl border bg-white shadow-sm'
        }`}
        style={{
          borderColor: isTraditional
            ? '#D4AF37'
            : isMinimalist
              ? '#DCD8CF'
              : `${theme.primary_color}30`,
        }}
      >
        <p
          className="text-xs uppercase tracking-[0.26em]"
          style={{ color: theme.primary_color }}
        >
          Gửi trao tấm lòng
        </p>
        <h2
          className="mt-2 text-2xl font-semibold sm:text-3xl"
          style={{
            fontFamily: isTraditional
              ? 'var(--font-cormorant), Georgia, serif'
              : isMinimalist
                ? 'var(--font-lora), Georgia, serif'
                : 'var(--font-playfair), Georgia, serif',
          }}
        >
          Hộp Mừng Cưới
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed opacity-80">
          Sự hiện diện của quý khách là niềm vinh hạnh lớn nhất của gia đình. Nếu ở xa không thể
          tham dự trực tiếp, quý khách có thể gửi lời chúc và quà mừng qua thông tin bên dưới.
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-full px-7 py-3 text-sm font-medium text-white shadow-md transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ backgroundColor: theme.primary_color }}
          >
            <GiftIcon className="h-4 w-4" />
            <span>Mở hộp mừng cưới</span>
          </button>
        </div>
      </div>
      </ScrollReveal>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/70 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-label="Thông tin chuyển khoản mừng cưới"
        >
          <div
            className={`relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto overscroll-contain p-6 sm:p-8 ${
              isTraditional
                ? 'border-2 border-[#D4AF37] bg-[#FFFDF8]'
                : isMinimalist
                  ? 'border border-[#DCD8CF] bg-[#FAFAF8]'
                  : 'rounded-2xl bg-white shadow-2xl'
            }`}
            style={{ color: theme.text_color }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.24em]"
                  style={{ color: theme.primary_color }}
                >
                  Quà mừng trực tuyến
                </p>
                <h3
                  className="mt-1 text-2xl font-semibold"
                  style={{
                    fontFamily: isTraditional
                      ? 'var(--font-cormorant), Georgia, serif'
                      : isMinimalist
                        ? 'var(--font-lora), Georgia, serif'
                        : 'var(--font-playfair), Georgia, serif',
                  }}
                >
                  Thông Tin Mừng Cưới Hai Bên
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 transition hover:bg-black/5 focus:outline-none"
                aria-label="Đóng hộp mừng cưới"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            {copyNotice && (
              <div
                role="status"
                className={`mt-4 rounded-xl px-4 py-2.5 text-center text-xs font-medium ${
                  copyNotice.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {copyNotice.text}
              </div>
            )}

            {downloadNotice && (
              <div
                role="status"
                className="mt-3 rounded-xl bg-slate-100 px-4 py-2.5 text-center text-xs text-slate-700"
              >
                {downloadNotice}
              </div>
            )}

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {orderedBankInfo.map((account) => {
                const accountKey = `${account.side}-${account.account_number}`;
                const isCopied = copiedKey === accountKey;
                const isDownloading = downloadingSide === accountKey;
                const sideTitle =
                  account.side === 'groom' ? 'Mừng cưới Nhà Trai' : 'Mừng cưới Nhà Gái';

                return (
                  <div
                    key={accountKey}
                    className={`flex flex-col items-center p-5 text-center ${
                      isTraditional
                        ? 'border border-[#D4AF37]/60 bg-white'
                        : 'rounded-xl border border-black/10 bg-white'
                    }`}
                  >
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: theme.secondary_color,
                        color: theme.primary_color,
                      }}
                    >
                      {sideTitle}
                    </span>

                    {account.qr_image_url && (
                      <div className="mt-4">
                        <div className="overflow-hidden rounded-xl border border-black/10 bg-white p-2">
                          <img
                            src={account.qr_image_url}
                            alt={`Mã chuyển khoản ${sideTitle}`}
                            data-qr-image="true"
                            loading="lazy"
                            decoding="async"
                            className="h-48 w-40 object-contain"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] opacity-60">
                          Nhấn giữ ảnh để lưu trực tiếp trên điện thoại
                        </p>
                      </div>
                    )}

                    <div className="mt-3 space-y-1 text-sm">
                      <p className="font-semibold">{account.bank_name}</p>
                      <p className="text-xs opacity-75">{account.account_holder}</p>
                      {account.branch && <p className="text-xs opacity-65">{account.branch}</p>}
                      <p
                        className="pt-1 font-mono text-base font-semibold tracking-wider select-all"
                        style={{ color: theme.primary_color }}
                      >
                        {account.account_number}
                      </p>
                    </div>

                    <div className="mt-4 flex w-full flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copy(account.account_number, accountKey, 'số tài khoản')
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition hover:opacity-90 focus:outline-none"
                        style={{
                          borderColor: theme.primary_color,
                          backgroundColor: isCopied ? theme.primary_color : 'transparent',
                          color: isCopied ? '#FFFFFF' : theme.primary_color,
                        }}
                      >
                        {isCopied ? (
                          <>
                            <CheckIcon className="h-3.5 w-3.5" />
                            <span>Đã sao chép số tài khoản</span>
                          </>
                        ) : (
                          <>
                            <CopyIcon className="h-3.5 w-3.5" />
                            <span>Sao chép số tài khoản</span>
                          </>
                        )}
                      </button>

                      {account.qr_image_url && (
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={() =>
                            handleDownloadQr(
                              account.qr_image_url!,
                              account.side,
                              account.account_number,
                            )
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-black/[0.03] px-4 py-2 text-xs font-medium transition hover:bg-black/[0.07] focus:outline-none disabled:opacity-60"
                        >
                          <DownloadIcon className="h-3.5 w-3.5" />
                          <span>{isDownloading ? 'Đang tạo tệp ảnh...' : 'Tải mã QR'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
