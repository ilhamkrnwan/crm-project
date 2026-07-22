'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { customers, type CustomerStatus } from '../mock';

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

function AddCustomerDialog() {
  const [open, setOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast.success('Customer ditambahkan');
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Icons.add />
            Tambah customer
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah customer</DialogTitle>
          <DialogDescription>Masukkan detail pelanggan baru.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='cust-name'>Nama</Label>
            <Input id='cust-name' placeholder='Nama lengkap' required />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='cust-email'>Email</Label>
            <Input id='cust-email' type='email' placeholder='email@contoh.com' required />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='cust-phone'>Telepon</Label>
            <Input id='cust-phone' placeholder='08xxxxxxxxxx' />
          </div>
          <DialogFooter>
            <Button type='submit'>Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CustomerTable() {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = q
    ? customers.filter(
        (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      )
    : customers;

  const total = customers.length;
  const active = customers.filter((c) => c.status === 'active').length;
  const leads = customers.filter((c) => c.status === 'lead').length;

  const stats = [
    { label: 'Total customer', value: total },
    { label: 'Aktif', value: active },
    { label: 'Prospek', value: leads }
  ];

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 sm:grid-cols-3'>
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardTitle className='text-muted-foreground text-sm font-medium'>{s.label}</CardTitle>
              <div className='text-2xl font-bold'>{s.value}</div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className='flex items-center justify-between gap-4'>
        <div className='relative w-full max-w-sm'>
          <Icons.search className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Cari nama atau email...'
            className='pl-8'
          />
        </div>
        <AddCustomerDialog />
      </div>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='px-4'>Customer</TableHead>
                <TableHead>Perusahaan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='text-right'>Total belanja</TableHead>
                <TableHead>Kontak terakhir</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className='px-4'>
                    <div className='flex items-center gap-3'>
                      <Avatar>
                        <AvatarFallback className='text-xs'>{c.avatarInitials}</AvatarFallback>
                      </Avatar>
                      <div className='grid gap-0.5'>
                        <Link
                          href={`/${orgSlug}/customers/${c.id}`}
                          className='font-medium hover:underline'
                        >
                          {c.name}
                        </Link>
                        <span className='text-muted-foreground text-xs'>{c.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{c.company}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[c.status]}>{statusLabel[c.status]}</Badge>
                  </TableCell>
                  <TableCell className='text-right font-medium'>{idr(c.totalSpent)}</TableCell>
                  <TableCell className='text-muted-foreground'>{dateFmt.format(c.lastContact)}</TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className='text-muted-foreground py-8 text-center'>
                    Tidak ada customer yang cocok.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
