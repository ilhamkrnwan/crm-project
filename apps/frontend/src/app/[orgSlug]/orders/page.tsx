import PageContainer from '@/components/layout/page-container';
import { OrdersTable } from '@/features/orders/components/orders-table';

export const metadata = {
  title: 'Dashboard: Orders'
};

export default function OrdersPage() {
  return (
    <PageContainer pageTitle='Orders' pageDescription='Kelola pesanan pelanggan'>
      <OrdersTable />
    </PageContainer>
  );
}
