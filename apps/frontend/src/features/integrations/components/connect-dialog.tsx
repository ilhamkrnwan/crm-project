'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { useIntegrationsStore } from '../store';
import type { Connector } from '../catalog';

export function ConnectDialog({
  connector,
  open,
  onOpenChange
}: {
  connector: Connector | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const connect = useIntegrationsStore((s) => s.connect);
  const [saving, setSaving] = useState(false);

  if (!connector) return null;

  const Icon = Icons[connector.icon as keyof typeof Icons] ?? Icons.plug;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // ponytail: mock connect — no real credential exchange, just flip store state
    setTimeout(() => {
      connect(connector.id);
      toast.success(`${connector.name} terhubung`);
      setSaving(false);
      onOpenChange(false);
    }, 400);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <span className='bg-muted text-foreground flex size-10 items-center justify-center rounded-lg'>
              <Icon className='size-5' />
            </span>
            <div className='grid gap-0.5 text-left'>
              <DialogTitle>Hubungkan {connector.name}</DialogTitle>
              <DialogDescription>{connector.description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          {connector.fields.map((field) => (
            <div key={field.key} className='space-y-2'>
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input
                id={field.key}
                type={field.type}
                placeholder={field.placeholder}
                autoComplete='off'
              />
            </div>
          ))}
          <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <Icons.lock className='size-3' />
            Kredensial disimpan terenkripsi dan tidak dibagikan.
          </p>
          <DialogFooter>
            <DialogClose render={<Button type='button' variant='outline' />}>Batal</DialogClose>
            <Button type='submit' isLoading={saving}>
              Hubungkan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
