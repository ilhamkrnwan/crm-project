import PageContainer from '@/components/layout/page-container';
import BroadcastComposer from '@/features/marketing/components/broadcast-composer';

export const metadata = {
  title: 'Dashboard: Broadcast'
};

export default function BroadcastPage() {
  return (
    <PageContainer pageTitle='Broadcast' pageDescription='Kirim pesan massal ke pelanggan'>
      <BroadcastComposer />
    </PageContainer>
  );
}
