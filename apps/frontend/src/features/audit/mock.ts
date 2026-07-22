import { faker, times, seed } from '@/lib/mock';

export type AuditLog = {
  id: string;
  user: string;
  action: string;
  target: string;
  at: Date;
  ip: string;
};

export const AUDIT_ACTIONS = [
  'membuat order',
  'mengubah produk',
  'menghapus customer',
  'login',
  'logout',
  'menambah stok',
  'mengekspor laporan',
  'mengubah pengaturan'
] as const;

function targetFor(action: string): string {
  if (action.includes('order')) return `Order #${faker.number.int({ min: 1000, max: 9999 })}`;
  if (action.includes('produk') || action.includes('stok')) return faker.commerce.productName();
  if (action.includes('customer')) return faker.person.fullName();
  if (action.includes('laporan')) return `Laporan ${faker.date.month()}`;
  if (action.includes('pengaturan')) return 'Pengaturan cabang';
  return '—';
}

seed(74210);

export const AUDIT_LOGS: AuditLog[] = times(30, (i): AuditLog => {
  const action = faker.helpers.arrayElement(AUDIT_ACTIONS);
  return {
    id: `log-${i + 1}`,
    user: faker.person.fullName(),
    action,
    target: targetFor(action),
    at: faker.date.recent({ days: 21 }),
    ip: faker.internet.ipv4()
  };
}).toSorted((a, b) => b.at.getTime() - a.at.getTime());
