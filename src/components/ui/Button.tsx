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

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'danger-outline'
  | 'zalo';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonVisualOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

const VARIANT_BASE_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-site-accent text-site-on-accent',
  secondary: 'border border-site-line-strong bg-transparent text-site-ink',
  ghost: 'bg-transparent text-site-accent-text',
  danger: 'bg-danger text-white',
  'danger-outline': 'border border-danger bg-transparent text-danger',
  zalo: 'bg-zalo text-white',
};

const VARIANT_HOVER_CLASSES: Record<ButtonVariant, string> = {
  primary: 'hover:bg-site-accent-hover',
  secondary: 'hover:bg-site-surface-soft',
  ghost: 'hover:underline',
  danger: 'hover:opacity-90',
  'danger-outline': 'hover:bg-danger-soft',
  zalo: 'hover:opacity-90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

const BASE_INTERACTIVE_CLASSES =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg';

export function buildButtonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
}: ButtonVisualOptions): string {
  return [
    BASE_INTERACTIVE_CLASSES,
    VARIANT_BASE_CLASSES[variant],
    disabled ? 'opacity-50 cursor-not-allowed' : VARIANT_HOVER_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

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
