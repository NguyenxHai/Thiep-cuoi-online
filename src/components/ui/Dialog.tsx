'use client';

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useFocusTrap } from '@/hooks/useFocusTrap';

/** Ngăn xếp toàn cục theo dõi thứ tự mở hộp thoại để phím Escape chỉ đóng hộp thoại trên cùng. */
const activeDialogStack: string[] = [];

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeOnBackdropClick?: boolean;
  maxWidthClassName?: string;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Hộp thoại nổi chuẩn hóa cho lớp nền tảng:
 * - Bẫy tiêu điểm bàn phím, trả tiêu điểm về nút mở khi đóng.
 * - Khóa cuộn trang nền an toàn khi mở nhiều hộp thoại lồng nhau.
 * - Điện thoại hiển thị dạng tấm trượt từ cạnh dưới, máy tính hiển thị giữa màn hình.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  closeOnBackdropClick = true,
  maxWidthClassName = 'sm:max-w-lg',
  footer,
  children,
}: DialogProps) {
  const instanceId = useId();
  const titleId = `${instanceId}-dialog-title`;
  const descriptionId = `${instanceId}-dialog-description`;
  const panelRef = useRef<HTMLDivElement>(null);
  const mouseDownOnBackdropRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useBodyScrollLock(open);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open) {
      mouseDownOnBackdropRef.current = false;
      return;
    }

    activeDialogStack.push(instanceId);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return;
      }

      if (activeDialogStack[activeDialogStack.length - 1] !== instanceId) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      onCloseRef.current();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      mouseDownOnBackdropRef.current = false;
      document.removeEventListener('keydown', handleKeyDown);
      const index = activeDialogStack.lastIndexOf(instanceId);
      if (index !== -1) {
        activeDialogStack.splice(index, 1);
      }
    };
  }, [open, instanceId]);

  if (!open) {
    return null;
  }

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    mouseDownOnBackdropRef.current = event.target === event.currentTarget;
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    const startedOnBackdrop = mouseDownOnBackdropRef.current;
    mouseDownOnBackdropRef.current = false;

    if (!closeOnBackdropClick || !startedOnBackdrop) {
      return;
    }
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-site-line bg-site-surface pb-[env(safe-area-inset-bottom)] text-site-ink shadow-2xl sm:rounded-3xl ${maxWidthClassName}`.trim()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-site-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-serifEditorial text-balance text-xl font-bold leading-snug text-site-ink"
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-site-muted">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-site-muted transition duration-150 ease-out hover:bg-site-surface-soft hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-surface"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">{children}</div>

        {footer && (
          <div className="shrink-0 border-t border-site-line px-5 py-4 sm:px-6">{footer}</div>
        )}
      </div>
    </div>
  );
}
