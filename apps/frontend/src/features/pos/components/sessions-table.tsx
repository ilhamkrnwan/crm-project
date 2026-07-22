'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { idr } from '@/lib/mock';
import { sessions } from '../sessions-mock';

function timeFmt(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className='py-4'>
      <CardContent className='px-4'>
        <p className='text-muted-foreground text-sm'>{label}</p>
        <p className='mt-1 text-2xl font-semibold'>{value}</p>
      </CardContent>
    </Card>
  );
}

export default function SessionsTable() {
  const stats = React.useMemo(() => {
    const active = sessions.filter((s) => s.status === 'open').length;
    const totalSales = sessions.reduce((sum, s) => sum + s.totalSales, 0);
    return { active, totalSales, count: sessions.length };
  }, []);

  return (
    <div className='flex flex-col gap-4'>
      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard label='Sesi aktif' value={String(stats.active)} />
        <StatCard label='Total penjualan hari ini' value={idr(stats.totalSales)} />
        <StatCard label='Jumlah transaksi' value={String(stats.count)} />
      </div>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='pl-4'>Kasir</TableHead>
                <TableHead>Buka</TableHead>
                <TableHead>Tutup</TableHead>
                <TableHead className='text-right'>Saldo awal</TableHead>
                <TableHead className='text-right'>Saldo akhir</TableHead>
                <TableHead className='text-right'>Total penjualan</TableHead>
                <TableHead className='pr-4'>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className='pl-4 font-medium'>{s.cashier}</TableCell>
                  <TableCell className='text-muted-foreground'>{timeFmt(s.openedAt)}</TableCell>
                  <TableCell className='text-muted-foreground'>
                    {s.closedAt ? timeFmt(s.closedAt) : '—'}
                  </TableCell>
                  <TableCell className='text-right'>{idr(s.openingBalance)}</TableCell>
                  <TableCell className='text-right'>
                    {s.closingBalance !== null ? idr(s.closingBalance) : '—'}
                  </TableCell>
                  <TableCell className='text-right'>{idr(s.totalSales)}</TableCell>
                  <TableCell className='pr-4'>
                    {s.status === 'open' ? (
                      <Badge
                        variant='outline'
                        className='bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      >
                        Aktif
                      </Badge>
                    ) : (
                      <Badge variant='secondary'>Tutup</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function OpenSessionButton() {
  return (
    <Button onClick={() => toast.success('Sesi kasir baru dibuka')}>
      <Icons.cashRegister className='mr-2 size-4' /> Buka sesi
    </Button>
  );
}
