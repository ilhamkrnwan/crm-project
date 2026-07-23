'use client';

import { useMemo, useState } from 'react';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { orders, type Order, type OrderStatus } from '../mock';

const statusMeta: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  paid: { label: 'Paid', className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' },
  shipped: {
    label: 'Shipped',
    className: 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
  },
  done: {
    label: 'Done',
    className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
  },
  cancelled: { label: 'Cancelled', className: 'bg-red-500/15 text-red-600 dark:text-red-400' }
};

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'done', label: 'Done' }
] as const;

const dateFmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' });

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-muted-foreground text-sm font-medium'>{label}</CardTitle>
        <div className='text-2xl font-bold'>{value}</div>
      </CardHeader>
    </Card>
  );
}

export function OrdersTable() {
  const [filter, setFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [filter]
  );

  const stats = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + o.total, 0);
    return {
      revenue: idr(revenue),
      count: orders.length,
      avg: idr(Math.round(revenue / orders.length))
    };
  }, []);

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard label='Total pendapatan' value={stats.revenue} />
        <StatCard label='Jumlah pesanan' value={stats.count} />
        <StatCard label='Rata-rata nilai' value={stats.avg} />
      </div>

      <div className='flex items-center justify-between gap-4'>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as string)}>
          <TabsList>
            {filters.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Button onClick={() => toast.success('Pesanan baru dibuat')}>
          <Icons.add />
          Pesanan baru
        </Button>
      </div>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='px-4'>Order ID</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className='text-right'>Item</TableHead>
                <TableHead className='text-right'>Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow
                  key={o.id}
                  className='cursor-pointer hover:bg-muted/50 transition-colors'
                  onClick={() => setSelectedOrder(o)}
                >
                  <TableCell className='px-4 font-medium'>{o.id}</TableCell>
                  <TableCell>{o.customer}</TableCell>
                  <TableCell className='text-muted-foreground'>{dateFmt.format(o.date)}</TableCell>
                  <TableCell className='text-right'>{o.itemsCount}</TableCell>
                  <TableCell className='text-right font-medium'>{idr(o.total)}</TableCell>
                  <TableCell>
                    <Badge variant='secondary' className={statusMeta[o.status].className}>
                      {statusMeta[o.status].label}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className='text-muted-foreground py-8 text-center'>
                    Tidak ada pesanan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={selectedOrder !== null} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='flex items-center justify-between'>
              <span>Faktur {selectedOrder?.id}</span>
              {selectedOrder && (
                <Badge variant='secondary' className={statusMeta[selectedOrder.status].className}>
                  {statusMeta[selectedOrder.status].label}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Detail pesanan dari {selectedOrder?.customer}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className='flex flex-col gap-4 text-sm'>
              <div className='grid grid-cols-2 gap-2 bg-muted/40 p-3 rounded-lg'>
                <div>
                  <p className='text-muted-foreground text-xs'>Tanggal Pesanan</p>
                  <p className='font-medium'>{dateFmt.format(selectedOrder.date)}</p>
                </div>
                <div>
                  <p className='text-muted-foreground text-xs'>Jumlah Produk</p>
                  <p className='font-medium'>{selectedOrder.itemsCount} Item</p>
                </div>
              </div>

              <div className='space-y-2'>
                <p className='font-semibold text-xs text-muted-foreground uppercase tracking-wider'>Ringkasan Pembayaran</p>
                <div className='flex justify-between text-muted-foreground'>
                  <span>Subtotal</span>
                  <span>{idr(Math.round(selectedOrder.total * 0.89))}</span>
                </div>
                <div className='flex justify-between text-muted-foreground'>
                  <span>Pajak PPN (11%)</span>
                  <span>{idr(Math.round(selectedOrder.total * 0.11))}</span>
                </div>
                <Separator className='my-2' />
                <div className='flex justify-between text-base font-bold text-foreground'>
                  <span>Total Faktur</span>
                  <span className='text-primary'>{idr(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className='gap-2 sm:gap-0 mt-2'>
            <Button
              variant='outline'
              onClick={() => {
                toast.info(`Mencetak faktur ${selectedOrder?.id}`);
              }}
            >
              Cetak Faktur
            </Button>
            <Button onClick={() => setSelectedOrder(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
