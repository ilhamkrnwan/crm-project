import { faker, seed, times } from '@/lib/mock';

seed(90501);

export type CampaignStatus = 'draft' | 'scheduled' | 'sent';

export interface Campaign {
  id: string;
  name: string;
  channel: 'WhatsApp' | 'Email' | 'SMS' | 'Instagram';
  status: CampaignStatus;
  audience: number;
  sent: number;
  openRate: number;
  date: Date;
}

const CHANNELS: Campaign['channel'][] = ['WhatsApp', 'Email', 'SMS', 'Instagram'];
const STATUSES: CampaignStatus[] = ['draft', 'scheduled', 'sent'];
const NAMES = [
  'Promo Gajian Akhir Bulan',
  'Flash Sale 12.12',
  'Reminder Keranjang Tertinggal',
  'Peluncuran Produk Baru',
  'Diskon Member Setia',
  'Broadcast Ramadan',
  'Follow-up Lead Baru',
  'Survey Kepuasan Pelanggan',
  'Voucher Ulang Tahun',
  'Kabar Stok Kembali'
];

export const campaigns: Campaign[] = times(10, (i) => {
  const status = STATUSES[i % STATUSES.length];
  const audience = faker.number.int({ min: 200, max: 8000 });
  const sent = status === 'sent' ? audience : 0;
  return {
    id: `CMP-${String(i + 1).padStart(4, '0')}`,
    name: NAMES[i % NAMES.length],
    channel: CHANNELS[i % CHANNELS.length],
    status,
    audience,
    sent,
    openRate: status === 'sent' ? faker.number.int({ min: 28, max: 74 }) : 0,
    date: faker.date.recent({ days: 30 })
  };
});
