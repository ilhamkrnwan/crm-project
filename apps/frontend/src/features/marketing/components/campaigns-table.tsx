'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { campaigns, type CampaignStatus } from '../mock';

const STATUS_LABEL: Record<CampaignStatus, string> = {
  draft: 'Draft',
  scheduled: 'Terjadwal',
  sent: 'Terkirim'
};

const STATUS_CLASS: Record<CampaignStatus, string> = {
  draft: 'text-muted-foreground',
  scheduled: 'text-amber-600 dark:text-amber-400',
  sent: 'text-emerald-600 dark:text-emerald-400'
};

const fmtDate = (d: Date) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(d);

export default function CampaignsTable() {
  const [channel, setChannel] = useState('WhatsApp');

  const sentCount = campaigns.filter((c) => c.status === 'sent').length;
  const sentCampaigns = campaigns.filter((c) => c.status === 'sent');
  const avgOpen = sentCampaigns.length
    ? Math.round(sentCampaigns.reduce((a, c) => a + c.openRate, 0) / sentCampaigns.length)
    : 0;

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
        <Card>
          <CardContent className='pt-5'>
            <p className='text-muted-foreground text-sm'>Total campaign</p>
            <p className='text-2xl font-medium'>{campaigns.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-5'>
            <p className='text-muted-foreground text-sm'>Terkirim</p>
            <p className='text-2xl font-medium'>{sentCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='pt-5'>
            <p className='text-muted-foreground text-sm'>Rata-rata open rate</p>
            <p className='text-2xl font-medium'>{avgOpen}%</p>
          </CardContent>
        </Card>
      </div>

      <div className='flex justify-end'>
        <Dialog>
          <DialogTrigger render={<Button />}>
            <Icons.add className='size-4' /> Buat campaign
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat campaign</DialogTitle>
              <DialogDescription>Rancang campaign pemasaran baru.</DialogDescription>
            </DialogHeader>
            <div className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='cmpName'>Nama campaign</Label>
                <Input id='cmpName' placeholder='Promo akhir bulan' />
              </div>
              <div className='space-y-2'>
                <Label>Channel</Label>
                <Select value={channel} onValueChange={(v) => v && setChannel(v)}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='WhatsApp'>WhatsApp</SelectItem>
                    <SelectItem value='Email'>Email</SelectItem>
                    <SelectItem value='SMS'>SMS</SelectItem>
                    <SelectItem value='Instagram'>Instagram</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose render={<Button type='button' variant='outline' />}>Batal</DialogClose>
              <DialogClose render={<Button />} onClick={() => toast.success('Campaign dibuat')}>
                Simpan draft
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className='pt-5'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Campaign</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead>Terkirim</TableHead>
                <TableHead>Open rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className='font-medium'>{c.name}</TableCell>
                  <TableCell>
                    <Badge variant='secondary'>{c.channel}</Badge>
                  </TableCell>
                  <TableCell>{c.audience.toLocaleString('id-ID')}</TableCell>
                  <TableCell>{c.sent ? c.sent.toLocaleString('id-ID') : '—'}</TableCell>
                  <TableCell>{c.openRate ? `${c.openRate}%` : '—'}</TableCell>
                  <TableCell>
                    <span className={STATUS_CLASS[c.status]}>{STATUS_LABEL[c.status]}</span>
                  </TableCell>
                  <TableCell className='text-muted-foreground'>{fmtDate(c.date)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
