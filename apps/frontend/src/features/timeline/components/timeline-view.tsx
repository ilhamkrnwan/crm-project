'use client';

import { useState, type ComponentType } from 'react';

import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Icons } from '@/components/icons';
import { timelineEvents, type TimelineType } from '../mock';

const typeIcon: Record<TimelineType, ComponentType<{ className?: string }>> = {
  email: Icons.post,
  chat: Icons.chat,
  order: Icons.receipt,
  note: Icons.edit,
  call: Icons.phone
};

const typeLabel: Record<TimelineType, string> = {
  email: 'Email',
  chat: 'Chat',
  order: 'Pesanan',
  note: 'Catatan',
  call: 'Panggilan'
};

const dateFmt = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export function TimelineView() {
  const [filter, setFilter] = useState<TimelineType | 'all'>('all');

  const events = filter === 'all' ? timelineEvents : timelineEvents.filter((e) => e.type === filter);

  return (
    <div className='space-y-4'>
      <div className='flex justify-end'>
        <Select value={filter} onValueChange={(v) => setFilter(v as TimelineType | 'all')}>
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Semua tipe' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>Semua tipe</SelectItem>
            <SelectItem value='email'>Email</SelectItem>
            <SelectItem value='chat'>Chat</SelectItem>
            <SelectItem value='order'>Pesanan</SelectItem>
            <SelectItem value='note'>Catatan</SelectItem>
            <SelectItem value='call'>Panggilan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className='py-2'>
          <ol className='relative'>
            {events.map((event, i) => {
              const Icon = typeIcon[event.type];
              const last = i === events.length - 1;
              return (
                <li key={event.id} className='flex gap-4 pb-6 last:pb-0'>
                  <div className='relative flex flex-col items-center'>
                    <div className='bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full'>
                      <Icon className='size-4' />
                    </div>
                    {!last && <div className='bg-border mt-1 w-px grow' />}
                  </div>
                  <div className='grid gap-0.5 pt-1.5'>
                    <span className='text-sm font-medium'>{event.description}</span>
                    <span className='text-muted-foreground text-xs'>
                      {typeLabel[event.type]} · {event.customer}
                    </span>
                    <span className='text-muted-foreground text-xs'>{dateFmt.format(event.at)}</span>
                  </div>
                </li>
              );
            })}
            {events.length === 0 && (
              <li className='text-muted-foreground py-8 text-center text-sm'>
                Tidak ada aktivitas.
              </li>
            )}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
