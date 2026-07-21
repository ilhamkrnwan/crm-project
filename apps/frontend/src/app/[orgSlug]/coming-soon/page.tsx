'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Icons } from '@/components/icons';

function ComingSoonContent() {
  const searchParams = useSearchParams();
  const feature = searchParams.get('feature') || 'Module';

  return (
    <div className='flex flex-1 w-full h-[calc(100vh-8rem)] items-center justify-center bg-background px-4 text-foreground'>
      <Card className='w-full max-w-md border border-border bg-card shadow-lg text-center p-6'>
        <CardHeader className='space-y-2'>
          <div className='flex justify-center mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
              <Icons.logo className='h-6 w-6 animate-pulse' />
            </div>
          </div>
          <CardTitle className='text-2xl font-bold tracking-tight text-foreground'>
            {feature} Module
          </CardTitle>
          <CardDescription className='text-muted-foreground'>
            UI Development in Progress
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <p className='text-sm text-muted-foreground leading-relaxed'>
            The database schemas for multi-tenant UUID mapping of this module are fully synced and healthy in Postgres. The frontend view will be activated shortly.
          </p>
          <Button render={<Link href='/dashboard/overview' />} className='w-full'>
            Back to Overview
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ComingSoonPage() {
  return (
    <Suspense fallback={
      <div className='flex flex-1 w-full h-[calc(100vh-8rem)] items-center justify-center bg-background text-muted-foreground'>
        Loading module state...
      </div>
    }>
      <ComingSoonContent />
    </Suspense>
  );
}
