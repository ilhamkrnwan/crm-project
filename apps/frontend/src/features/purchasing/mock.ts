import { faker, seed, times } from '@/lib/mock';

export type PoStatus = 'draft' | 'approved' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  supplier: string;
  date: string;
  status: PoStatus;
  total: number;
  itemsCount: number;
}

export const poStatuses: PoStatus[] = ['draft', 'approved', 'received', 'cancelled'];

seed(70202);

export const purchaseOrders: PurchaseOrder[] = times(18, (i) => ({
  id: `PO-${String(i + 1).padStart(4, '0')}`,
  supplier: faker.company.name(),
  date: faker.date.recent({ days: 90 }).toISOString().slice(0, 10),
  status: faker.helpers.arrayElement(poStatuses),
  total: faker.number.int({ min: 500_000, max: 50_000_000 }),
  itemsCount: faker.number.int({ min: 1, max: 25 })
}));
