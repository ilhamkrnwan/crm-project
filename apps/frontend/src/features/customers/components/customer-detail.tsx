'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { getCustomer, type CustomerStatus } from '../mock';

const statusVariant: Record<CustomerStatus, 'default' | 'secondary' | 'destructive'> = {
  active: 'default',
  lead: 'secondary',
  churned: 'destructive'
};

const statusLabel: Record<CustomerStatus, string> = {
  active: 'Aktif',
  lead: 'Prospek',
  churned: 'Churn'
};

const dateFmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

const deals = [
  { id: 'd1', name: 'Langganan tahunan', value: 48_000_000, stage: 'Menang' },
  { id: 'd2', name: 'Upsell modul inventori', value: 12_500_000, stage: 'Negosiasi' },
  { id: 'd3', name: 'Perpanjangan lisensi', value: 24_000_000, stage: 'Proposal' },
  { id: 'd4', name: 'Add-on integrasi', value: 6_800_000, stage: 'Prospek' }
];

const stageVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  Menang: 'default',
  Negosiasi: 'secondary',
  Proposal: 'outline',
  Prospek: 'outline'
};

const activity = [
  { icon: Icons.post, text: 'Mengirim proposal harga', time: '2 jam lalu' },
  { icon: Icons.phone, text: 'Panggilan follow-up 15 menit', time: 'Kemarin' },
  { icon: Icons.chat, text: 'Balasan chat via WhatsApp', time: '3 hari lalu' },
  { icon: Icons.receipt, text: 'Pembayaran invoice #INV-204', time: '1 minggu lalu' },
  { icon: Icons.edit, text: 'Menambahkan catatan meeting', time: '2 minggu lalu' }
];

export function CustomerDetail({ customerId }: { customerId: string }) {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  const customer = getCustomer(customerId);

  if (!customer) {
    return (
      <div className='space-y-4'>
        <Link
          href={`/${orgSlug}/customers`}
          className='text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm'
        >
          <Icons.chevronLeft className='size-4' />
          Kembali ke customers
        </Link>
        <Card>
          <CardContent className='text-muted-foreground py-12 text-center'>
            Customer tidak ditemukan.
          </CardContent>
        </Card>
      </div>
    );
  }

  const facts = [
    { label: 'Email', value: customer.email },
    { label: 'Telepon', value: customer.phone },
    { label: 'Perusahaan', value: customer.company },
    { label: 'Kontak terakhir', value: dateFmt.format(customer.lastContact) }
  ];

  return (
    <div className='space-y-4'>
      <Link
        href={`/${orgSlug}/customers`}
        className='text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm'
      >
        <Icons.chevronLeft className='size-4' />
        Kembali ke customers
      </Link>

      <Card>
        <CardHeader>
          <div className='flex flex-wrap items-center gap-4'>
            <Avatar className='size-14'>
              <AvatarFallback>{customer.avatarInitials}</AvatarFallback>
            </Avatar>
            <div className='grid gap-1'>
              <div className='flex items-center gap-2'>
                <CardTitle className='text-xl'>{customer.name}</CardTitle>
                <Badge variant={statusVariant[customer.status]}>{statusLabel[customer.status]}</Badge>
              </div>
              <span className='text-muted-foreground text-sm'>{customer.company}</span>
            </div>
            <div className='ml-auto text-right'>
              <div className='text-muted-foreground text-xs'>Total belanja</div>
              <div className='text-xl font-bold'>{idr(customer.totalSpent)}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='text-muted-foreground flex flex-wrap gap-6 text-sm'>
            <span className='inline-flex items-center gap-1.5'>
              <Icons.chat className='size-4' />
              {customer.email}
            </span>
            <span className='inline-flex items-center gap-1.5'>
              <Icons.phone className='size-4' />
              {customer.phone}
            </span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue='overview'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='deals'>Deals</TabsTrigger>
          <TabsTrigger value='activity'>Activity</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-4'>
          <div className='grid gap-4 sm:grid-cols-3'>
            <Card>
              <CardHeader>
                <CardTitle className='text-muted-foreground text-sm font-medium'>Total belanja</CardTitle>
                <div className='text-2xl font-bold'>{idr(customer.totalSpent)}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className='text-muted-foreground text-sm font-medium'>Deals aktif</CardTitle>
                <div className='text-2xl font-bold'>{deals.length}</div>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className='text-muted-foreground text-sm font-medium'>Status</CardTitle>
                <div className='text-2xl font-bold capitalize'>{statusLabel[customer.status]}</div>
              </CardHeader>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Fakta utama</CardTitle>
            </CardHeader>
            <CardContent className='divide-y'>
              {facts.map((f, i) => (
                <div key={f.label} className={`flex justify-between py-2 text-sm ${i === 0 ? 'pt-0' : ''}`}>
                  <span className='text-muted-foreground'>{f.label}</span>
                  <span className='font-medium'>{f.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='deals'>
          <Card>
            <CardHeader>
              <CardTitle>Deals</CardTitle>
            </CardHeader>
            <CardContent className='divide-y'>
              {deals.map((d, i) => (
                <div
                  key={d.id}
                  className={`flex items-center justify-between gap-4 py-3 ${i === 0 ? 'pt-0' : ''}`}
                >
                  <div className='grid gap-0.5'>
                    <span className='text-sm font-medium'>{d.name}</span>
                    <span className='text-muted-foreground text-xs'>{idr(d.value)}</span>
                  </div>
                  <Badge variant={stageVariant[d.stage] ?? 'outline'}>{d.stage}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='activity'>
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              {activity.map((a, i) => (
                <div key={i} className='flex items-start gap-3'>
                  <div className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full'>
                    <a.icon className='size-4' />
                  </div>
                  <div className='grid gap-0.5'>
                    <span className='text-sm'>{a.text}</span>
                    <span className='text-muted-foreground text-xs'>{a.time}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
