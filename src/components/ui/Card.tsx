import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'surface' | 'soft' | 'highlight';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  as?: 'div' | 'article' | 'section' | 'aside' | 'header';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  surface:
    "rounded-2xl border border-site-line bg-site-surface p-5 md:p-6 shadow-sm [[data-tone='dark']_&]:shadow-none",
  soft: 'rounded-2xl bg-site-surface-soft p-5 md:p-6',
  highlight:
    "rounded-2xl border border-site-accent ring-1 ring-site-accent bg-site-surface p-5 md:p-6 shadow-sm [[data-tone='dark']_&]:shadow-none",
};

/**
 * Thẻ chứa nội dung chuẩn hóa theo hệ màu sáng/tối của lớp nền tảng.
 */
export function Card({
  variant = 'surface',
  as: Component = 'div',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <Component className={`${VARIANT_CLASSES[variant]} ${className}`.trim()} {...rest}>
      {children}
    </Component>
  );
}
