import { redirect } from 'next/navigation';
import { StudioPreviewFrameClient } from '@/components/admin/StudioPreviewFrameClient';
import { isAdminAuthenticated } from '@/security/admin-session';
import { loadAdminStudioPreviewPayload } from '@/services/admin-overview.service';

export const dynamic = 'force-dynamic';

interface StudioPreviewPageProps {
  searchParams: Promise<{
    id?: string;
    templateId?: string;
    template?: string;
  }>;
}

export default async function StudioPreviewPage({ searchParams }: StudioPreviewPageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin');
  }

  const query = await searchParams;
  const templateId = query.templateId || query.id || null;
  const templateSlug = query.template || null;

  const payload = await loadAdminStudioPreviewPayload({
    templateId,
    templateSlug,
  });

  if (!payload) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-center text-xs text-[#2D2426]/70">
        Không thể tải dữ liệu thiệp mẫu để xem trước.
      </main>
    );
  }

  return <StudioPreviewFrameClient initialPayload={payload} />;
}
