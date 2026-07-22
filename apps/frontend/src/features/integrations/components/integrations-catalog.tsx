'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { CATALOG, CATEGORIES, type Connector } from '../catalog';
import { useIntegrationsStore } from '../store';
import { ConnectDialog } from './connect-dialog';

const FILTERS = ['Semua', ...CATEGORIES] as const;

function StatTile({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <Card className='py-0'>
      <CardContent className='flex items-center gap-3 p-4'>
        <span className='bg-muted text-foreground flex size-10 items-center justify-center rounded-lg'>
          {icon}
        </span>
        <div className='grid gap-0.5'>
          <span className='text-2xl leading-none font-semibold'>{value}</span>
          <span className='text-muted-foreground text-xs'>{label}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function ConnectorCard({
  connector,
  connected,
  onConnect,
  onDisconnect
}: {
  connector: Connector;
  connected: boolean;
  onConnect: (c: Connector) => void;
  onDisconnect: (c: Connector) => void;
}) {
  const Icon = Icons[connector.icon as keyof typeof Icons] ?? Icons.plug;

  return (
    <Card className='gap-0 py-0'>
      <CardContent className='flex h-full flex-col gap-4 p-5'>
        <div className='flex items-start justify-between gap-3'>
          <span className='bg-muted text-foreground flex size-11 items-center justify-center rounded-lg'>
            <Icon className='size-5' />
          </span>
          {connected ? (
            <Badge className='border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'>
              <Icons.circleCheck className='size-3' />
              Terhubung
            </Badge>
          ) : (
            <Badge variant='secondary'>Belum terhubung</Badge>
          )}
        </div>
        <div className='grid flex-1 gap-1'>
          <h3 className='leading-none font-semibold'>{connector.name}</h3>
          <p className='text-muted-foreground text-sm'>{connector.description}</p>
        </div>
        {connected ? (
          <div className='flex gap-2'>
            <Button
              variant='outline'
              size='sm'
              className='flex-1'
              onClick={() => onConnect(connector)}
            >
              <Icons.settings className='size-4' />
              Kelola
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='text-destructive hover:text-destructive'
              onClick={() => onDisconnect(connector)}
            >
              Putuskan
            </Button>
          </div>
        ) : (
          <Button size='sm' className='w-full' onClick={() => onConnect(connector)}>
            <Icons.plug className='size-4' />
            Hubungkan
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function IntegrationsCatalog() {
  const connections = useIntegrationsStore((s) => s.connections);
  const disconnect = useIntegrationsStore((s) => s.disconnect);
  const [filter, setFilter] = useState<string>('Semua');
  const [active, setActive] = useState<Connector | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isConnected = (id: string) => connections[id]?.connected ?? false;
  const connectedCount = useMemo(
    () => CATALOG.filter((c) => connections[c.id]?.connected).length,
    [connections]
  );

  const visible = useMemo(
    () => (filter === 'Semua' ? CATALOG : CATALOG.filter((c) => c.category === filter)),
    [filter]
  );

  const openConnect = (c: Connector) => {
    setActive(c);
    setDialogOpen(true);
  };

  const handleDisconnect = (c: Connector) => {
    disconnect(c.id);
    toast.success(`${c.name} diputuskan`);
  };

  return (
    <div className='space-y-6'>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <StatTile
          label='Total integrasi'
          value={CATALOG.length}
          icon={<Icons.plug className='size-5' />}
        />
        <StatTile
          label='Terhubung'
          value={connectedCount}
          icon={<Icons.circleCheck className='size-5' />}
        />
        <StatTile
          label='Tersedia'
          value={CATALOG.length - connectedCount}
          icon={<Icons.add className='size-5' />}
        />
      </div>

      <Tabs value={filter} onValueChange={(v) => v && setFilter(v)}>
        <TabsList className='flex-wrap'>
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f}>
              {f === 'Lainnya' ? 'Lainnya' : f}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {visible.map((c) => (
          <ConnectorCard
            key={c.id}
            connector={c}
            connected={isConnected(c.id)}
            onConnect={openConnect}
            onDisconnect={handleDisconnect}
          />
        ))}
      </div>

      <ConnectDialog connector={active} open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
