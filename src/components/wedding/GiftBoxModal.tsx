'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useBodyScrollLock, useFocusTrap } from '@/hooks';
import { useClipboardCopy } from '@/hooks/useClipboardCopy';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import type { WeddingBankInfo } from '@/types/wedding.types';
import { downloadQrImage } from '@/utils/download-qr';
import type { PreferredGuestSide } from '@/utils/guest-personalization';
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, GiftIcon } from './ButtonIcons';
import { buildWeddingThemeCssVars, useWeddingThemeContext } from './theme-css-vars';

interface GiftBoxModalProps {
  bankInfo: WeddingBankInfo;
  theme: ResolvedWeddingTheme;
  styleCategory?: TemplateStyleCategory;
  sectionTitle?: string;
  preferredSide?: PreferredGuestSide;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  externalOpen?: boolean;
  onExternalClose?: () => void;
  renderTrigger?: (openModal: () => void) => React.ReactNode;
}

/**
 * Hộp mừng cưới đọc màu sắc, bo góc, kiểu viền và phông chữ từ biến CSS dùng chung (--t-*).
 */
export function GiftBoxModal({
  bankInfo,
  theme,
  styleCategory = 'modern',
  sectionTitle = 'Hộp Mừng Cưới',
  preferredSide = null,
  revealOnScroll = false,
  revealReady = true,
  externalOpen,
  onExternalClose,
  renderTrigger,
}: GiftBoxModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const effectiveOpen = externalOpen !== undefined ? externalOpen : isOpen;
  const closeModal = () => {
    setIsOpen(false);
    onExternalClose?.();
  };
  const [downloadingSide, setDownloadingSide] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const { copiedKey, notice: copyNotice, copy } = useClipboardCopy();
  const themeContext = useWeddingThemeContext();
  const portalCssVars = themeContext?.cssVars ?? buildWeddingThemeCssVars({ theme, styleCategory });
  const portalFontClass = themeContext?.fontClassName ?? '';

  useBodyScrollLock(effectiveOpen);
  useFocusTrap(modalPanelRef, effectiveOpen);

  useEffect(() => {
    if (!effectiveOpen) {
      return undefined;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [effectiveOpen]);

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

  return (
    <>
      {renderTrigger ? (
        renderTrigger(() => setIsOpen(true))
      ) : (
        <section className="px-4 py-12">
          <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="scale-pop">
            <div
              className="mx-auto max-w-3xl p-8 text-center"
              style={{
                backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                borderColor: 'var(--t-border-color)',
                borderStyle: 'solid',
                borderWidth: 'var(--t-border-width, 1px)',
                borderRadius: 'var(--t-radius-card, 16px)',
                boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
              }}
            >
              <p
                className="text-xs uppercase tracking-[0.26em]"
                style={{ color: `var(--t-accent, ${theme.primary_color})` }}
              >
                Gửi trao tấm lòng
              </p>
              <h2
                className="mt-2 py-0.5 text-2xl font-semibold leading-[1.35] sm:text-3xl"
                style={{ fontFamily: 'var(--t-font-heading)' }}
              >
                {sectionTitle}
              </h2>
              <p
                className="mx-auto mt-3 max-w-lg text-sm leading-relaxed"
                style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.8 }}
              >
                Sự hiện diện của quý khách là niềm vinh hạnh lớn nhất của gia đình. Nếu ở xa không thể
                tham dự trực tiếp, quý khách có thể gửi lời chúc và quà mừng qua thông tin bên dưới.
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-medium shadow-md transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
                  style={{
                    backgroundColor: `var(--t-accent, ${theme.primary_color})`,
                    color: 'var(--t-accent-text, #FFFFFF)',
                    borderRadius: 'var(--t-radius-button, 9999px)',
                  }}
                >
                  <GiftIcon className="h-4 w-4" />
                  <span>Mở hộp mừng cưới</span>
                </button>
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {effectiveOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/70 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${portalFontClass}`}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
            style={{
              ...portalCssVars,
              fontFamily: 'var(--t-font-body)',
            }}
          >
            <div
              ref={modalPanelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Thông tin chuyển khoản mừng cưới"
              className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto overscroll-contain p-6 shadow-2xl sm:p-8"
              style={{
                backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                borderColor: 'var(--t-border-color)',
                borderStyle: 'solid',
                borderWidth: 'var(--t-border-width, 1px)',
                borderRadius: 'var(--t-radius-card, 16px)',
                color: `var(--t-text-primary, ${theme.text_color})`,
              }}
            >
              <div
                className="flex items-start justify-between gap-4 border-b pb-4"
                style={{ borderColor: 'var(--t-border-muted)' }}
              >
                <div>
                  <p
                    className="text-xs uppercase tracking-[0.24em]"
                    style={{ color: `var(--t-accent, ${theme.primary_color})` }}
                  >
                    Quà mừng trực tuyến
                  </p>
                  <h3
                    className="mt-1 py-0.5 text-2xl font-semibold leading-[1.35]"
                    style={{ fontFamily: 'var(--t-font-heading)' }}
                  >
                    Thông Tin Mừng Cưới Hai Bên
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
                  style={{ borderColor: 'var(--t-border-muted)' }}
                  aria-label="Đóng hộp mừng cưới"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              {copyNotice && (
                <div
                  role="status"
                  className={`mt-4 rounded-xl px-4 py-2.5 text-center text-xs font-medium ${copyNotice.type === 'success'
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
                      className="flex flex-col items-center p-5 text-center"
                      style={{
                        backgroundColor: `var(--t-bg-primary, ${theme.background_color})`,
                        borderColor: 'var(--t-border-color)',
                        borderStyle: 'solid',
                        borderWidth: '1px',
                        borderRadius: 'calc(var(--t-radius-card, 16px) * 0.75)',
                      }}
                    >
                      <span
                        className="rounded-full px-3 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
                          color: `var(--t-accent, ${theme.primary_color})`,
                        }}
                      >
                        {sideTitle}
                      </span>

                      {account.qr_image_url && (
                        <div className="mt-4 w-full">
                          <div className="mx-auto w-fit overflow-hidden rounded-xl border border-black/10 bg-white p-2">
                            <img
                              src={account.qr_image_url}
                              alt={`Mã chuyển khoản ${sideTitle}`}
                              data-qr-image="true"
                              loading="lazy"
                              decoding="async"
                              className="mx-auto h-48 w-40 object-contain"
                            />
                          </div>
                          <p className="mt-1.5 text-xs opacity-70">
                            Nhấn giữ ảnh để lưu trực tiếp trên điện thoại
                          </p>
                        </div>
                      )}

                      <div className="mt-3 space-y-1 text-sm">
                        <p className="font-semibold">{account.bank_name}</p>
                        <p className="text-sm font-medium opacity-80">{account.account_holder}</p>
                        {account.branch && <p className="text-sm opacity-70">{account.branch}</p>}
                        <p
                          className="select-all pt-1 font-mono text-base font-semibold tracking-wider"
                          style={{ color: `var(--t-accent, ${theme.primary_color})` }}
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
                          className="inline-flex w-full items-center justify-center gap-2 border px-4 py-2 text-xs font-medium transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2"
                          style={{
                            borderColor: `var(--t-accent, ${theme.primary_color})`,
                            backgroundColor: isCopied
                              ? `var(--t-accent, ${theme.primary_color})`
                              : 'transparent',
                            color: isCopied
                              ? 'var(--t-accent-text, #FFFFFF)'
                              : `var(--t-accent, ${theme.primary_color})`,
                            borderRadius: 'var(--t-radius-button, 9999px)',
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
                            className="inline-flex w-full items-center justify-center gap-2 border bg-black/[0.03] px-4 py-2 text-xs font-medium transition hover:bg-black/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] focus-visible:ring-offset-2 disabled:opacity-60"
                            style={{
                              borderColor: 'var(--t-border-muted)',
                              borderRadius: 'var(--t-radius-button, 9999px)',
                            }}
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
          </div>,
          document.body,
        )}
    </>
  );
}
