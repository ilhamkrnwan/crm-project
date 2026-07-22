import { faker, seed, times } from '@/lib/mock';

export const stages = ['Lead', 'Qualified', 'Proposal', 'Won', 'Lost'] as const;

export type Stage = (typeof stages)[number];

export type Deal = {
  id: string;
  title: string;
  customer: string;
  value: number;
  probability: number;
  stage: Stage;
};

seed(303);

export const deals: Deal[] = times(15, (): Deal => ({
  id: faker.string.uuid(),
  title: faker.commerce.productName(),
  customer: faker.company.name(),
  value: faker.number.int({ min: 5_000_000, max: 500_000_000 }),
  probability: faker.number.int({ min: 5, max: 95 }),
  stage: faker.helpers.arrayElement(stages)
}));
