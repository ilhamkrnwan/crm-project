import PosTerminal from '@/features/pos/components/pos-terminal';

export const metadata = {
  title: 'POS: Checkout'
};

export default function Page() {
  return (
    <div className='flex flex-1 flex-col px-4 pt-2 pb-4 md:px-6 md:pt-4'>
      <PosTerminal />
    </div>
  );
}
