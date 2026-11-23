import type { ReactNode } from 'react';
import { DEFAULT_SITE_FONT_CLASSES } from '@/config/font-registry';
import '@/app/globals.css';

/**
 * Layout trắng trơn cho tuyến xem trước /admin/studio/preview:
 * Không chứa Sidebar hay Header quản trị, chỉ giữ nạp font chữ và CSS gốc.
 */
export default function AdminBarePreviewLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${DEFAULT_SITE_FONT_CLASSES} min-h-screen w-full overflow-x-clip bg-white`}>
      {children}
    </div>
  );
}
