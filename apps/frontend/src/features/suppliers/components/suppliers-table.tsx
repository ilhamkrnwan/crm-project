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
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { suppliers } from '../mock';

export default function SuppliersTable() {
  const [search, setSearch] = React.useState('');
  const [open, setOpen] = React.useState(false);

  const rows = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [search]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name');
    toast.success(`Supplier ${name || 'baru'} ditambahkan`);
    setOpen(false);
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
        <div className='relative w-full sm:max-w-xs'>
          <Icons.search className='text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            placeholder='Cari supplier'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='pl-8'
          />
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button />}>
            <Icons.add className='mr-2 size-4' /> Tambah supplier
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Tambah supplier</DialogTitle>
                <DialogDescription>Isi data pemasok baru.</DialogDescription>
              </DialogHeader>
              <div className='flex flex-col gap-4 py-4'>
                <div className='flex flex-col gap-2'>
                  <Label htmlFor='name'>Nama</Label>
                  <Input id='name' name='name' placeholder='Nama supplier' required />
                </div>
                <div className='flex flex-col gap-2'>
                  <Label htmlFor='contactPerson'>Kontak</Label>
                  <Input id='contactPerson' name='contactPerson' placeholder='Nama kontak' />
                </div>
                <div className='flex flex-col gap-2'>
                  <Label htmlFor='phone'>Telepon</Label>
                  <Input id='phone' name='phone' placeholder='08xxxxxxxxxx' />
                </div>
                <div className='flex flex-col gap-2'>
                  <Label htmlFor='email'>Email</Label>
                  <Input id='email' name='email' type='email' placeholder='email@contoh.com' />
                </div>
              </div>
              <DialogFooter>
                <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                  Batal
                </Button>
                <Button type='submit'>Simpan</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className='py-0'>
        <CardContent className='px-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='pl-4'>Nama</TableHead>
                <TableHead>Kontak</TableHead>
                <TableHead>Telepon</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className='pr-4 text-right'>Jumlah PO</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className='pl-4 font-medium'>{s.name}</TableCell>
                  <TableCell>{s.contactPerson}</TableCell>
                  <TableCell className='text-muted-foreground'>{s.phone}</TableCell>
                  <TableCell className='text-muted-foreground'>{s.email}</TableCell>
                  <TableCell>
                    <Badge variant='secondary'>{s.category}</Badge>
                  </TableCell>
                  <TableCell className='pr-4 text-right'>{s.poCount}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className='text-muted-foreground py-10 text-center'>
                    Tidak ada supplier yang cocok.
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
