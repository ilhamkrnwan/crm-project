import PageContainer from '@/components/layout/page-container';
import { IntegrationsCatalog } from '@/features/integrations/components/integrations-catalog';

export const metadata = {
  title: 'Dashboard: Integrations'
};

export default function IntegrationsPage() {
  return (
    <PageContainer
      pageTitle='Integrations'
      pageDescription='Hubungkan channel, AI provider, dan payment gateway'
    >
      <IntegrationsCatalog />
    </PageContainer>
  );
}
