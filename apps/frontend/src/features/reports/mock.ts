import { faker, seed, times } from '@/lib/mock';

export type MonthlyPoint = { month: string; revenue: number; orders: number };
export type TopProduct = { name: string; sold: number; revenue: number };
export type StageRevenue = { stage: string; revenue: number };

const monthLabels = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des'
];

seed(505);

export const monthlySales: MonthlyPoint[] = times(12, (i): MonthlyPoint => ({
  month: monthLabels[i],
  revenue: faker.number.int({ min: 80_000_000, max: 480_000_000 }),
  orders: faker.number.int({ min: 40, max: 320 })
}));

export const topProducts: TopProduct[] = times(5, (): TopProduct => ({
  name: faker.commerce.productName(),
  sold: faker.number.int({ min: 50, max: 1200 }),
  revenue: faker.number.int({ min: 20_000_000, max: 300_000_000 })
})).toSorted((a, b) => b.revenue - a.revenue);

export const revenueByStage: StageRevenue[] = [
  'Lead',
  'Qualified',
  'Proposal',
  'Won',
  'Lost'
].map((stage) => ({
  stage,
  revenue: faker.number.int({ min: 30_000_000, max: 400_000_000 })
}));
