'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

export function IntegrationsTab() {
  const { orgSlug } = useParams<{ orgSlug: string }>();

  return (
    <Card className='max-w-xl'>
      <CardHeader>
        <div className='flex items-center gap-3'>
          <span className='bg-muted text-foreground flex size-10 items-center justify-center rounded-lg'>
            <Icons.plug className='size-5' />
          </span>
          <div className='grid gap-0.5'>
            <CardTitle className='text-lg'>Integrasi</CardTitle>
            <CardDescription>
              Channel, AI provider, dan payment gateway kini dikelola di halaman khusus.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Link href={`/${orgSlug}/integrations`} className={cn(buttonVariants())}>
          Buka Integrations
          <Icons.arrowRight className='size-4' />
        </Link>
      </CardContent>
    </Card>
  );
}
