'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { authClient } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: '/dashboard/overview'
      });

      if (error) {
        toast.error(error.message || 'Failed to sign in');
      } else {
        toast.success('Signed in successfully!');
        router.push('/dashboard/overview');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err?.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-background px-4 py-12'>
      <Card className='w-full max-w-md shadow-lg border border-border bg-card'>
        <CardHeader className='space-y-2 text-center'>
          <div className='flex justify-center mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted text-foreground'>
              <Icons.logo className='h-6 w-6' />
            </div>
          </div>
          <CardTitle className='text-2xl font-bold tracking-tight text-foreground'>
            Welcome to CoreStack
          </CardTitle>
          <CardDescription className='text-muted-foreground'>
            Enter your credentials to access your dashboard
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email' className='text-foreground'>Email Address</Label>
              <Input
                id='email'
                type='email'
                placeholder='name@company.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <Label htmlFor='password' className='text-foreground'>Password</Label>
              </div>
              <Input
                id='password'
                type='password'
                placeholder='••••••••'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </CardContent>
          <CardFooter className='flex flex-col gap-4'>
            <Button
              type='submit'
              className='w-full font-medium'
              disabled={loading}
            >
              {loading ? (
                <>
                  <Icons.spinner className='mr-2 h-4 w-4 animate-spin' />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
            <div className='text-center text-sm text-muted-foreground'>
              Don&apos;t have an account?{' '}
              <Link href='/signup' className='text-primary hover:underline font-medium transition-colors'>
                Sign up
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
