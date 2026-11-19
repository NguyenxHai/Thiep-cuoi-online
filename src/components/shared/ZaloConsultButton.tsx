import { SITE_CONTACT_INFO } from '@/config/site-contact';

export type ZaloButtonVariant = 'primary' | 'outline' | 'floating';

interface ZaloConsultButtonProps {
  href?: string;
  label?: string;
  variant?: ZaloButtonVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<ZaloButtonVariant, string> = {
  primary:
    'inline-flex items-center justify-center rounded-full bg-[#0068FF] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:opacity-90',
  outline:
    'inline-flex items-center justify-center rounded-full border border-[#0068FF] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#0068FF] transition hover:bg-[#0068FF]/5',
  floating:
    'inline-flex items-center justify-center rounded-full bg-[#0068FF] px-5 py-3 text-xs font-semibold text-white shadow-lg ring-2 ring-white transition hover:scale-[1.02] hover:opacity-95',
};

/**
 * Nút mở trực tiếp khung trò chuyện Zalo tư vấn cho khách hàng trên website.
 */
export function ZaloConsultButton({
  href = SITE_CONTACT_INFO.zaloHref,
  label = 'Nhắn Zalo ngay',
  variant = 'primary',
  className = '',
}: ZaloConsultButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {label}
    </a>
  );
}
