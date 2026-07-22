import PageContainer from '@/components/layout/page-container';
import MembersManager from '@/features/members/components/members-manager';

export const metadata = {
  title: 'Dashboard: Members'
};

export default function MembersPage() {
  return (
    <PageContainer pageTitle='Members' pageDescription='Kelola anggota dan undangan cabang'>
      <MembersManager />
    </PageContainer>
  );
}
