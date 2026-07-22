import PageContainer from '@/components/layout/page-container';
import SuppliersTable from '@/features/suppliers/components/suppliers-table';

export const metadata = {
  title: 'Dashboard : Suppliers'
};

export default function Page() {
  return (
    <PageContainer pageTitle='Suppliers' pageDescription='Kelola pemasok'>
      <SuppliersTable />
    </PageContainer>
  );
}
