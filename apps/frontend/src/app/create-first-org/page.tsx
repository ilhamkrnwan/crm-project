'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

export default function CreateFirstOrgPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const org = await authClient.organization.create({
        name,
        slug: name.toLowerCase().trim().replace(/\s+/g, '-')
      });
      if (org?.data) {
        toast.success('Workspace created successfully!');
        await authClient.organization.setActive({ organizationId: org.data.id });
        router.push(`/${org.data.slug}/overview`);
        router.refresh();
      }
    } catch (err) {
      toast.error('Failed to create workspace');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-background px-4 py-12'>
      <Card className='w-full max-w-md shadow-lg border border-border bg-card'>
        <CardHeader className='space-y-2 text-center'>
          <CardTitle className='text-2xl font-bold tracking-tight text-foreground'>
            Create your first workspace
          </CardTitle>
          <CardDescription className='text-muted-foreground'>
            You need a workspace organization to manage your modular services.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='orgName' className='text-foreground'>Workspace Name</Label>
              <Input
                id='orgName'
                placeholder='My Company Ltd.'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type='submit' className='w-full' disabled={loading}>
              {loading ? 'Creating...' : 'Create Workspace'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
