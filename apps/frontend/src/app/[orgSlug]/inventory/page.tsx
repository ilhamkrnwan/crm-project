import PageContainer from '@/components/layout/page-container';
import InventoryTable from '@/features/inventory/components/inventory-table';

export const metadata = {
  title: 'Dashboard : Inventory'
};

export default function Page() {
  return (
    <PageContainer pageTitle='Inventory' pageDescription='Level stok per gudang'>
      <InventoryTable />
    </PageContainer>
  );
}
