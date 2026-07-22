'use client';

import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { AUDIT_LOGS, AUDIT_ACTIONS } from '../mock';

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function formatWhen(d: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export function AuditTable() {
  const [query, setQuery] = useState('');
  const [action, setAction] = useState<string>('semua');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_LOGS.filter((log) => {
      if (action !== 'semua' && log.action !== action) return false;
      if (!q) return true;
      return (
        log.user.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.ip.includes(q)
      );
    });
  }, [query, action]);

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
        <div className='relative flex-1'>
          <Icons.search className='text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2' />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Cari user, target, atau IP'
            className='pl-9'
          />
        </div>
        <Select value={action} onValueChange={(v) => v && setAction(v)}>
          <SelectTrigger className='w-full sm:w-56'>
            <SelectValue placeholder='Semua aktivitas' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='semua'>Semua aktivitas</SelectItem>
            {AUDIT_ACTIONS.map((a) => (
              <SelectItem key={a} value={a} className='capitalize'>
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className='overflow-hidden py-0'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Aktivitas</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Waktu</TableHead>
              <TableHead>IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className='text-muted-foreground py-10 text-center'>
                  Tidak ada aktivitas yang cocok.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div className='flex items-center gap-2'>
                      <Avatar className='size-7'>
                        <AvatarFallback className='text-[10px]'>
                          {initials(log.user)}
                        </AvatarFallback>
                      </Avatar>
                      <span className='font-medium'>{log.user}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant='secondary' className='capitalize'>
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className='text-muted-foreground'>{log.target}</TableCell>
                  <TableCell className='text-muted-foreground'>{formatWhen(log.at)}</TableCell>
                  <TableCell className='text-muted-foreground font-mono text-xs'>
                    {log.ip}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
