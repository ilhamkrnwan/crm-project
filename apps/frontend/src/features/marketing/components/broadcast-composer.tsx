'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';

const AUDIENCES: Record<string, number> = {
  all: 1284,
  leads: 342,
  members: 528,
  churned: 96
};

export default function BroadcastComposer() {
  const [channel, setChannel] = useState('WhatsApp');
  const [audience, setAudience] = useState('all');
  const [message, setMessage] = useState('');
  const [schedule, setSchedule] = useState(false);
  const [when, setWhen] = useState('');

  const reach = AUDIENCES[audience] ?? 0;

  const handleSend = () => {
    if (!message.trim()) {
      toast.error('Isi pesan dulu');
      return;
    }
    toast.success(schedule ? 'Broadcast dijadwalkan' : `Broadcast dikirim ke ${reach} penerima`);
    setMessage('');
  };

  return (
    <div className='grid gap-4 lg:grid-cols-3'>
      <Card className='lg:col-span-2'>
        <CardHeader>
          <CardTitle className='text-lg'>Broadcast pesan</CardTitle>
          <CardDescription>Kirim pesan massal ke segmen pelanggan.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid gap-4 sm:grid-cols-2'>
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
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label>Audience</Label>
              <Select value={audience} onValueChange={(v) => v && setAudience(v)}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>Semua pelanggan</SelectItem>
                  <SelectItem value='leads'>Prospek / lead</SelectItem>
                  <SelectItem value='members'>Member setia</SelectItem>
                  <SelectItem value='churned'>Pelanggan pasif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className='space-y-2'>
            <Label htmlFor='broadcastMsg'>Pesan</Label>
            <Textarea
              id='broadcastMsg'
              rows={6}
              placeholder='Halo {nama}, ada promo spesial untuk kamu hari ini...'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <p className='text-muted-foreground text-xs'>{message.length} karakter · gunakan {'{nama}'} untuk personalisasi</p>
          </div>
          <div className='flex items-center justify-between gap-4 border-t pt-4'>
            <div className='grid gap-0.5'>
              <span className='text-sm font-medium'>Jadwalkan</span>
              <span className='text-muted-foreground text-sm'>Kirim otomatis pada waktu tertentu.</span>
            </div>
            <Switch checked={schedule} onCheckedChange={setSchedule} />
          </div>
          {schedule && (
            <div className='space-y-2'>
              <Label htmlFor='when'>Waktu kirim</Label>
              <Input id='when' type='datetime-local' value={when} onChange={(e) => setWhen(e.target.value)} className='max-w-64' />
            </div>
          )}
        </CardContent>
        <CardFooter className='border-t pt-4'>
          <Button className='ml-auto' onClick={handleSend}>
            <Icons.send className='size-4' />
            {schedule ? 'Jadwalkan broadcast' : 'Kirim sekarang'}
          </Button>
        </CardFooter>
      </Card>

      <Card className='h-fit'>
        <CardHeader>
          <CardTitle className='text-lg'>Ringkasan</CardTitle>
          <CardDescription>Perkiraan jangkauan.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-sm'>Channel</span>
            <span className='text-sm font-medium'>{channel}</span>
          </div>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-sm'>Penerima</span>
            <span className='text-sm font-medium'>{reach.toLocaleString('id-ID')}</span>
          </div>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-sm'>Perkiraan biaya</span>
            <span className='text-sm font-medium'>
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(reach * 25)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
