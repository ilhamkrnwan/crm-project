import { faker, seed, times } from '@/lib/mock';

export const warehouses = ['Gudang Pusat', 'Gudang Jakarta', 'Gudang Surabaya'] as const;

export type StockStatus = 'ok' | 'low' | 'out';

export interface StockRow {
  id: string;
  product: string;
  sku: string;
  warehouse: string;
  qty: number;
  minLevel: number;
  status: StockStatus;
}

function statusFor(qty: number, minLevel: number): StockStatus {
  if (qty === 0) return 'out';
  if (qty < minLevel) return 'low';
  return 'ok';
}

seed(70101);

export const stockRows: StockRow[] = times(30, () => {
  const minLevel = faker.number.int({ min: 5, max: 20 });
  const qty = faker.number.int({ min: 0, max: 60 });
  return {
    id: faker.string.uuid(),
    product: faker.commerce.productName(),
    sku: `SKU-${faker.string.numeric(6)}`,
    warehouse: faker.helpers.arrayElement(warehouses),
    qty,
    minLevel,
    status: statusFor(qty, minLevel)
  };
});
