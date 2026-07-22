import PageContainer from '@/components/layout/page-container';
import CampaignsTable from '@/features/marketing/components/campaigns-table';

export const metadata = {
  title: 'Dashboard: Campaigns'
};

export default function CampaignsPage() {
  return (
    <PageContainer pageTitle='Campaigns' pageDescription='Kelola campaign pemasaran'>
      <CampaignsTable />
    </PageContainer>
  );
}
