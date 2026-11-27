import type { HTMLAttributes, ReactNode } from 'react';

export type NoticeVariant = 'info' | 'success' | 'warning' | 'danger';

export interface NoticeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: NoticeVariant;
  title?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<NoticeVariant, string> = {
  info: 'border border-site-line bg-site-surface-soft text-site-ink',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

/**
 * Khung thông báo phản hồi trạng thái hoặc cảnh báo lỗi có hỗ trợ đọc tự động cho trình đọc màn hình.
 */
export function Notice({
  variant = 'info',
  title,
  className = '',
  children,
  ...rest
}: NoticeProps) {
  const ariaRole = variant === 'danger' ? 'alert' : 'status';

  return (
    <div
      role={ariaRole}
      aria-live={variant === 'danger' ? 'assertive' : 'polite'}
      className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...rest}
    >
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
