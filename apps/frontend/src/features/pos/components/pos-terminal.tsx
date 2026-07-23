'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { Icons } from '@/components/icons';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { idr } from '@/lib/mock';
import { categories, products, type Category } from '../mock';
import { cartTotals, useCartStore } from '../utils/cart-store';

const filters = ['Semua', ...categories] as const;
type Filter = (typeof filters)[number];

const paymentMethods = [
  { value: 'tunai', label: 'Tunai' },
  { value: 'kartu', label: 'Kartu' },
  { value: 'qris', label: 'QRIS' }
];

export default function PosTerminal() {
  const items = useCartStore((s) => s.items);
  const add = useCartStore((s) => s.add);
  const remove = useCartStore((s) => s.remove);
  const setQty = useCartStore((s) => s.setQty);
  const clear = useCartStore((s) => s.clear);

  const [filter, setFilter] = React.useState<Filter>('Semua');
  const [search, setSearch] = React.useState('');
  const [payOpen, setPayOpen] = React.useState(false);
  const [method, setMethod] = React.useState('tunai');
  const [amount, setAmount] = React.useState('');

  const { subtotal, tax, total } = cartTotals(items);

  const visible = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filter !== 'Semua' && p.category !== (filter as Category)) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [filter, search]);

  function openPay() {
    setAmount(String(total));
    setMethod('tunai');
    setPayOpen(true);
  }

  const numericAmount = parseFloat(amount || '0');
  const changeAmount = method === 'tunai' ? Math.max(0, numericAmount - total) : 0;
  const isInsufficient = method === 'tunai' && numericAmount < total;

  function process() {
    if (isInsufficient) {
      toast.error('Jumlah pembayaran kurang dari total tagihan!');
      return;
    }
    toast.success('Pembayaran berhasil!', {
      description: method === 'tunai' && changeAmount > 0 ? `Kembalian: ${idr(changeAmount)}` : undefined
    });
    clear();
    setPayOpen(false);
  }

  return (
    <div className='flex h-[calc(100vh-6rem)] flex-col gap-4 lg:flex-row'>
      {/* LEFT: katalog produk */}
      <div className='flex min-h-0 flex-1 flex-col gap-4'>
        <div className='flex flex-col gap-3'>
          <div className='relative w-full sm:max-w-xs'>
            <Icons.search className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
            <Input
              placeholder='Cari produk atau SKU'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='pl-8'
            />
          </div>
          <div className='flex flex-wrap gap-2'>
            {filters.map((f) => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                size='sm'
                onClick={() => setFilter(f)}
              >
                {f}
              </Button>
            ))}
          </div>
        </div>

        <ScrollArea className='min-h-0 flex-1'>
          <div className='grid grid-cols-2 gap-3 pr-3 sm:grid-cols-3 xl:grid-cols-4'>
            {visible.map((p) => (
              <Card
                key={p.id}
                className='hover:border-primary cursor-pointer py-0 transition-colors'
                onClick={() => add(p)}
              >
                <CardContent className='flex h-full flex-col gap-2 p-4'>
                  <div className='bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-md'>
                    <Icons.product className='size-5' />
                  </div>
                  <div className='mt-auto'>
                    <p className='text-sm leading-tight font-medium'>{p.name}</p>
                    <p className='text-muted-foreground text-xs'>{p.category}</p>
                  </div>
                  <p className='text-sm font-semibold'>{idr(p.price)}</p>
                </CardContent>
              </Card>
            ))}
            {visible.length === 0 && (
              <p className='text-muted-foreground col-span-full py-10 text-center text-sm'>
                Tidak ada produk yang cocok.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* RIGHT: keranjang */}
      <Card className='flex w-full flex-col py-0 lg:w-96'>
        <CardContent className='flex min-h-0 flex-1 flex-col p-0'>
          <div className='flex items-center gap-2 border-b px-4 py-3'>
            <Icons.cart className='size-5' />
            <span className='font-semibold'>Keranjang</span>
            {items.length > 0 && (
              <span className='text-muted-foreground ml-auto text-sm'>{items.length} item</span>
            )}
          </div>

          {items.length === 0 ? (
            <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center'>
              <Icons.cart className='size-10 opacity-40' />
              <p className='text-sm'>Keranjang masih kosong.</p>
              <p className='text-xs'>Pilih produk di sebelah kiri untuk mulai transaksi.</p>
            </div>
          ) : (
            <ScrollArea className='min-h-0 flex-1'>
              <div className='flex flex-col divide-y'>
                {items.map((line) => (
                  <div key={line.product.id} className='flex items-center gap-2 px-4 py-3'>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium'>{line.product.name}</p>
                      <p className='text-muted-foreground text-xs'>{idr(line.product.price)}</p>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Button
                        variant='outline'
                        size='icon'
                        className='size-7'
                        onClick={() => setQty(line.product.id, line.qty - 1)}
                      >
                        <Icons.minus className='size-3.5' />
                      </Button>
                      <span className='w-6 text-center text-sm'>{line.qty}</span>
                      <Button
                        variant='outline'
                        size='icon'
                        className='size-7'
                        onClick={() => setQty(line.product.id, line.qty + 1)}
                      >
                        <Icons.add className='size-3.5' />
                      </Button>
                    </div>
                    <div className='w-20 text-right text-sm font-medium'>
                      {idr(line.product.price * line.qty)}
                    </div>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='text-muted-foreground hover:text-destructive size-7'
                      onClick={() => remove(line.product.id)}
                    >
                      <Icons.trash className='size-3.5' />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          <div className='mt-auto border-t px-4 py-4'>
            <div className='flex flex-col gap-1.5 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Subtotal</span>
                <span>{idr(subtotal)}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Pajak (11%)</span>
                <span>{idr(tax)}</span>
              </div>
              <Separator className='my-1' />
              <div className='flex justify-between text-base font-semibold'>
                <span>Total</span>
                <span>{idr(total)}</span>
              </div>
            </div>
            <Button
              className='mt-4 w-full'
              size='lg'
              disabled={items.length === 0}
              onClick={openPay}
            >
              <Icons.wallet className='mr-2 size-4' /> Bayar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pembayaran Kasir</DialogTitle>
            <DialogDescription>Total tagihan: <span className='font-bold text-foreground'>{idr(total)}</span></DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='pay-method'>Metode Pembayaran</Label>
              <Select
                items={paymentMethods}
                value={method}
                onValueChange={(v) => setMethod((v as string) ?? 'tunai')}
              >
                <SelectTrigger id='pay-method' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='pay-amount'>Jumlah Dibayar (Rp)</Label>
              <Input
                id='pay-amount'
                type='number'
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {method === 'tunai' && (
              <>
                <div className='flex flex-wrap gap-2'>
                  <Button variant='outline' size='sm' onClick={() => setAmount(String(total))}>
                    Uang Pas
                  </Button>
                  <Button variant='outline' size='sm' onClick={() => setAmount('50000')}>
                    Rp 50.000
                  </Button>
                  <Button variant='outline' size='sm' onClick={() => setAmount('100000')}>
                    Rp 100.000
                  </Button>
                  <Button variant='outline' size='sm' onClick={() => setAmount('200000')}>
                    Rp 200.000
                  </Button>
                </div>
                <div className='rounded-lg bg-muted/60 p-3 flex justify-between items-center text-sm'>
                  <span className='text-muted-foreground font-medium'>Kembalian:</span>
                  <span className={`text-base font-bold ${isInsufficient ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {isInsufficient ? 'Nominal Kurang' : idr(changeAmount)}
                  </span>
                </div>
              </>
            )}
          </div>
          <DialogFooter className='mt-2'>
            <Button variant='outline' onClick={() => setPayOpen(false)}>
              Batal
            </Button>
            <Button onClick={process} disabled={isInsufficient}>Proses Pembayaran</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
