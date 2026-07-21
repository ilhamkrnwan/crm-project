import { InboxMessenger } from '@/features/inbox/components/inbox-messenger';

export const metadata = {
  title: 'Dashboard: Live Inbox'
};

export default function InboxPage() {
  return (
    <div className='flex min-h-0 flex-1 px-4 py-2 md:px-6'>
      <InboxMessenger />
    </div>
  );
}
