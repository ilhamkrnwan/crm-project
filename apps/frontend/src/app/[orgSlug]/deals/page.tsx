import PageContainer from '@/components/layout/page-container';
import { DealsBoard } from '@/features/deals/components/deals-board';

export const metadata = {
  title: 'Dashboard: Deals'
};

export default function DealsPage() {
  return (
    <PageContainer pageTitle='Deals & pipeline' pageDescription='Lacak peluang penjualan'>
      <DealsBoard />
    </PageContainer>
  );
}
