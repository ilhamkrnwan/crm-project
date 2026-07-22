'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Icons } from '@/components/icons';
import { idr } from '@/lib/mock';
import { deals as initialDeals, stages, type Deal, type Stage } from '../mock';

const openStages: Stage[] = ['Lead', 'Qualified', 'Proposal'];

function probVariant(p: number): 'default' | 'secondary' | 'outline' {
  if (p >= 70) return 'default';
  if (p >= 40) return 'secondary';
  return 'outline';
}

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

function AddDealDialog() {
  const [open, setOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast.success('Deal ditambahkan');
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button>
            <Icons.add />
            Tambah deal
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah deal</DialogTitle>
          <DialogDescription>Masukkan detail peluang penjualan baru.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='deal-title'>Judul</Label>
            <Input id='deal-title' placeholder='Nama deal' required />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='deal-customer'>Pelanggan</Label>
            <Input id='deal-customer' placeholder='Nama perusahaan' required />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='deal-value'>Nilai (Rp)</Label>
            <Input id='deal-value' type='number' placeholder='0' required />
          </div>
          <div className='space-y-2'>
            <Label>Tahap</Label>
            <Select defaultValue='Lead'>
              <SelectTrigger className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {stages.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type='submit'>Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DealCard({ deal, onMove }: { deal: Deal; onMove: (id: string, stage: Stage) => void }) {
  return (
    <Card className='gap-2 py-3'>
      <CardContent className='space-y-2 px-3'>
        <div className='flex items-start justify-between gap-2'>
          <span className='text-sm font-medium'>{deal.title}</span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant='ghost' className='-mt-1 -mr-1 size-7 shrink-0 p-0' />}
            >
              <Icons.dots className='size-4' />
              <span className='sr-only'>Pindah</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuLabel>Pindah ke</DropdownMenuLabel>
              {stages
                .filter((s) => s !== deal.stage)
                .map((s) => (
                  <DropdownMenuItem key={s} onClick={() => onMove(deal.id, s)}>
                    {s}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className='text-muted-foreground text-xs'>{deal.customer}</p>
        <div className='flex items-center justify-between'>
          <span className='text-sm font-semibold'>{idr(deal.value)}</span>
          <Badge variant={probVariant(deal.probability)}>{deal.probability}%</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export function DealsBoard() {
  const [deals, setDeals] = useState<Deal[]>(initialDeals);

  function moveDeal(id: string, stage: Stage) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, stage } : d)));
    toast.success(`Deal dipindah ke ${stage}`);
  }

  const stats = useMemo(() => {
    const open = deals.filter((d) => openStages.includes(d.stage));
    const pipeline = open.reduce((sum, d) => sum + d.value, 0);
    const won = deals.filter((d) => d.stage === 'Won').length;
    return { pipeline: idr(pipeline), open: open.length, won };
  }, [deals]);

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 sm:grid-cols-3'>
        <StatCard label='Total pipeline' value={stats.pipeline} />
        <StatCard label='Deal terbuka' value={stats.open} />
        <StatCard label='Won bulan ini' value={stats.won} />
      </div>

      <div className='flex justify-end'>
        <AddDealDialog />
      </div>

      <div className='flex gap-4 overflow-x-auto pb-2'>
        {stages.map((stage) => {
          const items = deals.filter((d) => d.stage === stage);
          const sum = items.reduce((s, d) => s + d.value, 0);
          return (
            <div key={stage} className='w-72 shrink-0 space-y-3'>
              <div className='bg-muted/50 flex items-center justify-between rounded-md px-3 py-2'>
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-semibold'>{stage}</span>
                  <Badge variant='secondary'>{items.length}</Badge>
                </div>
                <span className='text-muted-foreground text-xs'>{idr(sum)}</span>
              </div>
              <div className='space-y-2'>
                {items.map((d) => (
                  <DealCard key={d.id} deal={d} onMove={moveDeal} />
                ))}
                {items.length === 0 && (
                  <p className='text-muted-foreground rounded-md border border-dashed px-3 py-6 text-center text-xs'>
                    Belum ada deal
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
