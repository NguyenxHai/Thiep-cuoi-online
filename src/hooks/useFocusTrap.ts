'use client';

import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'details > summary',
].join(', ');

/** Danh sách các vùng bẫy focus đang hoạt động để xử lý đúng trường hợp nhiều hộp thoại lồng nhau. */
const activeTrapStack: HTMLElement[] = [];

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((element) => {
    if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    return element.getClientRects().length > 0;
  });
}

/**
 * Giữ con trỏ bàn phím (Tab / Shift+Tab) xoay vòng bên trong vùng chỉ định khi đang kích hoạt,
 * tự động đưa tiêu điểm vào phần tử ưu tiên khi mở và trả tiêu điểm về nút mở khi đóng.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
): void {
  useEffect(() => {
    if (!active) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    const previousFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    activeTrapStack.push(container);

    // Đưa tiêu điểm vào phần tử có [data-autofocus], nếu không có thì vào phần tử bấm được đầu tiên
    const focusableElements = getFocusableElements(container);
    const preferredElement =
      focusableElements.find((element) => element.hasAttribute('data-autofocus')) ??
      focusableElements[0] ??
      container;

    if (!container.contains(document.activeElement)) {
      if (preferredElement === container && !container.hasAttribute('tabindex')) {
        container.setAttribute('tabindex', '-1');
      }
      preferredElement.focus({ preventScroll: true });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Tab' || !container) {
        return;
      }

      // Chỉ xử lý điều hướng phím Tab ở vùng bẫy trên cùng khi có nhiều hộp thoại mở cùng lúc
      if (activeTrapStack[activeTrapStack.length - 1] !== container) {
        return;
      }

      const items = getFocusableElements(container);
      if (items.length === 0) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (!firstItem || !lastItem) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }
      const activeElement = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!activeElement || activeElement === firstItem || !container.contains(activeElement)) {
          event.preventDefault();
          lastItem.focus();
        }
        return;
      }

      if (!activeElement || activeElement === lastItem || !container.contains(activeElement)) {
        event.preventDefault();
        firstItem.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      const stackIndex = activeTrapStack.lastIndexOf(container);
      if (stackIndex !== -1) {
        activeTrapStack.splice(stackIndex, 1);
      }

      if (previousFocusedElement && document.contains(previousFocusedElement)) {
        previousFocusedElement.focus({ preventScroll: true });
      }
    };
  }, [containerRef, active]);
}
