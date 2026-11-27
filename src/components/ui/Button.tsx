'use client';

import Link from 'next/link';
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';

import {
  buildButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from './button-styles';

export type { ButtonSize, ButtonVariant };
export { buildButtonClasses };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  children: ReactNode;
}

/**
 * Nút thao tác chuẩn hóa cho lớp nền tảng, hỗ trợ đầy đủ trạng thái tải và vòng focus bàn phím.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    loadingLabel = 'Đang gửi...',
    disabled = false,
    type = 'button',
    className = '',
    style,
    children,
    ...rest
  },
  ref,
) {
  const internalRef = useRef<HTMLButtonElement | null>(null);
  const [lockedWidth, setLockedWidth] = useState<number | undefined>(undefined);
  const isInactive = Boolean(disabled || loading);

  useEffect(() => {
    if (!loading && internalRef.current) {
      setLockedWidth(internalRef.current.getBoundingClientRect().width);
    }
  }, [loading, children]);

  return (
    <button
      ref={(node) => {
        internalRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      }}
      type={type}
      disabled={isInactive}
      aria-busy={loading || undefined}
      style={
        loading && lockedWidth
          ? { minWidth: `${Math.ceil(lockedWidth)}px`, ...style }
          : style
      }
      className={buildButtonClasses({
        variant,
        size,
        fullWidth,
        disabled: isInactive,
        className,
      })}
      {...rest}
    >
      {loading ? loadingLabel : children}
    </button>
  );
});

export interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  external?: boolean;
  prefetch?: boolean;
  children: ReactNode;
}

function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href);
}

/**
 * Liên kết hiển thị theo hình dạng nút, tự chọn liên kết nội bộ hoặc mở thẻ mới cho đường dẫn ngoài.
 */
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  {
    href,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    disabled = false,
    external,
    prefetch,
    className = '',
    children,
    rel,
    target,
    tabIndex,
    onClick,
    ...rest
  },
  ref,
) {
  const classes = buildButtonClasses({
    variant,
    size,
    fullWidth,
    disabled,
    className: disabled ? `${className} pointer-events-none`.trim() : className,
  });

  const handleDisabledClick = disabled
    ? (event: React.MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
      }
    : onClick;

  if (external || isExternalHref(href)) {
    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        target={target ?? '_blank'}
        rel={rel ?? 'noopener noreferrer'}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : tabIndex}
        onClick={handleDisabledClick}
        className={classes}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      prefetch={prefetch}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : tabIndex}
      onClick={handleDisabledClick}
      className={classes}
      {...rest}
    >
      {children}
    </Link>
  );
});
