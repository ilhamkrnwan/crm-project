import PageContainer from '@/components/layout/page-container';
import { TimelineView } from '@/features/timeline/components/timeline-view';

export const metadata = {
  title: 'Dashboard: Timeline'
};

export default function TimelinePage() {
  return (
    <PageContainer pageTitle='Timeline' pageDescription='Riwayat aktivitas pelanggan'>
      <TimelineView />
    </PageContainer>
  );
}
