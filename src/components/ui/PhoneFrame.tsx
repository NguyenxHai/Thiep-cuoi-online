import type { CSSProperties, ReactNode } from 'react';

export type PhoneFrameSize = 'compact' | 'preview';

export interface PhoneFrameProps {
  size?: PhoneFrameSize;
  loading?: boolean;
  loadingLabel?: string;
  showHomeBar?: boolean;
  className?: string;
  screenClassName?: string;
  screenStyle?: CSSProperties;
  children: ReactNode;
}

/**
 * Khung giả lập màn hình điện thoại dùng chung cho danh mục mẫu, trang xem thử và phòng dựng mẫu.
 */
export function PhoneFrame({
  size = 'preview',
  loading = false,
  loadingLabel = 'Đang tải thiệp...',
  showHomeBar = size === 'preview',
  className = '',
  screenClassName = '',
  screenStyle,
  children,
}: PhoneFrameProps) {
  const isCompact = size === 'compact';

  return (
    <div
      className={`${
        isCompact
          ? 'mx-auto w-full max-w-[215px] rounded-[2.2rem] border-[6px] border-phone-frame bg-phone-frame p-1.5 shadow-xl'
          : 'rounded-[3rem] border-[10px] border-phone-frame bg-phone-frame p-2.5 shadow-2xl'
      } ${className}`.trim()}
    >
      {!isCompact && (
        <div
          aria-hidden="true"
          className="mx-auto mb-2.5 flex w-24 items-center justify-center gap-2 rounded-full bg-phone-notch py-1"
        >
          <span className="h-1.5 w-10 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/25" />
        </div>
      )}

      <div
        className={`relative overflow-hidden bg-site-surface ${
          isCompact ? 'rounded-[1.75rem]' : 'rounded-[2.2rem] h-[812px] w-[375px]'
        } ${screenClassName}`.trim()}
        style={screenStyle}
      >
        {isCompact && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 z-20 h-1.5 w-12 -translate-x-1/2 rounded-full bg-black/25"
          />
        )}

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-site-surface-soft px-6 text-center animate-pulse"
          >
            <div aria-hidden="true" className="h-10 w-24 rounded-full bg-site-line/60" />
            <p className="text-sm font-medium text-site-muted">{loadingLabel}</p>
            <div aria-hidden="true" className="h-3 w-40 rounded-full bg-site-line/50" />
          </div>
        )}

        {children}
      </div>

      {showHomeBar && (
        <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-28 rounded-full bg-white/30" />
      )}
    </div>
  );
}
