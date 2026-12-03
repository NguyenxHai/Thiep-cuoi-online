import { SITE_CONTACT_INFO } from '@/config/site-contact';

export type ZaloButtonVariant = 'primary' | 'outline' | 'outline-dark' | 'floating';

interface ZaloConsultButtonProps {
  href?: string;
  label?: string;
  ariaLabel?: string;
  variant?: ZaloButtonVariant;
  className?: string;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg';

const VARIANT_CLASSES: Record<ZaloButtonVariant, string> = {
  primary:
    'inline-flex min-h-[44px] items-center justify-center rounded-full bg-zalo px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90',
  outline:
    'inline-flex min-h-[44px] items-center justify-center rounded-full border border-zalo bg-transparent px-5 py-2.5 text-sm font-semibold text-zalo transition hover:bg-zalo/10',
  'outline-dark':
    'inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/70 hover:bg-white/20',
  floating:
    'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-zalo px-4 py-2.5 text-sm font-semibold text-white shadow-lg ring-2 ring-white transition hover:scale-[1.02] hover:opacity-95 sm:px-5',
};

/**
 * Nút mở trực tiếp khung trò chuyện Zalo tư vấn cho khách hàng trên website.
 */
export function ZaloConsultButton({
  href = SITE_CONTACT_INFO.zaloHref,
  label = 'Nhắn Zalo ngay',
  ariaLabel,
  variant = 'primary',
  className = '',
}: ZaloConsultButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel ?? `${label} (mở trong cửa sổ mới)`}
      className={`${VARIANT_CLASSES[variant]} ${FOCUS_RING} ${className}`.trim()}
    >
      {variant === 'floating' ? (
        <>
          <span className="sm:hidden">Zalo</span>
          <span className="hidden sm:inline">{label}</span>
        </>
      ) : (
        label
      )}
    </a>
  );
}
