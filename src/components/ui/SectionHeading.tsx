import type { HTMLAttributes, ReactNode } from 'react';

export interface EyebrowProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

/**
 * Nhãn phân loại nhỏ nằm phía trên tiêu đề mục hoặc tiêu đề trang.
 */
export function Eyebrow({ className = '', children, ...rest }: EyebrowProps) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.18em] text-site-accent-text ${className}`.trim()}
      {...rest}
    >
      {children}
    </p>
  );
}

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  accentText?: string;
  accentClassName?: string;
  description?: string;
  as?: 'h1' | 'h2' | 'h3';
  align?: 'left' | 'center';
  id?: string;
  className?: string;
}

const HEADING_SCALE_CLASSES: Record<'h1' | 'h2' | 'h3', string> = {
  h1: 'text-3xl md:text-5xl font-semibold leading-[1.2] tracking-tight',
  h2: 'text-3xl md:text-4xl font-semibold leading-[1.22] tracking-tight',
  h3: 'text-lg md:text-xl font-semibold leading-[1.3]',
};

/**
 * Khối tiêu đề đồng bộ cho từng phần hoặc trang, đảm bảo ngắt dòng cân đối và phân cấp chữ chuẩn.
 */
export function SectionHeading({
  eyebrow,
  title,
  accentText,
  accentClassName = "font-highSpirited inline-block px-1.5 text-[1.9em] font-normal not-italic leading-[1.12] tracking-normal text-brand-500 [[data-tone='dark']_&]:text-brand-300",
  description,
  as: HeadingTag = 'h2',
  align = 'left',
  id,
  className = '',
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div className={`${isCentered ? 'text-center' : 'text-left'} ${className}`.trim()}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <HeadingTag
        id={id}
        className={`font-siteSans text-balance text-site-ink ${
          eyebrow ? 'mt-2' : ''
        } ${HEADING_SCALE_CLASSES[HeadingTag]}`.trim()}
      >
        {title}
        {accentText ? (
          <>
            {' '}
            <span className={accentClassName}>{accentText}</span>
          </>
        ) : null}
      </HeadingTag>
      {description && (
        <p
          className={`mt-3 max-w-2xl text-base leading-[1.65] text-site-muted ${
            isCentered ? 'mx-auto' : ''
          }`.trim()}
        >
          {description}
        </p>
      )}
    </div>
  );
}
