import { faker, seed, times } from '@/lib/mock';

export type SessionStatus = 'open' | 'closed';

export interface CashierSession {
  id: string;
  cashier: string;
  openedAt: Date;
  closedAt: Date | null;
  openingBalance: number;
  closingBalance: number | null;
  totalSales: number;
  status: SessionStatus;
}

seed(80422);

export const sessions: CashierSession[] = times(12, (i) => {
  const openedAt = faker.date.recent({ days: 10 });
  // Sesi paling baru (2 teratas) dibiarkan terbuka.
  const open = i < 2;
  const openingBalance = faker.number.int({ min: 200, max: 500 }) * 1000;
  const totalSales = faker.number.int({ min: 500, max: 5000 }) * 1000;
  return {
    id: faker.string.uuid(),
    cashier: faker.person.fullName(),
    openedAt,
    closedAt: open ? null : new Date(openedAt.getTime() + faker.number.int({ min: 4, max: 9 }) * 3600_000),
    openingBalance,
    closingBalance: open ? null : openingBalance + totalSales,
    totalSales,
    status: open ? 'open' : 'closed'
  };
});
