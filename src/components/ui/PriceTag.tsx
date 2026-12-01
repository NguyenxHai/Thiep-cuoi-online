import type { HTMLAttributes } from 'react';

export type PriceTagSize = 'sm' | 'md' | 'lg';

export interface PriceTagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Chuỗi giá đã định dạng sẵn từ cấu hình gói (ví dụ: "399.000 đ"). */
  priceText: string;
  size?: PriceTagSize;
}

const SIZE_CLASSES: Record<PriceTagSize, string> = {
  sm: 'text-base font-semibold',
  md: 'text-2xl md:text-3xl font-semibold',
  lg: 'text-3xl md:text-4xl font-semibold',
};

/**
 * Hiển thị đơn giá gói dịch vụ thẳng hàng, không tách rời đơn vị tiền tệ trên màn hình hẹp.
 */
export function PriceTag({
  priceText,
  size = 'md',
  className = '',
  ...rest
}: PriceTagProps) {
  const normalizedPriceText = priceText.replace(/\s+đ$/u, '\u00A0đ');

  return (
    <span
      className={`font-siteSans inline-block whitespace-nowrap tabular-nums text-site-ink ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {normalizedPriceText}
    </span>
  );
}
