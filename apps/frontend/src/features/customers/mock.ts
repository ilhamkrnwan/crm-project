import { faker, seed, times } from '@/lib/mock';

export type CustomerStatus = 'active' | 'lead' | 'churned';

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  totalSpent: number;
  lastContact: Date;
  avatarInitials: string;
};

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

seed(101);

export const customers: Customer[] = times(30, (): Customer => {
  const name = faker.person.fullName();
  return {
    id: faker.string.uuid(),
    name,
    email: faker.internet.email().toLowerCase(),
    phone: faker.phone.number(),
    company: faker.company.name(),
    status: faker.helpers.arrayElement<CustomerStatus>(['active', 'lead', 'churned']),
    totalSpent: faker.number.int({ min: 500_000, max: 250_000_000 }),
    lastContact: faker.date.recent({ days: 60 }),
    avatarInitials: initials(name)
  };
});

export function getCustomer(id: string): Customer | undefined {
  return customers.find((customer) => customer.id === id);
}
