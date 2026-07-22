import PageContainer from '@/components/layout/page-container';
import { ReportsView } from '@/features/reports/components/reports-view';

export const metadata = {
  title: 'Dashboard: Reports'
};

export default function ReportsPage() {
  return (
    <PageContainer pageTitle='Reports' pageDescription='Ringkasan performa penjualan'>
      <ReportsView />
    </PageContainer>
  );
}
