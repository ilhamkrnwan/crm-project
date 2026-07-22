import PageContainer from '@/components/layout/page-container';
import AiAgentSettings from '@/features/ai-agent/components/ai-agent-settings';

export const metadata = {
  title: 'Dashboard: AI Agent'
};

export default function AiAgentPage() {
  return (
    <PageContainer
      pageTitle='AI Agent'
      pageDescription='Konfigurasi asisten AI untuk balas otomatis di semua channel'
    >
      <AiAgentSettings />
    </PageContainer>
  );
}
