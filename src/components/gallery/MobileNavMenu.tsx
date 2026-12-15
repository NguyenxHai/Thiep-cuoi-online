'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { SmoothScrollLink } from '@/components/shared/SmoothScrollLink';
import { RandomSampleWeddingLink } from './RandomSampleWeddingLink';

interface MobileNavMenuProps {
  sampleSlug: string;
  templateSlugs?: string[];
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg';

/**
 * Nút mở và danh sách điều hướng thả xuống trên màn hình điện thoại cho thanh đầu trang chủ.
 */
export function MobileNavMenu({ sampleSlug, templateSlugs = [] }: MobileNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        toggleButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative lg:hidden">
      <button
        ref={toggleButtonRef}
        type="button"
        aria-label={isOpen ? 'Đóng menu' : 'Mở menu'}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-site-line-strong bg-site-surface text-site-ink transition hover:bg-site-surface-soft ${FOCUS_RING}`}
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
          {isOpen ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </>
          )}
        </svg>
      </button>

      {isOpen && (
        <nav
          id={menuId}
          aria-label="Điều hướng điện thoại"
          className="absolute right-0 top-14 z-50 w-60 rounded-2xl border border-site-line-strong bg-site-surface/95 p-2 text-site-ink shadow-2xl backdrop-blur-md"
        >
          <ul className="space-y-1">
            <li>
              <SmoothScrollLink
                href="#danh-sach-mau"
                onClick={closeMenu}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-site-ink transition hover:bg-site-surface-soft ${FOCUS_RING}`}
              >
                Mẫu thiệp
              </SmoothScrollLink>
            </li>
            <li>
              <RandomSampleWeddingLink
                sampleSlug={sampleSlug}
                templateSlugs={templateSlugs}
                label="Xem thiệp thực tế"
                onAfterClick={closeMenu}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-site-ink transition hover:bg-site-surface-soft ${FOCUS_RING}`}
              />
            </li>
            <li>
              <SmoothScrollLink
                href="#bang-gia"
                onClick={closeMenu}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-site-ink transition hover:bg-site-surface-soft ${FOCUS_RING}`}
              >
                Bảng giá
              </SmoothScrollLink>
            </li>
            <li>
              <SmoothScrollLink
                href="#lien-he"
                onClick={closeMenu}
                className={`flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-site-ink transition hover:bg-site-surface-soft ${FOCUS_RING}`}
              >
                Liên hệ
              </SmoothScrollLink>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
