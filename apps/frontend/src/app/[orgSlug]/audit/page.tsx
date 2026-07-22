import PageContainer from '@/components/layout/page-container';
import { AuditTable } from '@/features/audit/components/audit-table';
import { ExportButton } from '@/features/audit/components/export-button';

export const metadata = {
  title: 'Dashboard: Audit logs'
};

export default function AuditPage() {
  return (
    <PageContainer
      pageTitle='Audit logs'
      pageDescription='Jejak aktivitas sistem'
      pageHeaderAction={<ExportButton />}
    >
      <AuditTable />
    </PageContainer>
  );
}
