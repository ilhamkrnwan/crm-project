'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { stockRows, warehouses, type StockRow, type StockStatus } from '../mock';

const statusConfig: Record<StockStatus, { label: string; className: string }> = {
  ok: { label: 'Aman', className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
  low: { label: 'Menipis', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  out: { label: 'Habis', className: 'bg-red-500/15 text-red-600 dark:text-red-400' }
};

const warehouseItems = [
  { value: 'all', label: 'Semua gudang' },
  ...warehouses.map((w) => ({ value: w, label: w }))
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

export default function InventoryTable() {
  const [warehouse, setWarehouse] = React.useState('all');
  const [search, setSearch] = React.useState('');
  const [adjustRow, setAdjustRow] = React.useState<StockRow | null>(null);
  const [adjustQty, setAdjustQty] = React.useState('');

  const rows = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return stockRows.filter((r) => {
      if (warehouse !== 'all' && r.warehouse !== warehouse) return false;
      if (!q) return true;
      return r.product.toLowerCase().includes(q) || r.sku.toLowerCase().includes(q);
    });
  }, [warehouse, search]);

  const stats = React.useMemo(
    () => ({
      total: rows.length,
      low: rows.filter((r) => r.status === 'low').length,
      out: rows.filter((r) => r.status === 'out').length
    }),
    [rows]
  );

  function openAdjust(row: StockRow) {
    setAdjustRow(row);
    setAdjustQty(String(row.qty));
  }

  function saveAdjust() {
    if (adjustRow) {
      toast.success(`Stok ${adjustRow.product} disesuaikan menjadi ${adjustQty || 0}`);
    }
    setAdjustRow(null);
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-end'>
        <Button onClick={() => toast.success('Penyesuaian stok dibuat')}>
          <Icons.adjustments className='mr-2 size-4' /> Sesuaikan stok
        </Button>
      </div>

      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard label='Total SKU' value={stats.total} />
        <StatCard label='Stok menipis' value={stats.low} />
        <StatCard label='Stok habis' value={stats.out} />
      </div>

      <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
        <Select
          items={warehouseItems}
          value={warehouse}
          onValueChange={(v) => setWarehouse((v as string) ?? 'all')}
        >
          <SelectTrigger className='w-full sm:w-56'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {warehouseItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className='relative w-full sm:max-w-xs'>
          <Icons.search className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            placeholder='Cari produk atau SKU'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='pl-8'
          />
        </div>
      </div>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='pl-4'>Produk</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Gudang</TableHead>
                <TableHead className='text-right'>Qty</TableHead>
                <TableHead className='text-right'>Min</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='pr-4 text-right'>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const cfg = statusConfig[row.status];
                return (
                  <TableRow key={row.id}>
                    <TableCell className='pl-4 font-medium'>{row.product}</TableCell>
                    <TableCell className='text-muted-foreground'>{row.sku}</TableCell>
                    <TableCell>{row.warehouse}</TableCell>
                    <TableCell className='text-right'>{row.qty}</TableCell>
                    <TableCell className='text-right'>{row.minLevel}</TableCell>
                    <TableCell>
                      <Badge variant='outline' className={cfg.className}>
                        {cfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell className='pr-4 text-right'>
                      <Button variant='ghost' size='sm' onClick={() => openAdjust(row)}>
                        <Icons.adjustments className='mr-1 size-4' /> Sesuaikan stok
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className='text-muted-foreground py-10 text-center'>
                    Tidak ada stok yang cocok.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={adjustRow !== null} onOpenChange={(open) => !open && setAdjustRow(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sesuaikan stok</DialogTitle>
            <DialogDescription>
              {adjustRow ? `${adjustRow.product} · ${adjustRow.warehouse}` : ''}
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='adjust-qty'>Jumlah stok baru</Label>
            <Input
              id='adjust-qty'
              type='number'
              min={0}
              value={adjustQty}
              onChange={(e) => setAdjustQty(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setAdjustRow(null)}>
              Batal
            </Button>
            <Button onClick={saveAdjust}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
