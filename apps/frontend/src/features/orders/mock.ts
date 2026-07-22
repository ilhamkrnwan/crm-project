import { faker, seed, times } from '@/lib/mock';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'done' | 'cancelled';

export type Order = {
  id: string;
  customer: string;
  date: Date;
  status: OrderStatus;
  total: number;
  itemsCount: number;
};

seed(404);

export const orders: Order[] = times(25, (i): Order => ({
  id: `INV-${String(i + 1).padStart(4, '0')}`,
  customer: faker.person.fullName(),
  date: faker.date.recent({ days: 45 }),
  status: faker.helpers.arrayElement<OrderStatus>([
    'pending',
    'paid',
    'shipped',
    'done',
    'cancelled'
  ]),
  total: faker.number.int({ min: 100_000, max: 50_000_000 }),
  itemsCount: faker.number.int({ min: 1, max: 12 })
}));
