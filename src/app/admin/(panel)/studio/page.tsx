import { redirect } from 'next/navigation';
import { TemplateStudioClient } from '@/components/admin/TemplateStudioClient';
import { isAdminAuthenticated } from '@/security/admin-session';
import { loadAdminTemplateForStudio } from '@/services/admin-overview.service';

export const dynamic = 'force-dynamic';

interface AdminStudioPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function AdminStudioPage({ searchParams }: AdminStudioPageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin');
  }

  const query = await searchParams;
  const requestedId = typeof query.id === 'string' ? query.id.trim() : '';

  if (requestedId) {
    const detail = await loadAdminTemplateForStudio(requestedId);
    return (
      <TemplateStudioClient
        key={detail.template?.id ?? 'missing-template'}
        initialTemplate={detail.template}
        referencedWeddingCount={detail.referencedWeddingCount}
        requestedTemplateId={requestedId}
      />
    );
  }

  return (
    <TemplateStudioClient
      key="new-studio-template"
      initialTemplate={null}
      referencedWeddingCount={0}
      requestedTemplateId={null}
    />
  );
}
