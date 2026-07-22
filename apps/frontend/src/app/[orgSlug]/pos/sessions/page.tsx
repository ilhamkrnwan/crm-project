import PageContainer from '@/components/layout/page-container';
import SessionsTable, { OpenSessionButton } from '@/features/pos/components/sessions-table';

export const metadata = {
  title: 'POS: Sessions'
};

export default function Page() {
  return (
    <PageContainer
      pageTitle='Sessions'
      pageDescription='Sesi & shift kasir'
      pageHeaderAction={<OpenSessionButton />}
    >
      <SessionsTable />
    </PageContainer>
  );
}
