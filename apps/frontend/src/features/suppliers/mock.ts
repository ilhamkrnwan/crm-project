import { faker, seed, times } from '@/lib/mock';

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  category: string;
  poCount: number;
}

const categories = ['Bahan baku', 'Kemasan', 'Elektronik', 'Logistik', 'Perlengkapan'];

seed(70303);

export const suppliers: Supplier[] = times(15, () => ({
  id: faker.string.uuid(),
  name: faker.company.name(),
  contactPerson: faker.person.fullName(),
  phone: faker.phone.number(),
  email: faker.internet.email().toLowerCase(),
  category: faker.helpers.arrayElement(categories),
  poCount: faker.number.int({ min: 0, max: 40 })
}));
