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

/**
 * Tạo chuỗi class chuẩn hóa cho nút và liên kết dạng nút dùng chung ở cả Server và Client Component.
 */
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
