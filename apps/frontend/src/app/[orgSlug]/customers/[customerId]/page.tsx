import PageContainer from '@/components/layout/page-container';
import { CustomerDetail } from '@/features/customers/components/customer-detail';

export const metadata = {
  title: 'Dashboard: Customer'
};

export default async function CustomerDetailPage(props: {
  params: Promise<{ customerId: string }>;
}) {
  const { customerId } = await props.params;

  return (
    <PageContainer pageTitle='Detail customer' pageDescription='Profil, deals, dan aktivitas pelanggan'>
      <CustomerDetail customerId={customerId} />
    </PageContainer>
  );
}
