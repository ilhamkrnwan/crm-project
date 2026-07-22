import { faker, seed, times } from '@/lib/mock';

export type TimelineType = 'email' | 'chat' | 'order' | 'note' | 'call';

export type TimelineEvent = {
  id: string;
  type: TimelineType;
  customer: string;
  description: string;
  at: Date;
};

const descriptions: Record<TimelineType, string[]> = {
  email: ['Mengirim penawaran harga', 'Follow-up email proposal', 'Membalas pertanyaan produk'],
  chat: ['Balasan chat WhatsApp', 'Percakapan via live chat', 'Menanyakan status pesanan'],
  order: ['Membuat pesanan baru', 'Pembayaran invoice diterima', 'Pesanan dikirim'],
  note: ['Menambahkan catatan meeting', 'Update catatan internal', 'Mencatat kebutuhan klien'],
  call: ['Panggilan follow-up', 'Panggilan demo produk', 'Panggilan negosiasi harga']
};

seed(202);

export const timelineEvents: TimelineEvent[] = times(20, (): TimelineEvent => {
  const type = faker.helpers.arrayElement<TimelineType>(['email', 'chat', 'order', 'note', 'call']);
  return {
    id: faker.string.uuid(),
    type,
    customer: faker.person.fullName(),
    description: faker.helpers.arrayElement(descriptions[type]),
    at: faker.date.recent({ days: 30 })
  };
}).toSorted((a, b) => b.at.getTime() - a.at.getTime());
