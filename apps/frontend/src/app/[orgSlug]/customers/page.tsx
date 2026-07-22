import PageContainer from '@/components/layout/page-container';
import { CustomerTable } from '@/features/customers/components/customer-table';

export const metadata = {
  title: 'Dashboard: Customers'
};

export default function CustomersPage() {
  return (
    <PageContainer pageTitle='Customers' pageDescription='Kelola pelanggan dan prospek'>
      <CustomerTable />
    </PageContainer>
  );
}
