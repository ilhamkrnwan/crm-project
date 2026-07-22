'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger
} from '@/components/ui/dialog';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { IntegrationsTab } from './integrations-tab';

const TIMEZONES = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' }
];

const CURRENCIES = [
  { value: 'IDR', label: 'Rupiah (IDR)' },
  { value: 'USD', label: 'US Dollar (USD)' },
  { value: 'SGD', label: 'Singapore Dollar (SGD)' }
];

function saved() {
  toast.success('Perubahan disimpan');
}

function NotifRow({
  title,
  desc,
  defaultChecked
}: {
  title: string;
  desc: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className='flex items-center justify-between gap-4 py-3'>
      <div className='grid gap-0.5'>
        <span className='text-sm font-medium'>{title}</span>
        <span className='text-muted-foreground text-sm'>{desc}</span>
      </div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { data: activeOrg } = authClient.useActiveOrganization();
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [savingOrg, setSavingOrg] = useState(false);
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [currency, setCurrency] = useState('IDR');

  useEffect(() => {
    if (activeOrg) {
      setOrgName(activeOrg.name);
      setOrgSlug(activeOrg.slug);
    }
  }, [activeOrg]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saved();
  };

  const handleUpdateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !orgSlug.trim()) return;
    setSavingOrg(true);
    try {
      const nextSlug = orgSlug.toLowerCase().trim().replace(/\s+/g, '-');
      await authClient.organization.update({ data: { name: orgName, slug: nextSlug } });
      toast.success('Detail cabang diperbarui');
      router.push(`/${nextSlug}/settings`);
      router.refresh();
    } catch {
      toast.error('Gagal memperbarui cabang');
    } finally {
      setSavingOrg(false);
    }
  };

  return (
    <PageContainer pageTitle='Settings' pageDescription='Pengaturan cabang & aplikasi'>
      <Tabs defaultValue='umum' className='w-full space-y-4'>
        <TabsList className='flex-wrap'>
          <TabsTrigger value='umum'>Umum</TabsTrigger>
          <TabsTrigger value='cabang'>Cabang</TabsTrigger>
          <TabsTrigger value='notifikasi'>Notifikasi</TabsTrigger>
          <TabsTrigger value='integrasi'>Integrasi</TabsTrigger>
          <TabsTrigger value='danger'>Danger zone</TabsTrigger>
        </TabsList>

        <TabsContent value='umum'>
          <Card className='max-w-xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Umum</CardTitle>
              <CardDescription>Nama cabang, slug URL, zona waktu, dan mata uang.</CardDescription>
            </CardHeader>
            <form onSubmit={handleUpdateOrg}>
              <CardContent className='space-y-4'>
                <div className='space-y-2'>
                  <Label htmlFor='branchName'>Nama cabang</Label>
                  <Input
                    id='branchName'
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder='Cabang Jakarta'
                    disabled={savingOrg}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='branchSlug'>Slug URL</Label>
                  <Input
                    id='branchSlug'
                    value={orgSlug}
                    onChange={(e) => setOrgSlug(e.target.value)}
                    placeholder='cabang-jakarta'
                    disabled={savingOrg}
                  />
                </div>
                <div className='space-y-2'>
                  <Label>Zona waktu</Label>
                  <Select value={timezone} onValueChange={(v) => v && setTimezone(v)}>
                    <SelectTrigger className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-2'>
                  <Label>Mata uang</Label>
                  <Select value={currency} onValueChange={(v) => v && setCurrency(v)}>
                    <SelectTrigger className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter className='border-t pt-4'>
                <Button type='submit' className='ml-auto' disabled={savingOrg}>
                  {savingOrg ? 'Menyimpan...' : 'Simpan perubahan'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value='cabang'>
          <Card className='max-w-xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Detail cabang</CardTitle>
              <CardDescription>Alamat dan kontak cabang ini.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSave}>
              <CardContent className='space-y-4'>
                <div className='space-y-2'>
                  <Label htmlFor='address'>Alamat</Label>
                  <Input id='address' defaultValue='Jl. Sudirman No. 45' />
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div className='space-y-2'>
                    <Label htmlFor='city'>Kota</Label>
                    <Input id='city' defaultValue='Jakarta Selatan' />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='phone'>Telepon</Label>
                    <Input id='phone' type='tel' defaultValue='021-5550123' />
                  </div>
                </div>
              </CardContent>
              <CardFooter className='border-t pt-4'>
                <Button type='submit' className='ml-auto'>
                  Simpan perubahan
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value='notifikasi'>
          <Card className='max-w-xl'>
            <CardHeader>
              <CardTitle className='text-lg'>Notifikasi</CardTitle>
              <CardDescription>Atur cara kamu menerima pemberitahuan.</CardDescription>
            </CardHeader>
            <CardContent className='divide-y'>
              <NotifRow
                title='Notifikasi email'
                desc='Ringkasan order dan lead lewat email.'
                defaultChecked
              />
              <NotifRow title='Notifikasi push' desc='Pemberitahuan real-time di browser.' />
              <NotifRow
                title='Alert WhatsApp'
                desc='Kirim peringatan penting ke WhatsApp admin.'
                defaultChecked
              />
            </CardContent>
            <CardFooter className='border-t pt-4'>
              <Button className='ml-auto' onClick={saved}>
                Simpan perubahan
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value='integrasi'>
          <IntegrationsTab />
        </TabsContent>

        <TabsContent value='danger'>
          <Card className='border-destructive/40 max-w-xl'>
            <CardHeader>
              <CardTitle className='text-destructive text-lg'>Danger zone</CardTitle>
              <CardDescription>
                Tindakan berikut permanen dan tidak bisa dibatalkan.
              </CardDescription>
            </CardHeader>
            <CardContent className='flex items-center justify-between gap-4'>
              <div className='grid gap-0.5'>
                <span className='text-sm font-medium'>Hapus cabang</span>
                <span className='text-muted-foreground text-sm'>
                  Menghapus seluruh data cabang ini secara permanen.
                </span>
              </div>
              <Dialog>
                <DialogTrigger render={<Button variant='destructive' />}>
                  <Icons.trash className='size-4' />
                  Hapus cabang
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Hapus cabang ini?</DialogTitle>
                    <DialogDescription>
                      Semua order, produk, dan pelanggan cabang akan dihapus permanen. Tindakan ini
                      tidak dapat dibatalkan.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose render={<Button type='button' variant='outline' />}>
                      Batal
                    </DialogClose>
                    <DialogClose
                      render={<Button variant='destructive' />}
                      onClick={() => toast.success('Cabang dihapus')}
                    >
                      Ya, hapus cabang
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
