import PageContainer from '@/components/layout/page-container';
import PoTable from '@/features/purchasing/components/po-table';

export const metadata = {
  title: 'Dashboard : Purchase orders'
};

export default function Page() {
  return (
    <PageContainer
      pageTitle='Purchase orders'
      pageDescription='Pesanan pembelian ke supplier'
    >
      <PoTable />
    </PageContainer>
  );
}
