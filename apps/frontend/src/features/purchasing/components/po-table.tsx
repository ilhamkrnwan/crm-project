'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { purchaseOrders, type PoStatus } from '../mock';

const statusConfig: Record<PoStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  approved: { label: 'Disetujui', className: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
  received: {
    label: 'Diterima',
    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
  },
  cancelled: { label: 'Dibatalkan', className: 'bg-red-500/15 text-red-600 dark:text-red-400' }
};

const filters: { value: 'all' | PoStatus; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'draft', label: 'Draft' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'received', label: 'Diterima' },
  { value: 'cancelled', label: 'Dibatalkan' }
];

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className='py-4'>
      <CardContent className='px-4'>
        <p className='text-muted-foreground text-sm'>{label}</p>
        <p className='mt-1 text-2xl font-semibold'>{value}</p>
      </CardContent>
    </Card>
  );
}

export default function PoTable() {
  const [filter, setFilter] = React.useState<'all' | PoStatus>('all');

  const rows = React.useMemo(
    () => (filter === 'all' ? purchaseOrders : purchaseOrders.filter((p) => p.status === filter)),
    [filter]
  );

  const stats = React.useMemo(
    () => ({
      total: purchaseOrders.length,
      draft: purchaseOrders.filter((p) => p.status === 'draft').length,
      received: purchaseOrders.filter((p) => p.status === 'received').length
    }),
    []
  );

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-end'>
        <Button onClick={() => toast.success('Purchase order baru dibuat')}>
          <Icons.plusCircle className='mr-2 size-4' /> Buat PO
        </Button>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard label='Total PO' value={stats.total} />
        <StatCard label='Menunggu approval' value={stats.draft} />
        <StatCard label='Diterima' value={stats.received} />
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | PoStatus)}>
        <TabsList>
          {filters.map((f) => (
            <TabsTrigger key={f.value} value={f.value}>
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='pl-4'>PO</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className='text-right'>Items</TableHead>
                <TableHead className='text-right'>Total</TableHead>
                <TableHead className='pr-4'>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((po) => {
                const cfg = statusConfig[po.status];
                return (
                  <TableRow key={po.id}>
                    <TableCell className='pl-4 font-medium'>{po.id}</TableCell>
                    <TableCell>{po.supplier}</TableCell>
                    <TableCell className='text-muted-foreground'>{po.date}</TableCell>
                    <TableCell className='text-right'>{po.itemsCount}</TableCell>
                    <TableCell className='text-right'>{idr(po.total)}</TableCell>
                    <TableCell className='pr-4'>
                      <Badge variant='outline' className={cfg.className}>
                        {cfg.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className='text-muted-foreground py-10 text-center'>
                    Tidak ada PO pada status ini.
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
